'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { Badge, Card, CardContent, Input } from '@/components/ui/primitives';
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

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<SubjectItem[]>(SEED_SUBJECTS);
  const [category, setCategory] = useState('ALL');
  const [query, setQuery] = useState('');

  useEffect(() => {
    fetch('/api/subjects')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.subjects?.length) setSubjects(d.subjects);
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
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-navy-900">My Accountancy Subjects</h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              12 structured subjects aligned with Philippine PFRS, PAS, PSA, NIRC/BIR, and international IFRS foundations.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search subject or standard (e.g. PAS 16)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                category === cat
                  ? 'bg-navy-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <Link key={s.slug} href={`/subjects/${s.slug}`} className="group">
              <Card className="h-full transition-all hover:border-royal-300 hover:shadow-elevated">
                <CardContent className="p-5 flex flex-col h-full">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-royal-50 text-royal-600">
                        <BookOpen className="h-4 w-4" />
                      </div>
                      <Badge>{s.code}</Badge>
                    </div>
                    {s.cpaleWeight && (
                      <span className="text-[10px] font-medium text-slate-400">{s.cpaleWeight}</span>
                    )}
                  </div>

                  <h2 className="mt-3.5 text-base font-semibold text-navy-900 group-hover:text-royal-700">
                    {s.title}
                  </h2>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed flex-1">
                    {s.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1">
                    {s.standards.slice(0, 3).map((st) => (
                      <Badge key={st} variant="muted">
                        {st}
                      </Badge>
                    ))}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-royal-600">
                    <span>{s.topicCount ? `${s.topicCount} chapter topics` : 'Explore chapters & formulas'}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
