import { readDemoDb, mutateDemoDb } from "@/lib/database/demo-store";
import { getDataMode } from "@/lib/database/mode";
import { createSupabaseServerClient } from "@/lib/database/supabase-client";
import {
  hydrateQuestionDetails,
  searchDemoCatalog,
  searchGlobalCatalog,
  type GlobalEntityKind,
  type SearchFilters,
} from "@/lib/search/engine";
import type {
  Diagram,
  DifficultyLevel,
  PlatformStats,
  QuestionWithDetails,
  UserRole,
} from "@/types";

export function getWebsiteSettings() {
  return readDemoDb().website_settings;
}

export function getPlatformStats(): PlatformStats {
  const db = readDemoDb();
  return {
    total_departments: db.departments.filter((d) => d.is_active).length,
    total_courses: db.courses.filter((c) => c.is_active).length,
    total_branches: db.branches.length,
    total_subjects: db.subjects.filter((s) => s.is_published).length,
    total_chapters: db.chapters.filter((c) => c.is_published).length,
    total_questions: db.questions.filter((q) => !q.is_archived).length,
    published_questions: db.questions.filter(
      (q) => !q.is_archived && q.verification_status === "PUBLISHED"
    ).length,
    reviewed_questions: db.questions.filter(
      (q) => !q.is_archived && q.verification_status === "PUBLISHED" && q.is_faculty_reviewed
    ).length,
    pending_approvals: db.questions.filter(
      (q) =>
        !q.is_archived &&
        ["SUBMITTED", "UNDER_REVIEW", "APPROVED"].includes(q.verification_status)
    ).length,
    total_materials: db.study_materials.filter((m) => m.is_published).length,
    total_notices: db.notices.filter((n) => n.is_active).length,
    total_events: db.events.filter((e) => e.is_active).length,
    total_students: db.profiles.filter((p) => p.role === "student").length,
    total_faculty: db.faculty.filter((f) => f.is_active).length,
    total_enquiries: db.admissions_enquiries.length,
    open_reports: db.content_reports.filter((r) => r.status === "open" || r.status === "in_review")
      .length,
    open_feedback: db.feedback.filter((f) => f.status === "new").length,
    total_diagrams: db.diagrams.length,
  };
}

export function getAcademicHierarchy() {
  const db = readDemoDb();
  return {
    departments: db.departments.filter((d) => d.is_active),
    courses: db.courses.filter((c) => c.is_active),
    branches: db.branches,
    academic_years: db.academic_years,
    semesters: db.semesters,
    subjects: db.subjects.filter((s) => s.is_published),
    units: db.units,
    chapters: db.chapters.filter((c) => c.is_published),
    topics: db.topics,
  };
}

export function getDepartmentBySlug(slug: string) {
  const db = readDemoDb();
  const department = db.departments.find((d) => d.slug === slug && d.is_active);
  if (!department) return null;

  const branches = db.branches.filter((b) => b.department_id === department.id);
  const subjects = db.subjects.filter((s) => s.department_id === department.id && s.is_published);
  const subjIds = new Set(subjects.map((s) => s.id));
  const chapters = db.chapters.filter((c) => subjIds.has(c.subject_id) && c.is_published);
  const faculty = db.faculty.filter(
    (f) => f.department_id === department.id && f.is_active && f.public_display_authorized
  );
  const notices = db.notices.filter(
    (n) => n.is_active && (n.department_id === department.id || n.category === "general")
  );
  const materials = db.study_materials.filter(
    (m) => m.is_published && (m.department_id === department.id || (m.subject_id && subjIds.has(m.subject_id)))
  );
  const projects = db.student_projects.filter((p) => p.department_id === department.id);
  const events = db.events.filter((e) => e.is_active && e.department_id === department.id);

  return {
    department,
    branches,
    subjects,
    chapters,
    faculty,
    notices,
    materials,
    projects,
    events,
  };
}

export function getSubjectBySlug(slug: string) {
  const db = readDemoDb();
  const subject = db.subjects.find((s) => s.slug === slug && s.is_published);
  if (!subject) return null;

  const department = subject.department_id
    ? db.departments.find((d) => d.id === subject.department_id) ?? null
    : null;
  const semester = db.semesters.find((s) => s.id === subject.semester_id) ?? null;
  const course = db.courses.find((c) => c.id === subject.course_id) ?? null;
  const branch = db.branches.find((b) => b.id === subject.branch_id) ?? null;
  const units = db.units
    .filter((u) => u.subject_id === subject.id)
    .sort((a, b) => a.unit_number - b.unit_number);
  const chapters = db.chapters
    .filter((c) => c.subject_id === subject.id && c.is_published)
    .sort((a, b) => a.chapter_number - b.chapter_number);
  const questions = db.questions.filter(
    (q) => q.subject_id === subject.id && !q.is_archived && q.verification_status === "PUBLISHED"
  );
  const materials = db.study_materials.filter(
    (m) => m.subject_id === subject.id && m.is_published
  );
  const diagrams = db.diagrams.filter((d) => d.subject_id === subject.id);

  return {
    subject,
    department,
    semester,
    course,
    branch,
    units,
    chapters,
    questions,
    materials,
    diagrams,
  };
}

