'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AlertCircle, ArrowLeft, Bot, CheckCircle2, Loader2, Send, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/app-shell';
import { useApp } from '@/components/app-provider';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent, CardHeader, CardTitle, Input } from '@/components/ui/primitives';
import { SEED_TUTORIALS } from '@/data/tutorials';
import { formatPHP } from '@/lib/utils';

export default function TutorialDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, refreshUser } = useApp();
  const [tutorial, setTutorial] = useState(SEED_TUTORIALS.find((t) => t.slug === slug) ?? null);
  const [completed, setCompleted] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorPrompt, setTutorPrompt] = useState('');
  const [tutorMessages, setTutorMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/tutorials/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.tutorial) {
          setTutorial(d.tutorial);
          setCompleted(Boolean(d.tutorial.completed));
        }
      })
      .catch(() => {});
  }, [slug]);

  const handleComplete = async () => {
    if (!user) {
      toast.info('Please sign in to save tutorial completion and earn +60 XP.');
      return;
    }
    const res = await fetch(`/api/tutorials/${slug}`, { method: 'POST' });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || 'Could not mark complete.');
      return;
    }
    setCompleted(true);
    await refreshUser();
    toast.success(data.alreadyCompleted ? 'Tutorial already completed.' : 'Tutorial completed! +60 XP awarded.');
  };

  const handleAskLessonTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tutorPrompt.trim() || !tutorial) return;
    const msg = tutorPrompt.trim();
    setTutorPrompt('');
    setTutorMessages((m) => [...m, { role: 'user', content: msg }]);
    setAsking(true);
    try {
      const res = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: msg,
          kind: 'tutorial_helper',
          tutorMode: 'step_by_step',
          language: user?.preferredLanguage || 'bilingual',
          sourceMode: 'combined',
          subjectSlug: tutorial.subjectSlug,
          tutorialContext: `${tutorial.title}\n${tutorial.introduction}\n${tutorial.explanation.join('\n')}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTutorMessages((m) => [...m, { role: 'assistant', content: data.error || 'AI Tutor unavailable.' }]);
      } else {
        setTutorMessages((m) => [...m, { role: 'assistant', content: data.reply }]);
      }
    } finally {
      setAsking(false);
    }
  };

  if (!tutorial) {
    return (
      <AppShell>
        <div className="p-10 text-center">Tutorial not found.</div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/tutorials" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-[#1F2937]">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Tutorials
          </Link>
          <div className="flex gap-2">
            <Button size="sm" variant="iris" onClick={() => setTutorOpen(true)}>
              <Bot className="h-4 w-4" /> Ask AI Tutor About This Lesson
            </Button>
            <Button size="sm" variant={completed ? 'secondary' : 'default'} onClick={handleComplete} disabled={completed}>
              <CheckCircle2 className="h-4 w-4" /> {completed ? 'Completed' : 'Mark Complete (+60 XP)'}
            </Button>
          </div>
        </div>

        <div className="rounded-2xl bg-[#1F2937] p-6 text-white">
          <div className="flex gap-2">
            <Badge className="bg-white/15 text-white border-white/20">{tutorial.difficulty}</Badge>
            <Badge className="bg-white/15 text-white border-white/20">{tutorial.estimatedMinutes} min</Badge>
          </div>
          <h1 className="mt-3 text-2xl font-bold">{tutorial.title}</h1>
          <p className="mt-2 text-xs sm:text-sm text-[#D1D5DB] leading-relaxed max-w-3xl">{tutorial.introduction}</p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-5">
            <Card>
              <CardHeader><CardTitle className="text-sm">Learning Objectives</CardTitle></CardHeader>
              <CardContent>
                <ul className="space-y-1.5 text-xs text-foreground">
                  {tutorial.objectives.map((o, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-sm">Core Explanation</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-xs sm:text-sm text-foreground leading-relaxed">
                {tutorial.explanation.map((p, i) => <p key={i}>{p}</p>)}
              </CardContent>
            </Card>

            {tutorial.workedExamples.map((ex) => (
              <Card key={ex.title}>
                <CardHeader>
                  <Badge className="w-fit">Worked Example</Badge>
                  <CardTitle className="text-base mt-1">{ex.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs sm:text-sm text-foreground bg-gold-50 rounded-lg p-3 border border-border/80">{ex.problem}</p>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs text-foreground">
                    {ex.steps.map((st, idx) => <li key={idx}>{st}</li>)}
                  </ol>
                  {ex.journalEntries && ex.journalEntries.length > 0 && (
                    <div className="overflow-x-auto rounded-lg border border-border">
                      <table className="w-full text-xs">
                        <thead className="bg-[#1F2937] text-white">
                          <tr>
                            <th className="px-3 py-2 text-left font-medium">Account Title</th>
                            <th className="px-3 py-2 text-right font-medium">Debit</th>
                            <th className="px-3 py-2 text-right font-medium">Credit</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {ex.journalEntries.map((je, idx) => (
                            <tr key={idx}>
                              <td className={`px-3 py-2 ${je.credit ? 'pl-8 text-muted-foreground' : 'font-medium text-[#1F2937]'}`}>{je.account}</td>
                              <td className="px-3 py-2 text-right font-mono tabular-nums">{je.debit ? formatPHP(je.debit) : ''}</td>
                              <td className="px-3 py-2 text-right font-mono tabular-nums">{je.credit ? formatPHP(je.credit) : ''}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-800">
                    {ex.finalAnswer}
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Interactive Knowledge Check */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-gold-500" /> Knowledge Check
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {tutorial.knowledgeCheck.map((kc, qi) => {
                  const chosen = selectedAnswers[qi];
                  const answered = chosen !== undefined;
                  return (
                    <div key={qi} className="space-y-2 rounded-xl border border-border p-4">
                      <div className="text-xs sm:text-sm font-semibold text-[#1F2937]">{qi + 1}. {kc.question}</div>
                      <div className="grid gap-1.5 sm:grid-cols-2">
                        {kc.options.map((opt, oi) => {
                          const isSelected = chosen === oi;
                          const isCorrect = oi === kc.correctIndex;
                          let style = 'border-border bg-white hover:bg-gold-50';
                          if (answered && isCorrect) style = 'border-emerald-400 bg-emerald-50 text-emerald-900';
                          else if (answered && isSelected && !isCorrect) style = 'border-red-400 bg-red-50 text-red-900';
                          return (
                            <button
                              key={oi}
                              onClick={() => setSelectedAnswers((prev) => ({ ...prev, [qi]: oi }))}
                              className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${style}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <div className="rounded-lg bg-gold-50 p-2.5 text-xs text-foreground border border-border/70">
                          {kc.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-5">
            <Card>
              <CardHeader><CardTitle className="text-sm">Key Formulas</CardTitle></CardHeader>
              <CardContent className="space-y-2.5">
                {tutorial.formulas.map((f) => (
                  <div key={f.name} className="rounded-lg bg-gold-50/60 border border-gold-100 p-3 text-xs">
                    <div className="font-semibold text-[#1F2937]">{f.name}</div>
                    <div className="font-mono text-gold-600 mt-1">{f.formula}</div>
                    <div className="text-muted-foreground mt-1">{f.variables}</div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-sm">Key Terminology</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-xs">
                {tutorial.keyTerminology.map((kt) => (
                  <div key={kt.term} className="border-b border-border pb-2 last:border-0">
                    <div className="font-semibold text-[#1F2937]">{kt.term}</div>
                    <div className="text-muted-foreground">{kt.meaning}</div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-1.5 text-amber-800">
                  <AlertCircle className="h-4 w-4 text-amber-600" /> Common Mistakes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5 text-xs text-muted-foreground">
                {tutorial.commonMistakes.map((m, i) => (
                  <div key={i} className="rounded-lg bg-amber-50/70 border border-amber-100 p-2.5">• {m}</div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-sm">Topic Summary</CardTitle></CardHeader>
              <CardContent className="space-y-1 text-xs text-muted-foreground">
                {tutorial.summary.map((s, i) => <div key={i}>✓ {s}</div>)}
                <div className="pt-2 mt-2 border-t border-border space-y-1 text-[11px] text-muted-foreground">
                  {tutorial.references.map((r) => (
                    <div key={r.code}>{r.code}: {r.title} ({r.effectiveDate})</div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Embedded AI Lesson Tutor Drawer */}
      {tutorOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#111827]/40 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-slide-in-right">
            <div className="flex items-center justify-between border-b border-border bg-[#1F2937] p-4 text-white">
              <div>
                <div className="text-sm font-semibold flex items-center gap-1.5">
                  <Bot className="h-4 w-4 text-gold-400" /> Lesson AI Tutor
                </div>
                <div className="text-[11px] text-[#D1D5DB] truncate max-w-[300px]">{tutorial.title}</div>
              </div>
              <Button size="sm" variant="ghost" className="text-white hover:bg-white/10" onClick={() => setTutorOpen(false)}>
                Close
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
              {tutorMessages.length === 0 && (
                <div className="rounded-xl bg-gold-50 border border-border p-3 text-muted-foreground">
                  Ask anything about <strong>{tutorial.title}</strong> — e.g. &ldquo;Explain why DIT is not journalized in Taglish.&rdquo;
                </div>
              )}
              {tutorMessages.map((m, i) => (
                <div
                  key={i}
                  className={`rounded-xl p-3 whitespace-pre-wrap leading-relaxed ${
                    m.role === 'user' ? 'ml-8 bg-gold-500 text-white' : 'mr-4 bg-gold-50 text-[#1F2937]'
                  }`}
                >
                  {m.content}
                </div>
              ))}
              {asking && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Thinking...
                </div>
              )}
            </div>
            <form onSubmit={handleAskLessonTutor} className="border-t border-border p-3 flex gap-2">
              <Input
                placeholder="Ask about this lesson..."
                value={tutorPrompt}
                onChange={(e) => setTutorPrompt(e.target.value)}
              />
              <Button type="submit" size="icon" disabled={asking}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
