import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { AppError, handleApiError, isValidObjectId, sanitizePlainText } from '@/lib/security';
import { deletePrivateFile } from '@/lib/storage';
import { DocumentChunk, UploadedMaterial } from '@/models';

const patchSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  subjectSlug: z.string().max(100).optional(),
  chapter: z.string().max(120).optional(),
  topic: z.string().max(120).optional(),
  semester: z.string().max(60).optional(),
  folder: z.string().max(80).optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    if (!isValidObjectId(id)) throw new AppError('Invalid material ID.', 400, 'INVALID_ID');

    await connectDB();
    const material = await UploadedMaterial.findById(id).lean();
    if (!material) throw new AppError('Material not found.', 404, 'NOT_FOUND');
    if (String(material.userId) !== session.userId && session.role !== 'admin') {
      throw new AppError('You do not have permission to view this material.', 403, 'FORBIDDEN');
    }

    const chunks = await DocumentChunk.find({ materialId: material._id })
      .select('chunkIndex pageNumber content tokenEstimate keywords')
      .sort({ chunkIndex: 1 })
      .limit(100)
      .lean();

    return NextResponse.json({
      material: { ...material, id: String(material._id) },
      chunks,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    if (!isValidObjectId(id)) throw new AppError('Invalid material ID.', 400, 'INVALID_ID');

    const body = patchSchema.parse(await request.json());
    await connectDB();
    const material = await UploadedMaterial.findById(id);
    if (!material) throw new AppError('Material not found.', 404, 'NOT_FOUND');
    if (String(material.userId) !== session.userId && session.role !== 'admin') {
      throw new AppError('Forbidden.', 403, 'FORBIDDEN');
    }

    if (body.title !== undefined) material.title = sanitizePlainText(body.title, 200);
    if (body.subjectSlug !== undefined) material.subjectSlug = sanitizePlainText(body.subjectSlug, 100);
    if (body.chapter !== undefined) material.chapter = sanitizePlainText(body.chapter, 120);
    if (body.topic !== undefined) material.topic = sanitizePlainText(body.topic, 120);
    if (body.semester !== undefined) material.semester = sanitizePlainText(body.semester, 60);
    if (body.folder !== undefined) material.folder = sanitizePlainText(body.folder, 80);

    await material.save();
    return NextResponse.json({ material: { ...material.toObject(), id: String(material._id) } });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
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

    await deletePrivateFile(material.storageKey, material.storageProvider);
    await DocumentChunk.deleteMany({ materialId: material._id });
    await material.deleteOne();

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
