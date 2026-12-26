'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, BookOpen, Bot, CheckCircle2, ClipboardCheck, GraduationCap, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/primitives';
import { SEED_SUBJECTS } from '@/data/subjects';
import { SEED_TOPICS } from '@/data/topics';
import { SEED_TUTORIALS } from '@/data/tutorials';

interface TopicView {
  chapterNumber: number;
  chapterTitle: string;
  slug: string;
  title: string;
  summary: string;
  difficulty: string;
  definitions: Array<{ term: string; definition: string }>;
  concepts: string[];
  formulas: Array<{ name: string; expression: string; note: string }>;
  examples: Array<{ title: string; scenario: string; steps: string[]; answer: string }>;
  practiceProblems: Array<{ prompt: string; hint: string; solution: string }>;
  reviewQuestions: string[];
  references: Array<{ code: string; title: string; effectiveDate: string }>;
}

export default function SubjectDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const fallbackSub = SEED_SUBJECTS.find((s) => s.slug === slug);
  const [subject, setSubject] = useState(fallbackSub ?? null);
  const [topics, setTopics] = useState<TopicView[]>(SEED_TOPICS.filter((t) => t.subjectSlug === slug));
  const [tutorials, setTutorials] = useState(SEED_TUTORIALS.filter((t) => t.subjectSlug === slug));
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/subjects/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return;
        if (d.subject) setSubject(d.subject);
        if (Array.isArray(d.topics)) setTopics(d.topics);
        if (Array.isArray(d.tutorials)) setTutorials(d.tutorials);
      })
      .catch(() => {});
  }, [slug]);

  if (!subject) {
    return (
      <AppShell>
        <div className="p-10 text-center space-y-3">
          <h1 className="text-xl font-bold text-navy-900">Subject not found</h1>
          <Button asChild>
            <Link href="/subjects">Back to Subjects</Link>
          </Button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/subjects" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-navy-900">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to 12 Subjects
          </Link>
          <div className="flex gap-2">
            <Button asChild size="sm" variant="outline">
              <Link href={`/quizzes?subject=${slug}`}>
                <ClipboardCheck className="h-3.5 w-3.5" /> Quiz This Subject
              </Link>
            </Button>
            <Button asChild size="sm">
              <Link href={`/tutor?subject=${slug}`}>
                <Bot className="h-3.5 w-3.5" /> Ask AI Tutor
              </Link>
            </Button>
          </div>
        </div>

        {/* Header Banner */}
        <div className="rounded-2xl bg-navy-900 p-6 text-white shadow-elevated">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-royal-500/30 text-white border-royal-400/40">{subject.code}</Badge>
            <Badge className="bg-white/10 text-slate-200 border-white/20">{subject.cpaleWeight}</Badge>
          </div>
          <h1 className="mt-3 text-2xl font-bold">{subject.title}</h1>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">{subject.description}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {subject.standards.map((st) => (
              <span key={st} className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-mono text-royal-100">
                {st}
              </span>
            ))}
          </div>
        </div>

        {/* Verified References & Key Formulas */}
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Authoritative References & Effective Dates
              </CardTitle>
              <CardDescription>Verified Philippine & international standards</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {subject.references.map((ref) => (
                <div key={ref.standardCode} className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-navy-900">{ref.standardCode} — {ref.title}</span>
                    <Badge variant="success">{ref.jurisdiction}</Badge>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">{ref.effectiveDate}</div>
                  {ref.note && <div className="mt-1 text-[11px] text-slate-600">{ref.note}</div>}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Core Accounting Formulas</CardTitle>
              <CardDescription>Essential expressions for exams and practice</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {subject.formulas.length > 0 ? (
                subject.formulas.map((f) => (
                  <div key={f.name} className="rounded-lg border border-royal-100 bg-royal-50/50 p-3">
                    <div className="text-xs font-semibold text-navy-900">{f.name}</div>
                    <div className="mt-1 font-mono text-xs text-royal-700 font-medium">{f.formula}</div>
                    <div className="mt-1 text-[11px] text-slate-600">{f.explanation}</div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-slate-500 py-4">
                  This subject focuses primarily on statutory provisions, conceptual standards, and analytical frameworks.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Linked Interactive Tutorials */}
        {tutorials.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <GraduationCap className="h-4 w-4 text-iris-600" />
                Interactive Tutorials
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {tutorials.map((tut) => (
                <Link
                  key={tut.slug}
                  href={`/tutorials/${tut.slug}`}
                  className="rounded-xl border border-slate-200 p-4 transition-all hover:border-iris-300 hover:bg-iris-50/30"
                >
                  <div className="flex items-center justify-between">
                    <Badge variant="iris">{tut.difficulty}</Badge>
                    <span className="text-[11px] text-slate-400">{tut.estimatedMinutes} min</span>
                  </div>
                  <div className="mt-2 text-sm font-semibold text-navy-900">{tut.title}</div>
                  <div className="mt-1 text-xs text-slate-500 line-clamp-2">{tut.introduction}</div>
                </Link>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Chapters & Topics */}
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-navy-900 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-royal-600" />
            Chapters, Topics, Worked Examples & Practice
          </h2>

          {topics.map((t) => (
            <Card key={t.slug}>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-royal-600">
                      Chapter {t.chapterNumber}: {t.chapterTitle}
                    </span>
                    <CardTitle className="mt-0.5 text-lg">{t.title}</CardTitle>
                  </div>
                  <Badge variant="muted">{t.difficulty}</Badge>
                </div>
                <CardDescription>{t.summary}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {t.definitions.length > 0 && (
                  <div>
                    <div className="text-xs font-semibold text-navy-900 mb-2">Key Definitions</div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {t.definitions.map((d) => (
                        <div key={d.term} className="rounded-lg bg-slate-50 border border-slate-200/70 p-2.5 text-xs">
                          <span className="font-semibold text-navy-900">{d.term}: </span>
                          <span className="text-slate-600">{d.definition}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {t.concepts.length > 0 && (
                  <div>
                    <div className="text-xs font-semibold text-navy-900 mb-1.5">Important Concepts</div>
                    <ul className="space-y-1 text-xs text-slate-600">
                      {t.concepts.map((c, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-royal-600 shrink-0 mt-0.5" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {t.examples.map((ex) => (
                  <div key={ex.title} className="rounded-xl border border-royal-100 bg-royal-50/40 p-3.5 space-y-1.5">
                    <div className="text-xs font-bold text-navy-900">Worked Example: {ex.title}</div>
                    <p className="text-xs text-slate-700">{ex.scenario}</p>
                    <ol className="list-decimal list-inside text-xs text-slate-600 space-y-0.5">
                      {ex.steps.map((st, idx) => (
                        <li key={idx}>{st}</li>
                      ))}
                    </ol>
                    <div className="text-xs font-semibold text-emerald-700 pt-1">Answer: {ex.answer}</div>
                  </div>
                ))}

                {t.practiceProblems.map((pp, idx) => {
                  const key = `${t.slug}-${idx}`;
                  return (
                    <div key={key} className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                      <div className="text-xs font-semibold text-navy-900">Practice Problem: {pp.prompt}</div>
                      <div className="text-[11px] text-slate-500">Hint: {pp.hint}</div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setOpenSolutions((s) => ({ ...s, [key]: !s[key] }))}
                      >
                        {openSolutions[key] ? 'Hide Solution' : 'Reveal Solution'}
                      </Button>
                      {openSolutions[key] && (
                        <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 text-xs text-emerald-900">
                          {pp.solution}
                        </div>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
