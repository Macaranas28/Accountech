export type ReviewRating = 'easy' | 'medium' | 'difficult';

export interface SM2State {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: Date;
}

/**
 * SM-2 inspired spaced repetition scheduler for flashcards.
 * - difficult: quality = 2 (resets streak, review soon)
 * - medium:    quality = 4 (advances interval smoothly)
 * - easy:      quality = 5 (accelerates interval and ease factor)
 */
export function computeNextSM2(
  current: { easeFactor: number; intervalDays: number; repetitions: number },
  rating: ReviewRating
): SM2State {
  const quality = rating === 'easy' ? 5 : rating === 'medium' ? 4 : 2;
  let { easeFactor, intervalDays, repetitions } = current;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 4;
    else intervalDays = Math.max(1, Math.round(intervalDays * easeFactor));

    if (rating === 'easy') {
      intervalDays = Math.round(intervalDays * 1.3);
    }
    repetitions += 1;
  }

  easeFactor = Math.max(
    1.3,
    Number((easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2))
  );

  const nextReviewAt = new Date();
  nextReviewAt.setDate(nextReviewAt.getDate() + intervalDays);

  return { easeFactor, intervalDays, repetitions, nextReviewAt };
}
