'use client';

import * as React from 'react';
import Link from 'next/link';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import {
  AlertTriangle,
  Info,
  Loader2,
  Search,
  X,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

/* ────────────────────────────────────────────────────────────────────────────
   PageHeader — consistent page title + description + action area
   ──────────────────────────────────────────────────────────────────────────── */
export interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  actions?: React.ReactNode;
  eyebrow?: string;
  className?: string;
}

export function PageHeader({ title, description, icon: Icon, actions, eyebrow, className }: PageHeaderProps) {
  return (
    <div className={cn('flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0">
        {eyebrow && (
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-gold-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-800">
            {eyebrow}
          </div>
        )}
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
          {Icon && (
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-gold-700">
              <Icon className="h-4.5 w-4.5" />
            </span>
          )}
          <span className="truncate">{title}</span>
        </h1>
        {description && <p className="mt-1 text-xs sm:text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   SearchBar — consistent search input
   ──────────────────────────────────────────────────────────────────────────── */
export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  onClear?: () => void;
}

export function SearchBar({ value, onChange, placeholder = 'Search…', className, onClear }: SearchBarProps) {
  return (
    <div className={cn('relative w-full sm:w-72', className)}>
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-9.5 w-full rounded-lg border border-[#E5E7EB] bg-white pl-9 pr-8 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted-foreground/70 focus-visible:border-gold-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => (onClear ? onClear() : onChange(''))}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:bg-gold-50 hover:text-gold-700"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   FilterChips — consistent pill filter groups
   ──────────────────────────────────────────────────────────────────────────── */
export interface FilterChipsProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  labels?: Record<string, string>;
}

export function FilterChips({ options, value, onChange, className, labels }: FilterChipsProps) {
  return (
    <div className={cn('flex flex-wrap gap-1.5', className)} role="tablist">
      {options.map((opt) => {
        const active = value === opt;
        return (
          <button
            key={opt}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt)}
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium transition-colors',
              active
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'border border-gold-200 bg-white text-muted-foreground hover:bg-gold-50 hover:text-gold-800'
            )}
          >
            {labels?.[opt] ?? opt}
          </button>
        );
      })}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   EmptyState
   ──────────────────────────────────────────────────────────────────────────── */
export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon: Icon = Info, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-dashed border-gold-200 bg-gold-50/40 p-8 text-center',
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-100 text-gold-600">
        <Icon className="h-6 w-6" />
      </div>
      <p className="mt-3 text-sm font-semibold text-foreground">{title}</p>
      {description && <p className="mt-1 max-w-sm text-xs text-muted-foreground">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   LoadingState — spinner and skeleton primitives
   ──────────────────────────────────────────────────────────────────────────── */
export function LoadingState({ label = 'Loading…', className }: { label?: string; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-2 py-10 text-muted-foreground', className)}>
      <Loader2 className="h-6 w-6 animate-spin text-gold-500" />
      <p className="text-xs font-medium">{label}</p>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-gold-100/70', className)} />;
}

/* ────────────────────────────────────────────────────────────────────────────
   ErrorState
   ──────────────────────────────────────────────────────────────────────────── */
export function ErrorState({
  title = 'Something went wrong',
  description,
  onRetry,
  className,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/60 p-8 text-center',
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <p className="mt-3 text-sm font-semibold text-foreground">{title}</p>
      {description && <p className="mt-1 max-w-sm text-xs text-muted-foreground">{description}</p>}
      {onRetry && (
        <Button size="sm" variant="outline" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   StatTile — dashboard KPI card
   ──────────────────────────────────────────────────────────────────────────── */
export interface StatTileProps {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: LucideIcon;
  accent?: 'gold' | 'emerald' | 'sky' | 'violet';
  className?: string;
}

const STAT_ACCENTS: Record<NonNullable<StatTileProps['accent']>, string> = {
  gold: 'bg-gold-100 text-gold-700',
  emerald: 'bg-emerald-50 text-emerald-600',
  sky: 'bg-sky-50 text-sky-600',
  violet: 'bg-violet-50 text-violet-600',
};

export function StatTile({ label, value, hint, icon: Icon, accent = 'gold', className }: StatTileProps) {
  return (
    <div className={cn('rounded-xl border border-gold-100 bg-white p-5 shadow-soft', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-medium text-muted-foreground">{label}</div>
          <div className="mt-1.5 text-2xl font-bold tabular-nums text-foreground">{value}</div>
          {hint && <div className="mt-1 text-[11px] text-muted-foreground">{hint}</div>}
        </div>
        {Icon && (
          <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', STAT_ACCENTS[accent])}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   SectionHeading
   ──────────────────────────────────────────────────────────────────────────── */
export function SectionHeading({
  title,
  action,
  description,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('mb-3 flex items-end justify-between gap-3', className)}>
      <div>
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   InfoTooltip — consistent help tooltip
   ──────────────────────────────────────────────────────────────────────────── */
export function InfoTooltip({ content, className }: { content: string; className?: string }) {
  return (
    <TooltipPrimitive.Provider delayDuration={150}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>
          <button
            type="button"
            aria-label="More information"
            className={cn(
              'inline-flex h-4 w-4 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-gold-700',
              className
            )}
          >
            <Info className="h-3.5 w-3.5" />
          </button>
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            sideOffset={6}
            className="z-50 max-w-xs rounded-lg bg-[#1F2937] px-3 py-2 text-xs leading-relaxed text-white shadow-elevated"
          >
            {content}
            <TooltipPrimitive.Arrow className="fill-[#1F2937]" />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   ConfirmDialog — reusable confirmation dialog
   ──────────────────────────────────────────────────────────────────────────── */
export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void | Promise<void>;
  loading?: boolean;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  loading = false,
}: ConfirmDialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#111827]/50 backdrop-blur-sm data-[state=open]:animate-fade-in" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-gold-100 bg-white p-6 shadow-elevated focus:outline-none">
          <DialogPrimitive.Title className="text-base font-semibold text-foreground">{title}</DialogPrimitive.Title>
          {description && (
            <DialogPrimitive.Description className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {description}
            </DialogPrimitive.Description>
          )}
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={loading}>
              {cancelLabel}
            </Button>
            <Button
              variant={destructive ? 'destructive' : 'default'}
              size="sm"
              onClick={() => onConfirm()}
              disabled={loading}
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {confirmLabel}
            </Button>
          </div>
          <DialogPrimitive.Close
            aria-label="Close"
            className="absolute right-4 top-4 rounded-lg p-1 text-muted-foreground hover:bg-gold-50 hover:text-gold-700"
          >
            <X className="h-4 w-4" />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   StepList — numbered instruction list (helps first-time users)
   ──────────────────────────────────────────────────────────────────────────── */
export function StepList({ steps, className }: { steps: string[]; className?: string }) {
  return (
    <ol className={cn('space-y-2', className)}>
      {steps.map((step, i) => (
        <li key={i} className="flex gap-2.5 text-xs text-muted-foreground">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold-100 text-[10px] font-bold text-gold-800">
            {i + 1}
          </span>
          <span className="leading-relaxed">{step}</span>
        </li>
      ))}
    </ol>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   HelpPanel — inline instruction card for first-time users
   ──────────────────────────────────────────────────────────────────────────── */
export function HelpPanel({
  title,
  children,
  className,
  tone = 'gold',
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
  tone?: 'gold' | 'info';
}) {
  return (
    <div
      className={cn(
        'rounded-xl border p-4',
        tone === 'gold' ? 'border-gold-200 bg-gold-50/70' : 'border-sky-200 bg-sky-50/60',
        className
      )}
    >
      <div className="flex items-center gap-2">
        <Info className={cn('h-4 w-4', tone === 'gold' ? 'text-gold-700' : 'text-sky-600')} />
        <p className="text-xs font-semibold text-foreground">{title}</p>
      </div>
      <div className="mt-2 text-xs leading-relaxed text-muted-foreground">{children}</div>
    </div>
  );
}

/* Re-export a link-flavoured button for consistent CTAs */
export function LinkButton({
  href,
  children,
  variant = 'default',
  size = 'default',
  className,
}: {
  href: string;
  children: React.ReactNode;
  variant?: 'default' | 'outline' | 'ghost' | 'navy' | 'secondary' | 'gold';
  size?: 'default' | 'sm' | 'lg';
  className?: string;
}) {
  return (
    <Button asChild variant={variant} size={size} className={className}>
      <Link href={href}>{children}</Link>
    </Button>
  );
}
