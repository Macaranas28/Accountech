import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { getStorageConfig, isAIConfigured } from '@/lib/env';
import { chunkPages, extractDocumentContent } from '@/lib/document-processor';
import { generateEmbeddings } from '@/lib/ai-service';
import { awardXPAndLogSession, logAuditEvent } from '@/lib/gamification';
import {
  ALLOWED_EXTENSIONS,
  AppError,
  enforceRateLimit,
  generateSafeStorageKey,
  getClientIdentifier,
  getFileExtension,
  handleApiError,
  sanitizePlainText,
  validateMagicBytes,
} from '@/lib/security';
import { savePrivateFile } from '@/lib/storage';
import { DocumentChunk, UploadedMaterial } from '@/models';

export async function GET(request: Request) {
  try {
    const session = await requireAuth();
    await connectDB();
    const { searchParams } = new URL(request.url);
    const subject = searchParams.get('subject');
    const folder = searchParams.get('folder');
    const semester = searchParams.get('semester');
    const q = searchParams.get('q')?.trim();

    const filter: Record<string, unknown> = { userId: session.userId };
    if (subject && subject !== 'all') filter.subjectSlug = subject;
    if (folder && folder !== 'all') filter.folder = folder;
    if (semester && semester !== 'all') filter.semester = semester;
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { originalFilename: { $regex: q, $options: 'i' } },
        { topic: { $regex: q, $options: 'i' } },
      ];
    }

    const materials = await UploadedMaterial.find(filter)
      .select('-extractedText')
      .sort({ createdAt: -1 })
      .lean();

    const folders = await UploadedMaterial.distinct('folder', { userId: session.userId });

    return NextResponse.json({
      materials: materials.map((m) => ({ ...m, id: String(m._id) })),
      folders,
      aiConfigured: isAIConfigured(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    enforceRateLimit(getClientIdentifier(request, session.userId), 'general');
    await connectDB();

    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      throw new AppError('Please attach a valid file to upload.', 400, 'MISSING_FILE');
    }

    const cfg = getStorageConfig();
    if (file.size === 0) {
      throw new AppError('Uploaded file is empty.', 400, 'EMPTY_FILE');
    }
    if (file.size > cfg.maxSizeBytes) {
      throw new AppError(`File exceeds the maximum allowed size of ${cfg.maxSizeMB} MB.`, 413, 'FILE_TOO_LARGE');
    }

    const ext = getFileExtension(file.name);
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      throw new AppError(
        'Unsupported file type. Allowed: PDF, DOCX, PPTX, TXT, JPG, JPEG, PNG.',
        400,
        'UNSUPPORTED_FILE_TYPE'
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!validateMagicBytes(buffer, ext)) {
      throw new AppError('File signature does not match its extension. Upload rejected for security.', 400, 'INVALID_FILE_SIGNATURE');
    }

    const title = sanitizePlainText(String(formData.get('title') || file.name.replace(/\.[^.]+$/, '')), 200);
    const subjectSlug = sanitizePlainText(String(formData.get('subjectSlug') || 'general'), 100);
    const chapter = sanitizePlainText(String(formData.get('chapter') || ''), 120);
    const topic = sanitizePlainText(String(formData.get('topic') || ''), 120);
    const semester = sanitizePlainText(String(formData.get('semester') || '1st Sem 2026-2027'), 60);
    const folder = sanitizePlainText(String(formData.get('folder') || 'General Reviewers'), 80);

    const storageKey = generateSafeStorageKey(session.userId, ext);
    const stored = await savePrivateFile(buffer, storageKey, file.type || 'application/octet-stream');

    const material = await UploadedMaterial.create({
      userId: session.userId,
      title,
      originalFilename: sanitizePlainText(file.name, 200),
      storageKey: stored.storageKey,
      storageProvider: stored.provider,
      mimeType: file.type || 'application/octet-stream',
      fileExtension: ext as 'pdf' | 'docx' | 'pptx' | 'txt' | 'jpg' | 'jpeg' | 'png',
      fileSizeBytes: file.size,
      subjectSlug,
      chapter: chapter || undefined,
      topic: topic || undefined,
      semester,
      folder,
      status: 'processing',
    });

    try {
      const extraction = await extractDocumentContent(buffer, ext, file.type || 'application/octet-stream');
      const chunks = chunkPages(extraction.pages);
      let embeddings: number[][] = [];
      if (chunks.length > 0 && isAIConfigured()) {
        try {
          embeddings = await generateEmbeddings(chunks.map((c) => c.content));
        } catch {
          embeddings = [];
        }
      }

      if (chunks.length > 0) {
        await DocumentChunk.insertMany(
          chunks.map((c, idx) => ({
            materialId: material._id,
            userId: session.userId,
            subjectSlug,
            chunkIndex: c.chunkIndex,
            pageNumber: c.pageNumber,
            content: c.content,
            tokenEstimate: c.tokenEstimate,
            keywords: c.keywords,
            embedding: embeddings[idx] ?? [],
          }))
        );
      }

      material.extractedText = extraction.fullText.slice(0, 120000);
      material.pageCount = extraction.pageCount;
      material.chunkCount = chunks.length;
      material.embeddingsGenerated = embeddings.length > 0 && embeddings.length === chunks.length;
      material.ocrUsed = extraction.ocrUsed;
      material.status = extraction.status;
      material.processingError = extraction.note;
      await material.save();
    } catch (procErr) {
      material.status = 'failed';
      material.processingError = procErr instanceof Error ? procErr.message : 'Extraction failed.';
      await material.save();
    }

    await awardXPAndLogSession({
      userId: session.userId,
      subjectSlug,
      activityType: 'reading',
      topicTitle: title,
      durationMinutes: 5,
      xpEarned: 35,
      notes: `Uploaded reviewer: ${title}`,
      unlockBadgeCodes: ['material_uploader'],
    });

    await logAuditEvent({
      actorId: session.userId,
      actorEmail: session.email,
      action: 'MATERIAL_UPLOAD',
      resource: 'UploadedMaterial',
      resourceId: String(material._id),
      metadata: { ext, fileSizeBytes: file.size, status: material.status },
    });

    return NextResponse.json(
      {
        material: {
          ...material.toObject(),
          id: String(material._id),
          extractedText: undefined,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
