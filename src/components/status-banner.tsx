'use client';

import React from 'react';
import Link from 'next/link';
import { AlertTriangle, KeyRound, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ConfigBanner({
  kind,
  message,
}: {
  kind: 'ai' | 'db' | 'auth';
  message?: string;
}) {
  if (kind === 'auth') {
    return (
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-gold-200 bg-gold-50/70 p-4 text-sm text-[#1F2937]">
        <div className="flex items-start gap-3">
          <Lock className="h-5 w-5 text-gold-500 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold">Sign in to save your work</div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {message ||
                'Create a student account or sign in to upload reviewers, track quizzes, earn XP, and save AI tutoring conversations.'}
            </p>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button asChild size="sm">
            <Link href="/login">Sign In</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/register">Register</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (kind === 'ai') {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-950">
        <KeyRound className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed">
          <div className="font-semibold text-sm text-amber-900">OpenAI-Compatible API Key Not Configured</div>
          <p className="mt-1">
            {message ||
              'Live AI Tutor, Problem Solver explanations, Vision OCR, embeddings, and AI quiz/flashcard generation require OPENAI_API_KEY in .env.local. AccounTech AI never fakes AI responses.'}
          </p>
          <p className="mt-1 text-amber-800">
            All deterministic calculators, Accounting Workspace validators, built-in subject library, tutorials, and verified question bank quizzes remain fully functional.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-950">
      <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
      <div className="text-xs leading-relaxed">
        <div className="font-semibold text-sm text-amber-900">MongoDB Connection Required for Persistence</div>
        <p className="mt-1">
          {message ||
            'Configure MONGODB_URI in .env.local (local MongoDB or MongoDB Atlas) and run `npm run seed` to enable user accounts, private reviewer uploads, saved quizzes, flashcards, study plans, and analytics.'}
        </p>
      </div>
    </div>
  );
}
