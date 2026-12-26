import { NextResponse } from 'next/server';
import { Types } from 'mongoose';
import { connectDB } from '@/lib/db';
import { getSession, requireAuth } from '@/lib/auth';
import { isMongoConfigured } from '@/lib/env';
import { awardXPAndLogSession } from '@/lib/gamification';
import { AppError, handleApiError } from '@/lib/security';
import { Tutorial } from '@/models';
import { SEED_TUTORIALS } from '@/data/tutorials';

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const session = await getSession();

    if (isMongoConfigured()) {
      try {
        await connectDB();
        const tutorial = await Tutorial.findOne({ slug }).lean();
        if (tutorial) {
          const completed = session
            ? tutorial.completedBy.some((id) => String(id) === session.userId)
            : false;
          return NextResponse.json({
            source: 'database',
            tutorial: { ...tutorial, completed },
          });
        }
      } catch {
        // fallback below
      }
    }

    const fallback = SEED_TUTORIALS.find((t) => t.slug === slug);
    if (!fallback) throw new AppError('Tutorial not found.', 404, 'NOT_FOUND');
    return NextResponse.json({ source: 'built_in_static', tutorial: { ...fallback, completed: false } });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await requireAuth();
    const { slug } = await context.params;
    await connectDB();

    const tutorial = await Tutorial.findOne({ slug });
    if (!tutorial) throw new AppError('Tutorial not found.', 404, 'NOT_FOUND');

    const already = tutorial.completedBy.some((id) => String(id) === session.userId);
    if (!already) {
      tutorial.completedBy.push(new Types.ObjectId(session.userId));
      await tutorial.save();
      await awardXPAndLogSession({
        userId: session.userId,
        subjectSlug: tutorial.subjectSlug,
        activityType: 'tutorial',
        topicTitle: tutorial.title,
        durationMinutes: tutorial.estimatedMinutes || 25,
        xpEarned: 60,
        notes: `Completed tutorial: ${tutorial.title}`,
      });
    }

    return NextResponse.json({ ok: true, alreadyCompleted: already, xpAwarded: already ? 0 : 60 });
  } catch (error) {
    return handleApiError(error);
  }
}
