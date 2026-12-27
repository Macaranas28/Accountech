'use client';

import React, { useState } from 'react';
import { AlertTriangle, Loader2, ShieldCheck, Timer } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/app-shell';
import { useApp } from '@/components/app-provider';
import { ConfigBanner } from '@/components/status-banner';
import { AssessmentRunner, type ActiveQuizSession } from '@/components/assessment-runner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Label } from '@/components/ui/primitives';
import { HelpPanel, PageHeader, StepList } from '@/components/ui/kit';
import { SEED_SUBJECTS } from '@/data/subjects';

export default function MockExamPage() {
  const { user } = useApp();
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([
    'financial-accounting-reporting',
    'intermediate-accounting',
    'taxation',
    'auditing-assurance',
    'management-accounting',
  ]);
  const [count, setCount] = useState(20);
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [starting, setStarting] = useState(false);
  const [active, setActive] = useState<ActiveQuizSession | null>(null);

  const toggleSubj = (slug: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleStart = async () => {
    if (!user) {
      toast.error('Please sign in to take a timed Mock Board Examination.');
      return;
    }
    if (selectedSubjects.length === 0) {
      toast.error('Select at least one subject.');
      return;
    }
    setStarting(true);
    try {
      const res = await fetch('/api/quizzes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `Mock Board Simulation (${durationMinutes} min)`,
          kind: 'mock_exam',
          preset: 'mock_board',
          subjectSlugs: selectedSubjects,
          difficulty: 'mixed',
          count,
          durationMinutes,
          sourceMode: 'built_in',
          useAI: false,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Could not start exam.');
        return;
      }
      setActive({ quiz: data.quiz, attemptId: data.attemptId });
    } finally {
      setStarting(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6 animate-fade-in">
        {!active ? (
          <>
            <PageHeader
              title="Mock Board Examination"
              description="Full timed examination environment with question flagging, navigator grid, auto-submit, and topic-by-topic diagnostics."
              icon={Timer}
            />

            <HelpPanel title="Before you start a mock exam">
              <StepList
                steps={[
                  'Select the subject or choose a full mixed board simulation.',
                  'Review the number of items and the time limit shown.',
                  'Click Start Exam when you are ready — the timer begins immediately.',
                  'Submit at the end to see your score and explanations.',
                ]}
              />
            </HelpPanel>

            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-950">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Academic Integrity Notice:</strong> Questions in this simulator are practice review items created for educational preparation and are <strong>NOT</strong> official PRC/BOA CPA Licensure Examination questions.
              </span>
            </div>

            {!user && <ConfigBanner kind="auth" />}

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Examination Instructions & Setup</CardTitle>
                <CardDescription>Select exam scope, duration, and total question count</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label>Number of Questions</Label>
                    <input
                      type="number"
                      min={5}
                      max={60}
                      value={count}
                      onChange={(e) => setCount(Math.max(5, Math.min(60, Number(e.target.value) || 20)))}
                      className="flex h-10 w-full rounded-lg border border-border px-3 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Duration (Minutes)</Label>
                    <input
                      type="number"
                      min={5}
                      max={240}
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(Math.max(5, Math.min(240, Number(e.target.value) || 45)))}
                      className="flex h-10 w-full rounded-lg border border-border px-3 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Select Subjects Included ({selectedSubjects.length})</Label>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {SEED_SUBJECTS.map((s) => {
                      const on = selectedSubjects.includes(s.slug);
                      return (
                        <button
                          key={s.slug}
                          onClick={() => toggleSubj(s.slug)}
                          className={`rounded-xl border p-3 text-left text-xs transition-all ${
                            on ? 'border-gold-500 bg-gold-50 text-gold-700 font-medium' : 'border-border bg-white text-muted-foreground'
                          }`}
                        >
                          <div className="font-bold">{s.code}</div>
                          <div className="truncate">{s.title}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl bg-gold-50 border border-border/80 p-4 text-xs text-muted-foreground space-y-1">
                  <div className="font-semibold text-[#1F2937] flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-gold-500" /> Exam Rules
                  </div>
                  <div>• Timer starts immediately upon clicking Begin Mock Examination.</div>
                  <div>• Answers auto-save every 20 seconds and auto-submit when time reaches 00:00.</div>
                  <div>• Flag uncertain items to revisit from the Question Navigator before submitting.</div>
                </div>

                <Button size="lg" variant="navy" className="w-full" onClick={handleStart} disabled={starting}>
                  {starting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Timer className="h-4 w-4" />}
                  Begin Mock Examination
                </Button>
              </CardContent>
            </Card>
          </>
        ) : (
          <AssessmentRunner session={active} onExit={() => setActive(null)} />
        )}
      </div>
    </AppShell>
  );
}
