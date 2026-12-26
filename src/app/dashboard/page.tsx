'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Calculator,
  ClipboardCheck,
  Clock,
  Flame,
  FolderUp,
  Layers,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '@/components/app-shell';
import { useApp } from '@/components/app-provider';
import { ConfigBanner } from '@/components/status-banner';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, ProgressBar } from '@/components/ui/primitives';
import { SEED_SUBJECTS } from '@/data/subjects';

interface AnalyticsPayload {
  summary: {
    overallProgress: number;
    quizAverage: number;
    totalStudyMinutes: number;
    weeklyGoalMinutes: number;
    streakDays: number;
    xp: number;
    levelInfo: { level: number; title: string; progress: number; nextLevelXP: number };
    materialsCount: number;
    dueFlashcards: number;
    completedTutorials: number;
  };
  subjectMastery: Array<{ subject: string; mastery: number; subjectSlug: string }>;
  weeklyStudy: Array<{ day: string; minutes: number }>;
  coachRecommendations: Array<{
    topicTitle: string;
    subjectSlug: string;
    subjectShort: string;
    score: number;
    severity: string;
    message: string;
  }>;
  recentSessions: Array<{
    activityType: string;
    topicTitle?: string;
    durationMinutes: number;
    xpEarned: number;
    startedAt: string;
  }>;
}

