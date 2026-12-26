'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Bell, CalendarDays, CheckCircle2, Loader2, Sparkles, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/app-shell';
import { useApp } from '@/components/app-provider';
import { ConfigBanner } from '@/components/status-banner';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label, ProgressBar } from '@/components/ui/primitives';
import { SEED_SUBJECTS } from '@/data/subjects';

interface StudyTask {
  _id: string;
  title: string;
  subjectSlug: string;
  topicTitle: string;
  scheduledDate: string;
  durationMinutes: number;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  reminderEnabled: boolean;
  notes?: string;
}

interface StudyPlanRow {
  id: string;
  title: string;
  goal: string;
  examDate?: string;
  dailyAvailableMinutes: number;
  tasks: StudyTask[];
}

export default function PlannerPage() {
  const { user } = useApp();
  const [plans, setPlans] = useState<StudyPlanRow[]>([]);
  const [title, setTitle] = useState('Midterms Review Sprint');
  const [goal, setGoal] = useState('Boost weak topics above 80% before examinations.');
  const [examDate, setExamDate] = useState('');
  const [dailyMinutes, setDailyMinutes] = useState(90);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([
    'financial-accounting-reporting',
    'taxation',
    'intermediate-accounting',
  ]);
  const [creating, setCreating] = useState(false);

  const loadPlans = useCallback(async () => {
    if (!user) return;
    const res = await fetch('/api/planner');
    if (res.ok) {
      const d = await res.json();
      setPlans(d.plans || []);
    }
  }, [user]);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return toast.error('Please sign in first.');
    if (selectedSubjects.length === 0) return toast.error('Choose at least one subject.');
    setCreating(true);
    try {
      const res = await fetch('/api/planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          goal,
          examDate: examDate || undefined,
          subjects: selectedSubjects,
          dailyAvailableMinutes: dailyMinutes,
          autoGenerate: true,
        }),
      });
      if (res.ok) {
        toast.success('Personalized study schedule generated!');
        loadPlans();
      }
    } finally {
      setCreating(false);
    }
  };

  const toggleTask = async (planId: string, task: StudyTask) => {
    const res = await fetch(`/api/planner/${planId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ taskId: task._id, completed: !task.completed }),
    });
    if (res.ok) {
      toast.success(!task.completed ? 'Task completed! +25 XP' : 'Task reopened.');
      loadPlans();
    }
  };

  const deletePlan = async (planId: string) => {
    const res = await fetch(`/api/planner/${planId}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('Study plan deleted.');
      loadPlans();
    }
  };

  return (
    <AppShell>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Personalized Study Planner</h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Automatically prioritizes your weakest topics and builds a realistic daily study schedule around your exam dates.
          </p>
        </div>

        {!user && <ConfigBanner kind="auth" />}

        <div className="grid gap-5 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4 w-4 text-iris-600" />
                Generate Study Plan
              </CardTitle>
              <CardDescription>Prioritizes subjects with lower recorded mastery scores</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreate} className="space-y-3">
                <div className="space-y-1">
                  <Label>Plan Title</Label>
                  <Input required value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>Study Goal</Label>
                  <Input required value={goal} onChange={(e) => setGoal(e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label>Exam Date</Label>
                    <Input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label>Daily Minutes</Label>
                    <Input type="number" min={15} max={480} value={dailyMinutes} onChange={(e) => setDailyMinutes(Number(e.target.value) || 90)} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Subjects</Label>
                  <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1">
                    {SEED_SUBJECTS.map((s) => {
                      const on = selectedSubjects.includes(s.slug);
                      return (
                        <button
                          key={s.slug}
                          type="button"
                          onClick={() =>
                            setSelectedSubjects((p) => (on ? p.filter((x) => x !== s.slug) : [...p, s.slug]))
                          }
                          className={`rounded-full px-2.5 py-1 text-[11px] font-medium border ${
                            on ? 'bg-royal-600 text-white border-royal-600' : 'bg-white text-slate-600 border-slate-200'
                          }`}
                        >
                          {s.code}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={creating || !user}>
                  {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarDays className="h-4 w-4" />}
                  Build Smart Schedule
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-4">
            {plans.length === 0 ? (
              <Card>
                <CardContent className="p-10 text-center text-xs text-slate-500">
                  <CalendarDays className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                  <p className="font-medium text-navy-900">No active study plans yet</p>
                  <p className="mt-1">Create a plan on the left to schedule daily review sessions.</p>
                </CardContent>
              </Card>
            ) : (
              plans.map((p) => {
                const done = p.tasks.filter((t) => t.completed).length;
                const pct = p.tasks.length ? Math.round((done / p.tasks.length) * 100) : 0;
                return (
                  <Card key={p.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <CardTitle className="text-base">{p.title}</CardTitle>
                          <CardDescription>{p.goal}</CardDescription>
                        </div>
                        <button onClick={() => deletePlan(p.id)} className="text-slate-400 hover:text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="pt-2 space-y-1">
                        <div className="flex justify-between text-[11px] text-slate-500">
                          <span>{done} / {p.tasks.length} tasks completed</span>
                          <span className="font-semibold text-navy-900">{pct}%</span>
                        </div>
                        <ProgressBar value={pct} barClassName="bg-emerald-500" />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2 max-h-80 overflow-y-auto">
                      {p.tasks.map((t) => (
                        <div
                          key={t._id}
                          onClick={() => toggleTask(p.id, t)}
                          className={`flex items-start justify-between gap-3 rounded-xl border p-3 text-xs cursor-pointer transition-colors ${
                            t.completed ? 'bg-slate-50 border-slate-100 opacity-70' : 'bg-white border-slate-200 hover:border-royal-300'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <CheckCircle2 className={`h-4 w-4 shrink-0 mt-0.5 ${t.completed ? 'text-emerald-600' : 'text-slate-300'}`} />
                            <div>
                              <div className={`font-semibold text-navy-900 ${t.completed ? 'line-through' : ''}`}>{t.title}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                {new Date(t.scheduledDate).toLocaleDateString()} · {t.durationMinutes} min
                                {t.notes ? ` · ${t.notes}` : ''}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {t.reminderEnabled && <Bell className="h-3 w-3 text-royal-500" />}
                            <Badge variant={t.priority === 'high' ? 'danger' : t.priority === 'medium' ? 'warning' : 'muted'}>
                              {t.priority}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
