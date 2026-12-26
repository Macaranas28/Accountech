import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { isMongoConfigured } from '@/lib/env';
import { requireAdmin } from '@/lib/auth';
import { handleApiError } from '@/lib/security';
import { slugify } from '@/lib/utils';
import { Subject, Tutorial } from '@/models';
import { SEED_TUTORIALS } from '@/data/tutorials';
import { z } from 'zod';

const createTutorialSchema = z.object({
  subjectSlug: z.string().min(2),
  title: z.string().min(3).max(200),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).default('intermediate'),
  estimatedMinutes: z.number().min(5).max(180).default(25),
  introduction: z.string().min(10),
  objectives: z.array(z.string()).default([]),
  explanation: z.array(z.string()).default([]),
  commonMistakes: z.array(z.string()).default([]),
  summary: z.array(z.string()).default([]),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const subjectSlug = searchParams.get('subject');

    if (isMongoConfigured()) {
      try {
        await connectDB();
        const filter: Record<string, unknown> = { isPublished: true };
        if (subjectSlug && subjectSlug !== 'all') filter.subjectSlug = subjectSlug;
        const tutorials = await Tutorial.find(filter).sort({ createdAt: 1 }).lean();
        if (tutorials.length > 0) {
          return NextResponse.json({
            source: 'database',
            tutorials: tutorials.map((t) => ({ ...t, id: String(t._id) })),
          });
        }
      } catch {
        // fallback below
      }
    }

    const filtered =
      subjectSlug && subjectSlug !== 'all'
        ? SEED_TUTORIALS.filter((t) => t.subjectSlug === subjectSlug)
        : SEED_TUTORIALS;
    return NextResponse.json({ source: 'built_in_static', tutorials: filtered });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = createTutorialSchema.parse(await request.json());
    await connectDB();
    const subject = await Subject.findOne({ slug: body.subjectSlug });
    if (!subject) {
      return NextResponse.json({ error: 'Subject not found.' }, { status: 404 });
    }
    const tutorial = await Tutorial.create({
      ...body,
      subjectId: subject._id,
      slug: slugify(body.title),
      isPublished: true,
    });
    return NextResponse.json({ tutorial }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
