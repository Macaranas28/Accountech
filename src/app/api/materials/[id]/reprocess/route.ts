import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { isAIConfigured } from '@/lib/env';
import { chunkPages, extractDocumentContent } from '@/lib/document-processor';
import { generateEmbeddings } from '@/lib/ai-service';
import { AppError, handleApiError, isValidObjectId } from '@/lib/security';
import { readPrivateFile } from '@/lib/storage';
import { DocumentChunk, UploadedMaterial } from '@/models';

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    if (!isValidObjectId(id)) throw new AppError('Invalid material ID.', 400, 'INVALID_ID');

    await connectDB();
    const material = await UploadedMaterial.findById(id);
    if (!material) throw new AppError('Material not found.', 404, 'NOT_FOUND');
    if (String(material.userId) !== session.userId && session.role !== 'admin') {
      throw new AppError('Forbidden.', 403, 'FORBIDDEN');
    }

    const buffer = await readPrivateFile(material.storageKey, material.storageProvider);
    const extraction = await extractDocumentContent(buffer, material.fileExtension, material.mimeType);
    const chunks = chunkPages(extraction.pages);

    await DocumentChunk.deleteMany({ materialId: material._id });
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
          userId: material.userId,
          subjectSlug: material.subjectSlug,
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

    return NextResponse.json({
      material: { ...material.toObject(), id: String(material._id) },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
