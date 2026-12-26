import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { awardXPAndLogSession } from '@/lib/gamification';
import { AppError, handleApiError, isValidObjectId } from '@/lib/security';
import { Notification, PerformanceRecord, Quiz, QuizAttempt } from '@/models';

const attemptSchema = z.object({
  attemptId: z.string(),
  action: z.enum(['autosave', 'submit', 'expire']),
  timeSpentSeconds: z.number().min(0).default(0),
  answers: z.array(
    z.object({
      questionIndex: z.number().min(0),
      selectedAnswer: z.string(),
      flagged: z.boolean().optional(),
    })
  ),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    if (!isValidObjectId(id)) throw new AppError('Invalid quiz ID.', 400);

    const body = attemptSchema.parse(await request.json());
    if (!isValidObjectId(body.attemptId)) throw new AppError('Invalid attempt ID.', 400);

    await connectDB();
    const [quiz, attempt] = await Promise.all([
      Quiz.findOne({ _id: id, userId: session.userId }),
      QuizAttempt.findOne({ _id: body.attemptId, quizId: id, userId: session.userId }),
    ]);

    if (!quiz || !attempt) throw new AppError('Quiz attempt not found.', 404);
    if (attempt.status !== 'in_progress') {
      return NextResponse.json({ attempt: { ...attempt.toObject(), id: String(attempt._id) }, alreadySubmitted: true });
    }

    if (body.action === 'autosave') {
      attempt.answers = body.answers.map((a) => ({
        questionIndex: a.questionIndex,
        selectedAnswer: a.selectedAnswer,
        flagged: Boolean(a.flagged),
      }));
      attempt.timeSpentSeconds = body.timeSpentSeconds;
      await attempt.save();
      return NextResponse.json({ ok: true, savedAt: new Date().toISOString() });
    }

    // Grade answers deterministically
    let correctTotal = 0;
    const topicStats = new Map<
      string,
      { subjectSlug: string; topicSlug: string; topicTitle: string; correct: number; total: number }
    >();

    const gradedAnswers = quiz.questions.map((q, idx) => {
      const incoming = body.answers.find((a) => a.questionIndex === idx);
      const selected = (incoming?.selectedAnswer || '').trim();
      const isCorrect =
        selected.length > 0 && selected.toLowerCase() === q.correctAnswer.trim().toLowerCase();
      if (isCorrect) correctTotal += 1;

      const tKey = `${q.subjectSlug}:${q.topicSlug}`;
      const existing = topicStats.get(tKey) ?? {
        subjectSlug: q.subjectSlug,
        topicSlug: q.topicSlug,
        topicTitle: q.topicTitle,
        correct: 0,
        total: 0,
      };
      existing.total += 1;
      if (isCorrect) existing.correct += 1;
      topicStats.set(tKey, existing);

      return {
        questionIndex: idx,
        selectedAnswer: selected,
        isCorrect,
        flagged: Boolean(incoming?.flagged),
      };
    });

    const total = Math.max(1, quiz.questions.length);
    const percentage = Math.round((correctTotal / total) * 100);
    const topicBreakdown = [...topicStats.values()].map((t) => ({
      ...t,
      percentage: Math.round((t.correct / Math.max(1, t.total)) * 100),
    }));

    attempt.answers = gradedAnswers;
    attempt.score = correctTotal;
    attempt.percentage = percentage;
    attempt.topicBreakdown = topicBreakdown;
    attempt.timeSpentSeconds = body.timeSpentSeconds;
    attempt.status = body.action === 'expire' ? 'expired' : 'submitted';
    attempt.submittedAt = new Date();
    await attempt.save();

    // Update PerformanceRecord per topic & emit AI Study Coach nudge if weak (<65%)
    for (const t of topicBreakdown) {
      const rec = await PerformanceRecord.findOne({
        userId: session.userId,
        subjectSlug: t.subjectSlug,
        topicSlug: t.topicSlug,
      });
      if (rec) {
        rec.correctCount += t.correct;
        rec.attemptCount += t.total;
        rec.lastScore = t.percentage;
        rec.masteryScore = Math.round((rec.correctCount / Math.max(1, rec.attemptCount)) * 100);
        rec.lastAssessedAt = new Date();
        await rec.save();
      } else {
        await PerformanceRecord.create({
          userId: session.userId,
          subjectSlug: t.subjectSlug,
          topicSlug: t.topicSlug,
          topicTitle: t.topicTitle,
          correctCount: t.correct,
          attemptCount: t.total,
          masteryScore: t.percentage,
          lastScore: t.percentage,
          lastAssessedAt: new Date(),
        });
      }

      if (t.percentage < 65) {
        await Notification.create({
          userId: session.userId,
          title: `Study Coach Tip: ${t.topicTitle}`,
          message: `You scored ${t.percentage}% in ${t.topicTitle}. Review the lesson notes and try a focused weak-topic quiz.`,
          type: 'coach',
          href: `/subjects/${t.subjectSlug}`,
        });
      }
    }

    const xpEarned = quiz.kind === 'mock_exam' ? 80 + Math.round(percentage * 0.8) : 35 + Math.round(percentage * 0.4);
    await awardXPAndLogSession({
      userId: session.userId,
      subjectSlug: quiz.subjectSlugs[0] || 'general',
      activityType: quiz.kind === 'mock_exam' ? 'mock_exam' : 'quiz',
      topicTitle: quiz.title,
      durationMinutes: Math.max(1, Math.round(body.timeSpentSeconds / 60)),
      xpEarned,
      unlockBadgeCodes: percentage >= 85 ? ['quiz_ace'] : [],
    });

    return NextResponse.json({
      attempt: { ...attempt.toObject(), id: String(attempt._id) },
      xpEarned,
      reviewQuestions: quiz.questions.map((q, idx) => ({
        index: idx,
        prompt: q.prompt,
        options: q.options,
        selectedAnswer: gradedAnswers[idx]?.selectedAnswer || '',
        correctAnswer: q.correctAnswer,
        isCorrect: gradedAnswers[idx]?.isCorrect || false,
        explanation: q.explanation,
        solutionSteps: q.solutionSteps,
        topicTitle: q.topicTitle,
        referenceCode: q.referenceCode,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
