import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { handleApiError, sanitizePlainText } from '@/lib/security';
import { PerformanceRecord, StudyPlan } from '@/models';
import { SEED_SUBJECTS } from '@/data/subjects';

const createPlanSchema = z.object({
  title: z.string().min(3).max(160),
  goal: z.string().min(3).max(500),
  examDate: z.string().optional(),
  subjects: z.array(z.string()).min(1),
  dailyAvailableMinutes: z.number().min(15).max(720).default(90),
  autoGenerate: z.boolean().default(true),
  tasks: z
    .array(
      z.object({
        title: z.string(),
        subjectSlug: z.string(),
        topicTitle: z.string(),
        scheduledDate: z.string(),
        durationMinutes: z.number().min(10).max(360).default(45),
        priority: z.enum(['low', 'medium', 'high']).default('medium'),
        reminderEnabled: z.boolean().default(true),
      })
    )
    .optional(),
});

export async function GET() {
  try {
    const session = await requireAuth();
    await connectDB();
    const plans = await StudyPlan.find({ userId: session.userId }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({
      plans: plans.map((p) => ({ ...p, id: String(p._id) })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = createPlanSchema.parse(await request.json());
    await connectDB();

    let tasks = (body.tasks ?? []).map((t) => ({
      ...t,
      scheduledDate: new Date(t.scheduledDate),
      completed: false,
    }));

    if (body.autoGenerate && tasks.length === 0) {
      // Prioritize weakest topics from PerformanceRecord first
      const perf = await PerformanceRecord.find({
        userId: session.userId,
        subjectSlug: { $in: body.subjects },
      })
        .sort({ masteryScore: 1 })
        .lean();

      const perfMap = new Map<string, number>();
      for (const p of perf) perfMap.set(p.subjectSlug, p.masteryScore);

      const orderedSubjects = [...body.subjects].sort(
        (a, b) => (perfMap.get(a) ?? 50) - (perfMap.get(b) ?? 50)
      );

      const examDate = body.examDate ? new Date(body.examDate) : new Date(Date.now() + 14 * 86400000);
      const daysUntil = Math.max(7, Math.min(28, Math.ceil((examDate.getTime() - Date.now()) / 86400000)));
      const sessionLen = Math.min(60, Math.max(25, Math.floor(body.dailyAvailableMinutes / 2)));

      const generatedTasks = [];
      for (let day = 0; day < Math.min(daysUntil, 14); day++) {
        const subjectSlug = orderedSubjects[day % orderedSubjects.length];
        const subject = SEED_SUBJECTS.find((s) => s.slug === subjectSlug);
        const mastery = perfMap.get(subjectSlug);
        const priority: 'low' | 'medium' | 'high' =
          mastery !== undefined && mastery < 65 ? 'high' : day % 3 === 0 ? 'high' : 'medium';

        const d = new Date();
        d.setDate(d.getDate() + day);

        generatedTasks.push({
          title:
            day % 2 === 0
              ? `Concept Review: ${subject?.shortTitle || subjectSlug}`
              : `Practice Quiz & Problems: ${subject?.shortTitle || subjectSlug}`,
          subjectSlug,
          topicTitle: subject?.title || subjectSlug,
          scheduledDate: d,
          durationMinutes: sessionLen,
          priority,
          completed: false,
          reminderEnabled: true,
          notes:
            mastery !== undefined && mastery < 65
              ? `Prioritized because current mastery is ${mastery}%.`
              : 'Scheduled for balanced CPALE/BSA retention.',
        });
      }
      tasks = generatedTasks;
    }

    const plan = await StudyPlan.create({
      userId: session.userId,
      title: sanitizePlainText(body.title, 160),
      goal: sanitizePlainText(body.goal, 500),
      examDate: body.examDate ? new Date(body.examDate) : undefined,
      subjects: body.subjects,
      dailyAvailableMinutes: body.dailyAvailableMinutes,
      tasks,
      generatedByAI: body.autoGenerate,
    });

    return NextResponse.json({ plan: { ...plan.toObject(), id: String(plan._id) } }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
