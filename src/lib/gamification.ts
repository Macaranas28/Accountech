import { Types } from 'mongoose';
import { Achievement, AuditLog, Notification, StudySession, User } from '@/models';

export const BADGE_CATALOG = [
  {
    code: 'first_session',
    title: 'First Ledger Entry',
    description: 'Completed your first study activity on AccounTech AI.',
    icon: 'BookCheck',
    xpBonus: 50,
  },
  {
    code: 'quiz_ace',
    title: 'Audit-Ready Accuracy',
    description: 'Scored 85% or higher on a practice quiz or mock exam.',
    icon: 'Trophy',
    xpBonus: 100,
  },
  {
    code: 'streak_7',
    title: 'Consistent Reviewer',
    description: 'Maintained a 7-day learning streak.',
    icon: 'Flame',
    xpBonus: 150,
  },
  {
    code: 'material_uploader',
    title: 'Organized Scholar',
    description: 'Uploaded your first reviewer into your private library.',
    icon: 'FolderUp',
    xpBonus: 60,
  },
  {
    code: 'xp_500',
    title: 'Rising Accountant',
    description: 'Accumulated 500+ total XP.',
    icon: 'Award',
    xpBonus: 120,
  },
] as const;

export async function awardXPAndLogSession(params: {
  userId: string;
  subjectSlug: string;
  activityType: 'tutorial' | 'quiz' | 'mock_exam' | 'tutor' | 'solver' | 'flashcards' | 'workspace' | 'reading';
  topicTitle?: string;
  durationMinutes: number;
  xpEarned: number;
  notes?: string;
  unlockBadgeCodes?: string[];
}) {
  const user = await User.findById(params.userId);
  if (!user) return;

  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const lastStr = user.lastStudyDate ? user.lastStudyDate.toISOString().slice(0, 10) : null;

  if (lastStr !== todayStr) {
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);
    user.streakDays = lastStr === yesterdayStr ? user.streakDays + 1 : 1;
    user.longestStreak = Math.max(user.longestStreak, user.streakDays);
    user.lastStudyDate = now;
  }

  user.xp += Math.max(0, Math.round(params.xpEarned));
  await user.save();

  await StudySession.create({
    userId: new Types.ObjectId(params.userId),
    subjectSlug: params.subjectSlug || 'general',
    activityType: params.activityType,
    topicTitle: params.topicTitle,
    durationMinutes: Math.max(1, Math.min(720, Math.round(params.durationMinutes))),
    xpEarned: Math.max(0, Math.round(params.xpEarned)),
    notes: params.notes,
    startedAt: now,
  });

  const candidateCodes = new Set<string>(['first_session', ...(params.unlockBadgeCodes ?? [])]);
  if (user.streakDays >= 7) candidateCodes.add('streak_7');
  if (user.xp >= 500) candidateCodes.add('xp_500');

  for (const code of candidateCodes) {
    const def = BADGE_CATALOG.find((b) => b.code === code);
    if (!def) continue;
    const exists = await Achievement.findOne({ userId: user._id, code });
    if (!exists) {
      await Achievement.create({
        userId: user._id,
        code: def.code,
        title: def.title,
        description: def.description,
        icon: def.icon,
        xpBonus: def.xpBonus,
      });
      user.xp += def.xpBonus;
      await user.save();
      await Notification.create({
        userId: user._id,
        title: `Badge Unlocked: ${def.title}`,
        message: `${def.description} (+${def.xpBonus} XP)`,
        type: 'achievement',
        href: '/analytics',
      });
    }
  }
}

export async function logAuditEvent(params: {
  actorId?: string;
  actorEmail?: string;
  action: string;
  resource: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
}) {
  try {
    await AuditLog.create({
      actorId: params.actorId && Types.ObjectId.isValid(params.actorId) ? new Types.ObjectId(params.actorId) : undefined,
      actorEmail: params.actorEmail,
      action: params.action,
      resource: params.resource,
      resourceId: params.resourceId,
      metadata: params.metadata,
      ipAddress: params.ipAddress,
    });
  } catch {
    // Non-blocking audit log
  }
}
