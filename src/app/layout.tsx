import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import { AppProvider } from '@/components/app-provider';
import './globals.css';

export const metadata: Metadata = {
  title: 'AccounTech AI — AI-Powered Accountancy Learning & Review Platform',
  description:
    'Complete Philippine & international Accountancy learning ecosystem featuring AI Personal Tutor, Problem Solver, Quiz Generator, Mock Board Exams, Reviewer Library, Calculators, and Analytics.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <AppProvider>
          {children}
          <Toaster position="top-right" richColors closeButton />
        </AppProvider>
      </body>
    </html>
  );
}
