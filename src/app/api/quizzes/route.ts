import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { isAIConfigured } from '@/lib/env';
import { generateQuestionsWithAI } from '@/lib/ai-service';
import { retrieveKnowledgeContext } from '@/lib/knowledge-retrieval';
import { AppError, enforceRateLimit, getClientIdentifier, handleApiError, isValidObjectId } from '@/lib/security';
import { shuffleArray } from '@/lib/utils';
import { PerformanceRecord, Question, Quiz, QuizAttempt, type QuestionFormat } from '@/models';
import { SEED_QUESTIONS } from '@/data/question-bank';
import { SEED_SUBJECTS } from '@/data/subjects';

const createQuizSchema = z.object({
  title: z.string().max(160).optional(),
  kind: z.enum(['quiz', 'mock_exam']).default('quiz'),
  preset: z
    .enum([
      'quick_review',
      'chapter_quiz',
      'comprehensive_exam',
      'difficult_problems',
      'final_exam',
      'mock_board',
      'weak_topics',
      'custom',
    ])
    .default('custom'),
  subjectSlugs: z.array(z.string()).default([]),
  topicSlugs: z.array(z.string()).default([]),
  sourceMode: z.enum(['built_in', 'my_materials', 'combined']).default('built_in'),
  materialIds: z.array(z.string()).default([]),
  difficulty: z.enum(['easy', 'medium', 'hard', 'mixed']).default('mixed'),
  formats: z
    .array(
      z.enum([
        'multiple_choice',
        'true_false',
        'identification',
        'problem_solving',
        'situational',
        'computational',
      ])
    )
    .default(['multiple_choice', 'computational', 'true_false']),
  count: z.number().min(1).max(60).default(10),
  durationMinutes: z.number().min(3).max(240).default(20),
  useAI: z.boolean().default(false),
});

