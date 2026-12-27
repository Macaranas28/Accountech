'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ClipboardCheck, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/app-shell';
import { useApp } from '@/components/app-provider';
import { ConfigBanner } from '@/components/status-banner';
import { AssessmentRunner, type ActiveQuizSession } from '@/components/assessment-runner';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, Label } from '@/components/ui/primitives';
import { SEED_SUBJECTS } from '@/data/subjects';

const PRESETS = [
  { id: 'quick_review', label: 'Quick Review', count: 5, mins: 10 },
  { id: 'chapter_quiz', label: 'Chapter Quiz', count: 10, mins: 20 },
  { id: 'comprehensive_exam', label: 'Comprehensive Exam', count: 15, mins: 30 },
  { id: 'difficult_problems', label: 'Difficult Problems', count: 8, mins: 25, diff: 'hard' },
  { id: 'final_exam', label: 'Final Exam Practice', count: 20, mins: 40 },
  { id: 'weak_topics', label: 'Weak Topics Drill', count: 8, mins: 15 },
];

function QuizzesInner() {
  const { user, system } = useApp();
  const params = useSearchParams();
  const [active, setActive] = useState<ActiveQuizSession | null>(null);
  const [subjectSlug, setSubjectSlug] = useState(params.get('subject') || 'all');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard' | 'mixed'>('mixed');
  const [preset, setPreset] = useState('chapter_quiz');
  const [count, setCount] = useState(10);
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [sourceMode, setSourceMode] = useState<'built_in' | 'my_materials' | 'combined'>('built_in');
  const [useAI, setUseAI] = useState(false);
  const [formats, setFormats] = useState<string[]>(['multiple_choice', 'computational', 'true_false', 'situational']);
  const [generating, setGenerating] = useState(false);
  const [history, setHistory] = useState<Array<{ id: string; percentage: number; score: number; totalQuestions: number; status: string; submittedAt?: string }>>([]);

  const loadHistory = useCallback(async () => {
    if (!user) return;
    const res = await fetch('/api/quizzes?kind=quiz');
    if (res.ok) {
      const d = await res.json();
      setHistory(d.attempts || []);
    }
  }, [user]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const toggleFormat = (f: string) => {
    setFormats((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));
  };

  const handleGenerate = async () => {
    if (!user) {
      toast.error('Please sign in to generate and track quizzes.');
      return;
    }
    setGenerating(true);
    try {
      const res = await fetch('/api/quizzes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'quiz',
          preset,
          subjectSlugs: subjectSlug === 'all' ? [] : [subjectSlug],
          difficulty,
          formats: formats.length > 0 ? formats : ['multiple_choice'],
          count,
          durationMinutes,
          sourceMode,
          useAI,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to generate quiz.');
        return;
      }
      setActive({ quiz: data.quiz, attemptId: data.attemptId });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6 animate-fade-in">
        {!active ? (
          <>
            <div>
              <h1 className="text-2xl font-bold text-[#1F2937]">AI Quiz Generator</h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Randomized questions, shuffled options, countdown timer, auto-save, instant explanations, and weak-topic targeting.
              </p>
            </div>

            {!user && <ConfigBanner kind="auth" />}

            <div className="grid gap-5 lg:grid-cols-3">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-base">Configure Your Quiz</CardTitle>
                  <CardDescription>Choose a preset or customize subjects, difficulty, source, and question types</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {PRESETS.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setPreset(p.id);
                          setCount(p.count);
                          setDurationMinutes(p.mins);
                          if (p.diff) setDifficulty(p.diff as 'hard');
                        }}
                        className={`rounded-xl border p-2.5 text-left text-xs transition-all ${
                          preset === p.id
                            ? 'border-gold-500 bg-gold-50 text-gold-700 font-semibold'
                            : 'border-border hover:bg-gold-50 text-[#1F2937]'
                        }`}
                      >
                        <div>{p.label}</div>
                        <div className="text-[10px] text-muted-foreground font-normal mt-0.5">{p.count} items · {p.mins}m</div>
                      </button>
                    ))}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label>Subject</Label>
                      <select
                        value={subjectSlug}
                        onChange={(e) => setSubjectSlug(e.target.value)}
                        className="flex h-9.5 w-full rounded-lg border border-border bg-white px-2.5 text-xs"
                      >
                        <option value="all">All Subjects (Mixed)</option>
                        {SEED_SUBJECTS.map((s) => (
                          <option key={s.slug} value={s.slug}>{s.title}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <Label>Difficulty</Label>
                      <select
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
                        className="flex h-9.5 w-full rounded-lg border border-border bg-white px-2.5 text-xs"
                      >
                        <option value="mixed">Mixed Difficulty</option>
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard / CPALE Level</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <Label>Number of Questions</Label>
                      <input
                        type="number"
                        min={1}
                        max={40}
                        value={count}
                        onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 5))}
                        className="flex h-9.5 w-full rounded-lg border border-border px-3 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Source Material</Label>
                      <select
                        value={sourceMode}
                        onChange={(e) => setSourceMode(e.target.value as typeof sourceMode)}
                        className="flex h-9.5 w-full rounded-lg border border-border bg-white px-2.5 text-xs"
                      >
                        <option value="built_in">Built-in Verified Bank</option>
                        <option value="my_materials">My Uploaded Materials (AI)</option>
                        <option value="combined">Combined Knowledge</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Question Formats</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        ['multiple_choice', 'Multiple Choice'],
                        ['true_false', 'True / False'],
                        ['identification', 'Identification'],
                        ['computational', 'Computational'],
                        ['situational', 'Situational Analysis'],
                        ['problem_solving', 'Problem Solving'],
                      ].map(([id, label]) => (
                        <button
                          key={id}
                          onClick={() => toggleFormat(id)}
                          className={`rounded-full px-3 py-1 text-[11px] font-medium border transition-colors ${
                            formats.includes(id)
                              ? 'bg-[#1F2937] text-white border-[#1F2937]'
                              : 'bg-white text-muted-foreground border-border'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex items-center gap-2 rounded-lg border border-gold-200 bg-gold-50/50 p-3 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useAI}
                      onChange={(e) => setUseAI(e.target.checked)}
                      className="rounded border-border"
                    />
                    <span className="font-medium text-[#1F2937] flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-gold-500" />
                      Generate brand-new questions with AI {system.aiConfigured ? '(Ready)' : '(Requires OPENAI_API_KEY)'}
                    </span>
                  </label>

                  <Button onClick={handleGenerate} disabled={generating} className="w-full" size="lg">
                    {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <ClipboardCheck className="h-4 w-4" />}
                    {generating ? 'Building Randomized Quiz...' : 'Start Quiz Session'}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Recent Quiz Attempts</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {history.length === 0 ? (
                    <div className="text-xs text-muted-foreground py-8 text-center">No quiz attempts saved yet.</div>
                  ) : (
                    history.slice(0, 8).map((a) => (
                      <div key={a.id} className="flex items-center justify-between rounded-lg border border-border p-3 text-xs">
                        <div>
                          <div className="font-medium text-[#1F2937]">{a.score}/{a.totalQuestions} correct</div>
                          <div className="text-[11px] text-muted-foreground">
                            {a.submittedAt ? new Date(a.submittedAt).toLocaleDateString() : a.status}
                          </div>
                        </div>
                        <Badge variant={a.percentage >= 75 ? 'success' : a.percentage >= 60 ? 'warning' : 'danger'}>
                          {a.percentage}%
                        </Badge>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        ) : (
          <AssessmentRunner
            session={active}
            onExit={() => {
              setActive(null);
              loadHistory();
            }}
            onSubmitted={loadHistory}
          />
        )}
      </div>
    </AppShell>
  );
}

export default function QuizzesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f7fc]" />}>
      <QuizzesInner />
    </Suspense>
  );
}
