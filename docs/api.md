# Terna Engineering College — REST API Reference

All API handlers validate inputs with Zod (`lib/validation/schemas.ts`) and enforce role-based access control via `lib/auth/server.ts`.

## Institutional & Public Endpoints
- `GET /api/health` — Returns health check, active data mode (`demo`/`supabase`), and aggregate `PlatformStats`.
- `GET /api/site-settings`, `PATCH /api/site-settings` (Admin) — Institutional settings, Principal's note, contact details, and admissions metadata.
- `GET /api/catalog` — Departments, courses, branches, semesters, subjects, and chapters tree.
- `GET /api/departments`, `POST / PATCH /api/departments` (Admin) — Engineering department CRUD.
- `GET /api/faculty`, `POST / DELETE /api/faculty` (Admin) — Faculty directory filter & management.
- `GET /api/admissions` (Admin), `POST /api/admissions` (Public), `PATCH /api/admissions` (Admin) — Admissions enquiry submission and status tracking.
- `GET /api/notices`, `POST /api/notices` (Faculty/Admin), `DELETE /api/notices` (Admin) — Campus circulars archive.
- `GET /api/events`, `POST /api/events` (Public registration or Admin event/gallery CMS), `DELETE /api/events` (Admin).
- `GET /api/materials`, `POST / DELETE /api/materials` (Faculty/Admin) — Syllabus PDFs, notes, and study materials.
- `POST /api/contact`, `GET / POST / PATCH /api/feedback`, `GET /api/search`, `GET /api/pdf`, `POST /api/reports`.

## Auth & Student / Faculty / Admin Portals
- `/api/auth/login`, `/api/auth/register`, `/api/auth/logout`, `/api/auth/me` (`GET ?export=1`, `PATCH`, `DELETE`), `/api/auth/reset-password`, `/api/notifications`, `/api/downloads`.
- `/api/student/*` (`bookmarks`, `collections`, `notes`, `planner`, `progress`).
- `/api/teacher/submissions`, `/api/teacher/review`, `/api/uploads`.
- `/api/admin/*` (`overview`, `hierarchy`, `questions`, `users`, `reports`, `import-export`).