export function getChapterBySlugs(subjectSlug: string, chapterSlug: string) {
  const subjectData = getSubjectBySlug(subjectSlug);
  if (!subjectData) return null;

  const chapter = subjectData.chapters.find((c) => c.slug === chapterSlug);
  if (!chapter) return null;

  const db = readDemoDb();
  const questions = db.questions
    .filter(
      (q) => q.chapter_id === chapter.id && !q.is_archived && q.verification_status === "PUBLISHED"
    )
    .map((q) => hydrateQuestionDetails(db, q.id))
    .filter((d): d is QuestionWithDetails => d !== null);

  const diagrams = db.diagrams.filter((d) => d.chapter_id === chapter.id);
  const materials = db.study_materials.filter(
    (m) => m.is_published && (m.chapter_id === chapter.id || m.subject_id === subjectData.subject.id)
  );
  const topics = db.topics.filter((t) => t.chapter_id === chapter.id);
  const relatedChapters = subjectData.chapters.filter((c) => c.id !== chapter.id);

  return {
    ...subjectData,
    chapter,
    topics,
    questions,
    diagrams,
    materials,
    relatedChapters,
  };
}

export function getQuestionBySlugs(
  subjectSlug: string,
  chapterSlug: string,
  questionSlug: string,
  allowUnpublished = false
) {
  const db = readDemoDb();
  const subject = db.subjects.find((s) => s.slug === subjectSlug);
  if (!subject) return null;
  const chapter = db.chapters.find((c) => c.subject_id === subject.id && c.slug === chapterSlug);
  if (!chapter) return null;

  const question = db.questions.find(
    (q) =>
      q.chapter_id === chapter.id &&
      q.slug === questionSlug &&
      !q.is_archived &&
      (allowUnpublished || q.verification_status === "PUBLISHED")
  );
  if (!question) return null;

  const details = hydrateQuestionDetails(db, question.id);
  if (!details) return null;

  const chapterQuestions = db.questions
    .filter(
      (q) =>
        q.chapter_id === chapter.id &&
        !q.is_archived &&
        (allowUnpublished || q.verification_status === "PUBLISHED")
    )
    .sort((a, b) => a.question_number.localeCompare(b.question_number));

  const idx = chapterQuestions.findIndex((q) => q.id === question.id);
  const prevQuestion = idx > 0 ? chapterQuestions[idx - 1] : null;
  const nextQuestion = idx >= 0 && idx < chapterQuestions.length - 1 ? chapterQuestions[idx + 1] : null;

  const relatedQuestions = db.questions
    .filter(
      (q) =>
        q.subject_id === subject.id &&
        q.id !== question.id &&
        !q.is_archived &&
        q.verification_status === "PUBLISHED"
    )
    .slice(0, 4)
    .map((q) => hydrateQuestionDetails(db, q.id))
    .filter((d): d is QuestionWithDetails => d !== null);

  const approvals = db.content_approvals.filter((r) => r.question_id === question.id);

  return {
    details,
    prevQuestion,
    nextQuestion,
    relatedQuestions,
    approvals,
  };
}

export async function searchCatalog(filters: SearchFilters) {
  if (getDataMode() === "supabase" && !filters.includeUnpublished) {
    try {
      const supabase = await createSupabaseServerClient();
      if (filters.query) {
        await supabase.rpc("search_questions", {
          search_query: filters.query,
          filter_marks: filters.marks ?? null,
          filter_difficulty: filters.difficulty || null,
          filter_reviewed: filters.reviewedOnly ?? null,
          result_limit: filters.pageSize ?? 12,
        });
      }
    } catch {
      // Fallback gracefully if RPC not provisioned
    }
  }
  const db = readDemoDb();
  return searchDemoCatalog(db, filters);
}

export function searchPlatformAll(opts: {
  query?: string;
  kind?: GlobalEntityKind;
  departmentId?: string;
  marks?: number | null;
  difficulty?: DifficultyLevel | "";
  sort?: "relevance" | "newest" | "marks_asc" | "marks_desc";
  page?: number;
  pageSize?: number;
}) {
  const db = readDemoDb();
  return searchGlobalCatalog(db, opts);
}

export function getAllFormulas(subjectId?: string) {
  const db = readDemoDb();
  const publishedQuestions = db.questions.filter(
    (q) => !q.is_archived && q.verification_status === "PUBLISHED" && (!subjectId || q.subject_id === subjectId)
  );
  const results: Array<{
    questionId: string;
    questionTitle: string;
    questionSlug: string;
    subjectTitle: string;
    subjectSlug: string;
    chapterTitle: string;
    chapterSlug: string;
    formulaTitle: string;
    latex: string;
    symbols: { symbol: string; meaning: string; unit?: string }[];
    example?: string;
  }> = [];

  for (const q of publishedQuestions) {
    const ans = db.answers.find((a) => a.question_id === q.id);
    const subj = db.subjects.find((s) => s.id === q.subject_id);
    const ch = db.chapters.find((c) => c.id === q.chapter_id);
    if (!ans || !subj || !ch) continue;
    for (const f of ans.formulas) {
      results.push({
        questionId: q.id,
        questionTitle: q.title,
        questionSlug: q.slug,
        subjectTitle: subj.title,
        subjectSlug: subj.slug,
        chapterTitle: ch.title,
        chapterSlug: ch.slug,
        formulaTitle: f.title,
        latex: f.latex,
        symbols: f.symbols,
        example: f.example,
      });
    }
  }
  return results;
}

export function getAllDiagrams(subjectId?: string): Diagram[] {
  const db = readDemoDb();
  return db.diagrams.filter((d) => !subjectId || d.subject_id === subjectId);
}

export async function recordAuditLog(params: {
  actorId: string;
  actorEmail: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
}) {
  await mutateDemoDb((db) => {
    db.audit_logs.unshift({
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      actor_id: params.actorId,
      actor_email: params.actorEmail,
      actor_role: params.actorRole,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId,
      details: params.details,
      created_at: new Date().toISOString(),
    });
    if (db.audit_logs.length > 500) {
      db.audit_logs.length = 500;
    }
  });
}
