# Terna Engineering College — Testing & Verification Guide

## Verification Commands

```bash
npm run typecheck   # TypeScript strict check
npm run lint        # ESLint
npm test            # Vitest unit & integration suite
npm run build       # Production Next.js build
npm run test:e2e    # Playwright Chromium E2E suite against production server
```

## Covered Suites
1. **Unit Tests (`tests/unit/platform.test.ts`)**: Terna Engineering College branding/seed consistency, marks templates (`2/4/5/8/10M`), Zod schema guards, cryptographic session signing, 9-entity global catalog search, A4 PDF generation, and Vercel read-only `tmpdir` compatibility.
2. **Integration Tests (`tests/integration/workflow.test.ts`)**: Student notes & admissions enquiry persistence, faculty content review lifecycle (`SUBMITTED -> APPROVED -> PUBLISHED`), and configurable `website_settings` persistence.
3. **E2E Suite (`tests/e2e/terna-college.spec.ts`)**: Homepage & public institutional pages, mobile viewport (`390x844`), dark/light mode, Admissions enquiry submission, Question Bank + PDF verification, Student Dashboard + RBAC `403` checks, Faculty review queue, and Admin CMS/publishing.
