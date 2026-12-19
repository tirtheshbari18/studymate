# Kasturi College of Engineering — Database Schema & Entity-Relationship Diagram

The PostgreSQL schema in `supabase/migrations/001_initial_schema.sql` models both the institutional college CMS/portals and the 8-level academic & study-resource hierarchy (`College -> Course -> Branch -> Academic Year -> Semester -> Subject -> Unit -> Chapter -> Topic -> Question -> Answer`).

## Core Entity-Relationship Diagram

```mermaid
erDiagram
    WEBSITE_SETTINGS {
        text id PK
        text college_name
        text hero_heading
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
    DEPARTMENTS ||--o{ FACULTY : employs
    DEPARTMENTS ||--o{ STUDENTS : enrolls

    CHAPTERS ||--o{ QUESTIONS : stores
    TOPICS ||--o{ QUESTIONS : tags
    QUESTIONS ||--|| ANSWERS : has
    QUESTIONS ||--o{ DIAGRAMS : includes
    QUESTIONS ||--o{ CONTENT_APPROVALS : tracks

    SUBJECTS ||--o{ STUDY_MATERIALS : attaches
    SUBJECTS ||--o{ ASSIGNMENTS : assigns
    DEPARTMENTS ||--o{ NOTICES : publishes
    DEPARTMENTS ||--o{ EVENTS : hosts
    EVENTS ||--o{ GALLERIES : showcases

    PROFILES ||--o{ BOOKMARKS : saves
    PROFILES ||--o{ STUDENT_NOTES : writes
    PROFILES ||--o{ PROGRESS : logs
    PROFILES ||--o{ NOTIFICATIONS : receives
    PROFILES ||--o{ DOWNLOADS : records
    PROFILES ||--o{ AUDIT_LOGS : triggers
```

## Implemented Tables (`001_initial_schema.sql`)

- **Access Control & Settings**: `roles`, `permissions`, `website_settings`, `audit_logs`
- **Institutional Structure & People**: `departments`, `profiles`, `faculty`, `students`
- **Academic Hierarchy**: `courses`, `branches`, `academic_years`, `semesters`, `subjects`, `units`, `chapters`, `topics`
- **Question Bank & Study Resources**: `questions`, `answers`, `diagrams`, `study_materials`, `assignments`, `content_approvals`
- **Campus Communication & Enquiries**: `notices`, `events`, `galleries`, `admissions_enquiries`, `contact_messages`, `feedback`
- **Personalized Student Activity**: `bookmarks`, `student_notes`, `progress`, `notifications`, `downloads`

Additional local demonstration helper collections in `DemoDatabaseState` (`types/index.ts`) include `collections`, `study_history`, `revision_targets`, `academic_calendar`, `timetable`, `student_projects`, `facilities`, `content_reports`, and `search_logs`.