export default function DashboardPage() {
  const { user, system, loading } = useApp();
  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);

  useEffect(() => {
    if (!user) return;
    fetch('/api/analytics')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => data && setAnalytics(data))
      .catch(() => {});
  }, [user]);

  const weeklyPct = analytics
    ? Math.min(100, Math.round((analytics.summary.totalStudyMinutes / Math.max(1, analytics.summary.weeklyGoalMinutes)) * 100))
    : 0;

  return (
    <AppShell>
      <div className="space-y-6 animate-fade-in">
        {/* Welcome Hero */}
        <div className="rounded-2xl bg-gradient-to-r from-navy-900 via-navy-800 to-royal-800 p-6 text-white shadow-elevated">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1.5">
              <Badge className="bg-white/15 text-white border-white/20">
                {user ? analytics?.summary.levelInfo.title || 'Accountancy Learner' : 'Welcome to AccounTech AI'}
              </Badge>
              <h1 className="text-2xl font-bold tracking-tight">
                {user ? `Welcome back, ${user.name.split(' ')[0]}!` : 'Your Accountancy Learning Hub'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-200 max-w-2xl">
                {user
                  ? 'Continue building mastery across PFRS, PAS, Philippine Taxation, Auditing, and Management Accounting.'
                  : 'Explore all 12 core Accountancy subjects, interactive tutorials, and 17 deterministic calculators — or sign in to unlock your personal AI reviewer library.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Button asChild className="bg-white text-navy-900 hover:bg-slate-100">
                <Link href="/tutor">
                  <Bot className="h-4 w-4 text-royal-600" />
                  Open AI Tutor
                </Link>
              </Button>
              <Button asChild variant="outline" className="border-white/25 bg-white/10 text-white hover:bg-white/20">
                <Link href="/solver">
                  <Sparkles className="h-4 w-4" />
                  Problem Solver
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Honest Setup Banners */}
        {!loading && !user && system.mongoConfigured && <ConfigBanner kind="auth" />}
        {!loading && !system.mongoConfigured && <ConfigBanner kind="db" />}
        {!loading && !system.aiConfigured && <ConfigBanner kind="ai" />}

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card>
            <CardContent className="p-5 flex items-start justify-between">
              <div>
                <div className="text-xs font-medium text-slate-500">Overall Mastery</div>
                <div className="mt-1.5 text-2xl font-bold text-navy-900 tabular-nums">
                  {analytics ? `${analytics.summary.overallProgress}%` : '—'}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  {analytics ? `${analytics.summary.completedTutorials} tutorials completed` : 'Sign in to track mastery'}
                </div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-royal-50 text-royal-600">
                <Target className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-start justify-between">
              <div>
                <div className="text-xs font-medium text-slate-500">Quiz Average</div>
                <div className="mt-1.5 text-2xl font-bold text-navy-900 tabular-nums">
                  {analytics ? `${analytics.summary.quizAverage}%` : '—'}
                </div>
                <div className="mt-1 text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  {analytics ? `${analytics.summary.dueFlashcards} flashcards due` : '20+ verified bank items'}
                </div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <ClipboardCheck className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-start justify-between">
              <div className="flex-1 pr-2">
                <div className="text-xs font-medium text-slate-500">Study Time (Recent)</div>
                <div className="mt-1.5 text-2xl font-bold text-navy-900 tabular-nums">
                  {analytics ? `${(analytics.summary.totalStudyMinutes / 60).toFixed(1)}h` : '0.0h'}
                </div>
                <div className="mt-2">
                  <ProgressBar value={weeklyPct} barClassName="bg-iris-600" />
                </div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-iris-50 text-iris-600">
                <Clock className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-start justify-between">
              <div>
                <div className="text-xs font-medium text-slate-500">Streak & XP</div>
                <div className="mt-1.5 flex items-center gap-2 text-2xl font-bold text-navy-900 tabular-nums">
                  <span>{user?.streakDays ?? 0}d</span>
                  <span className="text-slate-300">·</span>
                  <span className="text-royal-600 text-xl">{user?.xp ?? 0} XP</span>
                </div>
                <div className="mt-1 text-[11px] text-slate-500 flex items-center gap-1">
                  <Flame className="h-3 w-3 text-amber-500" />
                  {analytics ? `${analytics.summary.materialsCount} uploaded reviewers` : 'Level 1 Novice'}
                </div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Zap className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid gap-5 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Subject Mastery Overview</CardTitle>
                <CardDescription>
                  {analytics?.subjectMastery.length
                    ? 'Calculated directly from your submitted quizzes and assessments.'
                    : 'Take a quiz after signing in to populate your mastery profile.'}
                </CardDescription>
              </div>
              <Button asChild size="sm" variant="ghost">
                <Link href="/analytics">
                  Full Analytics <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="h-[260px]">
              {analytics && analytics.subjectMastery.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.subjectMastery}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="subject" tick={{ fontSize: 11, fill: '#475569' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#475569' }} unit="%" />
                    <Tooltip
                      contentStyle={{ borderRadius: 10, borderColor: '#e2e8f0', fontSize: 12 }}
                    />
                    <Bar dataKey="mastery" fill="#2556eb" radius={[6, 6, 0, 0]} maxBarSize={44} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full flex-col items-center justify-center text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl p-6">
                  <Target className="h-8 w-8 text-slate-300 mb-2" />
                  <p className="font-medium text-navy-800">No mastery records yet</p>
                  <p className="mt-1">Complete your first practice quiz to visualize subject scores here.</p>
                  <Button asChild size="sm" className="mt-3">
                    <Link href="/quizzes">Start Practice Quiz</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Weekly Study Activity</CardTitle>
              <CardDescription>Minutes logged over the last 7 days</CardDescription>
            </CardHeader>
            <CardContent className="h-[260px]">
              {analytics && analytics.weeklyStudy.some((d) => d.minutes > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics.weeklyStudy}>
                    <defs>
                      <linearGradient id="studyGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#7c3aed" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#475569' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#475569' }} unit="m" />
                    <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#e2e8f0', fontSize: 12 }} />
                    <Area
                      type="monotone"
                      dataKey="minutes"
                      stroke="#7c3aed"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#studyGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full flex-col items-center justify-center text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl p-6">
                  <Clock className="h-8 w-8 text-slate-300 mb-2" />
                  <p className="font-medium text-navy-800">Start logging sessions</p>
                  <p className="mt-1">Every tutorial, quiz, flashcard review, and solver session records study time automatically.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* AI Study Coach + Quick Launch */}
        <div className="grid gap-5 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-iris-600" />
                AI Study Coach Recommendations
              </CardTitle>
              <CardDescription>Actionable next steps based on your recorded quiz accuracy</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {analytics && analytics.coachRecommendations.length > 0 ? (
                analytics.coachRecommendations.map((rec) => (
                  <div
                    key={rec.topicTitle}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={rec.severity === 'priority' ? 'danger' : 'warning'}>
                          {rec.score}% mastery
                        </Badge>
                        <span className="text-sm font-semibold text-navy-900">{rec.topicTitle}</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{rec.message}</p>
                    </div>
                    <Button asChild size="sm" variant="outline" className="shrink-0">
                      <Link href={`/subjects/${rec.subjectSlug}`}>Review Topic</Link>
                    </Button>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 p-5 text-xs text-slate-600">
                  Take a quick review quiz to let the Study Coach identify your weakest topics across PFRS, PAS, Taxation, Cost Accounting, and Auditing.
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Jump right into your study tools</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'Upload Reviewer', href: '/library', icon: FolderUp },
                { label: 'Mock Board', href: '/mock-exam', icon: Timer },
                { label: 'Flashcards', href: '/flashcards', icon: Layers },
                { label: 'Calculators', href: '/calculators', icon: Calculator },
                { label: '12 Subjects', href: '/subjects', icon: BookOpen },
                { label: 'Practice Quiz', href: '/quizzes', icon: ClipboardCheck },
              ].map((q) => {
                const Icon = q.icon;
                return (
                  <Link
                    key={q.href}
                    href={q.href}
                    className="flex flex-col items-start gap-2 rounded-xl border border-slate-200/80 bg-white p-3 text-xs font-medium text-navy-900 transition-all hover:border-royal-300 hover:bg-royal-50/40"
                  >
                    <Icon className="h-4 w-4 text-royal-600" />
                    <span>{q.label}</span>
                  </Link>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Core Subjects Snapshot */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-navy-900">12 Built-in Accountancy Subjects</h2>
            <Button asChild variant="ghost" size="sm">
              <Link href="/subjects">
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SEED_SUBJECTS.slice(0, 8).map((s) => (
              <Link
                key={s.slug}
                href={`/subjects/${s.slug}`}
                className="group rounded-xl border border-slate-200/80 bg-white p-4 shadow-soft transition-all hover:border-royal-300 hover:shadow-elevated"
              >
                <div className="flex items-center justify-between">
                  <Badge>{s.code}</Badge>
                  <span className="text-[10px] text-slate-400">{s.cpaleWeight}</span>
                </div>
                <div className="mt-2.5 text-sm font-semibold text-navy-900 group-hover:text-royal-700 line-clamp-1">
                  {s.title}
                </div>
                <div className="mt-1 text-[11px] text-slate-500 line-clamp-2">{s.description}</div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
