# Kasturi College of Engineering — Testing & Verification Guide

This project includes three automated test layers (Unit, Integration, and End-to-End Browser tests) alongside static TypeScript and ESLint checks.

## Prerequisites

Install dependencies:

```bash
npm install
```

Ensure Playwright Chromium is installed if running E2E tests for the first time:

```bash
npx playwright install chromium
```

---

## Running the Verification Suite

| Command | Scope | Config |
|---|---|---|
| `npm run typecheck` | Full TypeScript compilation check (`tsc --noEmit`) | `tsconfig.json` |
| `npm run lint` | Next.js / ESLint static code checks | `eslint.config.mjs` |
| `npm test` | Vitest unit & workflow integration tests (`tests/unit`, `tests/integration`) | `vitest.config.ts` |
| `npm run build` | Production Next.js build + route/metadata validation | `next.config.ts` |
| `npm run test:e2e` | Playwright Chromium E2E test suite against `next start -H 127.0.0.1 -p 3000` | `playwright.config.ts` |

---

## Covered Test Scenarios

### 1. Unit Tests (`tests/unit/platform.test.ts`)
- Branding integrity checks (strict Kasturi College of Engineering settings & demo markers)
- Formatting & marks template helpers (`2`, `4`, `5`, `8`, `10` mark templates)
- Zod schema validation for login, registration, admissions enquiries, feedback, and study materials
- 9-entity global search (`department`, `course`, `subject`, `chapter`, `question`, `faculty`, `notice`, `event`, `material`) with typo tolerance and filters
- Server-side A4 PDF buffer generation for Question Workbooks, Academic Calendar, and Admissions Brochure

### 2. Integration Tests (`tests/integration/workflow.test.ts`)
- Atomic Local Demo DB seed consistency (`website_settings`, `departments`, `courses`, `branches`, `semesters`, `subjects`, `chapters`, `questions`, `faculty`, `notices`, `events`)
- Verification & faculty review lifecycle (`SUBMITTED -> UNDER_REVIEW -> APPROVED -> PUBLISHED` with `is_faculty_reviewed`)
- Sample honesty rule (`is_faculty_reviewed: false` remains unreviewed demo sample unless explicitly reviewed)
- Persistent mutation & reset checks for admissions enquiries, notices, and question publishing
- Cryptographic password hashing (`hashPassword`, `verifyPassword`) and signed HMAC session tokens (`createSignedSessionToken`, `verifySignedSessionToken`)

### 3. End-to-End Browser Tests (`tests/e2e/kasturi-college.spec.ts`)
1. **Public Institutional Pages, Navigation & Responsiveness**: Homepage hero/links/statistics, About, Academics, Department detail (`/departments/computer-engineering`), Admissions enquiry validation & submission, Faculty directory filter, Facilities, Campus Life, Notices, Contact & Feedback forms, Dark/Light theme toggle, Mobile viewport (`390x844`) zero horizontal overflow, and zero console/page errors.
2. **Study Resources, Question Bank, Global Search & PDF Export**: Navigate `Resources -> Subject -> Chapter -> Question`, test `2/4/5/8/10`-mark filters, KaTeX math rendering, global search dialog/page, and PDF modal/download endpoint (`/api/pdf`).
3. **Authentication, Student Portal & RBAC Isolation**: Register a student, use `/dashboard` bookmarks/notes/collections, verify `student` receives HTTP `403` from `/api/admin/overview` and `/api/teacher/submissions`.
4. **Faculty Portal Review Workflow**: Sign in as `faculty@kasturicollege.demo`, navigate to `/faculty-portal`, upload/add study content, review pending submission (`q-pipeline-submitted-4`), and approve/request changes.
5. **Admin CMS & Content Publishing**: Sign in as `admin@kasturicollege.demo`, navigate to `/admin`, verify dashboard charts/metrics, update Website Settings, review Admissions Enquiries, and publish approved question to the public catalog.
