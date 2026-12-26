'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, GraduationCap } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { Badge, Card, CardContent } from '@/components/ui/primitives';
import { SEED_TUTORIALS } from '@/data/tutorials';
import { SEED_SUBJECTS } from '@/data/subjects';

export default function TutorialsPage() {
  const [tutorials, setTutorials] = useState(SEED_TUTORIALS);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetch('/api/tutorials')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.tutorials?.length) setTutorials(d.tutorials);
      })
      .catch(() => {});
  }, []);

  const visible = filter === 'all' ? tutorials : tutorials.filter((t) => t.subjectSlug === filter);

  return (
    <AppShell>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-navy-900">Interactive Tutorials</h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Structured Accountancy lessons with worked examples, journal entries, knowledge checks, and an embedded AI Tutor.
            </p>
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="h-9.5 rounded-lg border border-slate-200 bg-white px-3 text-xs text-navy-900"
          >
            <option value="all">All Subjects</option>
            {SEED_SUBJECTS.map((s) => (
              <option key={s.slug} value={s.slug}>{s.title}</option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {visible.map((t) => {
            const subj = SEED_SUBJECTS.find((s) => s.slug === t.subjectSlug);
            return (
              <Link key={t.slug} href={`/tutorials/${t.slug}`} className="group">
                <Card className="h-full transition-all hover:border-royal-300 hover:shadow-elevated">
                  <CardContent className="p-5 flex flex-col h-full">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge>{subj?.code || t.subjectSlug}</Badge>
                        <Badge variant="iris">{t.difficulty}</Badge>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                        <Clock className="h-3 w-3" /> {t.estimatedMinutes} min
                      </span>
                    </div>
                    <h2 className="mt-3 text-lg font-semibold text-navy-900 group-hover:text-royal-700 flex items-start gap-2">
                      <GraduationCap className="h-5 w-5 text-royal-600 shrink-0 mt-0.5" />
                      <span>{t.title}</span>
                    </h2>
                    <p className="mt-2 text-xs text-slate-600 leading-relaxed flex-1">{t.introduction}</p>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-royal-600">
                      <span>{t.workedExamples.length} worked example · {t.knowledgeCheck.length} check items</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
