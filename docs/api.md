# Kasturi College of Engineering — REST API Reference

All API handlers validate inputs with Zod (`lib/validation/schemas.ts`) and enforce role-based access control via `lib/auth/server.ts`.

## Health, Settings & Public Institutional Endpoints

| Endpoint | Methods | Auth | Purpose |
|---|---|---|---|
| `/api/health` | `GET` | Public | Returns application health, data mode (`demo` / `supabase`), and aggregate `PlatformStats` |
| `/api/site-settings` | `GET`, `PATCH` | Public (`GET`), Admin (`PATCH`) | Read or update editable `website_settings`, stats, About sections, and calendar metadata |
| `/api/catalog` | `GET` | Public | Returns full public catalog tree (departments, courses, branches, semesters, subjects, chapters) |
| `/api/departments` | `GET`, `POST`, `PATCH` | Public (`GET`), Admin (`POST`/`PATCH`) | List, create, or update departments (overview, vision, labs, facilities) |
| `/api/faculty` | `GET`, `POST`, `DELETE` | Public (`GET`), Admin (`POST`/`DELETE`) | Filterable faculty directory and admin management |
| `/api/admissions` | `GET`, `POST`, `PATCH` | Admin (`GET`/`PATCH`), Public (`POST`) | Public admissions enquiry submission (`POST`) and Admin enquiry pipeline management (`GET`/`PATCH`) |
| `/api/notices` | `GET`, `POST`, `DELETE` | Public (`GET`), Faculty/Admin (`POST`), Admin (`DELETE`) | List active notices or publish/manage campus & department circulars |
| `/api/events` | `GET`, `POST`, `DELETE` | Public (`GET`), Faculty/Admin (`POST`), Admin (`DELETE`) | List or publish campus events, workshops, and seminars |
| `/api/materials` | `GET`, `POST`, `DELETE` | Public (`GET`), Faculty/Admin (`POST`/`DELETE`) | Study material & assignment metadata (PDF/notes/syllabus/circulars) with subject permission checks |
| `/api/contact` | `POST` | Public | Rate-limited contact form submission logged to `contact_messages` |
| `/api/feedback` | `GET`, `POST`, `PATCH` | Public/Auth (`POST`), Faculty/Admin (`GET`), Admin (`PATCH`) | Submit or review student, faculty, and visitor feedback |
| `/api/search` | `GET` | Public | 9-entity global search (`?q=&type=&departmentId=&subjectId=&marks=&difficulty=&sort=&reviewedOnly=`) or question-bank search (`?scope=questions`) |
| `/api/pdf` | `GET` | Public | Server-generated A4 PDF download (`?type=question&questionId=...`, `?type=calendar`, `?type=admissions`, optional `&inline=1`) |
| `/api/reports` | `POST` | Public / Auth | Submit content correction reports on questions/answers |

## Authentication & Account Management

| Endpoint | Methods | Auth | Purpose |
|---|---|---|---|
| `/api/auth/login` | `POST` | Public (Rate-limited) | Authenticate user and set `HttpOnly` signed session cookie (`kce_session`) |
| `/api/auth/register` | `POST` | Public (Rate-limited) | Register a student account (or faculty/admin when enabled by policy) |
| `/api/auth/logout` | `POST` | Authenticated | Clear session cookie |
| `/api/auth/me` | `GET`, `PATCH`, `DELETE` | Authenticated | Fetch profile (`?export=1` downloads personal data JSON), update profile/academic meta, or deactivate non-admin account |
| `/api/auth/reset-password` | `POST`, `PUT` | Public (Rate-limited) | Demo password reset request & token completion flow |
| `/api/notifications` | `GET`, `PATCH` | Authenticated | Read notifications or mark notifications as read |
| `/api/downloads` | `GET`, `POST` | Authenticated | Retrieve or log document/PDF download history |

## Student Portal Endpoints (`/api/student/*`)

| Endpoint | Methods | Auth | Purpose |
|---|---|---|---|
| `/api/student/bookmarks` | `GET`, `POST` | Authenticated | List or toggle saved bookmarks & revision flags |
| `/api/student/collections` | `GET`, `POST`, `PUT`, `DELETE` | Authenticated | Manage personalized question collections |
| `/api/student/notes` | `GET`, `POST`, `PATCH`, `DELETE` | Authenticated | Create, edit, and delete personal study notes |
| `/api/student/planner` | `GET`, `POST`, `PATCH`, `DELETE` | Authenticated | Manage study revision targets and schedules |
| `/api/student/progress` | `GET`, `POST` | Authenticated | Track studied questions and view study history |

## Faculty Portal Endpoints (`/api/teacher/*` & Uploads)

| Endpoint | Methods | Auth | Purpose |
|---|---|---|---|
| `/api/teacher/submissions` | `GET`, `POST`, `PATCH` | `faculty` or `admin` | View assigned subject queue, submit or edit questions/answers/diagrams |
| `/api/teacher/review` | `POST` | `faculty` or `admin` | Move question through `UNDER_REVIEW -> APPROVED` or `REJECTED` with `faculty_review_notes` |
| `/api/uploads` | `POST` | `faculty` or `admin` | Validated upload for PNG/JPEG/WEBP/SVG diagrams (<= 2 MB) and `%PDF-` documents (<= 5 MB) |

## Administration Endpoints (`/api/admin/*`)

| Endpoint | Methods | Auth | Purpose |
|---|---|---|---|
| `/api/admin/overview` | `GET` | `admin` | Comprehensive dashboard metrics, enquiries, feedback, contact messages, content approvals, and audit logs |
| `/api/admin/hierarchy` | `GET`, `POST`, `DELETE` | `admin` | Configure courses, branches, academic years, semesters, subjects, units, chapters, and topics |
| `/api/admin/questions` | `GET`, `POST`, `PATCH`, `DELETE` | `admin` | Moderate, publish/archive, create, or delete questions and mark review status |
| `/api/admin/users` | `GET`, `PATCH` | `admin` | Inspect users and update roles, faculty approval flags, or account status |
| `/api/admin/reports` | `GET`, `PATCH` | `admin` | Review and resolve student content correction reports |
| `/api/admin/import-export` | `GET`, `POST` | `admin` | Export or bulk import structured academic catalog & question bank JSON |
