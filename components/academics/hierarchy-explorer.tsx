"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, ChevronRight, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import type {
  AcademicYear,
  Branch,
  Chapter,
  Course,
  Semester,
  Subject,
  Topic,
  Unit,
} from "@/types";

export function AcademicHierarchyExplorer({
  courses,
  branches,
  academicYears,
  semesters,
  subjects,
  units,
  chapters,
  topics,
}: {
  courses: Course[];
  branches: Branch[];
  academicYears: AcademicYear[];
  semesters: Semester[];
  subjects: Subject[];
  units: Unit[];
  chapters: Chapter[];
  topics: Topic[];
}) {
  const [courseId, setCourseId] = useState(courses[0]?.id || "");
  const filteredBranches = useMemo(
    () => branches.filter((b) => !courseId || b.course_id === courseId),
    [branches, courseId]
  );
  const [branchId, setBranchId] = useState(filteredBranches[0]?.id || "");

  const effectiveBranchId = filteredBranches.some((b) => b.id === branchId)
    ? branchId
    : filteredBranches[0]?.id || "";

  const filteredSemesters = useMemo(
    () => semesters.filter((s) => !effectiveBranchId || s.branch_id === effectiveBranchId),
    [semesters, effectiveBranchId]
  );
  const [semesterId, setSemesterId] = useState("");
  const effectiveSemesterId =
    semesterId && filteredSemesters.some((s) => s.id === semesterId)
      ? semesterId
      : filteredSemesters[0]?.id || "";

  const filteredSubjects = useMemo(
    () =>
      subjects.filter(
        (sub) =>
          (!effectiveBranchId || sub.branch_id === effectiveBranchId) &&
          (!effectiveSemesterId || sub.semester_id === effectiveSemesterId)
      ),
    [subjects, effectiveBranchId, effectiveSemesterId]
  );
  const [subjectId, setSubjectId] = useState("");
  const effectiveSubjectId =
    subjectId && filteredSubjects.some((s) => s.id === subjectId)
      ? subjectId
      : filteredSubjects[0]?.id || "";

  const activeSubject = subjects.find((s) => s.id === effectiveSubjectId) || null;
  const subjectUnits = units.filter((u) => u.subject_id === effectiveSubjectId);
  const subjectChapters = chapters.filter((c) => c.subject_id === effectiveSubjectId);

  return (
    <Card className="border-t-4 border-t-[#c89b3c]">
      <CardContent className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <Badge variant="gold">Interactive Academic Hierarchy</Badge>
            <h2 className="mt-1.5 text-lg font-bold text-[#0b1f3a] dark:text-white">
              College → Course → Branch → Academic Year → Semester → Subject → Unit → Topic
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            {academicYears.length} Academic Years Configured
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              1. Course
            </label>
            <Select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.short_name} — {c.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              2. Branch
            </label>
            <Select value={effectiveBranchId} onChange={(e) => setBranchId(e.target.value)}>
              {filteredBranches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              3. Semester
            </label>
            <Select value={effectiveSemesterId} onChange={(e) => setSemesterId(e.target.value)}>
              {filteredSemesters.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              4. Subject
            </label>
            <Select value={effectiveSubjectId} onChange={(e) => setSubjectId(e.target.value)}>
              {filteredSubjects.length === 0 ? (
                <option value="">No subjects in this semester yet</option>
              ) : (
                filteredSubjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.code}: {sub.title}
                  </option>
                ))
              )}
            </Select>
          </div>
        </div>

        {activeSubject ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="navy">{activeSubject.code}</Badge>
                  <Badge variant="outline">{activeSubject.total_marks} Marks</Badge>
                </div>
                <h3 className="mt-1.5 text-lg font-bold text-[#0b1f3a] dark:text-white">
                  {activeSubject.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  {activeSubject.overview}
                </p>
              </div>
              <Button asChild size="sm">
                <Link href={`/subjects/${activeSubject.slug}`}>
                  Open Subject Module
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {subjectUnits.map((unit) => {
                const unitChapters = subjectChapters.filter((ch) => ch.unit_id === unit.id);
                return (
                  <div
                    key={unit.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1b2f] p-3.5 space-y-2"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#0b1f3a] dark:text-[#e5be67]">
                      <Layers className="h-3.5 w-3.5" />
                      {unit.title}
                    </div>
                    <p className="text-[11px] text-slate-500">{unit.description}</p>
                    <div className="space-y-1.5 pt-1">
                      {unitChapters.map((ch) => {
                        const chTopics = topics.filter((t) => t.chapter_id === ch.id);
                        return (
                          <div key={ch.id} className="text-xs">
                            <Link
                              href={`/subjects/${activeSubject.slug}/${ch.slug}`}
                              className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-blue-300 hover:underline"
                            >
                              <BookOpen className="h-3 w-3" />
                              Ch {ch.chapter_number}: {ch.title}
                              <ChevronRight className="h-3 w-3" />
                            </Link>
                            {chTopics.length > 0 && (
                              <div className="ml-4 mt-1 flex flex-wrap gap-1">
                                {chTopics.map((t) => (
                                  <span
                                    key={t.id}
                                    className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-600 dark:text-slate-300"
                                  >
                                    {t.name}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-sm text-slate-500">
            Select a Branch and Semester with configured subjects, or add new subjects in the Admin Dashboard.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
