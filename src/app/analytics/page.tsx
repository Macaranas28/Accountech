'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, Flame, Sparkles, Trophy, Zap } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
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

interface AnalyticsData {
  summary: {
    overallProgress: number;
    quizAverage: number;
    mockExamCount: number;
    latestMockScore: number | null;
    totalStudyMinutes: number;
    streakDays: number;
    longestStreak: number;
    xp: number;
    levelInfo: { level: number; title: string; progress: number; nextLevelXP: number };
    completedTutorials: number;
  };
  subjectMastery: Array<{ subject: string; mastery: number }>;
  scoreHistory: Array<{ label: string; score: number }>;
  weakestTopics: Array<{ topicTitle: string; subjectSlug: string; masteryScore: number }>;
  strongestTopics: Array<{ topicTitle: string; subjectSlug: string; masteryScore: number }>;
  coachRecommendations: Array<{ topicTitle: string; subjectSlug: string; score: number; message: string; severity: string }>;
  achievements: Array<{ code: string; title: string; description: string; xpBonus: number; earnedAt: string }>;
}

export default function AnalyticsPage() {
  const { user } = useApp();
  const [data, setData] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    if (!user) return;
    fetch('/api/analytics')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setData(d))
      .catch(() => {});
  }, [user]);

  return (
    <AppShell>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Performance Analytics & Study Coach</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Deep diagnostics of your mastery, score trends, strengths, weak areas, and achievement milestones.
          </p>
        </div>

        {!user && <ConfigBanner kind="auth" />}

        {data && (
          <>
            {/* KPI Summary */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardContent className="p-5">
                  <div className="text-xs text-muted-foreground">Overall Mastery</div>
                  <div className="text-2xl font-bold text-[#1F2937] mt-1">{data.summary.overallProgress}%</div>
                  <ProgressBar value={data.summary.overallProgress} className="mt-2" />
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5">
                  <div className="text-xs text-muted-foreground">Quiz Avg / Mock Exams</div>
                  <div className="text-2xl font-bold text-[#1F2937] mt-1">
                    {data.summary.quizAverage}% <span className="text-xs font-normal text-muted-foreground">({data.summary.mockExamCount} mocks)</span>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5">
                  <div className="text-xs text-muted-foreground flex items-center gap-1"><Flame className="h-3.5 w-3.5 text-amber-500" /> Learning Streak</div>
                  <div className="text-2xl font-bold text-[#1F2937] mt-1">
                    {data.summary.streakDays} days <span className="text-xs font-normal text-muted-foreground">(best {data.summary.longestStreak}d)</span>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5">
                  <div className="text-xs text-muted-foreground flex items-center gap-1"><Zap className="h-3.5 w-3.5 text-gold-500" /> Level {data.summary.levelInfo.level}</div>
                  <div className="text-lg font-bold text-gold-600 mt-1 truncate">{data.summary.xp} XP</div>
                  <ProgressBar value={data.summary.levelInfo.progress} className="mt-2" barClassName="bg-gold-500" />
                </CardContent>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid gap-5 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Subject Mastery Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.subjectMastery}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="mastery" fill="#EAB308" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Quiz & Exam Score Trend</CardTitle>
                </CardHeader>
                <CardContent className="h-[260px]">
                  {data.scoreHistory.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data.scoreHistory}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                        <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Line type="monotone" dataKey="score" stroke="#CA8A04" strokeWidth={2.5} dot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                      Submit quizzes to visualize score progression over time.
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Strengths vs Weaknesses */}
            <div className="grid gap-5 lg:grid-cols-2">
              <Card>
                <CardHeader><CardTitle className="text-sm text-red-700">Weakest Topics (Focus Here)</CardTitle></CardHeader>
                <CardContent className="space-y-2.5">
                  {data.weakestTopics.map((t) => (
                    <div key={t.topicTitle} className="flex items-center justify-between text-xs border-b border-border pb-2 last:border-0">
                      <span className="font-medium text-[#1F2937]">{t.topicTitle}</span>
                      <Badge variant="danger">{t.masteryScore}%</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="text-sm text-emerald-700">Strongest Topics</CardTitle></CardHeader>
                <CardContent className="space-y-2.5">
                  {data.strongestTopics.map((t) => (
                    <div key={t.topicTitle} className="flex items-center justify-between text-xs border-b border-border pb-2 last:border-0">
                      <span className="font-medium text-[#1F2937]">{t.topicTitle}</span>
                      <Badge variant="success">{t.masteryScore}%</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Study Coach */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sparkles className="h-4 w-4 text-gold-500" /> AI Study Coach Insights
                </CardTitle>
                <CardDescription>Specific topic recommendations based on your recent performance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.coachRecommendations.map((r) => (
                  <div key={r.topicTitle} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border bg-gold-50/70 p-4 text-xs">
                    <p className="text-foreground leading-relaxed">{r.message}</p>
                    <Button asChild size="sm" variant="outline" className="shrink-0">
                      <Link href={`/quizzes?subject=${r.subjectSlug}`}>Practice Topic</Link>
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Gamification Badges */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Trophy className="h-4 w-4 text-amber-500" /> Earned Achievement Badges ({data.achievements.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {data.achievements.map((a) => (
                  <div key={a.code} className="flex items-start gap-3 rounded-xl border border-amber-200/70 bg-amber-50/40 p-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                      <Award className="h-5 w-5" />
                    </div>
                    <div className="text-xs">
                      <div className="font-bold text-[#1F2937]">{a.title}</div>
                      <div className="text-muted-foreground mt-0.5">{a.description}</div>
                      <div className="text-amber-700 font-semibold mt-1">+{a.xpBonus} XP</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
}
