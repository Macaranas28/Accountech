'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  BookOpen,
  Bot,
  Calculator,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Flame,
  FolderKanban,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Shield,
  Sparkles,
  Table2,
  Timer,
  X,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn, getLevelFromXP } from '@/lib/utils';
import { useApp } from '@/components/app-provider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/primitives';

export const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'My Subjects', href: '/subjects', icon: BookOpen },
  { label: 'Reviewer Library', href: '/library', icon: FolderKanban },
  { label: 'AI Tutor', href: '/tutor', icon: Bot },
  { label: 'Problem Solver', href: '/solver', icon: Sparkles },
  { label: 'Quiz Generator', href: '/quizzes', icon: ClipboardCheck },
  { label: 'Mock Examination', href: '/mock-exam', icon: Timer },
  { label: 'Tutorials', href: '/tutorials', icon: GraduationCap },
  { label: 'Flashcards', href: '/flashcards', icon: Layers },
  { label: 'Accounting Workspace', href: '/workspace', icon: Table2 },
  { label: 'Calculators', href: '/calculators', icon: Calculator },
  { label: 'Study Planner', href: '/planner', icon: CalendarDays },
  { label: 'Performance Analytics', href: '/analytics', icon: BarChart3 },
  { label: 'Settings', href: '/settings', icon: Settings },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, system, refreshUser } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    await refreshUser();
    toast.success('Signed out successfully.');
    router.push('/login');
  };

  const levelInfo = getLevelFromXP(user?.xp ?? 0);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-200">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link href="/dashboard" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-royal-500 to-iris-600 shadow-lg shadow-royal-900/40">
            <FileText className="h-5 w-5 text-white" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-bold tracking-tight text-white">
              AccounTech <span className="text-royal-400">AI</span>
            </div>
            <div className="text-[10px] font-medium text-slate-400">PH & Global Accountancy</div>
          </div>
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Learning Ecosystem
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href + '/'));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'group flex items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-medium transition-all',
                active
                  ? 'bg-royal-600 text-white shadow-sm shadow-royal-900/40'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              )}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0',
                    active ? 'text-white' : 'text-slate-400 group-hover:text-royal-300'
                  )}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {active && <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-80" />}
            </Link>
          );
        })}

        {user?.role === 'admin' && (
          <div className="pt-3 mt-3 border-t border-white/10">
            <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Administration
            </div>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-all',
                pathname.startsWith('/admin')
                  ? 'bg-iris-600 text-white'
                  : 'text-iris-200 hover:bg-white/10 hover:text-white'
              )}
            >
              <Shield className="h-4 w-4 shrink-0" />
              <span>Admin Panel</span>
            </Link>
          </div>
        )}
      </nav>

      {/* Bottom Profile / Status Card */}
      <div className="border-t border-white/10 p-3 space-y-2.5">
        {user ? (
          <div className="rounded-xl bg-white/5 p-3">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white">{user.name}</div>
                <div className="truncate text-[11px] text-slate-400">
                  {user.academicYear || 'BSA Student'}
                </div>
              </div>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
            {user.gamificationEnabled !== false && (
              <div className="mt-2.5 space-y-1">
                <div className="flex items-center justify-between text-[10px] text-slate-300">
                  <span>Lvl {levelInfo.level}</span>
                  <span className="tabular-nums">{user.xp} XP</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-royal-400 to-iris-400"
                    style={{ width: `${levelInfo.progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-xl bg-white/5 p-3 space-y-2">
            <div className="text-xs font-medium text-white">Sign in to save progress</div>
            <div className="flex gap-2">
              <Button asChild size="sm" className="flex-1 bg-royal-600 hover:bg-royal-500">
                <Link href="/login">Sign In</Link>
              </Button>
              <Button
                asChild
                size="sm"
                variant="outline"
                className="flex-1 border-white/20 bg-transparent text-white hover:bg-white/10"
              >
                <Link href="/register">Register</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f5f7fc]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 shadow-elevated">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="fixed inset-y-0 left-0 w-64 shadow-2xl">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-navy-900 hover:bg-slate-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
              <span className="font-medium text-navy-900">
                {NAV_ITEMS.find((i) => pathname === i.href || pathname.startsWith(i.href + '/'))?.label ||
                  (pathname.startsWith('/admin') ? 'Admin Panel' : 'AccounTech AI')}
              </span>
              <span className="text-slate-300">/</span>
              <span>Philippine Accountancy Edition (PFRS · PAS · BIR)</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Badge variant={system.aiConfigured ? 'success' : 'warning'} className="hidden md:inline-flex">
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  system.aiConfigured ? 'bg-emerald-500' : 'bg-amber-500'
                )}
              />
              {system.aiConfigured ? 'AI Live' : 'AI Key Needed'}
            </Badge>
            <Badge variant={system.mongoConfigured ? 'default' : 'warning'} className="hidden md:inline-flex">
              {system.mongoConfigured ? 'MongoDB Connected' : 'DB Config Needed'}
            </Badge>

            {user && user.gamificationEnabled !== false && (
              <>
                <div className="hidden sm:flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 border border-amber-200/70">
                  <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                  <span className="tabular-nums">{user.streakDays}d</span>
                </div>
                <div className="hidden sm:flex items-center gap-1 rounded-full bg-royal-50 px-2.5 py-1 text-xs font-semibold text-royal-700 border border-royal-200/70">
                  <Zap className="h-3.5 w-3.5 fill-royal-500 text-royal-500" />
                  <span className="tabular-nums">{user.xp} XP</span>
                </div>
              </>
            )}

            <Button asChild size="sm" variant="navy" className="hidden sm:inline-flex">
              <Link href="/tutor">
                <Bot className="h-3.5 w-3.5" />
                Ask AI Tutor
              </Link>
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
