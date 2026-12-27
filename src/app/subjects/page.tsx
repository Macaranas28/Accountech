'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Compass } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { Badge, Card, CardContent, ProgressBar } from '@/components/ui/primitives';
import { EmptyState, FilterChips, PageHeader, SearchBar } from '@/components/ui/kit';
import { SEED_SUBJECTS } from '@/data/subjects';

interface SubjectItem {
  code: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  description: string;
  cpaleWeight?: string;
  standards: string[];
  topicCount?: number;
}

const CATEGORIES = ['ALL', 'FAR', 'AFAR', 'MAS', 'AUD', 'TAX', 'RFBT', 'AIS', 'CORE'];
const CATEGORY_LABELS: Record<string, string> = { ALL: 'All Subjects' };

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<SubjectItem[]>(SEED_SUBJECTS);
  const [category, setCategory] = useState('ALL');
  const [query, setQuery] = useState('');
  const [mastery, setMastery] = useState<Record<string, number>>({});

  useEffect(() => {
    fetch('/api/subjects')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.subjects?.length) setSubjects(d.subjects);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch('/api/analytics')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d?.subjectMastery) return;
        const map: Record<string, number> = {};
        for (const m of d.subjectMastery) if (m.subjectSlug) map[m.subjectSlug] = m.mastery;
        setMastery(map);
      })
      .catch(() => {});
  }, []);

  const filtered = subjects.filter((s) => {
    const matchCat = category === 'ALL' || s.category === category;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.code.toLowerCase().includes(q) ||
      s.standards.some((st) => st.toLowerCase().includes(q));
    return matchCat && matchQ;
  });

  return (
    <AppShell>
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          eyebrow="Study"
          icon={BookOpen}
          title="My Accountancy Subjects"
          description={`${subjects.length} structured subjects aligned with Philippine PFRS, PAS, PSA, NIRC/BIR, and international IFRS foundations.`}
          actions={<SearchBar value={query} onChange={setQuery} placeholder="Search subject or standard (e.g. PAS 16)…" />}
        />

        <FilterChips options={CATEGORIES} value={category} onChange={setCategory} labels={CATEGORY_LABELS} />

        {filtered.length === 0 ? (
          <EmptyState
            icon={Compass}
            title="No subjects match your search"
            description="Try a different keyword or clear the filters to see every subject in your curriculum."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((s) => {
              const progress = mastery[s.slug];
              return (
                <Link key={s.slug} href={`/subjects/${s.slug}`} className="group">
                  <Card className="flex h-full flex-col transition-all hover:border-gold-300 hover:shadow-elevated">
                    <CardContent className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-100 text-gold-700">
                            <BookOpen className="h-4 w-4" />
                          </div>
                          <Badge>{s.code}</Badge>
                        </div>
                        {s.cpaleWeight && (
                          <span className="text-[10px] font-medium text-muted-foreground">{s.cpaleWeight}</span>
                        )}
                      </div>

                      <h2 className="mt-3.5 text-base font-semibold text-[#1F2937] group-hover:text-gold-700">
                        {s.title}
                      </h2>
                      <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted-foreground">{s.description}</p>

                      <div className="mt-3 flex flex-wrap gap-1">
                        {s.standards.slice(0, 3).map((st) => (
                          <Badge key={st} variant="muted">
                            {st}
                          </Badge>
                        ))}
                      </div>

                      {typeof progress === 'number' && (
                        <div className="mt-3">
                          <div className="mb-1 flex items-center justify-between text-[10px] font-medium text-muted-foreground">
                            <span>Your mastery</span>
                            <span className="tabular-nums">{progress}%</span>
                          </div>
                          <ProgressBar value={progress} />
                        </div>
                      )}

                      <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs font-medium text-gold-700">
                        <span>{s.topicCount ? `${s.topicCount} chapter topics` : 'Explore chapters & formulas'}</span>
                        <span className="inline-flex items-center gap-1 transition-transform group-hover:translate-x-0.5">
                          Continue Studying <ArrowRight className="h-3.5 w-3.5" />
                        </span>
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
