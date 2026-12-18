import type { DemoDatabaseState } from "@/supabase/seed/demo-data";
import type { DifficultyLevel, QuestionWithDetails } from "@/types";

export interface SearchFilters {
  query?: string;
  universityId?: string;
  boardId?: string;
  levelId?: string;
  standardId?: string;
  courseId?: string;
  branchId?: string;
  semesterId?: string;
  subjectId?: string;
  chapterId?: string;
  marks?: number | null;
  difficulty?: DifficultyLevel | "";
  verifiedOnly?: boolean;
  includeUnpublished?: boolean;
  sort?: "relevance" | "marks_asc" | "marks_desc" | "newest" | "important";
  page?: number;
  pageSize?: number;
}

export interface SearchHit {
  item: QuestionWithDetails;
  score: number;
  matchedTerms: string[];
}

export interface SearchResponse {
  hits: SearchHit[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  suggestions: string[];
}

/**
 * Bounded Damerau-Levenshtein edit distance for typo-tolerant matching.
 */
export function editDistance(a: string, b: string): number {
  const s = a.toLowerCase();
  const t = b.toLowerCase();
  if (s === t) return 0;
  if (Math.abs(s.length - t.length) > 3) return 99;

  const dp: number[][] = Array.from({ length: s.length + 1 }, () =>
    new Array<number>(t.length + 1).fill(0)
  );
  for (let i = 0; i <= s.length; i++) dp[i][0] = i;
  for (let j = 0; j <= t.length; j++) dp[0][j] = j;

  for (let i = 1; i <= s.length; i++) {
    for (let j = 1; j <= t.length; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[s.length][t.length];
}

export function hydrateQuestionDetails(
  db: DemoDatabaseState,
  questionId: string
): QuestionWithDetails | null {
  const question = db.questions.find((q) => q.id === questionId && !q.is_archived);
  if (!question) return null;
  const answer = db.answers.find((a) => a.question_id === question.id);
  const subject = db.subjects.find((s) => s.id === question.subject_id);
  const chapter = db.chapters.find((c) => c.id === question.chapter_id);
  if (!answer || !subject || !chapter) return null;

  const unit = chapter.unit_id ? db.units.find((u) => u.id === chapter.unit_id) ?? null : null;
  const topic = question.topic_id ? db.topics.find((t) => t.id === question.topic_id) ?? null : null;
  const university = subject.university_id
    ? db.universities.find((u) => u.id === subject.university_id) ?? null
    : null;
  const education_board = subject.education_board_id
    ? db.education_boards.find((b) => b.id === subject.education_board_id) ?? null
    : null;
  const course = db.courses.find((c) => c.id === subject.course_id) ?? null;
  const branch = db.branches.find((b) => b.id === subject.branch_id) ?? null;
  const semester = db.semesters.find((s) => s.id === subject.semester_id) ?? null;
  const education_level = db.education_levels.find((l) => l.id === subject.education_level_id) ?? null;
  const standard = subject.standard_id
    ? db.standards.find((st) => st.id === subject.standard_id) ?? null
    : null;
  const diagrams = db.diagrams.filter((d) => answer.diagram_ids.includes(d.id));

  return {
    question,
    answer,
    subject,
    chapter,
    unit,
    topic,
    university,
    education_board,
    course,
    branch,
    semester,
    education_level,
    standard,
    diagrams,
  };
}

export function searchDemoCatalog(
  db: DemoDatabaseState,
  filters: SearchFilters
): SearchResponse {
  const rawQuery = (filters.query ?? "").trim();
  const terms = rawQuery
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, filters.pageSize ?? 12));

  const hits: SearchHit[] = [];

  for (const q of db.questions) {
    if (q.is_archived) continue;
    if (!filters.includeUnpublished && q.verification_status !== "PUBLISHED") continue;

    const details = hydrateQuestionDetails(db, q.id);
    if (!details) continue;

    const { subject, chapter, university, education_board, topic, answer } = details;

    if (filters.universityId && subject.university_id !== filters.universityId) continue;
    if (filters.boardId && subject.education_board_id !== filters.boardId) continue;
    if (filters.levelId && subject.education_level_id !== filters.levelId) continue;
    if (filters.standardId && subject.standard_id !== filters.standardId) continue;
    if (filters.courseId && subject.course_id !== filters.courseId) continue;
    if (filters.branchId && subject.branch_id !== filters.branchId) continue;
    if (filters.semesterId && subject.semester_id !== filters.semesterId) continue;
    if (filters.subjectId && subject.id !== filters.subjectId) continue;
    if (filters.chapterId && chapter.id !== filters.chapterId) continue;
    if (filters.marks !== undefined && filters.marks !== null && q.marks !== filters.marks) continue;
    if (filters.difficulty && q.difficulty !== filters.difficulty) continue;
    if (filters.verifiedOnly && !q.is_teacher_verified) continue;

    if (terms.length === 0) {
      hits.push({
        item: details,
        score: q.is_important ? 10 : 5,
        matchedTerms: [],
      });
      continue;
    }

    const titleLow = q.title.toLowerCase();
    const qTextLow = q.question_text.toLowerCase();
    const subjLow = `${subject.title} ${subject.code}`.toLowerCase();
    const chLow = chapter.title.toLowerCase();
    const instLow = `${university?.name ?? ""} ${education_board?.name ?? ""}`.toLowerCase();
    const topicLow = topic?.name.toLowerCase() ?? "";
    const kwLow = answer.keywords.join(" ").toLowerCase();
    const ansBodyLow = `${answer.definition} ${answer.introduction} ${answer.sections
      .map((s) => `${s.heading} ${s.content}`)
      .join(" ")} ${answer.conclusion}`.toLowerCase();

    const corpusTokens = `${titleLow} ${subjLow} ${chLow} ${kwLow} ${topicLow}`
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3);

    let score = 0;
    const matchedTerms: string[] = [];

    for (const term of terms) {
      let termScore = 0;
      if (titleLow.includes(term)) termScore += 14;
      if (kwLow.includes(term)) termScore += 12;
      if (topicLow.includes(term)) termScore += 10;
      if (subjLow.includes(term)) termScore += 8;
      if (chLow.includes(term)) termScore += 7;
      if (instLow.includes(term)) termScore += 5;
      if (qTextLow.includes(term)) termScore += 6;
      if (ansBodyLow.includes(term)) termScore += 4;

      // Typo-tolerant fuzzy match on title/subject/keywords if exact substring missed
      if (termScore === 0 && term.length >= 4) {
        const fuzzyMatch = corpusTokens.some((tok) => editDistance(term, tok) <= 1);
        if (fuzzyMatch) termScore += 5;
      }

      if (termScore > 0) {
        score += termScore;
        matchedTerms.push(term);
      }
    }

    if (matchedTerms.length > 0) {
      if (q.is_important) score += 2;
      if (matchedTerms.length === terms.length) score += 6;
      hits.push({ item: details, score, matchedTerms });
    }
  }

