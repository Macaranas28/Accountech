import { NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { isMongoConfigured } from '@/lib/env';
import { requireAdmin } from '@/lib/auth';
import { handleApiError } from '@/lib/security';
import { slugify } from '@/lib/utils';
import { Subject, Topic } from '@/models';
import { SEED_SUBJECTS } from '@/data/subjects';
import { SEED_TOPICS } from '@/data/topics';

const createSubjectSchema = z.object({
  code: z.string().min(2).max(16),
  title: z.string().min(3).max(160),
  shortTitle: z.string().min(2).max(40),
  category: z.enum(['FAR', 'AFAR', 'MAS', 'AUD', 'TAX', 'RFBT', 'AIS', 'CORE']),
  description: z.string().min(10).max(1000),
  cpaleWeight: z.string().optional(),
  standards: z.array(z.string()).optional(),
});

export async function GET() {
  try {
    if (isMongoConfigured()) {
      try {
        await connectDB();
        const subjects = await Subject.find({ isPublished: true }).sort({ order: 1 }).lean();
        if (subjects.length > 0) {
          const topicCounts = await Topic.aggregate([
            { $group: { _id: '$subjectSlug', count: { $sum: 1 } } },
          ]);
          const countMap = new Map(topicCounts.map((t: { _id: string; count: number }) => [t._id, t.count]));
          return NextResponse.json({
            source: 'database',
            subjects: subjects.map((s) => ({
              ...s,
              id: String(s._id),
              topicCount: countMap.get(s.slug) ?? 0,
            })),
          });
        }
      } catch {
        // Fallback to verified built-in curriculum definitions if DB is not seeded/reachable yet
      }
    }

    return NextResponse.json({
      source: 'built_in_static',
      subjects: SEED_SUBJECTS.map((s) => ({
        ...s,
        id: s.slug,
        topicCount: SEED_TOPICS.filter((t) => t.subjectSlug === s.slug).length,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = createSubjectSchema.parse(await request.json());
    await connectDB();
    const slug = slugify(body.title);
    const subject = await Subject.create({
      ...body,
      code: body.code.toUpperCase(),
      slug,
      standards: body.standards ?? [],
      references: [],
      formulas: [],
      order: 99,
      isPublished: true,
    });
    return NextResponse.json({ subject }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
