import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { getPublicSystemStatus } from '@/lib/env';
import { logAuditEvent } from '@/lib/gamification';
import { AppError, handleApiError, isValidObjectId } from '@/lib/security';
import {
  AIConversation,
  AuditLog,
  QuizAttempt,
  Subject,
  Topic,
  Tutorial,
  UploadedMaterial,
  User,
} from '@/models';

const adminPatchSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('toggle_user_active'), userId: z.string(), isActive: z.boolean() }),
  z.object({ action: z.literal('flag_material'), materialId: z.string(), isFlagged: z.boolean(), note: z.string().optional() }),
]);

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();

    const [
      userCount,
      subjectCount,
      topicCount,
      tutorialCount,
      materialCount,
      attemptCount,
      tokenAgg,
      users,
      materials,
      auditLogs,
    ] = await Promise.all([
      User.countDocuments(),
      Subject.countDocuments(),
      Topic.countDocuments(),
      Tutorial.countDocuments(),
      UploadedMaterial.countDocuments(),
      QuizAttempt.countDocuments(),
      AIConversation.aggregate([
        { $group: { _id: null, totalTokens: { $sum: '$totalTokensUsed' }, conversations: { $sum: 1 } } },
      ]),
      User.find().select('name email role academicYear xp streakDays isActive createdAt').sort({ createdAt: -1 }).limit(50).lean(),
      UploadedMaterial.find()
        .select('title fileExtension fileSizeBytes subjectSlug status isFlagged moderationNote userId createdAt')
        .sort({ createdAt: -1 })
        .limit(30)
        .lean(),
      AuditLog.find().sort({ createdAt: -1 }).limit(40).lean(),
    ]);

    return NextResponse.json({
      stats: {
        users: userCount,
        subjects: subjectCount,
        topics: topicCount,
        tutorials: tutorialCount,
        materials: materialCount,
        quizAttempts: attemptCount,
        aiConversations: tokenAgg[0]?.conversations ?? 0,
        aiTokensUsed: tokenAgg[0]?.totalTokens ?? 0,
      },
      system: getPublicSystemStatus(),
      users: users.map((u) => ({ ...u, id: String(u._id) })),
      materials: materials.map((m) => ({ ...m, id: String(m._id) })),
      auditLogs: auditLogs.map((l) => ({ ...l, id: String(l._id) })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = adminPatchSchema.parse(await request.json());
    await connectDB();

    if (body.action === 'toggle_user_active') {
      if (!isValidObjectId(body.userId)) throw new AppError('Invalid user ID.', 400);
      await User.findByIdAndUpdate(body.userId, { $set: { isActive: body.isActive } });
      await logAuditEvent({
        actorId: admin.userId,
        actorEmail: admin.email,
        action: 'ADMIN_USER_STATUS',
        resource: 'User',
        resourceId: body.userId,
        metadata: { isActive: body.isActive },
      });
      return NextResponse.json({ ok: true });
    }

    if (body.action === 'flag_material') {
      if (!isValidObjectId(body.materialId)) throw new AppError('Invalid material ID.', 400);
      await UploadedMaterial.findByIdAndUpdate(body.materialId, {
        $set: { isFlagged: body.isFlagged, moderationNote: body.note || '' },
      });
      await logAuditEvent({
        actorId: admin.userId,
        actorEmail: admin.email,
        action: 'ADMIN_MATERIAL_MODERATION',
        resource: 'UploadedMaterial',
        resourceId: body.materialId,
        metadata: { isFlagged: body.isFlagged },
      });
      return NextResponse.json({ ok: true });
    }

    throw new AppError('Unsupported admin action.', 400);
  } catch (error) {
    return handleApiError(error);
  }
}