  const sort = filters.sort ?? "relevance";
  hits.sort((a, b) => {
    if (sort === "marks_asc") return a.item.question.marks - b.item.question.marks;
    if (sort === "marks_desc") return b.item.question.marks - a.item.question.marks;
    if (sort === "newest") {
      return (
        new Date(b.item.question.updated_at).getTime() -
        new Date(a.item.question.updated_at).getTime()
      );
    }
    if (sort === "important") {
      return Number(b.item.question.is_important) - Number(a.item.question.is_important);
    }
    return b.score - a.score;
  });

  const total = hits.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const offset = (page - 1) * pageSize;
  const paged = hits.slice(offset, offset + pageSize);

  const suggestions: string[] = [];
  if (total === 0) {
    const pool = [
      "Free Body Diagram",
      "Normalization",
      "Ohm's Law",
      "Recursion",
      "Euler's Theorem",
      "HTTP Lifecycle",
      "Stress-Strain Curve",
    ];
    suggestions.push(...pool.slice(0, 5));
  } else {
    const kwSet = new Set<string>();
    for (const h of hits.slice(0, 5)) {
      for (const kw of h.item.answer.keywords) {
        if (kwSet.size < 6) kwSet.add(kw);
      }
    }
    suggestions.push(...Array.from(kwSet));
  }

  return {
    hits: paged,
    total,
    page,
    pageSize,
    totalPages,
    suggestions,
  };
}
