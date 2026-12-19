"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Download, Eye, FileText, FolderOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { PdfViewerModal } from "@/components/ui/pdf-viewer-modal";
import { DemoNoticeBanner, EmptyState } from "@/components/ui/state-blocks";
import { QuestionCard } from "@/components/workbooks/question-card";
import type {
  Branch,
  Chapter,
  Course,
  Department,
  QuestionWithDetails,
  Semester,
  StudyMaterial,
  StudyMaterialType,
  Subject,
} from "@/types";

export function ResourcesHubClient({
  departments,
  courses,
  branches,
  semesters,
  subjects,
  chapters,
  materials,
  questions,
}: {
  departments: Department[];
  courses: Course[];
  branches: Branch[];
  semesters: Semester[];
  subjects: Subject[];
  chapters: Chapter[];
  materials: StudyMaterial[];
  questions: QuestionWithDetails[];
}) {
  const [tab, setTab] = useState<"question_bank" | "materials">("question_bank");
  const [departmentId, setDepartmentId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [marks, setMarks] = useState("");
  const [materialType, setMaterialType] = useState<"all" | StudyMaterialType>("all");
  const [search, setSearch] = useState("");
  const [pdfModal, setPdfModal] = useState<{ title: string; url: string } | null>(null);

  const filteredQuestions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return questions.filter((item) => {
      if (departmentId && item.subject.department_id !== departmentId) return false;
      if (subjectId && item.subject.id !== subjectId) return false;
      if (marks && item.question.marks !== Number(marks)) return false;
      if (
        q &&
        !`${item.question.title} ${item.subject.title} ${item.chapter.title} ${item.answer.keywords.join(" ")}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [questions, departmentId, subjectId, marks, search]);

  const filteredMaterials = useMemo(() => {
    const q = search.trim().toLowerCase();
    return materials.filter((m) => {
      if (departmentId && m.department_id !== departmentId) return false;
      if (subjectId && m.subject_id !== subjectId) return false;
      if (materialType !== "all" && m.material_type !== materialType) return false;
      if (q && !`${m.title} ${m.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [materials, departmentId, subjectId, materialType, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <Badge variant="gold">Study Resources &amp; Question Bank (Demo)</Badge>
          <h1 className="font-serif-display text-3xl font-bold text-[#0b1f3a] dark:text-white sm:text-4xl">
            Study Material, Syllabus PDFs &amp; Structured Question Bank
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Navigate {courses.length} Courses → {branches.length} Branches → {semesters.length}{" "}
            Semesters → {subjects.length} Subjects → {chapters.length} Chapters with 2, 4, 5, 8, and
            10-mark answers, KaTeX equations, code blocks, and PDF downloads.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/browse">Hierarchical Explorer</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/tools">Practice &amp; Mock Tests</Link>
          </Button>
        </div>
      </div>

      <DemoNoticeBanner compact />

      {/* Switcher & Filters */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b2f] p-4 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={tab === "question_bank" ? "default" : "outline"}
              onClick={() => setTab("question_bank")}
            >
              <BookOpen className="h-4 w-4" />
              Structured Question Bank ({filteredQuestions.length})
            </Button>
            <Button
              size="sm"
              variant={tab === "materials" ? "default" : "outline"}
              onClick={() => setTab("materials")}
            >
              <FolderOpen className="h-4 w-4" />
              PDFs, Notes &amp; Syllabus ({filteredMaterials.length})
            </Button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by keyword, topic, or title..."
          />
          <Select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
          <Select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            <option value="">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title} ({s.code})
              </option>
            ))}
          </Select>
          {tab === "question_bank" ? (
            <Select value={marks} onChange={(e) => setMarks(e.target.value)}>
              <option value="">All Marks (2, 4, 5, 8, 10)</option>
              {[2, 4, 5, 8, 10].map((m) => (
                <option key={m} value={String(m)}>
                  {m} Marks
                </option>
              ))}
            </Select>
          ) : (
            <Select
              value={materialType}
              onChange={(e) => setMaterialType(e.target.value as "all" | StudyMaterialType)}
            >
              <option value="all">All Document Types</option>
              <option value="notes">Notes</option>
              <option value="syllabus_pdf">Syllabus PDFs</option>
              <option value="academic_calendar">Academic Calendar</option>
              <option value="question_paper">Question Papers</option>
              <option value="formula_sheet">Formula Sheets</option>
              <option value="admission_document">Admission Documents</option>
            </Select>
          )}
        </div>
      </div>

      {tab === "question_bank" ? (
        filteredQuestions.length === 0 ? (
          <EmptyState
            title="No matching questions"
            description="Adjust your subject, department, or marks filter."
            actionLabel="Reset Filters"
            onAction={() => {
              setDepartmentId("");
              setSubjectId("");
              setMarks("");
              setSearch("");
            }}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredQuestions.map((item) => (
              <QuestionCard key={item.question.id} item={item} />
            ))}
          </div>
        )
      ) : filteredMaterials.length === 0 ? (
        <EmptyState
          title="No study materials found"
          description="Try clearing filters or switching document type."
          actionLabel="Reset Filters"
          onAction={() => {
            setDepartmentId("");
            setSubjectId("");
            setMaterialType("all");
            setSearch("");
          }}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredMaterials.map((m) => (
            <Card key={m.id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="navy" className="capitalize">
                    {m.material_type.replace("_", " ")}
                  </Badge>
                  <Badge variant="gold">{m.file_format}</Badge>
                </div>
                <h2 className="text-base font-bold text-[#0b1f3a] dark:text-white flex items-start gap-2">
                  <FileText className="h-4 w-4 text-[#c89b3c] shrink-0 mt-1" />
                  <span>{m.title}</span>
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">{m.description}</p>
                <div className="text-[11px] text-slate-500">
                  {m.file_size_label} • Uploaded by {m.uploaded_by_name || "Faculty/Admin"}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {m.file_format === "PDF" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPdfModal({ title: m.title, url: m.file_url })}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </Button>
                  )}
                  <Button asChild size="sm">
                    <a href={m.file_url} download={m.file_format === "PDF" ? true : undefined}>
                      <Download className="h-3.5 w-3.5" />
                      {m.file_format === "PDF" ? "Download PDF" : "Open"}
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Subject Quick Cards */}
      <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <h2 className="text-lg font-bold text-[#0b1f3a] dark:text-white">
          Subjects Quick Navigation
        </h2>
        <div className="flex flex-wrap gap-2">
          {subjects.map((s) => (
            <Button key={s.id} asChild variant="outline" size="sm">
              <Link href={`/subjects/${s.slug}`}>
                {s.title} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          ))}
        </div>
      </div>

      <PdfViewerModal
        open={Boolean(pdfModal)}
        onOpenChange={(o) => !o && setPdfModal(null)}
        title={pdfModal?.title || "Study Material"}
        url={pdfModal?.url || ""}
      />
    </div>
  );
}
