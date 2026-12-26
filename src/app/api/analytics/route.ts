import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { handleApiError } from '@/lib/security';
import { getLevelFromXP } from '@/lib/utils';
import {
  Achievement,
  Flashcard,
  Notification,
  PerformanceRecord,
  QuizAttempt,
  StudySession,
  Tutorial,
  UploadedMaterial,
  User,
} from '@/models';
import { SEED_SUBJECTS } from '@/data/subjects';

export async function GET() {
  try {
    const session = await requireAuth();
    await connectDB();

    const [user, perf, attempts, sessions, achievements, notifications, materialsCount, dueCards, completedTutorials] =
      await Promise.all([
        User.findById(session.userId).lean(),
        PerformanceRecord.find({ userId: session.userId }).sort({ masteryScore: -1 }).lean(),
        QuizAttempt.find({ userId: session.userId, status: { $in: ['submitted', 'expired'] } })
          .sort({ submittedAt: -1 })
          .limit(20)
          .lean(),
        StudySession.find({ userId: session.userId }).sort({ startedAt: -1 }).limit(30).lean(),
        Achievement.find({ userId: session.userId }).sort({ earnedAt: -1 }).lean(),
        Notification.find({ userId: session.userId }).sort({ createdAt: -1 }).limit(10).lean(),
        UploadedMaterial.countDocuments({ userId: session.userId }),
        Flashcard.countDocuments({ userId: session.userId, nextReviewAt: { $lte: new Date() } }),
        Tutorial.countDocuments({ completedBy: session.userId }),
      ]);

    const quizAttempts = attempts.filter((a) => a.kind === 'quiz');
    const mockAttempts = attempts.filter((a) => a.kind === 'mock_exam');

    const quizAverage =
      quizAttempts.length > 0
        ? Math.round(quizAttempts.reduce((s, a) => s + a.percentage, 0) / quizAttempts.length)
        : perf.length > 0
          ? Math.round(perf.reduce((s, p) => s + p.masteryScore, 0) / perf.length)
          : 0;

    const totalStudyMinutes = sessions.reduce((s, sess) => s + sess.durationMinutes, 0);

    // Subject mastery map
    const subjectBuckets = new Map<string, { sum: number; count: number }>();
    for (const p of perf) {
      const b = subjectBuckets.get(p.subjectSlug) ?? { sum: 0, count: 0 };
      b.sum += p.masteryScore;
      b.count += 1;
      subjectBuckets.set(p.subjectSlug, b);
    }

    const subjectMastery = [...subjectBuckets.entries()].map(([slug, b]) => {
      const meta = SEED_SUBJECTS.find((s) => s.slug === slug);
      return {
        subjectSlug: slug,
        subject: meta?.shortTitle || slug,
        fullTitle: meta?.title || slug,
        mastery: Math.round(b.sum / Math.max(1, b.count)),
      };
    });

    // Weekly study minutes trend (last 7 days)
    const weeklyStudy: Array<{ day: string; minutes: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const mins = sessions
        .filter((s) => new Date(s.startedAt).toISOString().slice(0, 10) === iso)
        .reduce((sum, s) => sum + s.durationMinutes, 0);
      weeklyStudy.push({ day: label, minutes: mins });
    }

    const weakestTopics = [...perf].sort((a, b) => a.masteryScore - b.masteryScore).slice(0, 4);
    const strongestTopics = [...perf].sort((a, b) => b.masteryScore - a.masteryScore).slice(0, 4);

    // Deterministic personalized AI Study Coach messages grounded in actual DB scores
    const coachRecommendations = weakestTopics.slice(0, 3).map((t) => {
      const meta = SEED_SUBJECTS.find((s) => s.slug === t.subjectSlug);
      return {
        topicTitle: t.topicTitle,
        subjectSlug: t.subjectSlug,
        subjectShort: meta?.shortTitle || t.subjectSlug,
        score: t.masteryScore,
        severity: t.masteryScore < 60 ? 'priority' : t.masteryScore < 75 ? 'review' : 'maintain',
        message:
          t.masteryScore < 60
            ? `You scored ${t.masteryScore}% in ${t.topicTitle}. Your performance indicates you need focused practice on core concepts and worked solutions. Review the lesson and complete a targeted weak-topic quiz.`
            : `Your mastery in ${t.topicTitle} is ${t.masteryScore}%. Keep practicing computational problems to push past 85%.`,
      };
    });

    const levelInfo = getLevelFromXP(user?.xp ?? 0);

    return NextResponse.json({
      summary: {
        overallProgress: subjectMastery.length
          ? Math.round(subjectMastery.reduce((s, x) => s + x.mastery, 0) / subjectMastery.length)
          : 0,
        quizAverage,
        mockExamCount: mockAttempts.length,
        latestMockScore: mockAttempts[0]?.percentage ?? null,
        totalStudyMinutes,
        weeklyGoalMinutes: user?.weeklyGoalMinutes ?? 420,
        streakDays: user?.streakDays ?? 0,
        longestStreak: user?.longestStreak ?? 0,
        xp: user?.xp ?? 0,
        levelInfo,
        materialsCount,
        dueFlashcards: dueCards,
        completedTutorials,
      },
      subjectMastery,
      weeklyStudy,
      scoreHistory: attempts
        .slice(0, 8)
        .reverse()
        .map((a, idx) => ({
          label: a.kind === 'mock_exam' ? `Mock ${idx + 1}` : `Quiz ${idx + 1}`,
          score: a.percentage,
        })),
      weakestTopics,
      strongestTopics,
      coachRecommendations,
      recentSessions: sessions.slice(0, 8),
      achievements,
      notifications,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
