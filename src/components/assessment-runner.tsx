'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Loader2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent, CardHeader, CardTitle, Input, ProgressBar } from '@/components/ui/primitives';
import { formatDuration } from '@/lib/utils';

export interface QuizQuestionView {
  index: number;
  prompt: string;
  format: string;
  difficulty: string;
  subjectSlug: string;
  topicTitle: string;
  options: string[];
  referenceCode?: string;
}

export interface ActiveQuizSession {
  quiz: {
    id: string;
    title: string;
    kind: 'quiz' | 'mock_exam';
    durationSeconds: number;
    disclaimer: string;
    isAIGenerated: boolean;
    questions: QuizQuestionView[];
  };
  attemptId: string;
}

interface ReviewItem {
  index: number;
  prompt: string;
  options: string[];
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
  solutionSteps?: string[];
  topicTitle: string;
  referenceCode?: string;
}

export function AssessmentRunner({
  session,
  onExit,
  onSubmitted,
}: {
  session: ActiveQuizSession;
  onExit: () => void;
  onSubmitted?: () => void;
}) {
  const { quiz, attemptId } = session;
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [remaining, setRemaining] = useState(quiz.durationSeconds);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    totalQuestions: number;
    percentage: number;
    xpEarned: number;
    topicBreakdown: Array<{ topicTitle: string; correct: number; total: number; percentage: number }>;
    reviewQuestions: ReviewItem[];
  } | null>(null);
  const [onlyWrong, setOnlyWrong] = useState(false);

  const buildPayload = useCallback(() => {
    return quiz.questions.map((q) => ({
      questionIndex: q.index,
      selectedAnswer: answers[q.index] || '',
      flagged: Boolean(flagged[q.index]),
    }));
  }, [quiz.questions, answers, flagged]);

  const submitAttempt = useCallback(
    async (action: 'submit' | 'expire') => {
      if (submitting || result) return;
      setSubmitting(true);
      try {
        const res = await fetch(`/api/quizzes/${quiz.id}/attempt`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            attemptId,
            action,
            timeSpentSeconds: Math.max(1, quiz.durationSeconds - remaining),
            answers: buildPayload(),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || 'Could not submit answers.');
          return;
        }
        setResult({
          score: data.attempt.score,
          totalQuestions: data.attempt.totalQuestions,
          percentage: data.attempt.percentage,
          xpEarned: data.xpEarned || 0,
          topicBreakdown: data.attempt.topicBreakdown || [],
          reviewQuestions: data.reviewQuestions || [],
        });
        toast.success(
          action === 'expire'
            ? 'Time expired — exam auto-submitted!'
            : `Submitted! Score: ${data.attempt.percentage}% (+${data.xpEarned} XP)`
        );
        onSubmitted?.();
      } finally {
        setSubmitting(false);
      }
    },
    [attemptId, buildPayload, onSubmitted, quiz.durationSeconds, quiz.id, remaining, result, submitting]
  );

  // Countdown timer
  useEffect(() => {
    if (result) return;
    const t = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          submitAttempt('expire');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [result, submitAttempt]);

  // Auto-save every 20 seconds
  useEffect(() => {
    if (result) return;
    const saver = setInterval(() => {
      fetch(`/api/quizzes/${quiz.id}/attempt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attemptId,
          action: 'autosave',
          timeSpentSeconds: Math.max(0, quiz.durationSeconds - remaining),
          answers: buildPayload(),
        }),
      }).catch(() => {});
    }, 20000);
    return () => clearInterval(saver);
  }, [attemptId, buildPayload, quiz.durationSeconds, quiz.id, remaining, result]);

  if (result) {
    const visibleItems = onlyWrong ? result.reviewQuestions.filter((r) => !r.isCorrect) : result.reviewQuestions;
    return (
      <div className="space-y-5 animate-fade-in">
        <Card className="bg-[#1F2937] text-white border-0">
          <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <Badge className="bg-white/15 text-white border-white/20">
                {quiz.kind === 'mock_exam' ? 'Mock Exam Results' : 'Quiz Results'}
              </Badge>
              <h2 className="mt-2 text-2xl font-bold">{quiz.title}</h2>
              <p className="text-xs text-[#D1D5DB] mt-1">{quiz.disclaimer}</p>
            </div>
            <div className="text-left sm:text-right">
              <div className="text-4xl font-bold tabular-nums">{result.percentage}%</div>
              <div className="text-xs text-[#D1D5DB] mt-1">
                {result.score} / {result.totalQuestions} correct · +{result.xpEarned} XP
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Topic-by-Topic Breakdown</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {result.topicBreakdown.map((t) => (
              <div key={t.topicTitle} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#1F2937]">{t.topicTitle}</span>
                  <span className="tabular-nums text-muted-foreground">{t.correct}/{t.total} ({t.percentage}%)</span>
                </div>
                <ProgressBar
                  value={t.percentage}
                  barClassName={t.percentage >= 75 ? 'bg-emerald-500' : t.percentage >= 60 ? 'bg-amber-500' : 'bg-red-500'}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#1F2937]">Detailed Answer Explanations</h3>
          <div className="flex gap-2">
            <Button size="sm" variant={onlyWrong ? 'default' : 'outline'} onClick={() => setOnlyWrong((v) => !v)}>
              {onlyWrong ? 'Showing Incorrect Only' : 'Filter Incorrect Only'}
            </Button>
            <Button size="sm" variant="navy" onClick={onExit}>
              <RotateCcw className="h-3.5 w-3.5" /> New Session
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          {visibleItems.map((r) => (
            <Card key={r.index} className={r.isCorrect ? 'border-emerald-200' : 'border-red-200'}>
              <CardContent className="p-4 space-y-2 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-semibold text-[#1F2937] text-sm">
                    {r.index + 1}. {r.prompt}
                  </div>
                  <Badge variant={r.isCorrect ? 'success' : 'danger'}>
                    {r.isCorrect ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                    {r.isCorrect ? 'Correct' : 'Incorrect'}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-3 text-muted-foreground">
                  <span>Your answer: <strong className={r.isCorrect ? 'text-emerald-700' : 'text-red-700'}>{r.selectedAnswer || '(blank)'}</strong></span>
                  <span>Correct answer: <strong className="text-emerald-700">{r.correctAnswer}</strong></span>
                  {r.referenceCode && <Badge variant="muted">{r.referenceCode}</Badge>}
                </div>
                <div className="rounded-lg bg-gold-50 border border-border/80 p-3 text-foreground leading-relaxed">
                  <strong>Explanation:</strong> {r.explanation}
                  {r.solutionSteps && r.solutionSteps.length > 0 && (
                    <ol className="list-decimal list-inside mt-1.5 space-y-0.5 text-muted-foreground">
                      {r.solutionSteps.map((s, i) => <li key={i}>{s}</li>)}
                    </ol>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const q = quiz.questions[currentIdx];
  const answeredCount = Object.values(answers).filter((v) => v.trim().length > 0).length;
  const lowTime = remaining < 120;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Top Exam Bar */}
      <Card>
        <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#1F2937] text-sm sm:text-base">{quiz.title}</span>
              <Badge variant={quiz.isAIGenerated ? 'iris' : 'default'}>
                {quiz.isAIGenerated ? 'AI-Generated Practice' : 'Verified Practice Bank'}
              </Badge>
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">{quiz.disclaimer}</div>
          </div>
          <div className="flex items-center gap-3">
            <div
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-sm font-bold tabular-nums ${
                lowTime ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-[#1F2937] text-white'
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatDuration(remaining)}
            </div>
            <Button size="sm" onClick={() => submitAttempt('submit')} disabled={submitting}>
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Submit ({answeredCount}/{quiz.questions.length})
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-4">
        {/* Question Area */}
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="navy">Q{currentIdx + 1} / {quiz.questions.length}</Badge>
              <Badge variant="muted">{q.topicTitle}</Badge>
              <Badge variant="muted">{q.format.replace(/_/g, ' ')}</Badge>
              <Badge variant={q.difficulty === 'hard' ? 'danger' : q.difficulty === 'medium' ? 'warning' : 'success'}>
                {q.difficulty}
              </Badge>
            </div>
            <Button
              size="sm"
              variant={flagged[q.index] ? 'iris' : 'outline'}
              onClick={() => setFlagged((f) => ({ ...f, [q.index]: !f[q.index] }))}
            >
              <Flag className="h-3.5 w-3.5" />
              {flagged[q.index] ? 'Flagged' : 'Flag'}
            </Button>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="text-sm sm:text-base font-medium text-[#1F2937] leading-relaxed">{q.prompt}</div>

            {q.options && q.options.length > 0 ? (
              <div className="space-y-2.5">
                {q.options.map((opt, oi) => {
                  const active = answers[q.index] === opt;
                  return (
                    <button
                      key={oi}
                      onClick={() => setAnswers((a) => ({ ...a, [q.index]: opt }))}
                      className={`w-full rounded-xl border p-3.5 text-left text-xs sm:text-sm transition-all flex items-center gap-3 ${
                        active
                          ? 'border-gold-500 bg-gold-50 text-gold-700 font-medium shadow-sm'
                          : 'border-border bg-white text-[#1F2937] hover:bg-gold-50'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          active ? 'bg-gold-500 text-white' : 'bg-gold-50 text-muted-foreground'
                        }`}
                      >
                        {String.fromCharCode(65 + oi)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="text-xs text-muted-foreground">Type your exact answer:</div>
                <Input
                  placeholder="Enter your answer..."
                  value={answers[q.index] || ''}
                  onChange={(e) => setAnswers((a) => ({ ...a, [q.index]: e.target.value }))}
                />
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-border">
              <Button
                variant="outline"
                size="sm"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={currentIdx === quiz.questions.length - 1}
                onClick={() => setCurrentIdx((i) => Math.min(quiz.questions.length - 1, i + 1))}
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Navigator Grid */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Question Navigator</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-5 gap-2">
              {quiz.questions.map((item, idx) => {
                const isAns = Boolean(answers[item.index]?.trim());
                const isFlag = Boolean(flagged[item.index]);
                const isCur = idx === currentIdx;
                let cls = 'border-border bg-white text-muted-foreground';
                if (isFlag) cls = 'border-gold-400 bg-gold-100 text-gold-500 font-bold';
                else if (isAns) cls = 'border-gold-400 bg-gold-50 text-gold-700 font-semibold';
                if (isCur) cls += ' ring-2 ring-[#1F2937]';
                return (
                  <button
                    key={item.index}
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-9 rounded-lg border text-xs transition-all ${cls}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="text-[11px] text-muted-foreground space-y-1 pt-2 border-t border-border">
              <div>• Blue = Answered</div>
              <div>• Purple = Flagged for review</div>
              <div>• Auto-saves every 20 seconds</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
