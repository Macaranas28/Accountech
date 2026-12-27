'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, GraduationCap } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { Badge, Card, CardContent } from '@/components/ui/primitives';
import { EmptyState, HelpPanel, PageHeader, StepList } from '@/components/ui/kit';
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
        <PageHeader
          title="Interactive Tutorials"
          description="Structured Accountancy lessons with worked examples, journal entries, knowledge checks, and an embedded AI Tutor."
          icon={GraduationCap}
          actions={
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="h-9.5 rounded-lg border border-border bg-white px-3 text-xs text-[#1F2937]"
            >
              <option value="all">All Subjects</option>
              {SEED_SUBJECTS.map((s) => (
                <option key={s.slug} value={s.slug}>{s.title}</option>
              ))}
            </select>
          }
        />

        <HelpPanel title="How to use tutorials">
          <StepList
            steps={[
              'Choose a subject to see its interactive tutorials.',
              'Open a tutorial to read formulas, worked examples, and guided steps.',
              'Use Previous and Next to move between tutorial steps.',
              'Complete the tutorial to record your study progress.',
            ]}
          />
        </HelpPanel>

        {visible.length === 0 ? (
          <EmptyState
            icon={GraduationCap}
            title="No tutorials found"
            description="No tutorials match the selected subject. Try another subject or choose All Subjects."
          />
        ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visible.map((t) => {
            const subj = SEED_SUBJECTS.find((s) => s.slug === t.subjectSlug);
            return (
              <Link key={t.slug} href={`/tutorials/${t.slug}`} className="group">
                <Card className="h-full transition-all hover:border-gold-300 hover:shadow-elevated">
                  <CardContent className="p-5 flex flex-col h-full">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge>{subj?.code || t.subjectSlug}</Badge>
                        <Badge variant="iris">{t.difficulty}</Badge>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Clock className="h-3 w-3" /> {t.estimatedMinutes} min
                      </span>
                    </div>
                    <h2 className="mt-3 text-lg font-semibold text-[#1F2937] group-hover:text-gold-600 flex items-start gap-2">
                      <GraduationCap className="h-5 w-5 text-gold-500 shrink-0 mt-0.5" />
                      <span>{t.title}</span>
                    </h2>
                    <p className="mt-2 text-xs text-muted-foreground leading-relaxed flex-1">{t.introduction}</p>
                    <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs font-medium text-gold-500">
                      <span>{t.workedExamples.length} worked example · {t.knowledgeCheck.length} check items</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
