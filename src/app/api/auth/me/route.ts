import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession, requireAuth, setSessionCookie, signSessionToken } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { getPublicSystemStatus } from '@/lib/env';
import { handleApiError, sanitizePlainText } from '@/lib/security';
import { User } from '@/models';

const updateProfileSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  academicYear: z.string().min(2).max(80).optional(),
  school: z.string().max(160).optional(),
  preferredLanguage: z.enum(['en', 'fil', 'bilingual']).optional(),
  dailyStudyMinutes: z.number().min(15).max(720).optional(),
  weeklyGoalMinutes: z.number().min(30).max(4200).optional(),
  gamificationEnabled: z.boolean().optional(),
  targetExamDate: z.string().optional().nullable(),
  hasCompletedOnboarding: z.boolean().optional(),
});

export async function GET() {
  try {
    const session = await getSession();
    const system = getPublicSystemStatus();
    if (!session) {
      return NextResponse.json({ user: null, system });
    }

    await connectDB();
    const user = await User.findById(session.userId).lean();
    if (!user) {
      return NextResponse.json({ user: null, system });
    }

    return NextResponse.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        academicYear: user.academicYear,
        school: user.school,
        preferredLanguage: user.preferredLanguage,
        dailyStudyMinutes: user.dailyStudyMinutes,
        weeklyGoalMinutes: user.weeklyGoalMinutes,
        gamificationEnabled: user.gamificationEnabled,
        targetExamDate: user.targetExamDate,
        hasCompletedOnboarding: user.hasCompletedOnboarding ?? false,
        xp: user.xp,
        streakDays: user.streakDays,
        longestStreak: user.longestStreak,
      },
      system,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await requireAuth();
    const body = updateProfileSchema.parse(await request.json());

    await connectDB();
    const update: Record<string, unknown> = {};
    if (body.name !== undefined) update.name = sanitizePlainText(body.name, 120);
    if (body.academicYear !== undefined) update.academicYear = sanitizePlainText(body.academicYear, 80);
    if (body.school !== undefined) update.school = sanitizePlainText(body.school, 160);
    if (body.preferredLanguage !== undefined) update.preferredLanguage = body.preferredLanguage;
    if (body.dailyStudyMinutes !== undefined) update.dailyStudyMinutes = body.dailyStudyMinutes;
    if (body.weeklyGoalMinutes !== undefined) update.weeklyGoalMinutes = body.weeklyGoalMinutes;
    if (body.gamificationEnabled !== undefined) update.gamificationEnabled = body.gamificationEnabled;
    if (body.hasCompletedOnboarding !== undefined) update.hasCompletedOnboarding = body.hasCompletedOnboarding;
    if (body.targetExamDate !== undefined) {
      update.targetExamDate = body.targetExamDate ? new Date(body.targetExamDate) : null;
    }

    const user = await User.findByIdAndUpdate(session.userId, { $set: update }, { new: true }).lean();
    if (!user) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    const token = await signSessionToken({
      userId: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
      preferredLanguage: user.preferredLanguage,
      academicYear: user.academicYear,
    });
    await setSessionCookie(token);

    return NextResponse.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        academicYear: user.academicYear,
        school: user.school,
        preferredLanguage: user.preferredLanguage,
        dailyStudyMinutes: user.dailyStudyMinutes,
        weeklyGoalMinutes: user.weeklyGoalMinutes,
        gamificationEnabled: user.gamificationEnabled,
        targetExamDate: user.targetExamDate,
        hasCompletedOnboarding: user.hasCompletedOnboarding ?? false,
        xp: user.xp,
        streakDays: user.streakDays,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
