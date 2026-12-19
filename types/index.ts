export type UserRole = "student" | "faculty" | "admin";

export type VerificationWorkflowStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "PUBLISHED";

export type DifficultyLevel = "easy" | "medium" | "hard";

export type LanguageCode = "en" | "hi" | "mr";

export type MarksCategory = 2 | 4 | 5 | 8 | 10 | number;

export interface RoleRecord {
  id: string;
  name: UserRole;
  description: string;
}

export interface PermissionRecord {
  id: string;
  code: string;
  role: UserRole;
  description: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  email_verified: boolean;
  department_id?: string | null;
  course_id?: string | null;
  branch_id?: string | null;
  semester_id?: string | null;
  roll_number?: string | null;
  phone?: string | null;
  preferred_language: LanguageCode;
  avatar_initials?: string;
  bio?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: string;
  name: string;
  short_name: string;
  slug: string;
  description: string;
  overview: string;
  vision: string;
  mission: string;
  image_url: string;
  hod_placeholder: string;
  programs: string[];
  laboratories: { name: string; description: string; capacity?: string }[];
  facilities: string[];
  achievements: string[];
  is_demo: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  department_id?: string | null;
  name: string;
  short_name: string;
  slug: string;
  level: "Undergraduate" | "Postgraduate" | "Diploma" | "Other";
  duration_years: number;
  intake_placeholder: string;
  eligibility_summary: string;
  description: string;
  is_demo: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Branch {
  id: string;
  course_id: string;
  department_id?: string | null;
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
  department_id?: string | null;
  course_id: string;
  branch_id: string;
  code: string;
  title: string;
  slug: string;
  overview: string;
  credits?: number;
  total_marks: number;
  marks_distribution: Record<string, number>;
  syllabus_summary?: string;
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
  is_faculty_reviewed: boolean;
  reviewed_by_id?: string | null;
  reviewed_by_name?: string | null;
  reviewed_at?: string | null;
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
  template_type: "2-mark" | "4-mark" | "5-mark" | "8-mark" | "10-mark" | "custom";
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

export type StudyMaterialType =
  | "notes"
  | "syllabus_pdf"
  | "academic_calendar"
  | "question_paper"
  | "circular"
  | "admission_document"
  | "formula_sheet"
  | "reference";

export interface StudyMaterial {
  id: string;
  subject_id?: string | null;
  department_id?: string | null;
  chapter_id?: string | null;
  semester_id?: string | null;
  title: string;
  material_type: StudyMaterialType;
  file_url: string;
  file_format: string;
  file_size_label: string;
  description: string;
  uploaded_by?: string | null;
  uploaded_by_name?: string | null;
  is_demo: boolean;
  is_published: boolean;
  created_at: string;
}

export interface Assignment {
  id: string;
  subject_id: string;
  department_id?: string | null;
  faculty_id: string;
  faculty_name: string;
  title: string;
  description: string;
  due_date: string;
  max_marks: number;
  attachment_url?: string | null;
  is_demo: boolean;
  is_published: boolean;
  created_at: string;
}

export interface FacultyRecord {
  id: string;
  user_id?: string | null;
  display_name: string;
  designation: string;
  department_id: string;
  department_name: string;
  qualification: string;
  experience: string;
  email: string;
  photo_url: string;
  areas_of_expertise: string[];
  subject_ids: string[];
  can_approve: boolean;
  can_publish_notices: boolean;
  public_display_authorized: boolean;
  is_demo: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StudentRecord {
  id: string;
  user_id: string;
  enrollment_number: string;
  course_id?: string | null;
  branch_id?: string | null;
  semester_id?: string | null;
  admission_year: string;
  is_demo: boolean;
  created_at: string;
}

export type NoticeCategory =
  | "general"
  | "admissions"
  | "examinations"
  | "academics"
  | "events"
  | "department";

export interface Notice {
  id: string;
  title: string;
  content: string;
  category: NoticeCategory;
  department_id?: string | null;
  audience: "all" | "students" | "faculty" | "public";
  is_important: boolean;
  attachment_url?: string | null;
  expires_at?: string | null;
  is_active: boolean;
  author_id?: string | null;
  author_name?: string | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export type EventCategory =
  | "technical_fest"
  | "workshop"
  | "seminar"
  | "sports"
  | "cultural"
  | "campus";

export interface CollegeEvent {
  id: string;
  title: string;
  slug: string;
  category: EventCategory;
  department_id?: string | null;
  description: string;
  event_date: string;
  time_label: string;
  location: string;
  image_url: string;
  registration_info: string;
  registration_enabled: boolean;
  registered_emails: string[];
  is_demo: boolean;
  is_active: boolean;
  created_at: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  media_type: "photo" | "video";
  category: string;
  department_id?: string | null;
  event_id?: string | null;
  url: string;
  thumbnail_url?: string;
  caption: string;
  is_demo: boolean;
  created_at: string;
}

export interface StudentProject {
  id: string;
  title: string;
  department_id: string;
  team_placeholder: string;
  academic_year: string;
  summary: string;
  image_url: string;
  tags: string[];
  is_demo: boolean;
  created_at: string;
}

export interface AdmissionEnquiry {
  id: string;
  student_name: string;
  email: string;
  phone: string;
  course_interest: string;
  message: string;
  status: "new" | "contacted" | "in_progress" | "closed";
  admin_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "new" | "reviewed" | "resolved";
  created_at: string;
}

export interface FeedbackItem {
  id: string;
  user_id?: string | null;
  submitter_role: "student" | "faculty" | "visitor";
  name: string;
  email: string;
  department_id?: string | null;
  subject_id?: string | null;
  category: string;
  rating: number;
  message: string;
  status: "new" | "reviewed" | "resolved";
  response_note?: string;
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

export interface DownloadLog {
  id: string;
  user_id: string;
  material_id?: string | null;
  question_id?: string | null;
  title: string;
  resource_kind: string;
  downloaded_at: string;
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

export interface ContentApproval {
  id: string;
  question_id: string;
  submitted_by_id: string;
  reviewer_id?: string | null;
  reviewer_name?: string | null;
  decision: VerificationWorkflowStatus;
  comments: string;
  created_at: string;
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

export interface NotificationItem {
  id: string;
  user_id: string;
  type:
    | "chapter_published"
    | "answer_updated"
    | "review_completed"
    | "notice"
    | "material_added"
    | "assignment"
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

export interface AcademicCalendarEvent {
  id: string;
  title: string;
  term_label: string;
  start_date: string;
  end_date: string;
  category: "semester" | "examination" | "holiday" | "event";
  description: string;
  is_demo: boolean;
}

export interface TimetableEntry {
  id: string;
  semester_id: string;
  branch_id: string;
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";
  time_slot: string;
  subject_code: string;
  subject_title: string;
  room_placeholder: string;
  faculty_placeholder: string;
  is_demo: boolean;
}

export interface FacilityItem {
  id: string;
  name: string;
  category: string;
  description: string;
  capacity_placeholder: string;
  image_url: string;
  highlights: string[];
  is_demo: boolean;
}

export interface WebsiteSettings {
  college_name: string;
  short_code: string;
  tagline: string;
  logo_url: string;
  affiliation_status: string;
  accreditation_status: string;
  hero_heading: string;
  hero_subheading: string;
  hero_image_url: string;
  about_intro: string;
  about_history: string;
  vision: string;
  mission: string;
  principal_name: string;
  principal_designation: string;
  principal_message: string;
  principal_image_url: string;
  management_overview: string;
  infrastructure_overview: string;
  achievements_overview: string;
  policies: { title: string; summary: string }[];
  contact_address: string;
  contact_phone: string;
  contact_email: string;
  admissions_email: string;
  office_hours: string;
  map_placeholder_note: string;
  social_links: { label: string; url: string }[];
  footer_disclaimer: string;
  stats_placeholders: { label: string; value: string; is_placeholder: boolean }[];
  admissions_config: {
    overview: string;
    eligibility: string;
    procedure_steps: string[];
    required_documents: string[];
    important_dates: { event: string; date_placeholder: string; status: string }[];
    fee_information: string;
    faqs: { question: string; answer: string }[];
  };
  academic_regulations_summary: string;
  exam_guidelines_summary: string;
  results_portal_note: string;
  facilities: FacilityItem[];
  updated_at: string;
}

export interface QuestionWithDetails {
  question: Question;
  answer: Answer;
  subject: Subject;
  chapter: Chapter;
  unit?: Unit | null;
  topic?: Topic | null;
  department?: Department | null;
  course?: Course | null;
  branch?: Branch | null;
  semester?: Semester | null;
  diagrams: Diagram[];
}

export interface PlatformStats {
  total_departments: number;
  total_courses: number;
  total_branches: number;
  total_subjects: number;
  total_chapters: number;
  total_questions: number;
  published_questions: number;
  reviewed_questions: number;
  pending_approvals: number;
  total_materials: number;
  total_notices: number;
  total_events: number;
  total_students: number;
  total_faculty: number;
  total_enquiries: number;
  open_reports: number;
  open_feedback: number;
  total_diagrams: number;
}
