# Terna Engineering College — System Architecture

The Terna Engineering College (Nerul, Navi Mumbai) platform is built with Next.js App Router and TypeScript, supporting both **Local Demonstration Mode** (atomic JSON persistence at `.tec-data/db.json`, or `os.tmpdir()/tec-data` on Vercel serverless) and **Production Mode** (Supabase PostgreSQL, Auth, Storage, and Row Level Security).

## High-Level Data Flow

```mermaid
flowchart TD
    Browser[Public / Student / Faculty / Admin Browser] --> NextApp[Next.js App Router & SSR Pages]
    NextApp --> AuthGuard[Server Auth & RBAC: lib/auth/server.ts]
    NextApp --> ApiRoutes[REST API Routes: app/api/*]
    ApiRoutes --> ZodValidation[Zod Schemas: lib/validation/schemas.ts]
    ZodValidation --> ModeSwitch{lib/database/mode.ts}

    ModeSwitch -->|"Demo Mode (Default without Supabase keys)"| DemoStore["Atomic File Store (.tec-data/db.json)"]
    ModeSwitch -->|"Production Mode (Supabase keys configured)"| SupabaseSDK[Supabase Server & Service Clients]

    SupabaseSDK --> PG[(Supabase PostgreSQL + RLS)]
    SupabaseSDK --> SupaAuth[Supabase Auth]
    SupabaseSDK --> SupaStorage[Supabase Storage]

    ApiRoutes --> Audit[Audit Logger: recordAuditLog]
    ApiRoutes --> PDFEngine[Server jsPDF Engine: app/api/pdf]
```

## Security & Media Authenticity Controls

1. **Roles & Permissions**: `student`, `faculty`, and `admin` roles verified server-side (`requireAuth`, `requireRole` in `lib/auth/server.ts`) and via PostgreSQL RLS (`002_rls_policies.sql`).
2. **File & Photograph Upload Security**: `POST /api/uploads` enforces authenticated Faculty/Admin access, strict file-size bounds (2 MB images, 5 MB PDFs), magic-byte validation (`PNG`, `JPEG`, `WEBP`, `%PDF-`), and SVG script sanitization.
3. **Neutral Photography Placeholders**: `components/ui/archival-photo-frame.tsx` distinguishes verified uploaded photography from unset assets, displaying clean neutral architectural frames until authentic campus photos are supplied.
