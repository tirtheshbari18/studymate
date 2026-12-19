import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const registerSchema = z.object({
  full_name: z.string().trim().min(2, "Full name must be at least 2 characters.").max(100),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
  role: z.enum(["student", "faculty"]).default("student"),
  department_id: z.string().optional().nullable(),
  course_id: z.string().optional().nullable(),
  branch_id: z.string().optional().nullable(),
  semester_id: z.string().optional().nullable(),
  roll_number: z.string().max(40).optional().nullable(),
  phone: z.string().max(24).optional().nullable(),
  preferred_language: z.enum(["en", "hi", "mr"]).default("en"),
});

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2).max(100),
  department_id: z.string().optional().nullable(),
  course_id: z.string().optional().nullable(),
  branch_id: z.string().optional().nullable(),
  semester_id: z.string().optional().nullable(),
  roll_number: z.string().max(40).optional().nullable(),
  phone: z.string().max(24).optional().nullable(),
  preferred_language: z.enum(["en", "hi", "mr"]).default("en"),
  bio: z.string().max(500).optional(),
});

export const passwordResetRequestSchema = z.object({
  email: z.string().trim().email("Enter a valid registered email address."),
});

export const passwordResetConfirmSchema = z.object({
  token: z.string().min(10, "Reset token is required."),
  new_password: z.string().min(8, "Password must be at least 8 characters.").max(128),
});

export const bookmarkToggleSchema = z.object({
  question_id: z.string().min(1),
  marked_for_revision: z.boolean().optional(),
});

export const collectionCreateSchema = z.object({
  name: z.string().trim().min(2, "Collection name is required.").max(80),
  description: z.string().trim().max(300).optional().default(""),
});

export const collectionItemSchema = z.object({
  collection_id: z.string().min(1),
  question_id: z.string().min(1),
});

export const personalNoteSchema = z.object({
  subject_id: z.string().min(1, "Subject is required."),
  chapter_id: z.string().optional().nullable(),
  question_id: z.string().optional().nullable(),
  title: z.string().trim().min(2, "Note title is required.").max(120),
  content: z.string().trim().min(3, "Note content cannot be empty.").max(10000),
});

export const progressUpdateSchema = z.object({
  chapter_id: z.string().min(1),
  subject_id: z.string().min(1),
  completed: z.boolean(),
  mastery_percent: z.number().int().min(0).max(100).optional(),
});

export const revisionTargetSchema = z.object({
  subject_id: z.string().min(1, "Subject is required."),
  chapter_id: z.string().optional().nullable(),
  title: z.string().trim().min(2, "Target title is required.").max(150),
  target_date: z.string().min(4, "Target date is required."),
});

export const contentReportSchema = z.object({
  question_id: z.string().min(1),
  reason: z.enum([
    "factual_error",
    "typo",
    "diagram_issue",
    "marks_mismatch",
    "syllabus_mismatch",
    "other",
  ]),
  details: z.string().trim().min(8, "Please describe the issue (min 8 characters).").max(2000),
  reporter_email: z.string().trim().email().optional().or(z.literal("")),
});

export const questionSubmissionSchema = z.object({
  subject_id: z.string().min(1, "Subject is required."),
  chapter_id: z.string().min(1, "Chapter is required."),
  topic_id: z.string().optional().nullable(),
  question_number: z.string().trim().min(1).max(20).default("Q1"),
  title: z.string().trim().min(5, "Question title must be at least 5 characters.").max(250),
  question_text: z.string().trim().min(10, "Question text must be at least 10 characters.").max(3000),
  marks: z.coerce.number().int().min(1).max(100),
  difficulty: z.enum(["easy", "medium", "hard"]),
  estimated_length: z.string().trim().min(2).max(80).default("150-220 words"),
  is_important: z.boolean().default(false),
  template_type: z.enum(["2-mark", "4-mark", "5-mark", "8-mark", "10-mark", "custom"]).default("5-mark"),
  introduction: z.string().max(3000).default(""),
  definition: z.string().max(3000).default(""),
  sections: z
    .array(
      z.object({
        heading: z.string().trim().min(1).max(160),
        content: z.string().trim().min(1).max(6000),
        points: z.array(z.string().max(1000)).optional(),
      })
    )
    .default([]),
  steps: z.array(z.string().max(1500)).default([]),
  code_blocks: z
    .array(
      z.object({
        language: z.string().max(40),
        title: z.string().max(140),
        code: z.string().max(10000),
      })
    )
    .default([]),
  formulas: z
    .array(
      z.object({
        title: z.string().max(160),
        latex: z.string().max(1000),
        symbols: z
          .array(
            z.object({
              symbol: z.string().max(40),
              meaning: z.string().max(200),
              unit: z.string().max(60).optional(),
            })
          )
          .default([]),
        example: z.string().max(1000).optional(),
      })
    )
    .default([]),
  tables: z
    .array(
      z.object({
        title: z.string().max(160),
        headers: z.array(z.string().max(120)),
        rows: z.array(z.array(z.string().max(500))),
      })
    )
    .optional(),
  examples: z.array(z.string().max(2000)).default([]),
  applications: z.array(z.string().max(1000)).default([]),
  conclusion: z.string().max(2000).default(""),
  exam_tip: z.string().max(1000).default(""),
  keywords: z.array(z.string().trim().min(1).max(80)).default([]),
  diagram_ids: z.array(z.string()).default([]),
  references: z
    .array(
      z.object({
        title: z.string().max(200),
        source: z.string().max(200),
        url: z.string().max(500).optional(),
      })
    )
    .default([]),
  submit_for_review: z.boolean().default(false),
  publish_immediately: z.boolean().default(false),
  translations: z
    .record(
      z.enum(["en", "hi", "mr"]),
      z.object({
        title: z.string(),
        question_text: z.string(),
        definition: z.string().optional(),
        introduction: z.string().optional(),
        conclusion: z.string().optional(),
        exam_tip: z.string().optional(),
        reviewed_by_human: z.boolean(),
      })
    )
    .optional(),
});

