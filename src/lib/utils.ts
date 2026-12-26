import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPHP(amount: number, decimals = 2): string {
  if (!Number.isFinite(amount)) return '₱0.00';
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  return `${sign}₱${abs.toLocaleString('en-PH', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '0';
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatPercent(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return '0%';
  return `${value.toFixed(decimals)}%`;
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function round4(n: number): number {
  return Math.round((n + Number.EPSILON) * 10000) / 10000;
}

export function getLevelFromXP(xp: number): {
  level: number;
  title: string;
  currentLevelXP: number;
  nextLevelXP: number;
  progress: number;
} {
  const thresholds = [0, 150, 400, 750, 1200, 1800, 2600, 3600, 4800, 6200, 8000, 10000];
  const titles = [
    'Freshman Ledger Novice',
    'Journal Entry Apprentice',
    'Trial Balance Builder',
    'Adjusting Entry Specialist',
    'Financial Statements Analyst',
    'Cost & Managerial Tactician',
    'Tax & Regulatory Scholar',
    'Audit Assurance Fellow',
    'CPALE Contender',
    'Senior Accountancy Mentor',
    'Master of Standards',
    'Grand CPA Strategist',
  ];

  let idx = 0;
  for (let i = 0; i < thresholds.length; i++) {
    if (xp >= thresholds[i]) idx = i;
  }
  const currentLevelXP = thresholds[idx];
  const nextLevelXP = thresholds[idx + 1] ?? currentLevelXP + 2500;
  const span = Math.max(1, nextLevelXP - currentLevelXP);
  const progress = Math.min(100, Math.round(((xp - currentLevelXP) / span) * 100));

  return {
    level: idx + 1,
    title: titles[idx] ?? 'Grand CPA Strategist',
    currentLevelXP,
    nextLevelXP,
    progress,
  };
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
