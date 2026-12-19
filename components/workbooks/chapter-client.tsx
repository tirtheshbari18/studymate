"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Download, Printer, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useAppContext } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/state-blocks";
import { QuestionCard } from "@/components/workbooks/question-card";
import { downloadVisualWorkbookPdf } from "@/lib/pdf/client-pdf";
import type { Chapter, Diagram, QuestionWithDetails, StudyMaterial, Subject } from "@/types";

export function ChapterClient({
  subject,
  chapter,
  questions,
  diagrams,
  materials,
  relatedChapters,
}: {
  subject: Subject;
  chapter: Chapter;
  questions: QuestionWithDetails[];
  diagrams: Diagram[];
  materials: StudyMaterial[];
  relatedChapters: Chapter[];
}) {
  const { user } = useAppContext();
  const [selectedMarks, setSelectedMarks] = useState<number | null>(null);
  const [importantOnly, setImportantOnly] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [chapterDone, setChapterDone] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);

  const availableMarks = useMemo(
    () => Array.from(new Set(questions.map((q) => q.question.marks))).sort((a, b) => a - b),
    [questions]
  );

  const filteredQuestions = useMemo(
    () =>
      questions.filter(
        (item) =>
          (selectedMarks === null || item.question.marks === selectedMarks) &&
          (!importantOnly || item.question.is_important)
      ),
    [questions, selectedMarks, importantOnly]
  );

  const toggleSelectId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleDownloadChapterPdf = async () => {
    const targetItems =
      selectedIds.length > 0
        ? questions.filter((q) => selectedIds.includes(q.question.id))
        : filteredQuestions;

    if (targetItems.length === 0) return;
    setPdfBusy(true);
    try {
      await downloadVisualWorkbookPdf({
        title: `${chapter.title} — Chapter Workbook`,
        subtitle:
          selectedIds.length > 0
            ? `${targetItems.length} custom selected questions`
            : selectedMarks
            ? `Filtered ${selectedMarks}-Mark Questions`
            : chapter.overview,
        items: targetItems,
        filename: `${subject.slug}-${chapter.slug}`,
      });
      toast.success("Chapter A4 PDF workbook downloaded.");
    } finally {
      setPdfBusy(false);
    }
  };

  const handleMarkChapterComplete = async () => {
    if (!user) {
      toast.info("Sign in to track completed chapters on your student dashboard.");
      return;
    }
    const next = !chapterDone;
    const res = await fetch("/api/student/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chapter_id: chapter.id,
        subject_id: subject.id,
        completed: next,
        mastery_percent: next ? 100 : 50,
      }),
    });
    if (res.ok) {
      setChapterDone(next);
      toast.success(next ? "Chapter marked as completed!" : "Chapter marked in progress.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview + Learning Objectives */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="navy">Chapter {chapter.chapter_number}</Badge>
              <Button
                size="sm"
                variant={chapterDone ? "default" : "outline"}
                onClick={handleMarkChapterComplete}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {chapterDone ? "Completed" : "Mark Chapter Complete"}
              </Button>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {chapter.overview}
            </p>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Learning Objectives
              </h2>
              <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-300">
                {chapter.learning_objectives.map((obj) => (
                  <li key={obj} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-600 shrink-0" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Important Topics
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {chapter.important_topics.map((topic) => (
                <Badge key={topic} variant="default">
                  {topic}
                </Badge>
              ))}
            </div>
            {chapter.revision_summary && (
              <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 p-3 text-xs text-slate-700 dark:text-slate-300">
                <strong className="block text-blue-800 dark:text-blue-300 mb-0.5">
                  Quick Summary
                </strong>
                {chapter.revision_summary}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Marks Filter & Export Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1b2d] p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Filter by Marks:
          </span>
          <button
            type="button"
            onClick={() => setSelectedMarks(null)}
            className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
              selectedMarks === null
                ? "bg-[#0f2942] text-white dark:bg-blue-600"
                : "border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            }`}
          >
            All ({questions.length})
          </button>
          {availableMarks.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setSelectedMarks(m)}
              className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                selectedMarks === m
                  ? "bg-[#0f2942] text-white dark:bg-blue-600"
                  : "border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              }`}
            >
              {m} Marks
            </button>
          ))}

          <button
            type="button"
            onClick={() => setImportantOnly((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
              importantOnly
                ? "bg-amber-400 text-slate-900"
                : "border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            }`}
          >
            <Sparkles className="h-3 w-3" /> Important Only
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm" variant="outline">
            <Link
              href={`/print?ids=${encodeURIComponent(
                (selectedIds.length > 0
                  ? selectedIds
                  : filteredQuestions.map((q) => q.question.id)
                ).join(",")
              )}`}
            >
              <Printer className="h-3.5 w-3.5" />
              {selectedIds.length > 0 ? `Print Selected (${selectedIds.length})` : "Print Chapter"}
            </Link>
          </Button>
          <Button size="sm" variant="accent" onClick={handleDownloadChapterPdf} disabled={pdfBusy}>
            <Download className="h-3.5 w-3.5" />
            {pdfBusy
              ? "Generating..."
              : selectedIds.length > 0
              ? `Download Selected (${selectedIds.length}) PDF`
              : "Download Chapter PDF"}
          </Button>
        </div>
      </div>

      {/* Question List with Selective Checkboxes */}
      {filteredQuestions.length === 0 ? (
        <EmptyState
          title="No questions match this marks filter"
          description="Select 'All' to view every published question in this chapter."
          actionLabel="Show All Questions"
          onAction={() => {
            setSelectedMarks(null);
            setImportantOnly(false);
          }}
        />
      ) : (
        <div className="space-y-3">
          {filteredQuestions.map((item) => {
            const checked = selectedIds.includes(item.question.id);
            return (
              <div key={item.question.id} className="flex items-start gap-3">
                <input
                  type="checkbox"
                  aria-label={`Select ${item.question.title} for custom workbook`}
                  checked={checked}
                  onChange={() => toggleSelectId(item.question.id)}
                  className="mt-6 h-4 w-4 rounded border-slate-300 cursor-pointer shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <QuestionCard item={item} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Diagrams & Study Materials */}
      {(diagrams.length > 0 || materials.length > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          {diagrams.length > 0 && (
            <Card>
              <CardContent className="p-5 space-y-3">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Chapter Diagrams ({diagrams.length})
                </h2>
                {diagrams.map((d) => (
                  <div key={d.id} className="rounded-xl border border-slate-200 bg-white p-3">
                    { }
                    <img
                      src={d.image_url}
                      alt={d.alt_text}
                      className="max-h-48 w-full object-contain"
                    />
                    <div className="mt-2 text-xs font-bold text-slate-900">{d.title}</div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
          {materials.length > 0 && (
            <Card>
              <CardContent className="p-5 space-y-3">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Study Resources &amp; Downloads
                </h2>
                {materials.map((m) => (
                  <a
                    key={m.id}
                    href={m.file_url}
                    className="block rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 hover:border-[#c89b3c]"
                  >
                    <div className="text-sm font-bold text-[#0b1f3a] dark:text-[#e5be67]">
                      {m.title}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      {m.description}
                    </p>
                  </a>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Related Chapters */}
      {relatedChapters.length > 0 && (
        <div className="space-y-2 pt-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            More Chapters in {subject.title}
          </h2>
          <div className="flex flex-wrap gap-2">
            {relatedChapters.map((rc) => (
              <Button key={rc.id} asChild size="sm" variant="outline">
                <Link href={`/subjects/${subject.slug}/${rc.slug}`}>
                  Ch {rc.chapter_number}: {rc.title}
                </Link>
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