export const verificationDecisionSchema = z.object({
  question_id: z.string().min(1),
  decision: z.enum(["UNDER_REVIEW", "APPROVED", "REJECTED", "PUBLISHED"]),
  comments: z.string().trim().min(3, "Review comments are required.").max(1500),
});

export const admissionEnquirySchema = z.object({
  student_name: z.string().trim().min(2, "Student name is required.").max(120),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,20}$/, "Please enter a valid phone number (7–20 digits)."),
  course_interest: z.string().trim().min(2, "Please select a course of interest.").max(140),
  message: z.string().trim().min(5, "Please include a short message (min 5 characters).").max(2000),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(100),
  email: z.string().trim().email("Valid email required."),
  subject: z.string().trim().min(3, "Subject is required.").max(160),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(3000),
});

export const feedbackSchema = z.object({
  submitter_role: z.enum(["student", "faculty", "visitor"]).default("student"),
  name: z.string().trim().min(2, "Name is required.").max(100),
  email: z.string().trim().email("Valid email required."),
  department_id: z.string().optional().nullable(),
  subject_id: z.string().optional().nullable(),
  category: z.string().trim().min(2).max(80).default("Academic"),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  message: z.string().trim().min(8, "Feedback message must be at least 8 characters.").max(2500),
});

export const noticeSchema = z.object({
  title: z.string().trim().min(4, "Notice title is required.").max(200),
  content: z.string().trim().min(8, "Notice content is required.").max(5000),
  category: z.enum(["general", "admissions", "examinations", "academics", "events", "department"]),
  department_id: z.string().optional().nullable(),
  audience: z.enum(["all", "students", "faculty", "public"]).default("all"),
  is_important: z.boolean().default(false),
  attachment_url: z.string().max(600).optional().nullable(),
  expires_at: z.string().optional().nullable(),
});

export const studyMaterialSchema = z.object({
  subject_id: z.string().optional().nullable(),
  department_id: z.string().optional().nullable(),
  chapter_id: z.string().optional().nullable(),
  semester_id: z.string().optional().nullable(),
  title: z.string().trim().min(3, "Material title is required.").max(200),
  material_type: z.enum([
    "notes",
    "syllabus_pdf",
    "academic_calendar",
    "question_paper",
    "circular",
    "admission_document",
    "formula_sheet",
    "reference",
  ]),
  file_url: z.string().trim().min(1, "File URL or uploaded document path is required.").max(1000),
  file_format: z.string().trim().max(20).default("PDF"),
  file_size_label: z.string().trim().max(40).default("Uploaded Document"),
  description: z.string().trim().max(1000).default(""),
});

export const assignmentSchema = z.object({
  subject_id: z.string().min(1, "Subject is required."),
  department_id: z.string().optional().nullable(),
  title: z.string().trim().min(3, "Assignment title is required.").max(200),
  description: z.string().trim().min(6, "Assignment instructions are required.").max(3000),
  due_date: z.string().min(4, "Due date is required."),
  max_marks: z.coerce.number().int().min(1).max(100).default(20),
  attachment_url: z.string().max(600).optional().nullable(),
});

export const eventSchema = z.object({
  title: z.string().trim().min(3, "Event title is required.").max(200),
  category: z.enum(["technical_fest", "workshop", "seminar", "sports", "cultural", "campus"]),
  department_id: z.string().optional().nullable(),
  description: z.string().trim().min(8, "Description is required.").max(3000),
  event_date: z.string().min(4, "Event date is required."),
  time_label: z.string().trim().max(60).default("10:00 AM"),
  location: z.string().trim().min(2).max(160),
  image_url: z.string().max(600).default("/images/event-techfest.svg"),
  registration_info: z.string().max(500).default(""),
  registration_enabled: z.boolean().default(true),
});

export const departmentSchema = z.object({
  name: z.string().trim().min(3, "Department name is required.").max(160),
  short_name: z.string().trim().min(2).max(20),
  description: z.string().trim().min(8).max(600),
  overview: z.string().trim().min(8).max(3000),
  vision: z.string().trim().max(1000).default("Editable Department Vision Placeholder"),
  mission: z.string().trim().max(1500).default("Editable Department Mission Placeholder"),
  image_url: z.string().max(600).default("/images/dept-computer.svg"),
  hod_placeholder: z.string().max(160).default("Head of Department (Editable Placeholder)"),
  programs: z.array(z.string()).default(["B.E. / B.Tech (Demo Program)"]),
  facilities: z.array(z.string()).default([]),
  achievements: z.array(z.string()).default([]),
});

export const facultyCreateSchema = z.object({
  display_name: z.string().trim().min(3, "Display name/placeholder is required.").max(140),
  designation: z.string().trim().min(2).max(120),
  department_id: z.string().min(1, "Department is required."),
  qualification: z.string().trim().max(200).default("Qualification Placeholder"),
  experience: z.string().trim().max(120).default("Experience Placeholder"),
  email: z.string().trim().email("Valid email required."),
  areas_of_expertise: z.array(z.string()).default([]),
  subject_ids: z.array(z.string()).default([]),
  can_approve: z.boolean().default(false),
  can_publish_notices: z.boolean().default(false),
});
