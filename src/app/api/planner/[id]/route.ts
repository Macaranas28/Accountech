import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { awardXPAndLogSession } from '@/lib/gamification';
import { AppError, handleApiError, isValidObjectId } from '@/lib/security';
import { StudyPlan } from '@/models';

const patchSchema = z.object({
  taskId: z.string().optional(),
  completed: z.boolean().optional(),
  reminderEnabled: z.boolean().optional(),
  addTask: z
    .object({
      title: z.string().min(2),
      subjectSlug: z.string(),
      topicTitle: z.string(),
      scheduledDate: z.string(),
      durationMinutes: z.number().min(10).max(360).default(45),
      priority: z.enum(['low', 'medium', 'high']).default('medium'),
    })
    .optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    if (!isValidObjectId(id)) throw new AppError('Invalid plan ID.', 400);

    const body = patchSchema.parse(await request.json());
    await connectDB();

    const plan = await StudyPlan.findOne({ _id: id, userId: session.userId });
    if (!plan) throw new AppError('Study plan not found.', 404);

    if (body.addTask) {
      plan.tasks.push({
        title: body.addTask.title,
        subjectSlug: body.addTask.subjectSlug,
        topicTitle: body.addTask.topicTitle,
        scheduledDate: new Date(body.addTask.scheduledDate),
        durationMinutes: body.addTask.durationMinutes,
        priority: body.addTask.priority,
        completed: false,
        reminderEnabled: true,
      });
    }

    if (body.taskId) {
      const task = plan.tasks.find((t) => String(t._id) === body.taskId);
      if (task) {
        const wasCompleted = task.completed;
        if (body.completed !== undefined) task.completed = body.completed;
        if (body.reminderEnabled !== undefined) task.reminderEnabled = body.reminderEnabled;

        if (!wasCompleted && task.completed) {
          await awardXPAndLogSession({
            userId: session.userId,
            subjectSlug: task.subjectSlug,
            activityType: 'reading',
            topicTitle: task.topicTitle,
            durationMinutes: task.durationMinutes,
            xpEarned: 25,
          });
        }
      }
    }

    await plan.save();
    return NextResponse.json({ plan: { ...plan.toObject(), id: String(plan._id) } });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    if (!isValidObjectId(id)) throw new AppError('Invalid plan ID.', 400);

    await connectDB();
    await StudyPlan.findOneAndDelete({ _id: id, userId: session.userId });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
