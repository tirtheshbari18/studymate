# ExamEase Database Entity-Relationship Diagram

The relational schema is defined in [`supabase/migrations/001_initial_schema.sql`](../supabase/migrations/001_initial_schema.sql) and secured via [`supabase/migrations/002_rls_policies.sql`](../supabase/migrations/002_rls_policies.sql).

```mermaid
erDiagram
    UNIVERSITIES ||--o{ COURSES : offers
    EDUCATION_BOARDS ||--o{ COURSES : offers
    EDUCATION_LEVELS ||--o{ STANDARDS : defines
    EDUCATION_LEVELS ||--o{ COURSES : classifies
    COURSES ||--o{ BRANCHES : contains
    COURSES ||--o{ ACADEMIC_YEARS : spans
    BRANCHES ||--o{ SEMESTERS : schedules
    SEMESTERS ||--o{ SUBJECTS : includes
    SUBJECTS ||--o{ UNITS : organizes
    SUBJECTS ||--o{ CHAPTERS : contains
    UNITS ||--o{ CHAPTERS : groups
    CHAPTERS ||--o{ TOPICS : covers
    CHAPTERS ||--o{ QUESTIONS : holds
    QUESTIONS ||--|| ANSWERS : has
    ANSWERS ||--o{ ANSWER_KEYWORDS : highlights
    SUBJECTS ||--o{ DIAGRAMS : stores
    SUBJECTS ||--o{ RESOURCES : attaches

    PROFILES ||--o{ BOOKMARKS : saves
    QUESTIONS ||--o{ BOOKMARKS : bookmarked_in
    PROFILES ||--o{ COLLECTIONS : creates
    COLLECTIONS ||--o{ COLLECTION_QUESTIONS : maps
    QUESTIONS ||--o{ COLLECTION_QUESTIONS : included_in
    PROFILES ||--o{ STUDENT_PROGRESS : tracks
    PROFILES ||--o{ STUDY_HISTORY : logs
    PROFILES ||--o{ PERSONAL_NOTES : writes

    PROFILES ||--o| TEACHER_PROFILES : extends
    PROFILES ||--o{ TEACHER_SUBMISSIONS : submits
    QUESTIONS ||--o{ VERIFICATION_REVIEWS : audited_by
    QUESTIONS ||--o{ CONTENT_REPORTS : flagged_in
    PROFILES ||--o{ NOTIFICATIONS : receives
    PROFILES ||--o{ AUDIT_LOGS : triggers
```