export async function GET(request: Request) {
  try {
    const session = await requireAuth();
    await connectDB();
    const { searchParams } = new URL(request.url);
    const kind = searchParams.get('kind');

    const quizFilter: Record<string, unknown> = { userId: session.userId };
    if (kind === 'quiz' || kind === 'mock_exam') quizFilter.kind = kind;

    const [quizzes, attempts] = await Promise.all([
      Quiz.find(quizFilter).select('-questions.correctAnswer -questions.explanation').sort({ createdAt: -1 }).limit(30).lean(),
      QuizAttempt.find({ userId: session.userId, ...(kind ? { kind } : {}) })
        .sort({ createdAt: -1 })
        .limit(40)
        .lean(),
    ]);

    return NextResponse.json({
      quizzes: quizzes.map((q) => ({ ...q, id: String(q._id), questionCount: q.questions.length })),
      attempts: attempts.map((a) => ({ ...a, id: String(a._id) })),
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
    const body = createQuizSchema.parse(await request.json());

    await connectDB();

    let targetSubjects = body.subjectSlugs.filter((s) => s !== 'all');
    if (body.preset === 'weak_topics') {
      const weak = await PerformanceRecord.find({ userId: session.userId })
        .sort({ masteryScore: 1 })
        .limit(3)
        .lean();
      if (weak.length > 0) {
        targetSubjects = [...new Set(weak.map((w) => w.subjectSlug))];
      }
    }

    let items: Array<{
      questionId?: string;
      prompt: string;
      format: QuestionFormat;
      difficulty: 'easy' | 'medium' | 'hard';
      subjectSlug: string;
      topicSlug: string;
      topicTitle: string;
      options: string[];
      correctAnswer: string;
      explanation: string;
      solutionSteps?: string[];
      referenceCode?: string;
    }> = [];
    let isAIGenerated = false;

    if (body.useAI) {
      if (!isAIConfigured()) {
        throw new AppError(
          'AI question generation requires OPENAI_API_KEY in .env.local. Uncheck "Use AI Generator" to draw from the verified question bank instead.',
          503,
          'AI_NOT_CONFIGURED'
        );
      }
      const subjectSlug = targetSubjects[0] || 'financial-accounting-reporting';
      const subjectTitle =
        SEED_SUBJECTS.find((s) => s.slug === subjectSlug)?.title || 'Accountancy';
      const chunks = await retrieveKnowledgeContext({
        query: `${subjectTitle} ${body.topicSlugs.join(' ')}`,
        userId: session.userId,
        sourceMode: body.sourceMode,
        subjectSlug,
        materialIds: body.materialIds.filter(isValidObjectId),
        topK: 5,
      });

      const gen = await generateQuestionsWithAI({
        subjectTitle,
        topicTitle: body.topicSlugs.join(', ') || 'Comprehensive Review',
        difficulty: body.difficulty,
        formats: body.formats,
        count: Math.min(body.count, 15),
        retrievedChunks: chunks,
      });

      if (gen.questions.length === 0) {
        throw new AppError('AI did not return valid questions. Please retry or use the verified bank.', 502);
      }
      isAIGenerated = true;
      items = gen.questions.map((q) => ({
        prompt: q.prompt,
        format: q.format as QuestionFormat,
        difficulty: q.difficulty,
        subjectSlug,
        topicSlug: body.topicSlugs[0] || 'ai-review',
        topicTitle: subjectTitle,
        options: q.options.length > 0 ? shuffleArray(q.options) : [],
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        solutionSteps: q.solutionSteps ?? [],
        referenceCode: q.referenceCode,
      }));
    } else {
      // Query verified question bank in MongoDB (with fallback to verified seed list if unseeded)
      const filter: Record<string, unknown> = { isPublic: true };
      if (targetSubjects.length > 0) filter.subjectSlug = { $in: targetSubjects };
      if (body.difficulty !== 'mixed') filter.difficulty = body.difficulty;
      if (body.formats.length > 0) filter.format = { $in: body.formats };

      let pool = await Question.find(filter).limit(200).lean();
      if (pool.length < Math.min(body.count, 5)) {
        // Relax format/difficulty filter to guarantee rich practice set from same subjects
        const relaxedFilter: Record<string, unknown> = { isPublic: true };
        if (targetSubjects.length > 0) relaxedFilter.subjectSlug = { $in: targetSubjects };
        pool = await Question.find(relaxedFilter).limit(200).lean();
      }
      if (pool.length === 0) {
        pool = (await Question.find({ isPublic: true }).limit(200).lean()) as typeof pool;
      }

      if (pool.length > 0) {
        items = shuffleArray(pool)
          .slice(0, body.count)
          .map((q) => ({
            questionId: String(q._id),
            prompt: q.prompt,
            format: q.format,
            difficulty: q.difficulty,
            subjectSlug: q.subjectSlug,
            topicSlug: q.topicSlug,
            topicTitle: q.topicTitle,
            options: q.options.length > 0 ? shuffleArray(q.options) : [],
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            solutionSteps: q.solutionSteps,
            referenceCode: q.referenceCode,
          }));
      } else {
        const filteredSeed = targetSubjects.length
          ? SEED_QUESTIONS.filter((q) => targetSubjects.includes(q.subjectSlug))
          : SEED_QUESTIONS;
        const sourceSeed = filteredSeed.length > 0 ? filteredSeed : SEED_QUESTIONS;
        items = shuffleArray(sourceSeed)
          .slice(0, body.count)
          .map((q) => ({
            prompt: q.prompt,
            format: q.format,
            difficulty: q.difficulty,
            subjectSlug: q.subjectSlug,
            topicSlug: q.topicSlug,
            topicTitle: q.topicTitle,
            options: q.options.length > 0 ? shuffleArray(q.options) : [],
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            solutionSteps: q.solutionSteps,
            referenceCode: q.referenceCode,
          }));
      }
    }

    const title =
      body.title?.trim() ||
      (body.kind === 'mock_exam'
        ? `Mock Board Practice (${items.length} items)`
        : `${body.preset.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())} (${items.length} items)`);

    const quiz = await Quiz.create({
      userId: session.userId,
      title,
      kind: body.kind,
      preset: body.preset,
      subjectSlugs: targetSubjects,
      topicSlugs: body.topicSlugs,
      sourceMode: body.sourceMode,
      materialIds: body.materialIds.filter(isValidObjectId),
      difficulty: body.difficulty,
      durationSeconds: body.durationMinutes * 60,
      questions: items,
      isAIGenerated,
    });

    const attempt = await QuizAttempt.create({
      quizId: quiz._id,
      userId: session.userId,
      kind: body.kind,
      totalQuestions: items.length,
      answers: items.map((_, idx) => ({ questionIndex: idx, selectedAnswer: '', flagged: false })),
      status: 'in_progress',
    });

    return NextResponse.json(
      {
        quiz: {
          id: String(quiz._id),
          title: quiz.title,
          kind: quiz.kind,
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
          })),
        },
        attemptId: String(attempt._id),
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
