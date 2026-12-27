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
  type LucideIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn, getLevelFromXP } from '@/lib/utils';
import { useApp } from '@/components/app-provider';
import { OnboardingGuide } from '@/components/onboarding-guide';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/primitives';

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

// Logical navigation grouping so first-time users can find each module quickly.
export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Study',
    items: [
      { label: 'My Subjects', href: '/subjects', icon: BookOpen },
      { label: 'Reviewer Library', href: '/library', icon: FolderKanban },
      { label: 'Tutorials', href: '/tutorials', icon: GraduationCap },
      { label: 'Flashcards', href: '/flashcards', icon: Layers },
    ],
  },
  {
    label: 'AI Assistant',
    items: [
      { label: 'AI Tutor', href: '/tutor', icon: Bot },
      { label: 'Problem Solver', href: '/solver', icon: Sparkles },
      { label: 'Quiz Generator', href: '/quizzes', icon: ClipboardCheck },
      { label: 'Mock Examination', href: '/mock-exam', icon: Timer },
    ],
  },
  {
    label: 'Tools',
    items: [
      { label: 'Accounting Workspace', href: '/workspace', icon: Table2 },
      { label: 'Calculators', href: '/calculators', icon: Calculator },
      { label: 'Study Planner', href: '/planner', icon: CalendarDays },
    ],
  },
  {
    label: 'Insights',
    items: [
      { label: 'Performance Analytics', href: '/analytics', icon: BarChart3 },
      { label: 'Settings', href: '/settings', icon: Settings },
    ],
  },
];

export const NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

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

  const isActive = (href: string) =>
    pathname === href || (href !== '/dashboard' && pathname.startsWith(href + '/'));

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white text-foreground">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b border-gold-100 px-5">
        <Link href="/dashboard" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-gradient shadow-gold">
            <FileText className="h-5 w-5 text-gold-950" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-bold tracking-tight text-foreground">
              AccounTech <span className="text-gold-700">AI</span>
            </div>
            <div className="text-[10px] font-medium text-muted-foreground">PH & Global Accountancy</div>
          </div>
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1 text-muted-foreground hover:bg-gold-50 hover:text-gold-800 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-gold-700/70">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'group flex items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-medium transition-all',
                      active
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground hover:bg-gold-50 hover:text-gold-900'
                    )}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0',
                          active ? 'text-primary-foreground' : 'text-gold-600 group-hover:text-gold-700'
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {active && <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-70" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        {user?.role === 'admin' && (
          <div className="pt-3 border-t border-gold-100">
            <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-gold-700/70">
              Administration
            </div>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-all',
                pathname.startsWith('/admin')
                  ? 'bg-gold-700 text-white'
                  : 'text-gold-800 hover:bg-gold-50'
              )}
            >
              <Shield className="h-4 w-4 shrink-0" />
              <span>Admin Panel</span>
            </Link>
          </div>
        )}
      </nav>

      {/* Bottom Profile / Status Card */}
      <div className="border-t border-gold-100 p-3 space-y-2.5">
        {user ? (
          <div className="rounded-xl border border-gold-100 bg-gold-50/70 p-3">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-foreground">{user.name}</div>
                <div className="truncate text-[11px] text-muted-foreground">
                  {user.academicYear || 'BSA Student'}
                </div>
              </div>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-white hover:text-gold-800"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
            {user.gamificationEnabled !== false && (
              <div className="mt-2.5 space-y-1">
                <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                  <span>Lvl {levelInfo.level}</span>
                  <span className="tabular-nums">{user.xp} XP</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-gold-100">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${levelInfo.progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-gold-100 bg-gold-50/70 p-3 space-y-2">
            <div className="text-xs font-medium text-foreground">Sign in to save progress</div>
            <div className="flex gap-2">
              <Button asChild size="sm" className="flex-1">
                <Link href="/login">Sign In</Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="flex-1">
                <Link href="/register">Register</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 border-r border-gold-100 shadow-soft">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-[#111827]/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="fixed inset-y-0 left-0 w-64 shadow-2xl">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-gold-100 bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-gold-200 p-2 text-foreground hover:bg-gold-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">
                {NAV_ITEMS.find((i) => isActive(i.href))?.label ||
                  (pathname.startsWith('/admin') ? 'Admin Panel' : 'AccounTech AI')}
              </span>
              <span className="text-gold-300">/</span>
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
                <div className="hidden sm:flex items-center gap-1 rounded-full bg-gold-100 px-2.5 py-1 text-xs font-semibold text-gold-800 border border-gold-200">
                  <Zap className="h-3.5 w-3.5 fill-gold-500 text-gold-600" />
                  <span className="tabular-nums">{user.xp} XP</span>
                </div>
              </>
            )}

            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link href="/tutor">
                <Bot className="h-3.5 w-3.5" />
                Ask AI Tutor
              </Link>
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>

      {/* First-time welcome guide (auto-shows once, re-openable from Settings) */}
      <OnboardingGuide />
    </div>
  );
}
