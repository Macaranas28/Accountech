import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  FolderUp,
  ShieldCheck,
  Sparkles,
  Timer,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/primitives';

export default function HomePage() {
  const highlights = [
    {
      icon: Bot,
      title: 'Bilingual AI Personal Tutor',
      desc: '5 tutoring modes (Beginner to Exam Prep) in English, Filipino, or Bilingual with source citations.',
    },
    {
      icon: Sparkles,
      title: '10-Step Problem Solver',
      desc: 'Solves journal entries, bank recs, depreciation, CVP, partnerships, and tax problems with verification.',
    },
    {
      icon: FolderUp,
      title: 'Private Reviewer Library (RAG)',
      desc: 'Upload PDF, DOCX, PPTX, TXT, or images. Extracted into searchable chunks with page references.',
    },
    {
      icon: ClipboardCheck,
      title: 'Quiz Generator & Mock Boards',
      desc: '6 question formats, randomized exams, timers, auto-save, weak-topic drills, and detailed explanations.',
    },
    {
      icon: Calculator,
      title: '17 Deterministic Calculators',
      desc: 'Instant verified computations for Depreciation, FIFO, Weighted Average, Break-Even, Ratios, PV/FV, and more.',
    },
    {
      icon: BarChart3,
      title: 'Analytics & AI Study Coach',
      desc: 'Track subject mastery, study streaks, XP milestones, and personalized weak-topic recommendations.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fc] text-navy-900">
      {/* Top Nav */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-navy-900 via-royal-600 to-iris-600 text-white shadow-sm">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-navy-900">
                AccounTech <span className="text-royal-600">AI</span>
              </div>
            </div>
          </Link>
          <div className="flex items-center gap-2.5">
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard">Explore Platform</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/login">Sign In</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/register">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 25%, #3b73f6 0%, transparent 45%), radial-gradient(circle at 80% 75%, #7c3aed 0%, transparent 40%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-3xl space-y-6">
            <Badge variant="iris" className="bg-white/10 text-iris-100 border-white/20">
              Philippine Accountancy Edition · PFRS · PAS · TRAIN · CREATE · EOPT
            </Badge>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
              Your complete AI professor, reviewer, and problem solver for Accountancy.
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Master all 12 core Accountancy subjects, upload your personal reviewers with Retrieval-Augmented Generation, practice mock board examinations, validate journal entries, and track weak topics in one unified platform.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button asChild size="lg" className="bg-royal-600 hover:bg-royal-500">
                <Link href="/dashboard">
                  Open Learning Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/25 bg-white/5 text-white hover:bg-white/15"
              >
                <Link href="/calculators">
                  <Calculator className="h-4 w-4" />
                  Try Calculators
                </Link>
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> 12 Verified Subject Frameworks
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-royal-400" /> Private RAG Uploads & Prompt-Injection Defense
              </span>
              <span className="flex items-center gap-1.5">
                <Timer className="h-4 w-4 text-iris-300" /> Real-Time Mock Exam Engine
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-navy-900">Built for real Accountancy mastery</h2>
            <p className="text-sm text-slate-600 mt-1">
              Full-stack Next.js, MongoDB, Mongoose, RAG document pipeline, and deterministic accounting engines.
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
            <Link href="/subjects">
              <BookOpen className="h-4 w-4" />
              Browse 12 Subjects
            </Link>
          </Button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {highlights.map((h) => {
            const Icon = h.icon;
            return (
              <div
                key={h.title}
                className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-soft transition-all hover:shadow-elevated hover:-translate-y-0.5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-royal-50 text-royal-600 mb-3.5">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-navy-900">{h.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{h.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 text-xs text-slate-500">
          <span>© 2026 AccounTech AI — Educational Accountancy Platform</span>
          <span>Practice items are NOT official PRC/BOA CPA Licensure Examination questions.</span>
        </div>
      </footer>
    </div>
  );
}
