export type UserRole = "student" | "teacher" | "admin";

export type VerificationWorkflowStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "PUBLISHED";

export type DifficultyLevel = "easy" | "medium" | "hard";

export type LanguageCode = "en" | "hi" | "mr";

export type MarksCategory = 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | number;

export interface RoleRecord {
  id: string;
  name: UserRole;
  description: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  email_verified: boolean;
  education_level_id?: string | null;
  university_id?: string | null;
  education_board_id?: string | null;
  course_id?: string | null;
  branch_id?: string | null;
  semester_id?: string | null;
  preferred_language: LanguageCode;
  avatar_initials?: string;
  bio?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface University {
  id: string;
  name: string;
  short_name: string;
  slug: string;
  country: string;
  state: string;
  description: string;
  website_url?: string;
  is_demo: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EducationBoard {
  id: string;
  name: string;
  short_name: string;
  slug: string;
  country: string;
  state: string;
  description: string;
  is_demo: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EducationLevel {
  id: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
  is_demo: boolean;
}

export interface Standard {
  id: string;
  education_level_id: string;
  name: string;
  slug: string;
  sort_order: number;
  is_demo: boolean;
}

export interface Course {
  id: string;
  university_id?: string | null;
  education_board_id?: string | null;
  education_level_id: string;
  name: string;
  short_name: string;
  slug: string;
  duration_years: number;
  description: string;
  is_demo: boolean;
  is_active: boolean;
}

export interface Branch {
  id: string;
  course_id: string;
  name: string;
  short_name: string;
  slug: string;
  description: string;
  is_demo: boolean;
}

export interface AcademicYear {
  id: string;
  course_id: string;
  label: string;
  year_number: number;
  is_demo: boolean;
}

export interface Semester {
  id: string;
  branch_id: string;
  academic_year_id?: string | null;
  name: string;
  semester_number: number;
  slug: string;
  is_demo: boolean;
}

export interface Subject {
  id: string;
  semester_id: string;
  university_id?: string | null;
  education_board_id?: string | null;
  education_level_id: string;
  standard_id?: string | null;
  course_id: string;
  branch_id: string;
  code: string;
  title: string;
  slug: string;
  overview: string;
  total_marks: number;
  marks_distribution: Record<string, number>;
  accent_color: string;
  is_demo: boolean;
  is_published: boolean;
  updated_at: string;
}

export interface Unit {
  id: string;
  subject_id: string;
  unit_number: number;
  title: string;
  description: string;
  is_demo: boolean;
}

export interface Chapter {
  id: string;
  subject_id: string;
  unit_id?: string | null;
  chapter_number: number;
  title: string;
  slug: string;
  overview: string;
  learning_objectives: string[];
  important_topics: string[];
  revision_summary: string;
  is_demo: boolean;
  is_published: boolean;
  updated_at: string;
}

export interface Topic {
  id: string;
  chapter_id: string;
  name: string;
  slug: string;
  is_demo: boolean;
}

export interface AnswerSection {
  heading: string;
  content: string;
  points?: string[];
}

export interface CodeSnippet {
  language: string;
  title: string;
  code: string;
}

export interface FormulaItem {
  id?: string;
  title: string;
  latex: string;
  symbols: { symbol: string; meaning: string; unit?: string }[];
  example?: string;
}

export interface AnswerReference {
  title: string;
  source: string;
  url?: string;
}

export interface LocalizedQuestionTranslation {
  title: string;
  question_text: string;
  definition?: string;
  introduction?: string;
  conclusion?: string;
  exam_tip?: string;
  reviewed_by_human: boolean;
}

export interface Question {
  id: string;
  subject_id: string;
  chapter_id: string;
  topic_id?: string | null;
  question_number: string;
  title: string;
  slug: string;
  question_text: string;
  marks: number;
  difficulty: DifficultyLevel;
  estimated_length: string;
  is_important: boolean;
  is_objective?: boolean;
  objective_options?: string[];
  correct_option_index?: number;
  verification_status: VerificationWorkflowStatus;
  is_teacher_verified: boolean;
  verified_by_id?: string | null;
  verified_by_name?: string | null;
  verified_at?: string | null;
  author_id?: string | null;
  author_name?: string | null;
  is_demo: boolean;
  is_archived?: boolean;
  translations?: Partial<Record<LanguageCode, LocalizedQuestionTranslation>>;
  created_at: string;
  updated_at: string;
}

export interface Answer {
  id: string;
  question_id: string;
  template_type: "2-mark" | "5-mark" | "10-mark" | "custom";
  introduction: string;
  definition: string;
  sections: AnswerSection[];
  steps: string[];
  code_blocks: CodeSnippet[];
  formulas: FormulaItem[];
  tables?: { title: string; headers: string[]; rows: string[][] }[];
  examples: string[];
  applications: string[];
  conclusion: string;
  exam_tip: string;
  references: AnswerReference[];
  diagram_ids: string[];
  keywords: string[];
  version: number;
  updated_at: string;
}

export interface AnswerKeyword {
  id: string;
  answer_id: string;
  keyword: string;
  importance: "core" | "supporting";
}

export interface Diagram {
  id: string;
  subject_id: string;
  chapter_id?: string | null;
  title: string;
  slug: string;
  category: string;
  image_url: string;
  alt_text: string;
  labels: string[];
  description: string;
  is_demo: boolean;
  uploaded_by?: string | null;
  created_at: string;
}

export interface StudyResource {
  id: string;
  subject_id: string;
  chapter_id?: string | null;
  title: string;
  resource_type: "notes" | "formula_sheet" | "reference" | "diagram_pack";
  url: string;
  description: string;
  is_demo: boolean;
  created_at: string;
}

export interface Bookmark {
  id: string;
  user_id: string;
  question_id: string;
  marked_for_revision: boolean;
  created_at: string;
}

export interface Collection {
  id: string;
  user_id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface CollectionQuestion {
  id: string;
  collection_id: string;
  question_id: string;
  added_at: string;
}

export interface StudentProgress {
  id: string;
  user_id: string;
  chapter_id: string;
  subject_id: string;
  completed: boolean;
  mastery_percent: number;
  last_studied_at: string;
}

export interface StudyHistory {
  id: string;
  user_id: string;
  question_id: string;
  chapter_id: string;
  subject_id: string;
  action: "viewed" | "practiced" | "downloaded_pdf";
  created_at: string;
}

export interface PersonalNote {
  id: string;
  user_id: string;
  subject_id: string;
  chapter_id?: string | null;
  question_id?: string | null;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface RevisionTarget {
  id: string;
  user_id: string;
  subject_id: string;
  chapter_id?: string | null;
  title: string;
  target_date: string;
  completed: boolean;
  created_at: string;
}

export interface TeacherProfile {
  id: string;
  user_id: string;
  designation: string;
  department: string;
  institution_name: string;
  subject_ids: string[];
  can_approve: boolean;
  public_display_authorized: boolean;
  created_at: string;
}

export interface TeacherSubmission {
  id: string;
  teacher_id: string;
  question_id: string;
  status: VerificationWorkflowStatus;
  notes: string;
  submitted_at: string;
  updated_at: string;
}

export interface VerificationReview {
  id: string;
  question_id: string;
  submission_id?: string | null;
  reviewer_id: string;
  reviewer_name: string;
  decision: "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "PUBLISHED";
  comments: string;
  reviewed_at: string;
}

export interface ContentReport {
  id: string;
  question_id: string;
  reporter_id?: string | null;
  reporter_email?: string | null;
  reason: "factual_error" | "typo" | "diagram_issue" | "marks_mismatch" | "syllabus_mismatch" | "other";
  details: string;
  status: "open" | "in_review" | "resolved" | "dismissed";
  resolution_note?: string;
  created_at: string;
  updated_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  audience: "all" | "students" | "teachers";
  is_active: boolean;
  created_by: string;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  type:
    | "chapter_published"
    | "answer_updated"
    | "review_completed"
    | "announcement"
    | "material_added"
    | "account";
  title: string;
  message: string;
  link_url?: string;
  is_read: boolean;
  created_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string;
  actor_email: string;
  actor_role: UserRole;
  action: string;
  entity_type: string;
  entity_id: string;
  details: string;
  created_at: string;
}

export interface SearchLog {
  id: string;
  query: string;
  results_count: number;
  created_at: string;
}

export interface QuestionWithDetails {
  question: Question;
  answer: Answer;
  subject: Subject;
  chapter: Chapter;
  unit?: Unit | null;
  topic?: Topic | null;
  university?: University | null;
  education_board?: EducationBoard | null;
  course?: Course | null;
  branch?: Branch | null;
  semester?: Semester | null;
  education_level?: EducationLevel | null;
  standard?: Standard | null;
  diagrams: Diagram[];
}

export interface PlatformStats {
  total_universities: number;
  total_boards: number;
  total_subjects: number;
  total_chapters: number;
  total_questions: number;
  published_questions: number;
  verified_questions: number;
  pending_approvals: number;
  total_students: number;
  total_teachers: number;
  open_reports: number;
  total_diagrams: number;
}
