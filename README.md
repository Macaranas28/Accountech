# AccounTech AI

**Complete AI-Powered Accountancy Learning, Reviewing, and Problem-Solving Platform**  
Built for Philippine Accountancy students (aligned with PFRS, PAS, PSA, TRAIN / CREATE / EOPT Act, and Revised Corporation Code) and scalable for international IFRS education.

---

## Key Modules Implemented

1. **Dashboard (`/dashboard`)** — Executive KPI cards, Recharts subject mastery & weekly study charts, AI Study Coach recommendations, streak/XP level tracking, and honest configuration banners.
2. **My Subjects (`/subjects`, `/subjects/[slug]`)** — All 12 core Accountancy subjects with chapters, definitions, formulas, worked examples, practice problems, review questions, and authoritative references with effective dates.
3. **Reviewer Library (`/library`, `/library/[id]`)** — Private multi-format document upload pipeline (**PDF, DOCX, PPTX, TXT, JPG, JPEG, PNG**) with magic-byte validation, text extraction (`pdf-parse`, `mammoth`, `jszip` slide XML), Vision OCR hook, page-numbered chunking, OpenAI embeddings, organization by subject/chapter/topic/semester/folder, rename, reprocess, download, and delete.
4. **AI Personal Tutor (`/tutor`)** — Conversational tutor with 5 modes (*Beginner, Intermediate, Advanced, Exam Prep, Step-by-Step*), English / Filipino / Bilingual modes, source selector (*Built-in, Use My Materials, Combined*), chat history, prompt-injection defenses, and source citations with page numbers.
5. **Accounting Problem Solver (`/solver`)** — 12 specialized solver modes accepting text, PDF/image uploads, or library documents; outputs the mandatory 10-step pedagogical solution with balanced journal entries table and independent Debit/Credit verification.
6. **AI Quiz Generator (`/quizzes`)** — 6 presets, 6 question formats, randomized questions & answer choices, countdown timer, auto-save every 20s, instant grading, explanations, incorrect-only review, weak-topic drills, and verified bank + optional AI question generation.
7. **Mock Board Examination (`/mock-exam`)** — Standalone timed exam simulator with question navigator grid, flag-for-review, auto-submit on expiry, topic breakdown, and explicit non-official-board-exam disclaimer.
8. **Interactive Tutorials (`/tutorials`, `/tutorials/[slug]`)** — Structured lessons with objectives, worked examples, JE tables, common mistakes, interactive knowledge checks, completion XP (+60 XP), and embedded **Ask AI Tutor About This Lesson** drawer.
9. **AI Flashcards (`/flashcards`)** — Flip-card animation, SM-2 spaced repetition scheduling (*Easy / Medium / Difficult*), manual creation, import from quiz mistakes, and AI generation.
10. **Interactive Accounting Workspace (`/workspace`)** — Journal Entry Practice, Trial Balance Validator (with transposition/divisible-by-9 hint), Financial Statement Builder (IS, SFP, Cash Flow, Changes in Equity), and Bank Reconciliation Proof Builder.
11. **Accounting Calculator Center (`/calculators`)** — 17 deterministic verified calculators showing formula, substitution, step-by-step computation, schedule tables, explanation, and proof check.
12. **Personalized Study Planner (`/planner`)** — Auto-schedules daily study tasks prioritizing weakest topics from `PerformanceRecord`, tracks completion (+25 XP), and toggles reminders.
13. **Performance Analytics & Gamification (`/analytics`)** — Subject mastery charts, quiz score trendline, weakest/strongest topics, AI Study Coach insights, XP leveling, streaks, and earned badges.
14. **Administrator Dashboard (`/admin`)** — RBAC-protected management console for users, curriculum counts, AI token usage monitoring, material moderation, and audit logs.
15. **Settings (`/settings`)** — Student profile, tutor language, study goals, optional gamification toggle, and live platform service status.

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Radix UI primitives, Lucide React, Recharts, Sonner
- **Backend:** Next.js API Route Handlers, Zod validation, sliding-window rate limiter, centralized error handling
- **Database:** MongoDB + Mongoose (17 collections: `User`, `Subject`, `Topic`, `Tutorial`, `Question`, `Quiz`, `QuizAttempt`, `UploadedMaterial`, `DocumentChunk`, `AIConversation`, `Flashcard`, `StudyPlan`, `StudySession`, `PerformanceRecord`, `Achievement`, `Notification`, `AuditLog`)
- **AI / RAG:** OpenAI SDK (compatible with custom `OPENAI_BASE_URL`), embeddings, hybrid cosine + keyword retrieval, Vision OCR, structured JSON outputs
- **Security:** `bcryptjs` (cost 12), `jose` HS256 HttpOnly session cookies, RBAC middleware, magic-byte file verification, prompt-injection sanitization wrappers (`<untrusted_reference_materials>`), user-isolated private storage

---

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your credentials:
   - `MONGODB_URI` — Local MongoDB or MongoDB Atlas connection string
   - `AUTH_SECRET` — Strong 32+ character secret
   - `OPENAI_API_KEY` — OpenAI or OpenAI-compatible API key *(optional for deterministic tools; required for live AI Tutor, AI Problem Solver, Vision OCR, embeddings, and AI generation)*
   - `STORAGE_PROVIDER` — `local` (default private `./storage/uploads`) or `cloudinary` / `s3`

3. **Seed the database (all 12 subjects, topics, tutorials, verified question bank, admin & demo student):**
   ```bash
   npm run seed
   ```
   Default seeded logins (change in `.env.local` before seeding in production):
   - **Student:** `student@accountech.ph` / `ChangeMe!Student2026`
   - **Admin:** `admin@accountech.ph` / `ChangeMe!Admin2026`

4. **Run deterministic engine verification tests:**
   ```bash
   npm run test:engines
   ```

5. **Run development server:**
   ```bash
   npm run dev
   ```

6. **Production build:**
   ```bash
   npm run typecheck
   npm run build
   npm run start
   ```

---

## Honest Feature Disclosure

- **Without `OPENAI_API_KEY`:** AccounTech AI explicitly returns HTTP `503 AI_NOT_CONFIGURED` and shows an honest setup banner. It **never** fabricates fake AI answers or fake OCR output.
- **Deterministic features that work offline with zero API keys:** All 17 Accounting Calculators, Interactive Accounting Workspace validators, built-in 12-subject library & tutorials, PDF/DOCX/PPTX/TXT text extraction & chunking, keyword retrieval, verified question bank quizzes/mock exams, SM-2 flashcard scheduling, and study schedule generation.

---

## Deployment Notes

- Deploy to **Vercel**, **Railway**, **Render**, or any Node 20+/22+ container host with MongoDB Atlas.
- For serverless hosts (e.g., Vercel), configure `STORAGE_PROVIDER=cloudinary` (or wire your S3 bucket adapter in `src/lib/storage.ts`) because local disk storage is ephemeral.
- Note: Upgrade `next` to the latest patched 15.x release before public internet deployment to pick up upstream security advisories.
