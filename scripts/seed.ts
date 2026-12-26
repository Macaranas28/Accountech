import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import {
  Achievement,
  Flashcard,
  Notification,
  PerformanceRecord,
  Question,
  StudyPlan,
  StudySession,
  Subject,
  Topic,
  Tutorial,
  User,
} from '../src/models';
import { SEED_SUBJECTS } from '../src/data/subjects';
import { SEED_TOPICS } from '../src/data/topics';
import { SEED_TUTORIALS } from '../src/data/tutorials';
import { SEED_QUESTIONS } from '../src/data/question-bank';

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('ERROR: MONGODB_URI environment variable is required to seed the database.');
    console.error('Example: $env:MONGODB_URI="mongodb://127.0.0.1:27017/accountech_ai"; npm run seed');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB for seeding...');

  // 1. Seed 12 Subjects
  const subjectMap = new Map<string, mongoose.Types.ObjectId>();
  for (const s of SEED_SUBJECTS) {
    const doc = await Subject.findOneAndUpdate(
      { slug: s.slug },
      { $set: s },
      { upsert: true, new: true }
    );
    subjectMap.set(s.slug, doc._id);
  }
  console.log(`Seeded ${subjectMap.size} subjects.`);

  // 2. Seed Topics
  const topicMap = new Map<string, mongoose.Types.ObjectId>();
  for (const t of SEED_TOPICS) {
    const subjectId = subjectMap.get(t.subjectSlug);
    if (!subjectId) continue;
    const doc = await Topic.findOneAndUpdate(
      { subjectSlug: t.subjectSlug, slug: t.slug },
      { $set: { ...t, subjectId } },
      { upsert: true, new: true }
    );
    topicMap.set(`${t.subjectSlug}:${t.slug}`, doc._id);
  }
  console.log(`Seeded ${topicMap.size} topics.`);

  // 3. Seed Interactive Tutorials
  for (const tut of SEED_TUTORIALS) {
    const subjectId = subjectMap.get(tut.subjectSlug);
    if (!subjectId) continue;
    await Tutorial.findOneAndUpdate(
      { slug: tut.slug },
      { $set: { ...tut, subjectId } },
      { upsert: true, new: true }
    );
  }
  console.log(`Seeded ${SEED_TUTORIALS.length} interactive tutorials.`);

  // 4. Seed Verified Question Bank
  for (const q of SEED_QUESTIONS) {
    await Question.findOneAndUpdate(
      { subjectSlug: q.subjectSlug, prompt: q.prompt },
      { $set: { ...q, source: 'verified_bank', isPublic: true } },
      { upsert: true, new: true }
    );
  }
  console.log(`Seeded ${SEED_QUESTIONS.length} verified practice questions.`);

  // 5. Seed Admin & Demo Student Accounts
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@accountech.ph';
  const adminPass = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe!Admin2026';
  const studentEmail = process.env.SEED_STUDENT_EMAIL || 'student@accountech.ph';
  const studentPass = process.env.SEED_STUDENT_PASSWORD || 'ChangeMe!Student2026';

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: process.env.SEED_ADMIN_NAME || 'AccounTech Administrator',
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPass, 12),
      role: 'admin',
      academicYear: 'CPA Faculty / Admin',
      preferredLanguage: 'en',
      xp: 0,
      streakDays: 0,
    });
    console.log(`Created admin account: ${adminEmail}`);
  }

  let student = await User.findOne({ email: studentEmail });
  if (!student) {
    student = await User.create({
      name: process.env.SEED_STUDENT_NAME || 'Maria Santos',
      email: studentEmail,
      passwordHash: await bcrypt.hash(studentPass, 12),
      role: 'student',
      academicYear: '4th Year BSA — CPALE Track',
      school: 'De La Salle / UP / UST Sample BSA Program',
      preferredLanguage: 'bilingual',
      targetExamDate: new Date('2027-05-23'),
      dailyStudyMinutes: 120,
      xp: 640,
      streakDays: 5,
      longestStreak: 9,
      lastStudyDate: new Date(),
    });
    console.log(`Created demo student account: ${studentEmail}`);
  }

  // 6. Seed Starter Flashcards, Study Sessions, Performance, Study Plan for Demo Student
  const cardCount = await Flashcard.countDocuments({ userId: student._id });
  if (cardCount === 0) {
    await Flashcard.insertMany([
      {
        userId: student._id,
        subjectSlug: 'financial-accounting-reporting',
        topicTitle: 'Bank Reconciliation',
        front: 'Which reconciling items require adjusting journal entries on the company’s books?',
        back: 'Only BOOK-side items: credit memos (collections/interest), debit memos (bank charges), NSF checks, and book errors. Never journalize DIT or OC.',
        source: 'built_in',
      },
      {
        userId: student._id,
        subjectSlug: 'intermediate-accounting',
        topicTitle: 'PAS 2 Inventories',
        front: 'Which inventory cost formula is prohibited under PAS 2?',
        back: 'LIFO (Last-In, First-Out) is prohibited. Only Specific Identification, FIFO, and Weighted Average are allowed.',
        source: 'built_in',
      },
      {
        userId: student._id,
        subjectSlug: 'taxation',
        topicTitle: 'EOPT Act (RA 11976)',
        front: 'What is the unified principal invoice for both goods and services under RA 11976 (effective Jan 2024)?',
        back: 'The VAT Invoice (for VAT-registered taxpayers) or Invoice (for non-VAT), shifting services to gross sales accrual basis.',
        source: 'built_in',
      },
      {
        userId: student._id,
        subjectSlug: 'auditing-assurance',
        topicTitle: 'Audit Risk Model',
        front: 'State the Audit Risk Model formula and the relationship between RMM and Detection Risk.',
        back: 'AR = IR × CR × DR. Risk of Material Misstatement (IR × CR) has an INVERSE relationship with acceptable Detection Risk.',
        source: 'built_in',
      },
    ]);
  }

  const perfCount = await PerformanceRecord.countDocuments({ userId: student._id });
  if (perfCount === 0) {
    await PerformanceRecord.insertMany([
      { userId: student._id, subjectSlug: 'financial-accounting-reporting', topicSlug: 'bank-reconciliation', topicTitle: 'Bank Reconciliation', correctCount: 9, attemptCount: 20, masteryScore: 45, lastScore: 45 },
      { userId: student._id, subjectSlug: 'intermediate-accounting', topicSlug: 'ppe-depreciation-impairment', topicTitle: 'PPE Depreciation (PAS 16)', correctCount: 16, attemptCount: 20, masteryScore: 80, lastScore: 85 },
      { userId: student._id, subjectSlug: 'taxation', topicSlug: 'vat-and-eopt-rules', topicTitle: '12% VAT & EOPT Act', correctCount: 14, attemptCount: 20, masteryScore: 70, lastScore: 75 },
      { userId: student._id, subjectSlug: 'management-accounting', topicSlug: 'cvp-and-breakeven', topicTitle: 'CVP & Break-Even Analysis', correctCount: 17, attemptCount: 20, masteryScore: 85, lastScore: 90 },
      { userId: student._id, subjectSlug: 'auditing-assurance', topicSlug: 'audit-risk-model', topicTitle: 'Audit Risk Model', correctCount: 12, attemptCount: 20, masteryScore: 60, lastScore: 60 },
      { userId: student._id, subjectSlug: 'business-law-regulations', topicSlug: 'revised-corporation-code-basics', topicTitle: 'Revised Corporation Code', correctCount: 15, attemptCount: 20, masteryScore: 75, lastScore: 80 },
    ]);
  }

  const sessionCount = await StudySession.countDocuments({ userId: student._id });
  if (sessionCount === 0) {
    const now = Date.now();
    await StudySession.insertMany([
      { userId: student._id, subjectSlug: 'financial-accounting-reporting', activityType: 'tutorial', topicTitle: 'Bank Reconciliation', durationMinutes: 40, xpEarned: 60, startedAt: new Date(now - 86400000 * 4) },
      { userId: student._id, subjectSlug: 'taxation', activityType: 'quiz', topicTitle: '12% VAT & EOPT Act', durationMinutes: 25, xpEarned: 80, startedAt: new Date(now - 86400000 * 3) },
      { userId: student._id, subjectSlug: 'intermediate-accounting', activityType: 'workspace', topicTitle: 'Adjusting Entries', durationMinutes: 50, xpEarned: 75, startedAt: new Date(now - 86400000 * 2) },
      { userId: student._id, subjectSlug: 'management-accounting', activityType: 'quiz', topicTitle: 'CVP Analysis', durationMinutes: 30, xpEarned: 90, startedAt: new Date(now - 86400000 * 1) },
      { userId: student._id, subjectSlug: 'auditing-assurance', activityType: 'flashcards', topicTitle: 'Audit Risk Model', durationMinutes: 20, xpEarned: 45, startedAt: new Date(now) },
    ]);
  }

  const planCount = await StudyPlan.countDocuments({ userId: student._id });
  if (planCount === 0) {
    const d = (offset: number) => new Date(Date.now() + offset * 86400000);
    await StudyPlan.create({
      userId: student._id,
      title: 'CPALE Mid-Year Readiness Sprint',
      goal: 'Strengthen FAR, Taxation (EOPT), and Auditing risk topics before mock boards.',
      examDate: new Date('2027-05-23'),
      subjects: ['financial-accounting-reporting', 'taxation', 'auditing-assurance', 'intermediate-accounting'],
      dailyAvailableMinutes: 120,
      generatedByAI: false,
      tasks: [
        { title: 'Review Bank Reconciliation Tutorial & JEs', subjectSlug: 'financial-accounting-reporting', topicTitle: 'Bank Reconciliation', scheduledDate: d(0), durationMinutes: 45, priority: 'high', completed: false, reminderEnabled: true },
        { title: 'Practice 10 Bank Reconciliation Questions', subjectSlug: 'financial-accounting-reporting', topicTitle: 'Bank Reconciliation', scheduledDate: d(1), durationMinutes: 35, priority: 'high', completed: false, reminderEnabled: true },
        { title: 'EOPT Act VAT Invoicing Drill', subjectSlug: 'taxation', topicTitle: '12% VAT & EOPT Act', scheduledDate: d(2), durationMinutes: 40, priority: 'medium', completed: false, reminderEnabled: true },
        { title: 'Audit Risk Model Flashcard Review', subjectSlug: 'auditing-assurance', topicTitle: 'Audit Risk Model', scheduledDate: d(3), durationMinutes: 25, priority: 'medium', completed: true, reminderEnabled: false },
      ],
    });
  }

  const achCount = await Achievement.countDocuments({ userId: student._id });
  if (achCount === 0) {
    await Achievement.insertMany([
      { userId: student._id, code: 'first_session', title: 'First Ledger Entry', description: 'Completed your first study activity on AccounTech AI.', icon: 'BookCheck', xpBonus: 50 },
      { userId: student._id, code: 'xp_500', title: 'Rising Accountant', description: 'Accumulated 500+ total XP.', icon: 'Award', xpBonus: 120 },
    ]);
  }

  const notifCount = await Notification.countDocuments({ userId: student._id });
  if (notifCount === 0) {
    await Notification.create({
      userId: student._id,
      title: 'AI Study Coach Recommendation',
      message: 'Your Bank Reconciliation mastery is at 45%. Review the tutorial and try a focused 5-question drill.',
      type: 'coach',
      href: '/tutorials/bank-reconciliation-mastery',
    });
  }

  console.log('AccounTech AI database seed completed successfully.');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
