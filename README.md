# ExamEase — Chapter-Wise & Marks-Wise Examination Answer Workbook Platform

> **Study Smarter. Write Better. Score Better.**

ExamEase is a full-stack educational examination preparation platform built for **School students (Standards 8–12)**, **Diploma learners**, **Undergraduate & Engineering students**, and **Educators**. Instead of unstructured notes, ExamEase organizes model examination answers hierarchically by:

**University / Board → Level / Standard → Course / Branch → Semester → Subject → Chapter → Question → Marks (1M, 2M, 5M, 8M, 10M)**

---

## Key Features

- **Structured Answer Workbook Engine**: Marks-adapted layouts (2-mark concise definitions, 5-mark structured explanations, 10-mark full derivations with headings, KaTeX math equations, syntax-highlighted code, labeled SVG diagrams, tables, keywords, and exam-writing tips).
- **Honest Verification & Demo Labeling**: Unreviewed submissions never appear teacher-verified. All sample datasets are explicitly identified as demonstration content.
- **Typo-Tolerant Global Search**: Autocomplete suggestions, recent search history, marks/difficulty/verification filters, highlighted matches, and empty-result guidance.
- **A4 PDF & Print Workbook Generator**: Generates multi-page A4 PDF workbooks with cover page, table of contents, page numbers, headers/footers, and embedded diagrams, plus selective A4 print views (`/print`).
- **Student Account & Study Dashboard**: Registration/login, bookmarks, revision flags, custom collections, personal notes, chapter progress tracking, revision planner, and notification center.
- **Student Prep Tools (`/tools`)**: Quick Revision Mode, Practice Mode with self-evaluation checklist, Timed Mock Tests (with objective MCQ + written modes), Formula Library, Diagram Library, and Answer Writing Guide.
- **Teacher Portal (`/teacher`)**: Submit structured model answers, preview layouts, upload diagrams securely (`/api/uploads`), and execute the `DRAFT → SUBMITTED → UNDER_REVIEW → APPROVED / REJECTED → PUBLISHED` workflow.
- **Admin Control Panel (`/admin`)**: Server-enforced RBAC console with Recharts analytics, zero-result search gap insights, content publishing/archiving, bulk CSV/JSON export & import with duplicate detection, hierarchy CRUD, user permissions, report triage, and audit logs.
- **Multilingual-Ready Architecture**: English (`en`), Hindi (`hi`), and Marathi (`mr`) UI and manually-reviewed translation support.

---

## Demo Mode vs. Production Mode

| Aspect | Local Demonstration Mode (Default) | Production Mode (Supabase) |
| :--- | :--- | :--- |
| **Activation** | Automatic when `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` are blank | Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` |
| **Database** | Persistent atomic local datastore (`.examease-data/db.json`) seeded on first boot | PostgreSQL on Supabase (`supabase/migrations/001..003.sql`) |
| **Authentication** | Node `scrypt` password hashing + HMAC-SHA256 signed HTTP-only cookies | Supabase Auth (Email, Password Reset, optional Google OAuth) |
| **Security** | Server-side Zod validation, rate limiting, and RBAC checks | All server checks + PostgreSQL Row Level Security (RLS) policies |
| **Diagrams** | `/public/diagrams/*` and validated uploads in `/public/uploads/` | Supabase Storage bucket |

---

## Local Installation & Running

### Prerequisites
- Node.js 20+ (tested on Node v24.14.1)
- npm 10+

### Steps
```bash
# 1. Install dependencies
npm install

# 2. Create environment file (optional for Demo Mode)
cp .env.example .env.local

# 3. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo Evaluation Accounts (Demo Mode Only)
- **Student**: `student@examease.demo` / `Student@123`
- **Teacher Reviewer**: `teacher@examease.demo` / `Teacher@123`
- **Administrator**: `admin@examease.demo` / `Admin@123`

*(One-click quick-fill buttons are available on `/login` in Demo Mode.)*

---

## Production Setup (Supabase + Vercel)

1. Create a new Supabase project.
2. Execute the SQL migrations in order inside the Supabase SQL Editor:
   - [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql)
   - [`supabase/migrations/002_rls_policies.sql`](supabase/migrations/002_rls_policies.sql)
   - [`supabase/migrations/003_search_functions.sql`](supabase/migrations/003_search_functions.sql)
   - [`supabase/seed/seed.sql`](supabase/seed/seed.sql)
3. Create an admin user via Supabase Authentication, then promote their `role` in `public.profiles`:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'your-admin@domain.edu';
   ```
4. Deploy to Vercel and configure `.env.example` keys as Vercel Environment Variables (`SUPABASE_SERVICE_ROLE_KEY` and `EXAMEASE_SESSION_SECRET` server-only).

---

## Testing Commands

```bash
# TypeScript check
npm run typecheck

# Unit & Integration Tests (Vitest)
npm test

# End-to-End Browser Tests (Playwright)
npx playwright install chromium
npm run test:e2e

# Production Build
npm run build
```

---

## Documentation

- [System Architecture](docs/architecture.md)
- [Database ER Diagram](docs/er-diagram.md)
- [API Reference](docs/api.md)
