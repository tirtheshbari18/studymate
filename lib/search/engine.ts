import type { DemoDatabaseState } from "@/supabase/seed/demo-data";
import type { DifficultyLevel, QuestionWithDetails } from "@/types";

export interface SearchFilters {
  query?: string;
  departmentId?: string;
  courseId?: string;
  branchId?: string;
  semesterId?: string;
  subjectId?: string;
  chapterId?: string;
  marks?: number | null;
  difficulty?: DifficultyLevel | "";
  reviewedOnly?: boolean;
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

export type GlobalEntityKind =
  | "all"
  | "department"
  | "course"
  | "subject"
  | "chapter"
  | "question"
  | "faculty"
  | "notice"
  | "event"
  | "material";

export interface GlobalSearchResultItem {
  id: string;
  kind: Exclude<GlobalEntityKind, "all">;
  title: string;
  subtitle: string;
  snippet: string;
  href: string;
  badge?: string;
  departmentName?: string;
  marks?: number;
  difficulty?: DifficultyLevel;
  date?: string;
  score: number;
  matchedTerms: string[];
}

export interface GlobalSearchResponse {
  items: GlobalSearchResultItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  countsByKind: Record<Exclude<GlobalEntityKind, "all">, number>;
  suggestions: string[];
}

/**
 * Bounded Levenshtein edit distance for typo-tolerant search matching.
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
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[s.length][t.length];
}

function scoreTextMatch(
  terms: string[],
  primaryText: string,
  secondaryText: string,
  bodyText: string
): { score: number; matchedTerms: string[] } {
  if (terms.length === 0) return { score: 5, matchedTerms: [] };

  const pLow = primaryText.toLowerCase();
  const sLow = secondaryText.toLowerCase();
  const bLow = bodyText.toLowerCase();
  const corpusTokens = `${pLow} ${sLow}`
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);

  let score = 0;
  const matchedTerms: string[] = [];

  for (const term of terms) {
    let termScore = 0;
    if (pLow.includes(term)) termScore += 14;
    if (sLow.includes(term)) termScore += 9;
    if (bLow.includes(term)) termScore += 4;

    if (termScore === 0 && term.length >= 4) {
      if (corpusTokens.some((tok) => editDistance(term, tok) <= 1)) {
        termScore += 5;
      }
    }

    if (termScore > 0) {
      score += termScore;
      matchedTerms.push(term);
    }
  }

  if (matchedTerms.length === terms.length && terms.length > 1) {
    score += 6;
  }

  return { score, matchedTerms };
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
  const department = subject.department_id
    ? db.departments.find((d) => d.id === subject.department_id) ?? null
    : null;
  const course = db.courses.find((c) => c.id === subject.course_id) ?? null;
  const branch = db.branches.find((b) => b.id === subject.branch_id) ?? null;
  const semester = db.semesters.find((s) => s.id === subject.semester_id) ?? null;
  const diagrams = db.diagrams.filter((d) => answer.diagram_ids.includes(d.id));

  return {
    question,
    answer,
    subject,
    chapter,
    unit,
    topic,
    department,
    course,
    branch,
    semester,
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

    const { subject, chapter, department, topic, answer } = details;

    if (filters.departmentId && subject.department_id !== filters.departmentId) continue;
    if (filters.courseId && subject.course_id !== filters.courseId) continue;
    if (filters.branchId && subject.branch_id !== filters.branchId) continue;
    if (filters.semesterId && subject.semester_id !== filters.semesterId) continue;
    if (filters.subjectId && subject.id !== filters.subjectId) continue;
    if (filters.chapterId && chapter.id !== filters.chapterId) continue;
    if (filters.marks !== undefined && filters.marks !== null && q.marks !== filters.marks) continue;
    if (filters.difficulty && q.difficulty !== filters.difficulty) continue;
    if (filters.reviewedOnly && !q.is_faculty_reviewed) continue;

    if (terms.length === 0) {
      hits.push({ item: details, score: q.is_important ? 10 : 5, matchedTerms: [] });
      continue;
    }

    const { score, matchedTerms } = scoreTextMatch(
      terms,
      q.title,
      `${answer.keywords.join(" ")} ${topic?.name ?? ""} ${subject.title} ${subject.code} ${chapter.title} ${department?.name ?? ""}`,
      `${q.question_text} ${answer.definition} ${answer.introduction} ${answer.sections
        .map((s) => `${s.heading} ${s.content}`)
        .join(" ")} ${answer.conclusion}`
    );

    if (matchedTerms.length > 0) {
      hits.push({ item: details, score: score + (q.is_important ? 2 : 0), matchedTerms });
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
    suggestions.push(
      "Free Body Diagram",
      "Normalization",
      "Ohm's Law",
      "Computer Engineering",
      "Recursion",
      "Admissions"
    );
  } else {
    const kwSet = new Set<string>();
    for (const h of hits.slice(0, 5)) {
      for (const kw of h.item.answer.keywords) {
        if (kwSet.size < 6) kwSet.add(kw);
      }
    }
    suggestions.push(...Array.from(kwSet));
  }

  return { hits: paged, total, page, pageSize, totalPages, suggestions };
}

export function searchGlobalCatalog(
  db: DemoDatabaseState,
  opts: {
    query?: string;
    kind?: GlobalEntityKind;
    departmentId?: string;
    marks?: number | null;
    difficulty?: DifficultyLevel | "";
    sort?: "relevance" | "newest" | "marks_asc" | "marks_desc";
    page?: number;
    pageSize?: number;
  }
): GlobalSearchResponse {
  const rawQuery = (opts.query ?? "").trim();
  const terms = rawQuery
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  const kind = opts.kind ?? "all";
  const page = Math.max(1, opts.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, opts.pageSize ?? 12));

  const allItems: GlobalSearchResultItem[] = [];
  const countsByKind: Record<Exclude<GlobalEntityKind, "all">, number> = {
    department: 0,
    course: 0,
    subject: 0,
    chapter: 0,
    question: 0,
    faculty: 0,
    notice: 0,
    event: 0,
    material: 0,
  };

  // 1. Departments
  for (const d of db.departments) {
    if (!d.is_active) continue;
    if (opts.departmentId && d.id !== opts.departmentId) continue;
    const m = scoreTextMatch(terms, d.name, `${d.short_name} ${d.programs.join(" ")}`, `${d.description} ${d.overview}`);
    if (terms.length === 0 || m.matchedTerms.length > 0) {
      countsByKind.department++;
      allItems.push({
        id: d.id,
        kind: "department",
        title: d.name,
        subtitle: `Department • ${d.short_name}`,
        snippet: d.description,
        href: `/departments/${d.slug}`,
        badge: "Department",
        departmentName: d.name,
        date: d.updated_at,
        score: m.score + 2,
        matchedTerms: m.matchedTerms,
      });
    }
  }

  // 2. Courses
  for (const c of db.courses) {
    if (!c.is_active) continue;
    if (opts.departmentId && c.department_id !== opts.departmentId) continue;
    const m = scoreTextMatch(terms, c.name, `${c.short_name} ${c.level}`, `${c.description} ${c.eligibility_summary}`);
    if (terms.length === 0 || m.matchedTerms.length > 0) {
      countsByKind.course++;
      allItems.push({
        id: c.id,
        kind: "course",
        title: c.name,
        subtitle: `${c.level} • ${c.duration_years} Years`,
        snippet: c.description,
        href: `/academics/courses`,
        badge: c.short_name,
        date: c.updated_at,
        score: m.score + 1,
        matchedTerms: m.matchedTerms,
      });
    }
  }

  // 3. Subjects
  for (const s of db.subjects) {
    if (!s.is_published) continue;
    if (opts.departmentId && s.department_id !== opts.departmentId) continue;
    const dept = db.departments.find((d) => d.id === s.department_id);
    const m = scoreTextMatch(terms, `${s.title} (${s.code})`, dept?.name ?? "", `${s.overview} ${s.syllabus_summary ?? ""}`);
    if (terms.length === 0 || m.matchedTerms.length > 0) {
      countsByKind.subject++;
      allItems.push({
        id: s.id,
        kind: "subject",
        title: `${s.title} (${s.code})`,
        subtitle: `Subject • ${dept?.short_name || "Engineering"}`,
        snippet: s.overview,
        href: `/subjects/${s.slug}`,
        badge: s.code,
        departmentName: dept?.name,
        date: s.updated_at,
        score: m.score + 3,
        matchedTerms: m.matchedTerms,
      });
    }
  }

  // 4. Chapters
  for (const ch of db.chapters) {
    if (!ch.is_published) continue;
    const subj = db.subjects.find((s) => s.id === ch.subject_id);
    if (!subj || !subj.is_published) continue;
    if (opts.departmentId && subj.department_id !== opts.departmentId) continue;
    const m = scoreTextMatch(terms, ch.title, `${subj.title} ${ch.important_topics.join(" ")}`, `${ch.overview} ${ch.revision_summary}`);
    if (terms.length === 0 || m.matchedTerms.length > 0) {
      countsByKind.chapter++;
      allItems.push({
        id: ch.id,
        kind: "chapter",
        title: `Ch ${ch.chapter_number}: ${ch.title}`,
        subtitle: `Chapter • ${subj.title}`,
        snippet: ch.overview,
        href: `/subjects/${subj.slug}/${ch.slug}`,
        badge: `Chapter ${ch.chapter_number}`,
        date: ch.updated_at,
        score: m.score + 2,
        matchedTerms: m.matchedTerms,
      });
    }
  }

  // 5. Questions (Published only)
  const qRes = searchDemoCatalog(db, {
    query: rawQuery,
    departmentId: opts.departmentId,
    marks: opts.marks,
    difficulty: opts.difficulty,
    page: 1,
    pageSize: 50,
  });
  for (const h of qRes.hits) {
    const { question, subject, chapter, department } = h.item;
    countsByKind.question++;
    allItems.push({
      id: question.id,
      kind: "question",
      title: question.title,
      subtitle: `${subject.title} • ${chapter.title}`,
      snippet: question.question_text,
      href: `/subjects/${subject.slug}/${chapter.slug}/${question.slug}`,
      badge: `${question.marks} Marks`,
      departmentName: department?.name,
      marks: question.marks,
      difficulty: question.difficulty,
      date: question.updated_at,
      score: h.score + 4,
      matchedTerms: h.matchedTerms,
    });
  }

  // 6. Faculty
  if (!opts.marks && !opts.difficulty) {
    for (const f of db.faculty) {
      if (!f.is_active || !f.public_display_authorized) continue;
      if (opts.departmentId && f.department_id !== opts.departmentId) continue;
      const m = scoreTextMatch(
        terms,
        f.display_name,
        `${f.designation} ${f.department_name} ${f.areas_of_expertise.join(" ")}`,
        `${f.qualification} ${f.experience}`
      );
      if (terms.length === 0 || m.matchedTerms.length > 0) {
        countsByKind.faculty++;
        allItems.push({
          id: f.id,
          kind: "faculty",
          title: f.display_name,
          subtitle: `${f.designation} • ${f.department_name}`,
          snippet: `Expertise: ${f.areas_of_expertise.join(", ")}`,
          href: `/faculty?dept=${encodeURIComponent(f.department_id)}`,
          badge: "Faculty",
          departmentName: f.department_name,
          date: f.updated_at,
          score: m.score + 1,
          matchedTerms: m.matchedTerms,
        });
      }
    }

    // 7. Notices
    for (const n of db.notices) {
      if (!n.is_active) continue;
      if (opts.departmentId && n.department_id !== opts.departmentId) continue;
      const m = scoreTextMatch(terms, n.title, n.category, n.content);
      if (terms.length === 0 || m.matchedTerms.length > 0) {
        countsByKind.notice++;
        allItems.push({
          id: n.id,
          kind: "notice",
          title: n.title,
          subtitle: `Notice • ${n.category.toUpperCase()}`,
          snippet: n.content,
          href: `/notices?category=${encodeURIComponent(n.category)}`,
          badge: n.is_important ? "Important" : "Notice",
          date: n.created_at,
          score: m.score + (n.is_important ? 3 : 1),
          matchedTerms: m.matchedTerms,
        });
      }
    }

    // 8. Events
    for (const e of db.events) {
      if (!e.is_active) continue;
      if (opts.departmentId && e.department_id !== opts.departmentId) continue;
      const m = scoreTextMatch(terms, e.title, `${e.category} ${e.location}`, e.description);
      if (terms.length === 0 || m.matchedTerms.length > 0) {
        countsByKind.event++;
        allItems.push({
          id: e.id,
          kind: "event",
          title: e.title,
          subtitle: `Event • ${e.event_date} • ${e.location}`,
          snippet: e.description,
          href: `/campus-life`,
          badge: "Event",
          date: e.event_date,
          score: m.score + 1,
          matchedTerms: m.matchedTerms,
        });
      }
    }

    // 9. Study Materials
    for (const mat of db.study_materials) {
      if (!mat.is_published) continue;
      if (opts.departmentId && mat.department_id !== opts.departmentId) continue;
      const m = scoreTextMatch(terms, mat.title, `${mat.material_type} ${mat.file_format}`, mat.description);
      if (terms.length === 0 || m.matchedTerms.length > 0) {
        countsByKind.material++;
        allItems.push({
          id: mat.id,
          kind: "material",
          title: mat.title,
          subtitle: `Study Material • ${mat.file_format}`,
          snippet: mat.description,
          href: `/resources`,
          badge: mat.file_format,
          date: mat.created_at,
          score: m.score + 2,
          matchedTerms: m.matchedTerms,
        });
      }
    }
  }

  const filtered = kind === "all" ? allItems : allItems.filter((item) => item.kind === kind);
  const sort = opts.sort ?? "relevance";
  filtered.sort((a, b) => {
    if (sort === "marks_asc") return (a.marks ?? 999) - (b.marks ?? 999);
    if (sort === "marks_desc") return (b.marks ?? -1) - (a.marks ?? -1);
    if (sort === "newest") {
      return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime();
    }
    return b.score - a.score;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const offset = (page - 1) * pageSize;
  const paged = filtered.slice(offset, offset + pageSize);

  const suggestions =
    total === 0
      ? ["Computer Engineering", "Free Body Diagram", "Normalization", "Ohm's Law", "Admissions", "Academic Calendar"]
      : ["Free Body Diagram", "Database Normalization", "Computer Engineering", "Mechanical Engineering", "Academic Calendar"];

  return {
    items: paged,
    total,
    page,
    pageSize,
    totalPages,
    countsByKind,
    suggestions,
  };
}
