import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { isAIConfigured, isMongoConfigured } from '@/lib/env';
import { AIConfigError, runTutorChat } from '@/lib/ai-service';
import { retrieveKnowledgeContext } from '@/lib/knowledge-retrieval';
import { awardXPAndLogSession } from '@/lib/gamification';
import { enforceRateLimit, getClientIdentifier, handleApiError, isValidObjectId, sanitizePlainText } from '@/lib/security';
import { AIConversation } from '@/models';

const chatSchema = z.object({
  conversationId: z.string().optional(),
  message: z.string().min(1).max(6000),
  tutorMode: z.enum(['beginner', 'intermediate', 'advanced', 'exam_prep', 'step_by_step']).default('intermediate'),
  language: z.enum(['en', 'fil', 'bilingual']).default('bilingual'),
  sourceMode: z.enum(['built_in', 'my_materials', 'combined']).default('combined'),
  subjectSlug: z.string().optional(),
  materialIds: z.array(z.string()).optional(),
  tutorialContext: z.string().max(2500).optional(),
  kind: z.enum(['tutor', 'tutorial_helper']).default('tutor'),
});

export async function GET() {
  try {
    const session = await requireAuth();
    await connectDB();
    const conversations = await AIConversation.find({
      userId: session.userId,
      kind: { $in: ['tutor', 'tutorial_helper'] },
    })
      .select('title tutorMode language sourceMode subjectSlug totalTokensUsed updatedAt messages')
      .sort({ updatedAt: -1 })
      .limit(30)
      .lean();

    return NextResponse.json({
      aiConfigured: isAIConfigured(),
      conversations: conversations.map((c) => ({
        id: String(c._id),
        title: c.title,
        tutorMode: c.tutorMode,
        language: c.language,
        sourceMode: c.sourceMode,
        subjectSlug: c.subjectSlug,
        messageCount: c.messages.length,
        updatedAt: c.updatedAt,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    enforceRateLimit(getClientIdentifier(request, session.userId), 'ai');
    const body = chatSchema.parse(await request.json());

    if (!isAIConfigured()) {
      const err = new AIConfigError();
      return NextResponse.json({ error: err.message, code: err.code, aiConfigured: false }, { status: 503 });
    }

    const userMsg = sanitizePlainText(body.message, 6000);
    const retrievedChunks = await retrieveKnowledgeContext({
      query: userMsg,
      userId: session.userId,
      sourceMode: body.sourceMode,
      subjectSlug: body.subjectSlug,
      materialIds: body.materialIds,
      topK: 5,
    });

    let convoDoc = null;
    if (isMongoConfigured()) {
      await connectDB();
      if (body.conversationId && isValidObjectId(body.conversationId)) {
        convoDoc = await AIConversation.findOne({ _id: body.conversationId, userId: session.userId });
      }
      if (!convoDoc) {
        convoDoc = await AIConversation.create({
          userId: session.userId,
          title: userMsg.slice(0, 72),
          kind: body.kind,
          tutorMode: body.tutorMode,
          language: body.language,
          sourceMode: body.sourceMode,
          subjectSlug: body.subjectSlug,
          materialIds: (body.materialIds ?? []).filter(isValidObjectId),
          messages: [],
        });
      }
    }

    const history = [
      ...(convoDoc ? convoDoc.messages.map((m) => ({ role: m.role, content: m.content })) : []),
      { role: 'user' as const, content: userMsg },
    ];

    const result = await runTutorChat({
      messages: history,
      tutorMode: body.tutorMode,
      language: body.language,
      sourceMode: body.sourceMode,
      retrievedChunks,
      tutorialContext: body.tutorialContext,
    });

    if (convoDoc) {
      convoDoc.messages.push({ role: 'user', content: userMsg, mode: body.tutorMode, createdAt: new Date() });
      convoDoc.messages.push({
        role: 'assistant',
        content: result.reply,
        citations: result.citations,
        mode: body.tutorMode,
        tokensUsed: result.tokensUsed,
        createdAt: new Date(),
      });
      convoDoc.tutorMode = body.tutorMode;
      convoDoc.language = body.language;
      convoDoc.sourceMode = body.sourceMode;
      convoDoc.totalTokensUsed += result.tokensUsed;
      await convoDoc.save();

      await awardXPAndLogSession({
        userId: session.userId,
        subjectSlug: body.subjectSlug || 'general',
        activityType: 'tutor',
        topicTitle: convoDoc.title,
        durationMinutes: 5,
        xpEarned: 15,
      });
    }

    return NextResponse.json({
      conversationId: convoDoc ? String(convoDoc._id) : null,
      reply: result.reply,
      citations: result.citations,
      tokensUsed: result.tokensUsed,
      retrievedCount: retrievedChunks.length,
    });
  } catch (error) {
    if (error instanceof AIConfigError) {
      return NextResponse.json({ error: error.message, code: error.code, aiConfigured: false }, { status: 503 });
    }
    return handleApiError(error);
  }
}
