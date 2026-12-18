"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Download, Filter, Printer, RotateCcw, Search } from "lucide-react";
import { toast } from "sonner";
import { PortalShell } from "@/components/layout/portal-sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { DemoNoticeBanner, EmptyState } from "@/components/ui/state-blocks";
import { QuestionCard } from "@/components/workbooks/question-card";
import { downloadVisualWorkbookPdf } from "@/lib/pdf/client-pdf";
import type {
  Branch,
  Chapter,
  Course,
  EducationBoard,
  EducationLevel,
  QuestionWithDetails,
  Semester,
  Standard,
  Subject,
  University,
} from "@/types";

interface HierarchyData {
  universities: University[];
  education_boards: EducationBoard[];
  education_levels: EducationLevel[];
  standards: Standard[];
  courses: Course[];
  branches: Branch[];
  semesters: Semester[];
  subjects: Subject[];
  chapters: Chapter[];
}

export function BrowseClient({ hierarchy }: { hierarchy: HierarchyData }) {
  const sp = useSearchParams();
  const [query, setQuery] = useState(sp.get("q") || "");
  const [country, setCountry] = useState("India");
  const [universityId, setUniversityId] = useState(sp.get("universityId") || "");
  const [boardId, setBoardId] = useState(sp.get("boardId") || "");
  const [levelId, setLevelId] = useState(sp.get("levelId") || "");
  const [standardId, setStandardId] = useState(sp.get("standardId") || "");
  const [courseId, setCourseId] = useState(sp.get("courseId") || "");
  const [branchId, setBranchId] = useState(sp.get("branchId") || "");
  const [semesterId, setSemesterId] = useState(sp.get("semesterId") || "");
  const [subjectId, setSubjectId] = useState(sp.get("subjectId") || "");
  const [chapterId, setChapterId] = useState(sp.get("chapterId") || "");
  const [marks, setMarks] = useState<string>(sp.get("marks") || "");
  const [difficulty, setDifficulty] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState("relevance");
  const [page, setPage] = useState(1);

  const [results, setResults] = useState<QuestionWithDetails[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const filteredCourses = useMemo(
    () =>
      hierarchy.courses.filter(
        (c) =>
          (!universityId || c.university_id === universityId) &&
          (!boardId || c.education_board_id === boardId) &&
          (!levelId || c.education_level_id === levelId)
      ),
    [hierarchy.courses, universityId, boardId, levelId]
  );

  const filteredBranches = useMemo(
    () => hierarchy.branches.filter((b) => !courseId || b.course_id === courseId),
    [hierarchy.branches, courseId]
  );

  const filteredSemesters = useMemo(
    () => hierarchy.semesters.filter((s) => !branchId || s.branch_id === branchId),
    [hierarchy.semesters, branchId]
  );

  const filteredSubjects = useMemo(
    () =>
      hierarchy.subjects.filter(
        (s) =>
          (!universityId || s.university_id === universityId) &&
          (!boardId || s.education_board_id === boardId) &&
          (!levelId || s.education_level_id === levelId) &&
          (!standardId || s.standard_id === standardId) &&
          (!courseId || s.course_id === courseId) &&
          (!branchId || s.branch_id === branchId) &&
          (!semesterId || s.semester_id === semesterId)
      ),
    [
      hierarchy.subjects,
      universityId,
      boardId,
      levelId,
      standardId,
      courseId,
      branchId,
      semesterId,
    ]
  );

  const filteredChapters = useMemo(
    () => hierarchy.chapters.filter((c) => !subjectId || c.subject_id === subjectId),
    [hierarchy.chapters, subjectId]
  );

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        if (universityId) params.set("universityId", universityId);
        if (boardId) params.set("boardId", boardId);
        if (levelId) params.set("levelId", levelId);
        if (standardId) params.set("standardId", standardId);
        if (courseId) params.set("courseId", courseId);
        if (branchId) params.set("branchId", branchId);
        if (semesterId) params.set("semesterId", semesterId);
        if (subjectId) params.set("subjectId", subjectId);
        if (chapterId) params.set("chapterId", chapterId);
        if (marks) params.set("marks", marks);
        if (difficulty) params.set("difficulty", difficulty);
        if (verifiedOnly) params.set("verifiedOnly", "1");
        params.set("sort", sort);
        params.set("page", String(page));
        params.set("pageSize", "8");

        const res = await fetch(`/api/search?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setResults((data.hits || []).map((h: { item: QuestionWithDetails }) => h.item));
          setTotal(data.total || 0);
          setTotalPages(data.totalPages || 1);
        }
      } catch {
        // ignore abort
      } finally {
        setLoading(false);
      }
    };
    load();
    return () => controller.abort();
  }, [
    query,
    universityId,
    boardId,
    levelId,
    standardId,
    courseId,
    branchId,
    semesterId,
    subjectId,
    chapterId,
    marks,
    difficulty,
    verifiedOnly,
    sort,
    page,
  ]);

  const resetFilters = () => {
    setQuery("");
    setCountry("India");
    setUniversityId("");
    setBoardId("");
    setLevelId("");
    setStandardId("");
    setCourseId("");
    setBranchId("");
    setSemesterId("");
    setSubjectId("");
    setChapterId("");
    setMarks("");
    setDifficulty("");
    setVerifiedOnly(false);
    setSort("relevance");
    setPage(1);
  };

  const handleDownloadFilteredPdf = async () => {
    if (results.length === 0) return;
    await downloadVisualWorkbookPdf({
      title: "ExamEase Filtered Workbook",
      subtitle: `${results.length} filtered examination model answers`,
      items: results,
      filename: "examease-filtered-workbook",
    });
    toast.success("Downloaded filtered A4 PDF workbook.");
  };

  return (
    <PortalShell
      title="Browse Examination Workbooks"
      subtitle="Filter hierarchically from University/Board and Degree/Standard down to Chapter and Question Marks."
    >
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex items-center gap-1.5">
        <Link href="/" className="hover:text-blue-600">
          Home
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-800 dark:text-slate-200">Browse Workbooks</span>
      </nav>

      <DemoNoticeBanner compact />

      {/* Hierarchical Selection Panel */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Filter className="h-4 w-4 text-blue-600" />
              Hierarchical Syllabus Filters
            </h2>
            <Button size="sm" variant="ghost" onClick={resetFilters}>
              <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative sm:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search title, topic, formula, or keyword..."
                className="pl-9"
              />
            </div>

            <Select value={country} onChange={(e) => setCountry(e.target.value)} aria-label="Country">
              <option value="India">Country: India (Demo)</option>
            </Select>

            <Select
              aria-label="Education Level"
              value={levelId}
              onChange={(e) => {
                setLevelId(e.target.value);
                setStandardId("");
                setCourseId("");
                setSubjectId("");
                setPage(1);
              }}
            >
              <option value="">All Education Levels</option>
              {hierarchy.education_levels.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </Select>

            <Select
              aria-label="University"
              value={universityId}
              onChange={(e) => {
                setUniversityId(e.target.value);
                if (e.target.value) setBoardId("");
                setCourseId("");
                setSubjectId("");
                setPage(1);
              }}
            >
              <option value="">All Universities</option>
              {hierarchy.universities.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </Select>

            <Select
              aria-label="Education Board"
              value={boardId}
              onChange={(e) => {
                setBoardId(e.target.value);
                if (e.target.value) setUniversityId("");
                setCourseId("");
                setSubjectId("");
                setPage(1);
              }}
            >
              <option value="">All Education Boards</option>
              {hierarchy.education_boards.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </Select>

            <Select
              aria-label="Standard or Degree Year"
              value={standardId}
              onChange={(e) => {
                setStandardId(e.target.value);
                setSubjectId("");
                setPage(1);
              }}
            >
              <option value="">All Standards / Years</option>
              {hierarchy.standards
                .filter((st) => !levelId || st.education_level_id === levelId)
                .map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name}
                  </option>
                ))}
            </Select>

            <Select
              aria-label="Course"
              value={courseId}
              onChange={(e) => {
                setCourseId(e.target.value);
                setBranchId("");
                setSemesterId("");
                setSubjectId("");
                setPage(1);
              }}
            >
              <option value="">All Courses / Degrees</option>
              {filteredCourses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>

            <Select
              aria-label="Branch"
              value={branchId}
              onChange={(e) => {
                setBranchId(e.target.value);
                setSemesterId("");
                setSubjectId("");
                setPage(1);
              }}
            >
              <option value="">All Branches / Streams</option>
              {filteredBranches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </Select>

            <Select
              aria-label="Semester"
              value={semesterId}
              onChange={(e) => {
                setSemesterId(e.target.value);
                setSubjectId("");
                setPage(1);
              }}
            >
              <option value="">All Semesters / Terms</option>
              {filteredSemesters.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>

            <Select
              aria-label="Subject"
              value={subjectId}
              onChange={(e) => {
                setSubjectId(e.target.value);
                setChapterId("");
                setPage(1);
              }}
            >
              <option value="">All Subjects</option>
              {filteredSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title} ({s.code})
                </option>
              ))}
            </Select>

            <Select
              aria-label="Chapter"
              value={chapterId}
              onChange={(e) => {
                setChapterId(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Chapters</option>
              {filteredChapters.map((c) => (
                <option key={c.id} value={c.id}>
                  Ch {c.chapter_number}: {c.title}
                </option>
              ))}
            </Select>
          </div>

          {/* Marks, Difficulty, Verified, Sort */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-500 mr-1">Marks:</span>
              {["", "1", "2", "3", "4", "5", "6", "8", "10"].map((m) => (
                <button
                  key={m || "all"}
                  type="button"
                  onClick={() => {
                    setMarks(m);
                    setPage(1);
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    marks === m
                      ? "bg-[#0f2942] text-white dark:bg-blue-600"
                      : "border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {m ? `${m}M` : "All"}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Select
                aria-label="Difficulty"
                value={difficulty}
                onChange={(e) => {
                  setDifficulty(e.target.value);
                  setPage(1);
                }}
                className="w-36 h-8 text-xs"
              >
                <option value="">All Difficulty</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </Select>

              <Select
                aria-label="Sort order"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-44 h-8 text-xs"
              >
                <option value="relevance">Sort: Relevance</option>
                <option value="marks_asc">Marks: Low to High</option>
                <option value="marks_desc">Marks: High to Low</option>
                <option value="important">Exam Priority</option>
                <option value="newest">Recently Updated</option>
              </Select>

              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => {
                    setVerifiedOnly(e.target.checked);
                    setPage(1);
                  }}
                  className="rounded border-slate-300"
                />
                Teacher Reviewed Only
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Result Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Showing <strong className="text-slate-900 dark:text-white">{results.length}</strong> of{" "}
          <strong className="text-slate-900 dark:text-white">{total}</strong> published answers
        </p>

        {results.length > 0 && (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              asChild
            >
              <Link
                href={`/print?ids=${encodeURIComponent(
                  results.map((r) => r.question.id).join(",")
                )}`}
              >
                <Printer className="h-3.5 w-3.5" /> Print Set
              </Link>
            </Button>
            <Button size="sm" variant="accent" onClick={handleDownloadFilteredPdf}>
              <Download className="h-3.5 w-3.5" /> Download Filtered PDF
            </Button>
          </div>
        )}
      </div>

      {/* Results List */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-48 w-full rounded-xl" />
          ))}
        </div>
      ) : results.length === 0 ? (
        <EmptyState
          title="No matching workbooks found"
          description="Try clearing a filter or broadening your marks selection. Only real populated categories are returned."
          actionLabel="Reset All Filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {results.map((item) => (
            <QuestionCard key={item.question.id} item={item} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button
            size="sm"
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Page {page} of {totalPages}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </PortalShell>
  );
}
