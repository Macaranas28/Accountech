'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FileText, Loader2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '@/components/app-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label } from '@/components/ui/primitives';
import { ConfigBanner } from '@/components/status-banner';

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser, system } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [academicYear, setAcademicYear] = useState('3rd Year BSA');
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'fil' | 'bilingual'>('bilingual');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, academicYear, preferredLanguage }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Registration failed.');
        return;
      }
      await refreshUser();
      toast.success('Account created! Welcome to AccounTech AI.');
      router.push('/dashboard');
    } catch {
      toast.error('Network error.');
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
            <CardTitle className="text-lg">Create your student account</CardTitle>
            <CardDescription>Start mastering Philippine & international Accountancy with AI.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  required
                  placeholder="Juan Dela Cruz"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  placeholder="juan@university.edu.ph"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password (min 8 characters)</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  minLength={8}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="year">Academic Year</Label>
                  <select
                    id="year"
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="flex h-9.5 w-full rounded-lg border border-border bg-white px-2.5 text-xs text-[#1F2937]"
                  >
                    <option>1st Year BSA</option>
                    <option>2nd Year BSA</option>
                    <option>3rd Year BSA</option>
                    <option>4th Year BSA</option>
                    <option>CPALE Reviewee</option>
                    <option>International Track</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lang">Tutor Language</Label>
                  <select
                    id="lang"
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value as 'en' | 'fil' | 'bilingual')}
                    className="flex h-9.5 w-full rounded-lg border border-border bg-white px-2.5 text-xs text-[#1F2937]"
                  >
                    <option value="bilingual">English + Filipino</option>
                    <option value="en">English Only</option>
                    <option value="fil">Filipino / Taglish</option>
                  </select>
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                Create Account
              </Button>
            </form>
            <p className="mt-4 text-center text-xs text-muted-foreground">
              Already registered?{' '}
              <Link href="/login" className="font-medium text-gold-500 hover:underline">
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
