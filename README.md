# Kasturi College of Engineering — Official-Style College Website & Academic Portal

A full-stack, responsive engineering college web platform built exclusively for **Kasturi College of Engineering** using Next.js App Router, TypeScript, Tailwind CSS, Zod, KaTeX, jsPDF, Recharts, and Supabase PostgreSQL (with automatic Local Demonstration Mode fallback).

> **Honesty & Editable Placeholder Notice:** All sample institutional descriptions, demonstration faculty placeholders, admission fee notes, schedules, and demonstration study answers included in the repository seed are clearly labeled as **`DEMO`** or **`Editable Placeholder`**. No official college history, accreditation, university affiliation, rankings, faculty names, or official results are fabricated. Administrators can replace every placeholder cleanly via the Admin Dashboard (`/admin`).

---

## Key Capabilities

### Public Institutional Website
- **Homepage (`/`)**: Hero showcase, editable Quick Links, Mission & Vision preview, configurable Academic Programs & Departments, Campus Facilities, Latest Notices, Campus Life highlights, editable Statistics, Light/Dark mode, and responsive navigation dropdowns.
- **About (`/about`)**: History, Vision & Mission, Principal's Message, Management, Infrastructure, Achievements, and Policies — all editable from Website Settings in Admin.
- **Academics (`/academics`, `/academics/courses`, `/academics/calendar`, `/academics/regulations`, `/academics/syllabus`, `/academics/examinations`, `/academics/results`)**: 8-level academic hierarchy (`College -> Course -> Branch -> Academic Year -> Semester -> Subject -> Unit -> Chapter -> Topic`), Academic Calendar PDF download, and Regulations.
- **Departments (`/departments`, `/departments/[slug]`)**: Configurable department pages (e.g., Computer, Mechanical, Civil, Electronics, Electrical Engineering) with overview, laboratories, facilities, faculty directory, study materials, student projects, events, and notices.
- **Admissions (`/admissions`)**: Configurable eligibility, procedure, document checklist, fee/deadline placeholders, FAQs, Admissions Information PDF download/preview, and validated Admissions Enquiry submission stored securely in the database.
- **Faculty Directory (`/faculty`)**: Searchable and filterable faculty cards displaying authorized placeholder/verified profiles.
- **Facilities (`/facilities`) & Campus Life (`/campus-life`)**: Library, laboratories, workshops, auditorium, technical festivals, seminars, sports, cultural activities, student projects, and galleries.
- **Notices (`/notices`), Contact & Feedback (`/contact`), Privacy (`/privacy`) & Terms (`/terms`), SEO (`sitemap.xml`, `robots.txt`)**.

### Study Material, Question Bank & Search
- **Study Resources (`/resources`, `/subjects`, `/subjects/[subjectSlug]/[chapterSlug]/[questionSlug]`, `/tools`, `/print`)**:
  - Structured Question Bank supporting **2, 4, 5, 8, and 10-mark** academic questions with definitions, step-by-step explanations, KaTeX mathematical formulas, labeled SVG/image diagrams, code blocks, numbered points, tables, and visual A4 PDF export + in-app PDF Viewer Modal.
  - Sample answers are labeled **`Demo Sample (Not Official)`** unless marked reviewed via the faculty workflow (**`Faculty Reviewed (Demo Workflow)`**).
  - Study Tools (`/tools`): Revision Checklist, Practice Mode, Timed Mock Test, Formula Sheet, and Diagram Gallery.
- **Global Search (`/search` & Header Search Bar)**: Instant search across 9 entities (`department`, `course`, `subject`, `chapter`, `question`, `faculty`, `notice`, `event`, `material`) with typo tolerance, recent searches, filters, sorting, and highlighted matches.

