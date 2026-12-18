# ExamEase REST API Reference

All endpoints run under `/api/*`, validate request bodies with Zod, and return JSON (except `/api/pdf` which streams `application/pdf` and `/api/admin/import-export?format=csv` which streams `text/csv`).

## Authentication & Profile
- `POST /api/auth/register` — Register a `student` or `teacher` account (rate-limited).
- `POST /api/auth/login` — Sign in and set HTTP-only signed session cookie.
- `POST /api/auth/logout` — Clear session cookie.
- `GET /api/auth/me` — Fetch active authenticated profile (`{ user }`).
- `PATCH /api/auth/me` — Update current user's name, academic profile, bio, and preferred language.
- `POST /api/auth/reset-password` — Issue password reset token.
- `PUT /api/auth/reset-password` — Confirm password reset using token + new password.

## Catalog, Search & PDF Export
- `GET /api/health` — Returns `{ ok, mode: "demo" | "supabase", stats }`.
- `GET /api/catalog` — Returns full published academic hierarchy and stats.
- `GET /api/search?q=...&marks=...&subjectId=...&verifiedOnly=1&suggest=1` — Typo-tolerant global search & autocomplete.
- `GET /api/pdf?type=question|chapter|subject|marks|collection|custom&id=...&marks=...` — Generates downloadable A4 PDF workbook.

## Student Tools (Authenticated)
- `GET, POST /api/student/bookmarks` — List, toggle bookmark, or toggle revision flag.
- `GET, POST, PUT, DELETE /api/student/collections` — Manage personal question collections.
- `GET, POST, PATCH, DELETE /api/student/notes` — CRUD personal study notes.
- `GET, POST /api/student/progress` — Track chapter completion and study history.
- `GET, POST, PATCH, DELETE /api/student/planner` — Manage revision planner targets.
- `GET, PATCH /api/notifications` — List notifications and mark as read.
- `POST /api/reports` — Report factual errors, typos, or diagram issues on any question.
- `POST /api/contact` — Submit contact/educator feedback message.

## Teacher Portal (`role in ["teacher", "admin"]`)
- `GET, POST, PATCH /api/teacher/submissions` — View review queue, create `DRAFT` or `SUBMITTED` answers, edit drafts.
- `POST /api/teacher/review` — Authorized reviewers record `UNDER_REVIEW`, `APPROVED`, `REJECTED` (admins can also record `PUBLISHED`).
- `POST /api/uploads` — Validated multipart diagram upload (PNG, JPEG, WEBP, sanitized SVG; max 2 MB).

## Admin Control Panel (`role === "admin"`)
- `GET /api/admin/overview` — KPIs, Recharts analytics series, top/zero-result searches, and recent audit logs.
- `GET, POST, DELETE /api/admin/hierarchy` — Manage universities, boards, subjects, chapters, and announcements.
- `GET, POST, PATCH, DELETE /api/admin/questions` — Full question lifecycle (create, duplicate check, publish, unpublish, archive, restore, delete).
- `GET, POST /api/admin/import-export` — Bulk export (`?format=csv|json`) and bulk JSON import with duplicate detection.
- `GET, PATCH /api/admin/users` — List accounts, activate/deactivate users, grant/revoke teacher approval authority.
- `GET, PATCH /api/admin/reports` — Triage and resolve student content reports.
