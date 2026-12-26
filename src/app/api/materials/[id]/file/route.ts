import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { AppError, handleApiError, isValidObjectId } from '@/lib/security';
import { readPrivateFile } from '@/lib/storage';
import { UploadedMaterial } from '@/models';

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
      throw new AppError('Forbidden.', 403, 'FORBIDDEN');
    }

    const buffer = await readPrivateFile(material.storageKey, material.storageProvider);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': material.mimeType || 'application/octet-stream',
        'Content-Disposition': `inline; filename="${material.originalFilename.replace(/"/g, '')}"`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, max-age=300',
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
