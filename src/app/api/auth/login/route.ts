import { NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { setSessionCookie, signSessionToken, verifyPassword } from '@/lib/auth';
import { AppError, enforceRateLimit, getClientIdentifier, handleApiError } from '@/lib/security';
import { logAuditEvent } from '@/lib/gamification';
import { User } from '@/models';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    enforceRateLimit(getClientIdentifier(request), 'general');
    const body = loginSchema.parse(await request.json());

    await connectDB();
    const user = await User.findOne({ email: body.email.toLowerCase().trim() }).select('+passwordHash');
    if (!user || !user.isActive) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    const valid = await verifyPassword(body.password, user.passwordHash);
    if (!valid) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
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

    await logAuditEvent({
      actorId: String(user._id),
      actorEmail: user.email,
      action: 'AUTH_LOGIN',
      resource: 'User',
      resourceId: String(user._id),
    });

    return NextResponse.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        academicYear: user.academicYear,
        school: user.school,
        preferredLanguage: user.preferredLanguage,
        xp: user.xp,
        streakDays: user.streakDays,
        gamificationEnabled: user.gamificationEnabled,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
