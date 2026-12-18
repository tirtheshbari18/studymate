# ExamEase System Architecture

ExamEase is built as a modular full-stack Next.js App Router application supporting **Local Demonstration Mode** (persistent JSON datastore with HMAC session cookies) and **Production Mode** (Supabase PostgreSQL, Auth, Storage, and Row Level Security).

```mermaid
flowchart TD
    User["Students, Teachers & Admins (Web / Mobile)"] --> NextUI["Next.js 16 App Router UI + Tailwind CSS + KaTeX"]
    NextUI --> Middleware["Server Auth & Role Guard (lib/auth/server.ts)"]
    NextUI --> SearchUI["Global Search & Faceted Browse"]
    NextUI --> PdfClient["Client A4 PDF Generator + Print Layout"]

    Middleware --> ApiRoutes["Next.js Route Handlers (/app/api/*)"]
    SearchUI --> ApiRoutes
    ApiRoutes --> Validation["Zod Input Validation & Rate Limiting"]
    Validation --> ModeSwitch{"Data Mode Switch (lib/database/mode.ts)"}

    ModeSwitch -->|"Demo Mode (Default if no Supabase keys)"| DemoStore["Atomic File-Backed Store (.examease-data/db.json)"]
    ModeSwitch -->|"Production Mode"| SupabaseDB["Supabase PostgreSQL + RLS + Full-Text Search"]
    ModeSwitch -->|"Production Uploads"| SupabaseStorage["Supabase Storage Bucket"]
```

## Security Boundaries

1. **Server-Side Role Verification**: Every admin (`/api/admin/*`) and teacher (`/api/teacher/*`) route invokes `requireRole(...)` using server-verified session cookies or Supabase JWTs.
2. **Row Level Security**: PostgreSQL RLS policies (`supabase/migrations/002_rls_policies.sql`) isolate student private bookmarks, notes, and progress from other users and block unauthenticated admin mutations.
3. **Upload Protection**: `/api/uploads` inspects MIME type, file size (≤ 2 MB), and image magic bytes (`PNG`, `JPEG`, `WEBP`), and strips dangerous SVG elements (`<script>`, `on*`, `<foreignObject>`).
4. **Password Security**: Passwords are hashed using Node `crypto.scryptSync` with per-user 16-byte random salts and verified via `crypto.timingSafeEqual`.
