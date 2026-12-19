# Terna Engineering College, Nerul, Navi Mumbai — Institutional Web Platform

A responsive, editorial-grade full-stack institutional website and academic portal for **Terna Engineering College (Autonomous), Nerul, Navi Mumbai** (`ternaengg.ac.in`), built with Next.js App Router, TypeScript, Tailwind CSS, Zod, KaTeX, jsPDF, Recharts, and Supabase PostgreSQL (with automatic Local Demonstration Mode fallback).

> **Authenticity & Media Policy:** Verified public facts for Terna Engineering College (est. 1991 under Terna Public Charitable Trust, Plot No. 12, Sector-22, Nerul (W), DTE Code 03190, affiliated to University of Mumbai, Autonomous, NAAC B++, NBA accredited programs) are paired with configurable academic placeholders, demonstration study workbooks, and neutral architectural photograph slots until official photography and records are supplied by an administrator.

---

## Institutional Capabilities

- **Public Institutional Website**: Editorial homepage (`/`), Institution Profile & History (`/about`), Academics & Taxonomy Explorer (`/academics`, `/academics/courses`, `/academics/calendar`, `/academics/regulations`, `/academics/syllabus`, `/academics/examinations`, `/academics/results`), all 8 Engineering Departments (`/departments`, `/departments/[slug]`), Admissions & CAP Guidance (`/admissions`), Faculty Directory (`/faculty`), Central Library & Facilities (`/facilities`), Campus Life & Student Chapters (`/campus-life`), Notices Circular Archive (`/notices`), and Contact & Feedback (`/contact`).
- **Study Material, Question Bank & Search**: `/resources`, `/subjects`, `/tools`, `/print`, `/search` (9-entity search across departments, courses, subjects, chapters, questions, faculty, notices, events, and study materials) with KaTeX math rendering, SVG engineering diagrams, and A4 PDF generation.
- **Role-Based Portals & Security**:
  - **Student Corner & Dashboard (`/student-corner`, `/dashboard`)**: Profile, saved bookmarks, collections, personal study notes, planner, timetable, download history, data export (`GET /api/auth/me?export=1`), and self-service deactivation (`DELETE /api/auth/me`).
  - **Faculty Portal (`/faculty-portal`)**: Subject-scoped material/PDF/diagram uploads (`POST /api/uploads`), assignment management, question authoring, content review workflow, and student feedback review.
  - **Administration Console (`/admin`)**: Institutional metrics, Website CMS & image upload, Department & Faculty management, Academic Hierarchy, Question Bank moderation, Bulk Import/Export, Admissions Enquiry workflow, Notices/Events CMS, User Role management, Reports, and Audit Logs.

---

## Quick Start (Local Demonstration Mode)

```bash
npm install
cp .env.example .env.local   # Optional in local demo mode
npm run dev
```

Open `http://localhost:3000`.

### Demonstration Login Credentials
| Role | Email | Password | Portal |
|---|---|---|---|
| **Administrator** | `admin@ternaengg.demo` | `Admin@123` | `/admin` |
| **Faculty** | `faculty@ternaengg.demo` | `Faculty@123` | `/faculty-portal` |
| **Student** | `student@ternaengg.demo` | `Student@123` | `/dashboard` |

---

## Production Deployment (Supabase + Vercel)

1. Run SQL migrations in order in Supabase SQL Editor:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_search_functions.sql`
   - `supabase/seed/seed.sql` *(optional seed)*
2. Configure `.env.local` or Vercel Environment Variables (`TEC_DATA_MODE=supabase`, `TEC_SESSION_SECRET`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
3. Verify & build before deployment:
   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   npm run test:e2e
   ```
4. Deploy with Vercel CLI (`vercel --prod`) or via GitHub integration.
