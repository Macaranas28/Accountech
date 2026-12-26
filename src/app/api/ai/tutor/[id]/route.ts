import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { AppError, handleApiError, isValidObjectId } from '@/lib/security';
import { AIConversation } from '@/models';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    if (!isValidObjectId(id)) throw new AppError('Invalid conversation ID.', 400, 'INVALID_ID');

    await connectDB();
    const convo = await AIConversation.findOne({ _id: id, userId: session.userId }).lean();
    if (!convo) throw new AppError('Conversation not found.', 404, 'NOT_FOUND');

    return NextResponse.json({ conversation: { ...convo, id: String(convo._id) } });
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
    if (!isValidObjectId(id)) throw new AppError('Invalid conversation ID.', 400, 'INVALID_ID');

    await connectDB();
    const deleted = await AIConversation.findOneAndDelete({ _id: id, userId: session.userId });
    if (!deleted) throw new AppError('Conversation not found.', 404, 'NOT_FOUND');

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
