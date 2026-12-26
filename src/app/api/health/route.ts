import { NextResponse } from 'next/server';
import { getPublicSystemStatus } from '@/lib/env';
import { connectDB } from '@/lib/db';

export async function GET() {
  const status = getPublicSystemStatus();
  let mongoReachable = false;

  if (status.mongoConfigured) {
    try {
      await connectDB();
      mongoReachable = true;
    } catch {
      mongoReachable = false;
    }
  }

  return NextResponse.json({
    ok: true,
    service: 'AccounTech AI',
    timestamp: new Date().toISOString(),
    ...status,
    mongoReachable,
  });
}
