# Terna Engineering College — Database Schema & Entity-Relationship Diagram

The PostgreSQL schema in `supabase/migrations/001_initial_schema.sql` models Terna Engineering College's public website CMS, departments, admissions enquiries, notices, student/faculty portals, and the 8-level curriculum & study workbook taxonomy (`College -> Course -> Branch -> Academic Year -> Semester -> Subject -> Unit -> Chapter -> Topic -> Question -> Answer`).

```mermaid
erDiagram
    WEBSITE_SETTINGS {
        text id PK
        text college_name
        text affiliation_status
        jsonb stats_json
    }
    ROLES ||--o{ PERMISSIONS : grants
    DEPARTMENTS ||--o{ BRANCHES : houses
    COURSES ||--o{ BRANCHES : structures
    ACADEMIC_YEARS ||--o{ SEMESTERS : spans
    BRANCHES ||--o{ SUBJECTS : includes
    SEMESTERS ||--o{ SUBJECTS : schedules
    SUBJECTS ||--o{ UNITS : organizes
    UNITS ||--o{ CHAPTERS : contains
    CHAPTERS ||--o{ TOPICS : subdivides
    PROFILES ||--o| FACULTY : extends
    PROFILES ||--o| STUDENTS : extends
    CHAPTERS ||--o{ QUESTIONS : stores
    QUESTIONS ||--|| ANSWERS : has
    QUESTIONS ||--o{ DIAGRAMS : includes
    QUESTIONS ||--o{ CONTENT_APPROVALS : tracks
    SUBJECTS ||--o{ STUDY_MATERIALS : attaches
    SUBJECTS ||--o{ ASSIGNMENTS : assigns
    DEPARTMENTS ||--o{ NOTICES : publishes
    DEPARTMENTS ||--o{ EVENTS : hosts
```
