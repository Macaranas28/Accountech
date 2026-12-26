import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { getAuthSecret } from '@/lib/env';

export const SESSION_COOKIE_NAME = 'accountech_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type UserRole = 'student' | 'admin';

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  preferredLanguage?: 'en' | 'fil' | 'bilingual';
  academicYear?: string;
}

export class AuthError extends Error {
  status: number;
  code: string;
  constructor(message: string, status = 401, code = 'UNAUTHORIZED') {
    super(message);
    this.name = 'AuthError';
    this.status = status;
    this.code = code;
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    sub: payload.userId,
    email: payload.email,
    name: payload.name,
    role: payload.role,
    preferredLanguage: payload.preferredLanguage ?? 'bilingual',
    academicYear: payload.academicYear ?? '3rd Year BSA',
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getAuthSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret(), { algorithms: ['HS256'] });
    if (!payload.sub || !payload.email || !payload.role) return null;
    return {
      userId: String(payload.sub),
      email: String(payload.email),
      name: String(payload.name ?? ''),
      role: payload.role === 'admin' ? 'admin' : 'student',
      preferredLanguage:
        payload.preferredLanguage === 'en' || payload.preferredLanguage === 'fil'
          ? payload.preferredLanguage
          : 'bilingual',
      academicYear: payload.academicYear ? String(payload.academicYear) : undefined,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireAuth(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) {
    throw new AuthError('Authentication required. Please sign in to continue.', 401, 'UNAUTHORIZED');
  }
  return session;
}

export async function requireAdmin(): Promise<SessionPayload> {
  const session = await requireAuth();
  if (session.role !== 'admin') {
    throw new AuthError('Administrator privileges are required for this action.', 403, 'FORBIDDEN');
  }
  return session;
}
