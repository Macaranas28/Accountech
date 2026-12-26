import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { AppError, handleApiError, isValidObjectId } from '@/lib/security';
import { Quiz, QuizAttempt } from '@/models';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    if (!isValidObjectId(id)) throw new AppError('Invalid quiz ID.', 400, 'INVALID_ID');

    await connectDB();
    const quiz = await Quiz.findOne({ _id: id, userId: session.userId }).lean();
    if (!quiz) throw new AppError('Quiz not found.', 404, 'NOT_FOUND');

    const latestAttempt = await QuizAttempt.findOne({ quizId: quiz._id, userId: session.userId })
      .sort({ createdAt: -1 })
      .lean();

    const revealAnswers = latestAttempt?.status === 'submitted' || latestAttempt?.status === 'expired';

    return NextResponse.json({
      quiz: {
        id: String(quiz._id),
        title: quiz.title,
        kind: quiz.kind,
        preset: quiz.preset,
        durationSeconds: quiz.durationSeconds,
        disclaimer: quiz.disclaimer,
        isAIGenerated: quiz.isAIGenerated,
        questions: quiz.questions.map((q, idx) => ({
          index: idx,
          prompt: q.prompt,
          format: q.format,
          difficulty: q.difficulty,
          subjectSlug: q.subjectSlug,
          topicTitle: q.topicTitle,
          options: q.options,
          referenceCode: q.referenceCode,
          ...(revealAnswers
            ? {
                correctAnswer: q.correctAnswer,
                explanation: q.explanation,
                solutionSteps: q.solutionSteps,
              }
            : {}),
        })),
      },
      attempt: latestAttempt ? { ...latestAttempt, id: String(latestAttempt._id) } : null,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
