import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { isAIConfigured } from '@/lib/env';
import { AIConfigError, generateFlashcardsWithAI } from '@/lib/ai-service';
import { AppError, handleApiError, isValidObjectId, sanitizePlainText } from '@/lib/security';
import { Flashcard, Quiz, QuizAttempt, Topic, UploadedMaterial } from '@/models';
import { SEED_SUBJECTS } from '@/data/subjects';

const createSchema = z.discriminatedUnion('mode', [
  z.object({
    mode: z.literal('manual'),
    subjectSlug: z.string(),
    topicTitle: z.string().min(2).max(120),
    front: z.string().min(3).max(800),
    back: z.string().min(2).max(1600),
    hint: z.string().max(400).optional(),
  }),
  z.object({
    mode: z.literal('ai'),
    subjectSlug: z.string(),
    topicTitle: z.string().min(2).max(120),
    materialId: z.string().optional(),
    count: z.number().min(1).max(12).default(6),
  }),
  z.object({
    mode: z.literal('quiz_mistakes'),
  }),
]);

export async function GET(request: Request) {
  try {
    const session = await requireAuth();
    await connectDB();
    const { searchParams } = new URL(request.url);
    const subject = searchParams.get('subject');
    const dueOnly = searchParams.get('due') === 'true';

    const filter: Record<string, unknown> = { userId: session.userId };
    if (subject && subject !== 'all') filter.subjectSlug = subject;
    if (dueOnly) filter.nextReviewAt = { $lte: new Date() };

    const [cards, dueCount] = await Promise.all([
      Flashcard.find(filter).sort({ nextReviewAt: 1 }).limit(150).lean(),
      Flashcard.countDocuments({ userId: session.userId, nextReviewAt: { $lte: new Date() } }),
    ]);

    return NextResponse.json({
      cards: cards.map((c) => ({ ...c, id: String(c._id) })),
      dueCount,
      totalCount: cards.length,
      aiConfigured: isAIConfigured(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = createSchema.parse(await request.json());
    await connectDB();

    if (body.mode === 'manual') {
      const card = await Flashcard.create({
        userId: session.userId,
        subjectSlug: body.subjectSlug,
        topicTitle: sanitizePlainText(body.topicTitle, 120),
        front: sanitizePlainText(body.front, 800),
        back: sanitizePlainText(body.back, 1600),
        hint: body.hint ? sanitizePlainText(body.hint, 400) : undefined,
        source: 'manual',
      });
      return NextResponse.json({ cards: [{ ...card.toObject(), id: String(card._id) }] }, { status: 201 });
    }

    if (body.mode === 'quiz_mistakes') {
      const recentAttempts = await QuizAttempt.find({
        userId: session.userId,
        status: { $in: ['submitted', 'expired'] },
      })
        .sort({ submittedAt: -1 })
        .limit(5)
        .lean();

      const created = [];
      for (const att of recentAttempts) {
        const wrong = att.answers.filter((a) => a.isCorrect === false).slice(0, 4);
        if (wrong.length === 0) continue;
        const quiz = await Quiz.findById(att.quizId).lean();
        if (!quiz) continue;
        for (const w of wrong) {
          const q = quiz.questions[w.questionIndex];
          if (!q) continue;
          const exists = await Flashcard.findOne({ userId: session.userId, front: q.prompt });
          if (exists) continue;
          const c = await Flashcard.create({
            userId: session.userId,
            subjectSlug: q.subjectSlug,
            topicTitle: q.topicTitle,
            front: q.prompt,
            back: `Answer: ${q.correctAnswer}\n\n${q.explanation}`,
            source: 'quiz_mistake',
          });
          created.push({ ...c.toObject(), id: String(c._id) });
        }
      }
      return NextResponse.json({ cards: created, count: created.length }, { status: 201 });
    }

    // AI generation mode
    if (!isAIConfigured()) {
      const err = new AIConfigError();
      throw new AppError(err.message, 503, err.code);
    }

    let contextText = '';
    if (body.materialId && isValidObjectId(body.materialId)) {
      const mat = await UploadedMaterial.findOne({ _id: body.materialId, userId: session.userId }).lean();
      if (mat?.extractedText) contextText = mat.extractedText.slice(0, 4000);
    }
    if (!contextText) {
      const topics = await Topic.find({ subjectSlug: body.subjectSlug }).limit(5).lean();
      contextText = topics.map((t) => `${t.title}: ${t.summary} ${t.concepts.join(' ')}`).join('\n');
    }
    const subjectTitle =
      SEED_SUBJECTS.find((s) => s.slug === body.subjectSlug)?.title || body.subjectSlug;

    const gen = await generateFlashcardsWithAI({
      subjectTitle,
      topicTitle: body.topicTitle,
      count: body.count,
      contextText: contextText || `${subjectTitle} — ${body.topicTitle}`,
    });

    const docs = await Flashcard.insertMany(
      gen.cards.map((c) => ({
        userId: session.userId,
        subjectSlug: body.subjectSlug,
        topicTitle: sanitizePlainText(body.topicTitle, 120),
        front: c.front,
        back: c.back,
        hint: c.hint,
        source: body.materialId ? 'material' : 'ai_generated',
      }))
    );

    return NextResponse.json(
      { cards: docs.map((d) => ({ ...d.toObject(), id: String(d._id) })), count: docs.length },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
