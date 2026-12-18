import { readDemoDb, mutateDemoDb } from "@/lib/database/demo-store";
import { getDataMode } from "@/lib/database/mode";
import { createSupabaseServerClient } from "@/lib/database/supabase-client";
import { hydrateQuestionDetails, searchDemoCatalog, type SearchFilters } from "@/lib/search/engine";
import type {
  Chapter,
  Diagram,
  PlatformStats,
  QuestionWithDetails,
  Subject,
  University,
  EducationBoard,
  UserRole,
} from "@/types";

export function getPlatformStats(): PlatformStats {
  const db = readDemoDb();
  return {
    total_universities: db.universities.filter((u) => u.is_active).length,
    total_boards: db.education_boards.filter((b) => b.is_active).length,
    total_subjects: db.subjects.filter((s) => s.is_published).length,
    total_chapters: db.chapters.filter((c) => c.is_published).length,
    total_questions: db.questions.filter((q) => !q.is_archived).length,
    published_questions: db.questions.filter(
      (q) => !q.is_archived && q.verification_status === "PUBLISHED"
    ).length,
    verified_questions: db.questions.filter(
      (q) => !q.is_archived && q.verification_status === "PUBLISHED" && q.is_teacher_verified
    ).length,
    pending_approvals: db.questions.filter(
      (q) =>
        !q.is_archived &&
        ["SUBMITTED", "UNDER_REVIEW", "APPROVED"].includes(q.verification_status)
    ).length,
    total_students: db.profiles.filter((p) => p.role === "student").length,
    total_teachers: db.profiles.filter((p) => p.role === "teacher").length,
    open_reports: db.content_reports.filter((r) => r.status === "open" || r.status === "in_review")
      .length,
    total_diagrams: db.diagrams.length,
  };
}

export function getAcademicHierarchy() {
  const db = readDemoDb();
  return {
    universities: db.universities.filter((u) => u.is_active),
    education_boards: db.education_boards.filter((b) => b.is_active),
    education_levels: [...db.education_levels].sort((a, b) => a.sort_order - b.sort_order),
    standards: [...db.standards].sort((a, b) => a.sort_order - b.sort_order),
    courses: db.courses.filter((c) => c.is_active),
    branches: db.branches,
    academic_years: db.academic_years,
    semesters: db.semesters,
    subjects: db.subjects.filter((s) => s.is_published),
    chapters: db.chapters.filter((c) => c.is_published),
  };
}

export function getUniversityBySlug(slug: string): {
  institution: University | EducationBoard;
  kind: "university" | "board";
  courses: ReturnType<typeof getAcademicHierarchy>["courses"];
  branches: ReturnType<typeof getAcademicHierarchy>["branches"];
  semesters: ReturnType<typeof getAcademicHierarchy>["semesters"];
  subjects: Subject[];
  chapters: Chapter[];
} | null {
  const db = readDemoDb();
  const uni = db.universities.find((u) => u.slug === slug && u.is_active);
  if (uni) {
    const courses = db.courses.filter((c) => c.university_id === uni.id && c.is_active);
    const courseIds = new Set(courses.map((c) => c.id));
    const branches = db.branches.filter((b) => courseIds.has(b.course_id));
    const branchIds = new Set(branches.map((b) => b.id));
    const semesters = db.semesters.filter((s) => branchIds.has(s.branch_id));
    const subjects = db.subjects.filter((s) => s.university_id === uni.id && s.is_published);
    const subjIds = new Set(subjects.map((s) => s.id));
    const chapters = db.chapters.filter((c) => subjIds.has(c.subject_id) && c.is_published);
    return { institution: uni, kind: "university", courses, branches, semesters, subjects, chapters };
  }

  const board = db.education_boards.find((b) => b.slug === slug && b.is_active);
  if (board) {
    const courses = db.courses.filter((c) => c.education_board_id === board.id && c.is_active);
    const courseIds = new Set(courses.map((c) => c.id));
    const branches = db.branches.filter((b) => courseIds.has(b.course_id));
    const branchIds = new Set(branches.map((b) => b.id));
    const semesters = db.semesters.filter((s) => branchIds.has(s.branch_id));
    const subjects = db.subjects.filter((s) => s.education_board_id === board.id && s.is_published);
    const subjIds = new Set(subjects.map((s) => s.id));
    const chapters = db.chapters.filter((c) => subjIds.has(c.subject_id) && c.is_published);
    return { institution: board, kind: "board", courses, branches, semesters, subjects, chapters };
  }

  return null;
}

export function getSubjectBySlug(slug: string) {
  const db = readDemoDb();
  const subject = db.subjects.find((s) => s.slug === slug && s.is_published);
  if (!subject) return null;

  const university = subject.university_id
    ? db.universities.find((u) => u.id === subject.university_id) ?? null
    : null;
  const board = subject.education_board_id
    ? db.education_boards.find((b) => b.id === subject.education_board_id) ?? null
    : null;
  const semester = db.semesters.find((s) => s.id === subject.semester_id) ?? null;
  const course = db.courses.find((c) => c.id === subject.course_id) ?? null;
  const branch = db.branches.find((b) => b.id === subject.branch_id) ?? null;
  const units = db.units.filter((u) => u.subject_id === subject.id).sort((a, b) => a.unit_number - b.unit_number);
  const chapters = db.chapters
    .filter((c) => c.subject_id === subject.id && c.is_published)
    .sort((a, b) => a.chapter_number - b.chapter_number);
  const questions = db.questions.filter(
    (q) => q.subject_id === subject.id && !q.is_archived && q.verification_status === "PUBLISHED"
  );

  return { subject, university, board, semester, course, branch, units, chapters, questions };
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
  const resources = db.resources.filter((r) => r.chapter_id === chapter.id);
  const relatedChapters = subjectData.chapters.filter((c) => c.id !== chapter.id);

  return {
    ...subjectData,
    chapter,
    questions,
    diagrams,
    resources,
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

  const reviews = db.verification_reviews.filter((r) => r.question_id === question.id);

  return {
    details,
    prevQuestion,
    nextQuestion,
    relatedQuestions,
    reviews,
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
          filter_verified: filters.verifiedOnly ?? null,
          result_limit: filters.pageSize ?? 12,
        });
      }
    } catch {
      // Fallback to seeded catalog structure if RPC not provisioned yet
    }
  }
  const db = readDemoDb();
  return searchDemoCatalog(db, filters);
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
