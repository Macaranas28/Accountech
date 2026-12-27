'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  FolderKanban,
  LayoutDashboard,
  Layers,
  Sparkles,
  X,
  type LucideIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '@/components/app-provider';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export const ONBOARDING_REOPEN_EVENT = 'accountech:onboarding-reopen';

interface OnboardingStep {
  icon: LucideIcon;
  title: string;
  description: string;
  hint: string;
}

const STEPS: OnboardingStep[] = [
  {
    icon: LayoutDashboard,
    title: 'Dashboard',
    description: 'Your learning home base.',
    hint: 'See your overall progress, study streak, weekly activity, AI Study Coach tips, and quick shortcuts to every tool.',
  },
  {
    icon: BookOpen,
    title: 'My Subjects',
    description: 'Where you study accountancy subjects.',
    hint: 'Browse and search subjects, filter by category, and open any subject to read chapters, topics, formulas, worked examples, and practice exercises.',
  },
  {
    icon: Bot,
    title: 'AI Personal Tutor',
    description: 'Where you ask accounting questions.',
    hint: 'Chat with your tutor, pick Beginner or Advanced mode, choose English / Filipino / Bilingual, and read clear step-by-step explanations.',
  },
  {
    icon: Sparkles,
    title: 'Accounting Problem Solver',
    description: 'Where you solve accounting problems.',
    hint: 'Type a problem or upload a document/image, pick the subject and problem type, then get an organized, step-by-step solution.',
  },
  {
    icon: FolderKanban,
    title: 'Reviewer Library',
    description: 'Where you upload reviewers and notes.',
    hint: 'Upload PDF, Word, or image reviewers. They are organized by subject and chapter, and become searchable AI study material.',
  },
  {
    icon: ClipboardCheck,
    title: 'Quizzes & Mock Exams',
    description: 'Where you practice and test yourself.',
    hint: 'Choose a subject, difficulty, and number of questions, then take a timed quiz. You get instant scores and explanations.',
  },
  {
    icon: Layers,
    title: 'Flashcards',
    description: 'Where you memorize key concepts.',
    hint: 'Flip through flashcards, mark what you know, and review due cards. Great for memorizing standards, formulas, and definitions.',
  },
  {
    icon: CalendarDays,
    title: 'Study Planner',
    description: 'Where you organize your study schedule.',
    hint: 'Plan study sessions, set daily and weekly goals, and track tasks so you stay on track for your target exam date.',
  },
];

export function OnboardingGuide() {
  const { user, loading, refreshUser } = useApp();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  // Auto-open for a signed-in student who hasn't finished onboarding yet.
  useEffect(() => {
    if (loading) return;
    if (user && user.hasCompletedOnboarding === false) {
      setStep(0);
      setOpen(true);
    }
  }, [loading, user]);

  // Allow other pages (e.g. Settings) to re-open the guide on demand.
  useEffect(() => {
    const handler = () => {
      setStep(0);
      setOpen(true);
    };
    window.addEventListener(ONBOARDING_REOPEN_EVENT, handler);
    return () => window.removeEventListener(ONBOARDING_REOPEN_EVENT, handler);
  }, []);

  const persistCompletion = useCallback(async () => {
    if (!user) return;
    try {
      setSaving(true);
      await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hasCompletedOnboarding: true }),
      });
      await refreshUser();
    } catch {
      // Non-blocking: the guide simply reappears next session if saving fails.
    } finally {
      setSaving(false);
    }
  }, [user, refreshUser]);

  const handleFinish = useCallback(async () => {
    setOpen(false);
    if (user?.hasCompletedOnboarding === false) {
      await persistCompletion();
      toast.success('You are all set! Welcome to AccounTech AI.');
    }
  }, [user, persistCompletion]);

  const handleSkip = useCallback(async () => {
    setOpen(false);
    if (user?.hasCompletedOnboarding === false) {
      await persistCompletion();
    }
  }, [user, persistCompletion]);

  if (!open) return null;

  const current = STEPS[step];
  const Icon = current.icon;
  const isLast = step === STEPS.length - 1;
  const progress = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#111827]/60 backdrop-blur-sm" onClick={handleSkip} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="AccounTech AI welcome guide"
        className="relative w-full max-w-lg animate-fade-in rounded-2xl border border-gold-100 bg-white p-6 shadow-elevated"
      >
        <button
          type="button"
          onClick={handleSkip}
          aria-label="Close guide"
          className="absolute right-4 top-4 rounded-lg p-1 text-muted-foreground hover:bg-gold-50 hover:text-gold-700"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-800">
            Welcome Guide
          </span>
          <span className="text-[11px] text-muted-foreground">
            Step {step + 1} of {STEPS.length}
          </span>
        </div>

        {/* Progress dots */}
        <div className="mt-4 flex items-center gap-1.5">
          {STEPS.map((s, i) => (
            <button
              key={s.title}
              type="button"
              aria-label={`Go to step ${i + 1}: ${s.title}`}
              onClick={() => setStep(i)}
              className={cn(
                'h-1.5 flex-1 rounded-full transition-colors',
                i <= step ? 'bg-primary' : 'bg-gold-100'
              )}
            />
          ))}
        </div>

        <div className="mt-6 flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-gold-700">
            <Icon className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-foreground">{current.title}</h2>
            <p className="text-xs font-medium text-gold-700">{current.description}</p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{current.hint}</p>
          </div>
        </div>

        <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-gold-100">
          <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>

        <div className="mt-6 flex items-center justify-between gap-2">
          <Button variant="ghost" size="sm" onClick={handleSkip} disabled={saving}>
            Skip guide
          </Button>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </Button>
            {isLast ? (
              <Button size="sm" onClick={handleFinish} disabled={saving}>
                Finish
              </Button>
            ) : (
              <Button size="sm" onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}>
                Next <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
