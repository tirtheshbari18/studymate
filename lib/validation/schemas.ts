import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const registerSchema = z.object({
  full_name: z.string().trim().min(2, "Full name must be at least 2 characters.").max(100),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128),
  role: z.enum(["student", "teacher"]).default("student"),
  education_level_id: z.string().optional().nullable(),
  university_id: z.string().optional().nullable(),
  education_board_id: z.string().optional().nullable(),
  course_id: z.string().optional().nullable(),
  branch_id: z.string().optional().nullable(),
  semester_id: z.string().optional().nullable(),
  preferred_language: z.enum(["en", "hi", "mr"]).default("en"),
});

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2).max(100),
  education_level_id: z.string().optional().nullable(),
  university_id: z.string().optional().nullable(),
  education_board_id: z.string().optional().nullable(),
  course_id: z.string().optional().nullable(),
  branch_id: z.string().optional().nullable(),
  semester_id: z.string().optional().nullable(),
  preferred_language: z.enum(["en", "hi", "mr"]).default("en"),
  bio: z.string().max(400).optional(),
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
  template_type: z.enum(["2-mark", "5-mark", "10-mark", "custom"]).default("5-mark"),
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

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(100),
  email: z.string().trim().email("Valid email required."),
  subject: z.string().trim().min(3, "Subject is required.").max(160),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(3000),
});
