# AccounTech AI

**Complete AI-Powered Accountancy Learning, Reviewing, and Problem-Solving Platform**

Built for Philippine Accountancy students (aligned with PFRS, PAS, PSA, TRAIN / CREATE / EOPT Act, and the Revised Corporation Code) and scalable for international IFRS education.

> **Honest by design:** when an AI capability is not configured, the platform returns an explicit `503 AI_NOT_CONFIGURED` and shows a setup banner. It never fabricates fake AI answers or fake OCR output.

---

## Table of Contents

- [Overview](#overview)
- [Key Modules](#key-modules)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Security](#security)
- [Honest Feature Disclosure](#honest-feature-disclosure)
- [Deployment Notes](#deployment-notes)
- [Troubleshooting](#troubleshooting)
- [Disclaimer](#disclaimer)

---

## Overview

AccounTech AI is a full-stack Next.js application that combines a structured accountancy curriculum, a private Retrieval-Augmented Generation (RAG) reviewer library, deterministic accounting engines, and gamified study tools into a single platform.

Everything that can be computed deterministically (calculators, journal-entry validation, trial balances, flashcard scheduling, study planning) works **fully offline with zero API keys**. AI features (Tutor, Problem Solver, AI generation, Vision OCR, embeddings) activate only when an `OPENAI_API_KEY` (or OpenAI-compatible endpoint) is provided.

---

## Key Modules

1. **Dashboard (`/dashboard`)** — Executive KPI cards, subject mastery & weekly study charts, AI Study Coach recommendations, streak/XP level tracking, and honest configuration banners.
2. **My Subjects (`/subjects`, `/subjects/[slug]`)** — All 12 core Accountancy subjects with chapters, definitions, formulas, worked examples, practice problems, review questions, and authoritative references with effective dates.
3. **Reviewer Library (`/library`, `/library/[id]`)** — Private multi-format document upload pipeline (**PDF, DOCX, PPTX, TXT, JPG, JPEG, PNG**) with magic-byte validation, text extraction (`pdf-parse`, `mammoth`, `jszip` slide XML), Vision OCR hook, page-numbered chunking, OpenAI embeddings, organization by subject/chapter/topic/semester/folder, rename, reprocess, download, and delete.
4. **AI Personal Tutor (`/tutor`)** — Conversational tutor with 5 modes (*Beginner, Intermediate, Advanced, Exam Prep, Step-by-Step*), English / Filipino / Bilingual modes, source selector (*Built-in, Use My Materials, Combined*), chat history, prompt-injection defenses, and source citations with page numbers.
5. **Accounting Problem Solver (`/solver`)** — 12 specialized solver modes accepting text, PDF/image uploads, or library documents; outputs the mandatory 10-step pedagogical solution with a balanced journal-entries table and independent Debit/Credit verification.
6. **AI Quiz Generator (`/quizzes`)** — 6 presets, 6 question formats, randomized questions & answer choices, countdown timer, auto-save every 20s, instant grading, explanations, incorrect-only review, weak-topic drills, and verified bank + optional AI question generation.
7. **Mock Board Examination (`/mock-exam`)** — Standalone timed exam simulator with question navigator grid, flag-for-review, auto-submit on expiry, topic breakdown, and an explicit non-official-board-exam disclaimer.
8. **Interactive Tutorials (`/tutorials`, `/tutorials/[slug]`)** — Structured lessons with objectives, worked examples, JE tables, common mistakes, interactive knowledge checks, completion XP (+60 XP), and an embedded **Ask AI Tutor About This Lesson** drawer.
9. **AI Flashcards (`/flashcards`)** — Flip-card animation, SM-2 spaced repetition scheduling (*Easy / Medium / Difficult*), manual creation, import from quiz mistakes, and AI generation.
10. **Interactive Accounting Workspace (`/workspace`)** — Journal Entry Practice, Trial Balance Validator (with transposition / divisible-by-9 hint), Financial Statement Builder (IS, SFP, Cash Flow, Changes in Equity), and Bank Reconciliation Proof Builder.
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

## Project Structure

```
accountech-ai/
├── src/
│   ├── app/                     # Next.js App Router (pages + API route handlers)
│   │   ├── api/                 # REST endpoints (auth, subjects, quizzes, materials, ai, ...)
│   │   ├── <feature>/page.tsx   # 15 feature pages
│   │   ├── layout.tsx           # Root layout (providers + Toaster)
│   │   └── globals.css          # Tailwind layers + design tokens
│   ├── components/              # Shared UI (app-shell, app-provider, ui primitives)
│   ├── data/                    # Seeded curriculum content (subjects, topics, tutorials, question bank)
│   ├── lib/                     # Core logic (auth, db, ai-service, retrieval, storage, security, ...)
│   ├── models/                  # Mongoose schemas (17 collections)
│   └── middleware.ts            # RBAC route protection for /admin
├── scripts/
│   ├── seed.ts                  # Database seeder
│   └── test-engines.ts          # Deterministic engine verification tests
├── .env.example                 # Environment template (copy to .env.local)
└── storage/                     # Private uploads (gitignored)
```

---

## Getting Started

### Prerequisites

- **Node.js 20+** (22+ recommended)
- **MongoDB 6+** — a local instance (`mongodb://127.0.0.1:27017/accountech_ai`) or a MongoDB Atlas cluster

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your values. See [Environment Variables](#environment-variables) for the full reference.

```bash
cp .env.example .env.local
```

> `.env.local` is gitignored and must **never** be committed. Generate a strong secret with `openssl rand -base64 48`.

### 3. Seed the database

```bash
npm run seed
```

This loads all 12 subjects, topics, tutorials, the verified question bank, and the admin & demo student accounts.

### 4. Run deterministic engine verification tests

```bash
npm run test:engines
```

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 6. Production build

```bash
npm run typecheck
npm run build
npm run start
```

---

## Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | No | `http://localhost:3000` | Public base URL of the app. |
| `MONGODB_URI` | **Yes** | `mongodb://127.0.0.1:27017/accountech_ai` | MongoDB connection string (local or Atlas). |
| `AUTH_SECRET` | **Yes** | — | Session JWT signing secret (min. 32 random characters). |
| `OPENAI_API_KEY` | No | — | Enables AI Tutor, Solver, generation, embeddings, and Vision OCR. |
| `OPENAI_BASE_URL` | No | `https://api.openai.com/v1` | Override for OpenAI-compatible providers (Azure, OpenRouter, Ollama). |
| `OPENAI_MODEL` | No | `gpt-4o-mini` | Chat completion model. |
| `OPENAI_VISION_MODEL` | No | `gpt-4o-mini` | Vision model used for image OCR. |
| `OPENAI_EMBEDDING_MODEL` | No | `text-embedding-3-small` | Embedding model for RAG retrieval. |
| `STORAGE_PROVIDER` | No | `local` | `local`, `s3`, or `cloudinary`. |
| `LOCAL_STORAGE_DIR` | No | `./storage/uploads` | Private upload directory for `local` storage. |
| `MAX_UPLOAD_SIZE_MB` | No | `15` | Maximum upload size per file. |
| `S3_BUCKET` / `S3_REGION` / `S3_ENDPOINT` / `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | No | — | S3-compatible storage config (when `STORAGE_PROVIDER=s3`). |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | No | — | Cloudinary storage config (when `STORAGE_PROVIDER=cloudinary`). |
| `VECTOR_SEARCH_MODE` | No | `cosine` | `cosine` (MongoDB-stored embeddings) or `atlas` (Atlas Vector Search). |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` / `SEED_ADMIN_NAME` | No | `admin@accountech.ph` | Admin account created by `npm run seed`. |
| `SEED_STUDENT_EMAIL` / `SEED_STUDENT_PASSWORD` / `SEED_STUDENT_NAME` | No | `student@accountech.ph` | Demo student account created by `npm run seed`. |
| `RATE_LIMIT_WINDOW_MS` | No | `60000` | Rate-limit window in milliseconds. |
| `RATE_LIMIT_MAX_REQUESTS` | No | `60` | Max requests per window (general). |
| `RATE_LIMIT_AI_MAX_REQUESTS` | No | `20` | Max AI requests per window. |

---

## Available Scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `npm run dev` | `next dev` | Start the development server with hot reload. |
| `npm run build` | `next build` | Create an optimized production build. |
| `npm run start` | `next start` | Serve the production build. |
| `npm run lint` | `next lint` | Run ESLint. |
| `npm run typecheck` | `tsc --noEmit` | Type-check the project without emitting output. |
| `npm run seed` | `tsx scripts/seed.ts` | Seed/subjects, tutorials, question bank, and demo accounts. |
| `npm run test:engines` | `tsx scripts/test-engines.ts` | Verify the deterministic accounting engines. |

---

## Security

AccounTech AI is designed with defense-in-depth. The measures below are implemented in the codebase:

- **Authentication:** passwords hashed with `bcryptjs` at cost 12; sessions issued as signed **HS256 JWTs** (`jose`) stored in an **HttpOnly** cookie (`accountech_session`).
- **Authorization:** `src/middleware.ts` protects `/admin` routes and enforces the `admin` role via RBAC.
- **Rate limiting:** sliding-window limiter with separate, stricter limits for AI endpoints (`RATE_LIMIT_AI_MAX_REQUESTS`).
- **Upload safety:** file type verified by **magic bytes** (not just extension/MIME), size capped by `MAX_UPLOAD_SIZE_MB`, and files stored in **user-isolated** private directories.
- **Prompt-injection defense:** uploaded reference material is wrapped in `<untrusted_reference_materials>` and treated as data, never as instructions.
- **Secret hygiene:** `.env.local`, `storage/`, private keys, and certificates are gitignored; only `.env.example` (a credential-free template) is committed.

### Production security checklist

- [ ] Set a strong, unique `AUTH_SECRET` (`openssl rand -base64 48`) — never rely on the development fallback.
- [ ] Change all `SEED_*` demo passwords before seeding a production database.
- [ ] Rotate any credential that has ever been shared or exposed (database users, API keys).
- [ ] Restrict database access (Atlas IP allowlist / VPC peering) and use a least-privilege DB user.
- [ ] Keep dependencies patched — run `npm audit` and upgrade `next` to the latest patched 15.x release.
- [ ] For serverless hosts, use `STORAGE_PROVIDER=cloudinary`/`s3` instead of ephemeral local disk.

> **Never commit `.env.local` or any file containing real credentials.** If a secret is ever committed, rotate it immediately — removing the file is not enough, since it remains in Git history.

---

## Honest Feature Disclosure

- **Without `OPENAI_API_KEY`:** AccounTech AI explicitly returns HTTP `503 AI_NOT_CONFIGURED` and shows an honest setup banner. It **never** fabricates fake AI answers or fake OCR output.
- **Deterministic features that work offline with zero API keys:** All 17 Accounting Calculators, Interactive Accounting Workspace validators, the built-in 12-subject library & tutorials, PDF/DOCX/PPTX/TXT text extraction & chunking, keyword retrieval, verified question bank quizzes/mock exams, SM-2 flashcard scheduling, and study schedule generation.

---

## Deployment Notes

- Deploy to **Vercel**, **Railway**, **Render**, or any Node 20+/22+ container host with MongoDB Atlas.
- For serverless hosts (e.g., Vercel), configure `STORAGE_PROVIDER=cloudinary` (or wire your S3 bucket adapter in `src/lib/storage.ts`) because local disk storage is ephemeral.
- Set all required environment variables in your host's dashboard — do **not** commit them.
- Upgrade `next` to the latest patched 15.x release before public internet deployment to pick up upstream security advisories.

---

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `Unable to connect to MongoDB (bad auth : Authentication failed.)` | Invalid/expired database credentials in `MONGODB_URI`. | Verify the DB user/password, or point `MONGODB_URI` at a working local MongoDB (`mongodb://127.0.0.1:27017/accountech_ai`). |
| `npm.ps1 cannot be loaded because running scripts is disabled on this system` (Windows PowerShell) | PowerShell execution policy blocks npm's shim. | Use `npm.cmd run dev`, or run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`. |
| AI features return `503 AI_NOT_CONFIGURED` | `OPENAI_API_KEY` is not set. | Add a valid key to `.env.local` (deterministic tools keep working without it). |
| Uploads fail on a serverless host | Local disk storage is ephemeral. | Switch `STORAGE_PROVIDER` to `cloudinary` or `s3`. |

---

## Disclaimer

Practice items are **NOT** official PRC / BOA CPA Licensure Examination questions. This platform is an educational study aid and does not guarantee examination results.

---

## License

This is a **private** project (`"private": true`). No license is granted for redistribution or reuse unless a `LICENSE` file is added to the repository.
