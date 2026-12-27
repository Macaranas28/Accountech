'use client';

import React, { useEffect, useState } from 'react';
import { Loader2, RotateCcw, Save, Settings as SettingsIcon } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/app-shell';
import { useApp } from '@/components/app-provider';
import { ConfigBanner } from '@/components/status-banner';
import { ONBOARDING_REOPEN_EVENT } from '@/components/onboarding-guide';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label } from '@/components/ui/primitives';

export default function SettingsPage() {
  const { user, system, refreshUser } = useApp();
  const [name, setName] = useState('');
  const [academicYear, setAcademicYear] = useState('3rd Year BSA');
  const [school, setSchool] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'fil' | 'bilingual'>('bilingual');
  const [dailyStudyMinutes, setDailyStudyMinutes] = useState(90);
  const [weeklyGoalMinutes, setWeeklyGoalMinutes] = useState(420);
  const [gamificationEnabled, setGamificationEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setAcademicYear(user.academicYear || '3rd Year BSA');
    setSchool(user.school || '');
    setPreferredLanguage(user.preferredLanguage || 'bilingual');
    setDailyStudyMinutes(user.dailyStudyMinutes || 90);
    setWeeklyGoalMinutes(user.weeklyGoalMinutes || 420);
    setGamificationEnabled(user.gamificationEnabled !== false);
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          academicYear,
          school,
          preferredLanguage,
          dailyStudyMinutes,
          weeklyGoalMinutes,
          gamificationEnabled,
        }),
      });
      if (res.ok) {
        await refreshUser();
        toast.success('Profile preferences saved.');
      } else {
        toast.error('Failed to update settings.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6 animate-fade-in max-w-3xl">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Settings & Profile</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">Manage your academic profile, AI Tutor language, study goals, and gamification preferences.</p>
        </div>

        {!user && <ConfigBanner kind="auth" />}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <SettingsIcon className="h-4 w-4 text-gold-500" />
              Student Profile & Preferences
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label>Full Name</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} disabled={!user} />
                </div>
                <div className="space-y-1">
                  <Label>Academic Year</Label>
                  <Input value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} disabled={!user} />
                </div>
                <div className="space-y-1">
                  <Label>University / School</Label>
                  <Input value={school} onChange={(e) => setSchool(e.target.value)} placeholder="Optional" disabled={!user} />
                </div>
                <div className="space-y-1">
                  <Label>Preferred Tutor Language</Label>
                  <select
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value as typeof preferredLanguage)}
                    disabled={!user}
                    className="flex h-9.5 w-full rounded-lg border border-border bg-white px-2.5 text-xs"
                  >
                    <option value="bilingual">Bilingual (English + Filipino)</option>
                    <option value="en">English Only</option>
                    <option value="fil">Filipino / Taglish</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label>Daily Study Goal (minutes)</Label>
                  <Input type="number" min={15} max={720} value={dailyStudyMinutes} onChange={(e) => setDailyStudyMinutes(Number(e.target.value) || 90)} disabled={!user} />
                </div>
                <div className="space-y-1">
                  <Label>Weekly Study Goal (minutes)</Label>
                  <Input type="number" min={30} max={4200} value={weeklyGoalMinutes} onChange={(e) => setWeeklyGoalMinutes(Number(e.target.value) || 420)} disabled={!user} />
                </div>
              </div>

              <label className="flex items-center gap-2.5 rounded-lg border border-border bg-gold-50 p-3 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={gamificationEnabled}
                  onChange={(e) => setGamificationEnabled(e.target.checked)}
                  disabled={!user}
                />
                <span>
                  <strong className="text-[#1F2937]">Enable Gamification (XP, Streaks & Badges)</strong>
                  <span className="block text-muted-foreground">Keep learning rewards optional and distraction-free.</span>
                </span>
              </label>

              <Button type="submit" disabled={saving || !user}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Preferences
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Getting Started Guide</CardTitle>
            <CardDescription>Replay the quick tour that introduces each AccounTech AI module</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="outline"
              onClick={() => window.dispatchEvent(new Event(ONBOARDING_REOPEN_EVENT))}
            >
              <RotateCcw className="h-4 w-4" />
              View Guide Again
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Platform Service Status</CardTitle>
            <CardDescription>Live integration status from server environment configuration</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <span>MongoDB Database</span>
              <Badge variant={system.mongoConfigured ? 'success' : 'warning'}>
                {system.mongoConfigured ? 'Configured' : 'Not Set'}
              </Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <span>OpenAI / LLM Provider</span>
              <Badge variant={system.aiConfigured ? 'success' : 'warning'}>
                {system.aiConfigured ? system.aiModel || 'Configured' : 'Key Missing'}
              </Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <span>File Storage Provider</span>
              <Badge variant="default">{system.storageProvider}</Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <span>Max Upload Limit</span>
              <Badge variant="muted">{system.maxUploadSizeMB} MB</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
