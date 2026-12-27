'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Flag, Shield, Users } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/app-shell';
import { useApp } from '@/components/app-provider';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/primitives';
import { formatBytes } from '@/lib/utils';

interface AdminPayload {
  stats: {
    users: number;
    subjects: number;
    topics: number;
    tutorials: number;
    materials: number;
    quizAttempts: number;
    aiConversations: number;
    aiTokensUsed: number;
  };
  users: Array<{ id: string; name: string; email: string; role: string; xp: number; isActive: boolean; createdAt: string }>;
  materials: Array<{ id: string; title: string; fileExtension: string; fileSizeBytes: number; status: string; isFlagged: boolean }>;
  auditLogs: Array<{ id: string; action: string; resource: string; actorEmail?: string; createdAt: string }>;
}

export default function AdminPage() {
  const { user } = useApp();
  const [data, setData] = useState<AdminPayload | null>(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/overview');
    if (res.ok) setData(await res.json());
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') load();
  }, [user, load]);

  const toggleUser = async (userId: string, isActive: boolean) => {
    const res = await fetch('/api/admin/overview', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle_user_active', userId, isActive }),
    });
    if (res.ok) {
      toast.success('User status updated.');
      load();
    }
  };

  const toggleFlag = async (materialId: string, isFlagged: boolean) => {
    const res = await fetch('/api/admin/overview', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'flag_material', materialId, isFlagged }),
    });
    if (res.ok) {
      toast.success('Material moderation updated.');
      load();
    }
  };

  if (user?.role !== 'admin') {
    return (
      <AppShell>
        <Card>
          <CardContent className="p-10 text-center space-y-2">
            <Shield className="h-8 w-8 mx-auto text-[#D1D5DB]" />
            <h1 className="text-lg font-bold text-[#1F2937]">Administrator Access Required</h1>
            <p className="text-xs text-muted-foreground">Sign in with an administrator account to access platform management and audit logs.</p>
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Administrator Dashboard</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">Manage users, curriculum records, document moderation, AI token usage, and security audit logs.</p>
        </div>

        {data && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ['Registered Users', data.stats.users],
                ['Subjects / Topics', `${data.stats.subjects} / ${data.stats.topics}`],
                ['Uploaded Materials', data.stats.materials],
                ['AI Tokens Logged', data.stats.aiTokensUsed.toLocaleString()],
              ].map(([label, val]) => (
                <Card key={String(label)}>
                  <CardContent className="p-5">
                    <div className="text-xs text-muted-foreground">{label}</div>
                    <div className="text-2xl font-bold text-[#1F2937] mt-1 tabular-nums">{val}</div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base"><Users className="h-4 w-4 text-gold-500" /> User Management</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 max-h-96 overflow-y-auto">
                  {data.users.map((u) => (
                    <div key={u.id} className="flex items-center justify-between gap-2 rounded-lg border border-border p-3 text-xs">
                      <div className="min-w-0">
                        <div className="font-semibold text-[#1F2937] truncate">{u.name}</div>
                        <div className="text-muted-foreground truncate">{u.email}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant={u.role === 'admin' ? 'iris' : 'muted'}>{u.role}</Badge>
                        <Button size="sm" variant={u.isActive ? 'outline' : 'default'} onClick={() => toggleUser(u.id, !u.isActive)}>
                          {u.isActive ? 'Disable' : 'Enable'}
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base"><Flag className="h-4 w-4 text-amber-600" /> Document Moderation</CardTitle>
                  <CardDescription>Flagged documents for compliance review</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 max-h-96 overflow-y-auto">
                  {data.materials.map((m) => (
                    <div key={m.id} className="flex items-center justify-between gap-2 rounded-lg border border-border p-3 text-xs">
                      <div className="min-w-0">
                        <div className="font-semibold text-[#1F2937] truncate">{m.title}</div>
                        <div className="text-muted-foreground">{m.fileExtension.toUpperCase()} · {formatBytes(m.fileSizeBytes)} · {m.status}</div>
                      </div>
                      <Button size="sm" variant={m.isFlagged ? 'destructive' : 'outline'} onClick={() => toggleFlag(m.id, !m.isFlagged)}>
                        {m.isFlagged ? 'Flagged' : 'Flag'}
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader><CardTitle className="text-base">Recent Security & Audit Logs</CardTitle></CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-gold-50 text-muted-foreground">
                    <tr>
                      <th className="p-2.5 text-left">Action</th>
                      <th className="p-2.5 text-left">Resource</th>
                      <th className="p-2.5 text-left">Actor</th>
                      <th className="p-2.5 text-right">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.auditLogs.map((l) => (
                      <tr key={l.id}>
                        <td className="p-2.5 font-mono font-medium text-[#1F2937]">{l.action}</td>
                        <td className="p-2.5">{l.resource}</td>
                        <td className="p-2.5 text-muted-foreground">{l.actorEmail || 'system'}</td>
                        <td className="p-2.5 text-right text-muted-foreground">{new Date(l.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
}