### Role-Based Portals & Security
- **Student Corner & Dashboard (`/student-corner`, `/dashboard`)**: Profile settings, bookmarks, collections, personal notes, progress tracker, study planner, download history, timetable, notifications, student feedback, data export (`GET /api/auth/me?export=1`), and account deletion (`DELETE /api/auth/me`).
- **Faculty Portal (`/faculty-portal`)**: Assigned subject management, study material/PDF/diagram uploads (`POST /api/uploads` with strict MIME/magic-byte validation), assignment management, question/answer creation, review workflow (`SUBMITTED -> UNDER_REVIEW -> APPROVED` / `REJECTED`), and student feedback review.
- **Administration Dashboard (`/admin`)**: Institutional metrics overview + charts, Website Settings CMS, Department & Faculty Manager, Academic Hierarchy & Syllabus Manager, Question Bank moderation & publishing, Bulk JSON Import/Export, Admissions Enquiry status workflow, Notices & Events publishing, User Role Manager, Feedback/Contact/Content Reports resolution, and Audit Logs.
- **RBAC Enforcement**: Server-side session cookies (`kce_session` signed with HMAC-SHA256 in Demo Mode, Supabase Auth + Row Level Security in Production Mode) returning HTTP `401`/`403` on unauthorized access.

---

## Tech Stack

- **Framework**: Next.js 16 App Router (`react` 19, TypeScript 5)
- **Styling & UI**: Tailwind CSS v4, Lucide icons, custom Navy/White/Gold institutional theme with Light & Dark modes
- **Validation**: Zod schemas (`lib/validation/schemas.ts`)
- **Math & Charts**: KaTeX (`katex`), Recharts (`recharts`)
- **PDF Generation**: Server-side `jspdf` (`app/api/pdf`, `lib/pdf/server-pdf.ts`) and Client-side `jspdf` (`lib/pdf/client-pdf.ts`)
- **Backend / Database**: Supabase PostgreSQL, Auth & Storage (`supabase/migrations/001..003.sql`) + automatic Local Demo Store (`.kce-data/db.json`)
- **Testing**: Vitest (Unit & Integration) + Playwright (End-to-End Chromium)

---

## Quick Start (Local Demonstration Mode — Zero Setup)

When Supabase keys are omitted, the app runs automatically in **Local Demonstration Mode** backed by `.kce-data/db.json`.

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template (optional in local demo mode)
cp .env.example .env.local

# 3. Start development server
npm run dev
```

Open `http://localhost:3000`.

### Demo Login Credentials
| Role | Email | Password | Portal |
|---|---|---|---|
| **Administrator** | `admin@kasturicollege.demo` | `Admin@123` | `/admin` |
| **Faculty** | `faculty@kasturicollege.demo` | `Faculty@123` | `/faculty-portal` |
| **Student** | `student@kasturicollege.demo` | `Student@123` | `/dashboard` |

---

## Production Setup (Supabase PostgreSQL + Auth + Storage)

1. Create a new Supabase project at <https://supabase.com>.
2. Run the SQL migrations in exact order in the **Supabase SQL Editor**:
   1. `supabase/migrations/001_initial_schema.sql` — Tables, constraints, foreign keys, indexes, and timestamps
   2. `supabase/migrations/002_rls_policies.sql` — Helper functions (`is_admin`, `is_faculty_or_admin`) and Row Level Security policies
   3. `supabase/migrations/003_search_functions.sql` — Full-text academic search RPC functions
   4. `supabase/seed/seed.sql` *(optional)* — Initial editable placeholder settings and demo taxonomy
3. Configure **Supabase Storage** buckets (`kce-materials`, `kce-media`) with authenticated upload policies matching role permissions.
4. Set environment variables in `.env.local` (never expose `SUPABASE_SERVICE_ROLE_KEY` or `KCE_SESSION_SECRET` to the client):
   ```dotenv
   KCE_DATA_MODE=supabase
   KCE_SESSION_SECRET=<random-32+-char-secret>
   NEXT_PUBLIC_APP_URL=https://your-domain.example
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
   SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
   ```
5. Build and run:
   ```bash
   npm run build
   npm run start
   ```

---

## Deployment Instructions (Vercel / Node.js)

1. Connect your repository to Vercel (`vercel.json` specifies `"framework": "nextjs"`).
2. Add the environment variables from `.env.example` into Vercel Project Settings.
   - Note: Vercel serverless filesystems are ephemeral; configure Supabase (`KCE_DATA_MODE=supabase`) for persistent production storage.
3. Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` before deploying.

---

## Verification & Testing Commands

See [docs/testing.md](docs/testing.md) for full details.

```bash
npm run typecheck   # TypeScript strict check
npm run lint        # ESLint
npm test            # Vitest unit & integration tests
npm run build       # Production Next.js build
npm run test:e2e    # Playwright end-to-end suite (requires build or starts next start)
```
