'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FileText, Loader2, LogIn } from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '@/components/app-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label } from '@/components/ui/primitives';
import { ConfigBanner } from '@/components/status-banner';

function LoginFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { refreshUser, system } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Unable to sign in.');
        return;
      }
      await refreshUser();
      toast.success(`Welcome back, ${data.user.name}!`);
      router.push(params.get('next') || '/dashboard');
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f7fc] px-4 py-12">
      <div className="w-full max-w-md space-y-5">
        <Link href="/" className="flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1F2937] via-gold-500 to-gold-500 text-white shadow">
            <FileText className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold text-[#1F2937]">
            AccounTech <span className="text-gold-500">AI</span>
          </span>
        </Link>

        {!system.mongoConfigured && <ConfigBanner kind="db" />}

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Sign in to your account</CardTitle>
            <CardDescription>Access your reviewer library, AI Tutor history, quizzes, and study progress.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  placeholder="student@accountech.ph"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                Sign In
              </Button>
            </form>

            <div className="mt-5 rounded-lg bg-gold-50 border border-border/80 p-3 text-[11px] text-muted-foreground space-y-1">
              <div className="font-semibold text-[#1F2937]">Seeded Accounts (after running `npm run seed`):</div>
              <div>Student: <code>student@accountech.ph</code> / <code>ChangeMe!Student2026</code></div>
              <div>Admin: <code>admin@accountech.ph</code> / <code>ChangeMe!Admin2026</code></div>
            </div>

            <p className="mt-4 text-center text-xs text-muted-foreground">
              Don’t have an account?{' '}
              <Link href="/register" className="font-medium text-gold-500 hover:underline">
                Create student account
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f7fc]" />}>
      <LoginFormInner />
    </Suspense>
  );
}
