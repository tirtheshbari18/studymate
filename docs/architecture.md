# Kasturi College of Engineering — System Architecture

Kasturi College of Engineering is built on Next.js App Router with TypeScript, supporting both **Local Demonstration Mode** (atomic JSON store at `.kce-data/db.json` with HMAC-SHA256 signed cookies) and **Production Mode** (Supabase PostgreSQL, Supabase Auth, Supabase Storage, and PostgreSQL Row Level Security).

## High-Level Request & Data Flow

```mermaid
flowchart TD
    Browser[Client Browser - Public / Student / Faculty / Admin] --> NextApp[Next.js App Router & SSR Pages]
    NextApp --> AuthGuard[Server Auth & Role Guard: lib/auth/server.ts]
    NextApp --> ApiRoutes[REST API Routes: app/api/*]
    ApiRoutes --> ZodValidation[Zod Input Validation: lib/validation/schemas.ts]
    ZodValidation --> ModeSwitch{lib/database/mode.ts}

    ModeSwitch -->|"Demo Mode (Default without Supabase env)"| DemoStore["Atomic File-Backed Store (.kce-data/db.json)"]
    ModeSwitch -->|"Production Mode (Supabase keys present)"| SupabaseSDK[Supabase Server & Service Clients]

    SupabaseSDK --> PG[(Supabase PostgreSQL + RLS)]
    SupabaseSDK --> SupaAuth[Supabase Auth]
    SupabaseSDK --> SupaStorage[Supabase Storage]

    ApiRoutes --> Audit[Audit Logger: recordAuditLog]
    ApiRoutes --> PDFEngine[Server jsPDF Engine: app/api/pdf]
```

## Directory Layout

| Directory | Responsibility |
|---|---|
| `app/` | Public college pages, portals (`/dashboard`, `/faculty-portal`, `/admin`), academic pages, SEO (`sitemap.ts`, `robots.ts`), and REST API route handlers (`app/api/**`) |
| `components/` | Reusable UI primitives (`components/ui/*`), navigation/sidebar (`components/layout/*`), page clients (`home`, `academics`, `admissions`, `faculty`, `campus`, `notices`, `contact`, `dashboard`, `workbooks`) |
| `lib/auth/` | PBKDF2 password hashing, HMAC-SHA256 session cookie verification (`kce_session`), sliding-window rate limiting |
| `lib/database/` | `mode.ts` mode resolver, `demo-store.ts` atomic JSON persistence with write-lock queueing, `supabase-client.ts`, `queries.ts` |
| `lib/search/` | `engine.ts` — 9-entity global catalog search (`department`, `course`, `subject`, `chapter`, `question`, `faculty`, `notice`, `event`, `material`) with typo tolerance and filters |
| `lib/pdf/` | `server-pdf.ts` (institutional calendars/admissions/question A4 PDFs) and `client-pdf.ts` (answer workbook export) |
| `lib/validation/` | Centralized Zod validation schemas for auth, enquiries, notices, events, materials, assignments, questions, CMS settings |
| `supabase/` | SQL schema migrations (`001_initial_schema.sql`, `002_rls_policies.sql`, `003_search_functions.sql`) and TypeScript + SQL demo seeds |
| `public/images/` | Custom institutional SVG campus, department, facility, event, and placeholder artwork |
| `tests/` | Vitest unit/integration tests and Playwright Chromium E2E test suite |

## Security & Role-Based Access Control (RBAC)

1. **Roles**: `student`, `faculty`, `admin` (plus unauthenticated public visitors).
2. **Server-Side Enforcement**:
   - Student endpoints verify an active authenticated session (`student`, `faculty`, or `admin`).
   - Faculty endpoints (`/api/teacher/*`, assignment/material/notice mutations) enforce `faculty` or `admin` role AND verify `assigned_subject_ids` on faculty subject operations.
   - Admin endpoints (`/api/admin/*`, `/api/site-settings`, `/api/departments`, `/api/admissions` GET/PATCH, `/api/feedback` GET/PATCH) enforce `admin` role (returning HTTP `401` or `403` otherwise).
3. **Database RLS**: In Supabase mode, `supabase/migrations/002_rls_policies.sql` enforces database-level policies via `is_admin()` and `is_faculty_or_admin()`.
4. **Secure File Uploads**: `app/api/uploads/route.ts` enforces role permissions, max size limits (2 MB images, 5 MB PDFs), magic-byte signature verification (`PNG`, `JPEG`, `WEBP`, `%PDF-`, sanitized `<svg>` with `<script>`/`on*=` event handler stripping), and strict filenames.
5. **Privacy & Account Control**: `GET /api/auth/me?export=1` exports a user's personal data JSON and `DELETE /api/auth/me` deactivates non-admin personal accounts.
