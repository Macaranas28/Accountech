import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { isMongoConfigured } from '@/lib/env';
import { AppError, handleApiError } from '@/lib/security';
import { Subject, Topic, Tutorial } from '@/models';
import { SEED_SUBJECTS } from '@/data/subjects';
import { SEED_TOPICS } from '@/data/topics';
import { SEED_TUTORIALS } from '@/data/tutorials';

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    if (isMongoConfigured()) {
      try {
        await connectDB();
        const subject = await Subject.findOne({ slug }).lean();
        if (subject) {
          const [topics, tutorials] = await Promise.all([
            Topic.find({ subjectSlug: slug, isPublished: true }).sort({ chapterNumber: 1 }).lean(),
            Tutorial.find({ subjectSlug: slug, isPublished: true }).select('-completedBy').lean(),
          ]);
          return NextResponse.json({ source: 'database', subject, topics, tutorials });
        }
      } catch {
        // Fallback below
      }
    }

    const fallbackSubject = SEED_SUBJECTS.find((s) => s.slug === slug);
    if (!fallbackSubject) {
      throw new AppError('Subject not found.', 404, 'NOT_FOUND');
    }
    return NextResponse.json({
      source: 'built_in_static',
      subject: fallbackSubject,
      topics: SEED_TOPICS.filter((t) => t.subjectSlug === slug),
      tutorials: SEED_TUTORIALS.filter((t) => t.subjectSlug === slug),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
