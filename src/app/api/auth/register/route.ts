import { NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { hashPassword, setSessionCookie, signSessionToken } from '@/lib/auth';
import { AppError, enforceRateLimit, getClientIdentifier, handleApiError, sanitizePlainText } from '@/lib/security';
import { logAuditEvent } from '@/lib/gamification';
import { Notification, User } from '@/models';

const registerSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(180),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
  academicYear: z.string().min(2).max(80).optional(),
  school: z.string().max(160).optional(),
  preferredLanguage: z.enum(['en', 'fil', 'bilingual']).optional(),
});

export async function POST(request: Request) {
  try {
    enforceRateLimit(getClientIdentifier(request), 'general');
    const body = registerSchema.parse(await request.json());

    await connectDB();
    const email = body.email.toLowerCase().trim();
    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409, 'EMAIL_EXISTS');
    }

    const passwordHash = await hashPassword(body.password);
    const user = await User.create({
      name: sanitizePlainText(body.name, 120),
      email,
      passwordHash,
      role: 'student',
      academicYear: sanitizePlainText(body.academicYear || '3rd Year BSA', 80),
      school: body.school ? sanitizePlainText(body.school, 160) : undefined,
      preferredLanguage: body.preferredLanguage ?? 'bilingual',
    });

    await Notification.create({
      userId: user._id,
      title: 'Welcome to AccounTech AI!',
      message: 'Start by exploring your 12 Accountancy subjects or uploading your first reviewer PDF.',
      type: 'system',
      href: '/subjects',
    });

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
      action: 'AUTH_REGISTER',
      resource: 'User',
      resourceId: String(user._id),
    });

    return NextResponse.json(
      {
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
          academicYear: user.academicYear,
          preferredLanguage: user.preferredLanguage,
          xp: user.xp,
          streakDays: user.streakDays,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
