import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { computeNextSM2 } from '@/lib/spaced-repetition';
import { awardXPAndLogSession } from '@/lib/gamification';
import { AppError, handleApiError, isValidObjectId } from '@/lib/security';
import { Flashcard } from '@/models';

const reviewSchema = z.object({
  rating: z.enum(['easy', 'medium', 'difficult']),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    if (!isValidObjectId(id)) throw new AppError('Invalid flashcard ID.', 400);

    const body = reviewSchema.parse(await request.json());
    await connectDB();

    const card = await Flashcard.findOne({ _id: id, userId: session.userId });
    if (!card) throw new AppError('Flashcard not found.', 404);

    const next = computeNextSM2(
      {
        easeFactor: card.easeFactor,
        intervalDays: card.intervalDays,
        repetitions: card.repetitions,
      },
      body.rating
    );

    card.easeFactor = next.easeFactor;
    card.intervalDays = next.intervalDays;
    card.repetitions = next.repetitions;
    card.nextReviewAt = next.nextReviewAt;
    card.lastRating = body.rating;
    card.reviewCount += 1;
    await card.save();

    await awardXPAndLogSession({
      userId: session.userId,
      subjectSlug: card.subjectSlug,
      activityType: 'flashcards',
      topicTitle: card.topicTitle,
      durationMinutes: 2,
      xpEarned: 8,
    });

    return NextResponse.json({ card: { ...card.toObject(), id: String(card._id) } });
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
    if (!isValidObjectId(id)) throw new AppError('Invalid flashcard ID.', 400);

    await connectDB();
    await Flashcard.findOneAndDelete({ _id: id, userId: session.userId });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
