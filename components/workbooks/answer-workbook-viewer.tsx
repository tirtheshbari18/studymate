"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eye,
  Flag,
  FolderPlus,
  Lightbulb,
  Maximize2,
  Printer,
  Share2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useAppContext } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { MathFormula } from "@/components/workbooks/math-formula";
import { downloadVisualWorkbookPdf } from "@/lib/pdf/client-pdf";
import { formatDate, getAnswerTemplateForMarks } from "@/lib/utils";
import type { Collection, Diagram, Question, QuestionWithDetails } from "@/types";

export function AnswerWorkbookViewer({
  details,
  prevQuestion,
  nextQuestion,
  relatedQuestions,
}: {
  details: QuestionWithDetails;
  prevQuestion: Question | null;
  nextQuestion: Question | null;
  relatedQuestions: QuestionWithDetails[];
}) {
  const { user, language, strings } = useAppContext();
  const { question, answer, subject, chapter, department, diagrams } = details;

  const [distractionFree, setDistractionFree] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [markedRevision, setMarkedRevision] = useState(false);
  const [copied, setCopied] = useState(false);
  const [zoomDiagram, setZoomDiagram] = useState<Diagram | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("factual_error");
  const [reportDetails, setReportDetails] = useState("");
  const [reportSubmitting, setReportSubmitting] = useState(false);

  const [collectionOpen, setCollectionOpen] = useState(false);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [newCollectionName, setNewCollectionName] = useState("");
  const [pdfDownloading, setPdfDownloading] = useState(false);

  const templateGuide = getAnswerTemplateForMarks(question.marks);
  const localized = language !== "en" ? question.translations?.[language] : undefined;

  useEffect(() => {
    if (!user) return;
    fetch("/api/student/bookmarks", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.bookmarks) return;
        const found = data.bookmarks.find(
          (b: { question_id: string; marked_for_revision: boolean }) =>
            b.question_id === question.id
        );
        if (found) {
          setBookmarked(true);
          setMarkedRevision(Boolean(found.marked_for_revision));
        }
      })
      .catch(() => {});

    fetch("/api/student/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "history", question_id: question.id, action: "viewed" }),
    }).catch(() => {});
  }, [user, question.id]);

  const handleCopyAnswer = async () => {
    const plain = [
      `${question.question_number} (${question.marks} Marks): ${question.title}`,
      "",
      answer.introduction ? `Introduction: ${answer.introduction}` : "",
      answer.definition ? `Definition: ${answer.definition}` : "",
      ...answer.sections.flatMap((s) => [
        `\n${s.heading}:`,
        s.content,
        ...(s.points || []).map((p) => `- ${p}`),
      ]),
      answer.steps.length > 0
        ? `\nSteps:\n${answer.steps.map((st, idx) => `${idx + 1}. ${st}`).join("\n")}`
        : "",
      answer.conclusion ? `\nConclusion: ${answer.conclusion}` : "",
      answer.keywords.length > 0 ? `\nKeywords: ${answer.keywords.join(", ")}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    await navigator.clipboard.writeText(plain);
    setCopied(true);
    toast.success("Formatted answer copied to clipboard.");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPdf = async () => {
    setPdfDownloading(true);
    try {
      await downloadVisualWorkbookPdf({
        title: question.title,
        subtitle: `${question.marks}-Mark Structured Examination Answer`,
        items: [details],
        filename: question.slug,
      });
      toast.success("A4 Workbook PDF downloaded.");
    } catch {
      window.open(`/api/pdf?type=question&id=${encodeURIComponent(question.id)}`, "_blank");
    } finally {
      setPdfDownloading(false);
    }
  };

  const handleToggleBookmark = async (revisionOnly = false) => {
    if (!user) {
      toast.info("Please sign in to bookmark answers and track revision.");
      return;
    }
    const payload = revisionOnly
      ? { question_id: question.id, marked_for_revision: !markedRevision }
      : { question_id: question.id };

    const res = await fetch("/api/student/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      setBookmarked(data.bookmarked);
      setMarkedRevision(data.marked_for_revision);
      toast.success(
        revisionOnly
          ? data.marked_for_revision
            ? "Marked for revision."
            : "Removed revision flag."
          : data.bookmarked
          ? "Saved to your bookmarks."
          : "Removed from bookmarks."
      );
    }
  };

  const openCollectionsModal = async () => {
    if (!user) {
      toast.info("Sign in to organize questions into custom collections.");
      return;
    }
    setCollectionOpen(true);
    const res = await fetch("/api/student/collections", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setCollections(data.collections || []);
    }
  };

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCollectionName.trim()) return;
    const res = await fetch("/api/student/collections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCollectionName.trim() }),
    });
    if (res.ok) {
      const data = await res.json();
      setCollections((prev) => [data.collection, ...prev]);
      setNewCollectionName("");
      toast.success("Collection created.");
    }
  };

  const handleAddToCollection = async (collectionId: string) => {
    const res = await fetch("/api/student/collections", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ collection_id: collectionId, question_id: question.id }),
    });
    if (res.ok) {
      const data = await res.json();
      toast.success(data.added ? "Added to collection." : "Removed from collection.");
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: question.title, url });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await navigator.clipboard.writeText(url);
    toast.success("Question link copied to clipboard.");
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReportSubmitting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question_id: question.id,
          reason: reportReason,
          details: reportDetails,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not submit report.");
      } else {
        toast.success(data.message);
        setReportDetails("");
        setReportOpen(false);
      }
    } finally {
      setReportSubmitting(false);
    }
  };

  return (
    <div className={distractionFree ? "mx-auto max-w-4xl py-4" : "space-y-6"}>
      {/* Breadcrumb */}
      {!distractionFree && (
        <nav
          aria-label="Breadcrumb"
          className="no-print flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
        >
          <Link href="/" className="hover:text-blue-600">
            Home
          </Link>
          <span>/</span>
          <Link href="/resources" className="hover:text-blue-600">
            Study Resources
          </Link>
          <span>/</span>
          <Link href={`/subjects/${subject.slug}`} className="hover:text-blue-600">
            {subject.title}
          </Link>
          <span>/</span>
          <Link href={`/subjects/${subject.slug}/${chapter.slug}`} className="hover:text-blue-600">
            {chapter.title}
          </Link>
          <span>/</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {question.question_number}
          </span>
        </nav>
      )}

      {/* Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1b2d] p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" onClick={handleCopyAnswer}>
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {strings.workbook.copyAnswer}
          </Button>
          <Button size="sm" variant="outline" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" />
            {strings.workbook.printAnswer}
          </Button>
          <Button size="sm" variant="accent" onClick={handleDownloadPdf} disabled={pdfDownloading}>
            <Download className="h-3.5 w-3.5" />
            {pdfDownloading ? "Generating..." : strings.workbook.downloadPdf}
          </Button>
          <Button
            size="sm"
            variant={bookmarked ? "default" : "outline"}
            onClick={() => handleToggleBookmark(false)}
          >
            <Bookmark className="h-3.5 w-3.5" />
            {bookmarked ? "Bookmarked" : "Bookmark"}
          </Button>
          <Button size="sm" variant="outline" onClick={openCollectionsModal}>
            <FolderPlus className="h-3.5 w-3.5" />
            Collect
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={distractionFree ? "default" : "ghost"}
            onClick={() => setDistractionFree((v) => !v)}
          >
            <Eye className="h-3.5 w-3.5" />
            {distractionFree ? "Exit Reading Mode" : strings.workbook.distractionFree}
          </Button>
          <Button size="sm" variant="ghost" onClick={handleShare}>
            <Share2 className="h-3.5 w-3.5" />
            Share
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-red-600 hover:text-red-700"
            onClick={() => setReportOpen(true)}
          >
            <Flag className="h-3.5 w-3.5" />
            {strings.workbook.reportError}
          </Button>
        </div>
      </div>

      {question.is_demo && <DemoNoticeBanner compact />}

      {localized && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/30 px-4 py-2.5 text-xs text-blue-900 dark:text-blue-200">
          <strong>{strings.languageNames[language]} Translation:</strong>{" "}
          {localized.reviewed_by_human
            ? "Manually reviewed translation. Technical formulas remain in standard international notation."
            : "Draft translation."}
        </div>
      )}

      {/* Main Workbook Sheet */}
      <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1b2d] shadow-sm overflow-hidden">
        {/* Sheet Header */}
        <div className="border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-[#0f2942] to-[#1d4ed8] px-6 py-5 text-white">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                {question.question_number}
              </span>
              <span className="rounded-full bg-blue-500 px-3 py-1 text-xs font-bold">
                {question.marks} {strings.workbook.marksLabel}
              </span>
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold capitalize">
                {question.difficulty}
              </span>
              {question.is_important && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-slate-900">
                  <Sparkles className="h-3 w-3" /> Exam Priority
                </span>
              )}
            </div>

            {question.is_faculty_reviewed ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-300/40 px-3 py-1 text-xs font-semibold text-emerald-100">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {strings.workbook.reviewedBadge}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-300/40 px-3 py-1 text-xs font-semibold text-amber-100">
                <Clock className="h-3.5 w-3.5" />
                {strings.workbook.sampleBadge}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-xl font-extrabold leading-snug sm:text-2xl">
            {localized?.title || question.title}
          </h1>
          <p className="mt-2 text-xs text-blue-100 flex flex-wrap gap-x-4 gap-y-1">
            <span>{department?.name || "Kasturi College of Engineering"}</span>
            <span>• {subject.title} ({subject.code})</span>
            <span>• {chapter.title}</span>
            <span>• Target Length: {question.estimated_length}</span>
          </p>
        </div>

        {/* Body Content */}
        <div className="p-6 sm:p-8 space-y-7">
          {/* Question Prompt & Template Guide */}
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Examination Question
              </div>
              <p className="text-base font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                {localized?.question_text || question.question_text}
              </p>
            </div>

            <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300 mb-1.5">
                {question.marks}-Mark Answer Structure
              </div>
              <div className="text-[11px] font-medium text-blue-700 dark:text-blue-300 mb-2">
                Suggested: {templateGuide.recommendedLength}
              </div>
              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                {templateGuide.guidance.map((g) => (
                  <li key={g} className="flex items-start gap-1.5">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-blue-600 shrink-0" />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Keywords */}
          {answer.keywords.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                {strings.workbook.keywords}
              </h2>
              <div className="flex flex-wrap gap-2">
                {answer.keywords.map((kw) => (
                  <Badge key={kw} variant="default" className="px-3 py-1 text-xs">
                    {kw}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Introduction */}
          {(localized?.introduction || answer.introduction) && (
            <section className="space-y-1.5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#0f2942] dark:text-blue-300">
                Introduction
              </h2>
              <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
                {localized?.introduction || answer.introduction}
              </p>
            </section>
          )}

          {/* Definition */}
          {(localized?.definition || answer.definition) && (
            <section className="rounded-xl border-l-4 border-blue-600 bg-blue-50/50 dark:bg-blue-950/25 p-4 space-y-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300">
                Definition
              </h2>
              <p className="text-base font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                {localized?.definition || answer.definition}
              </p>
            </section>
          )}

          {/* Structured Sections */}
          {answer.sections.map((sec, idx) => (
            <section key={idx} className="space-y-2 print-break-inside-avoid">
              <h2 className="text-base font-bold text-[#0f2942] dark:text-white border-b border-slate-100 dark:border-slate-800 pb-1.5">
                {sec.heading}
              </h2>
              <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
                {sec.content}
              </p>
              {sec.points && sec.points.length > 0 && (
                <ul className="space-y-2 pl-1 pt-1">
                  {sec.points.map((pt, pIdx) => (
                    <li
                      key={pIdx}
                      className="flex items-start gap-2.5 text-base leading-relaxed text-slate-700 dark:text-slate-300"
                    >
                      <span className="mt-2 h-2 w-2 rounded-full bg-blue-600 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {/* Step-by-Step Working */}
          {answer.steps.length > 0 && (
            <section className="space-y-3 print-break-inside-avoid">
              <h2 className="text-base font-bold text-[#0f2942] dark:text-white">
                Step-by-Step Solution
              </h2>
              <ol className="space-y-2.5">
                {answer.steps.map((step, sIdx) => (
                  <li
                    key={sIdx}
                    className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0f2942] dark:bg-blue-600 text-xs font-bold text-white">
                      {sIdx + 1}
                    </span>
                    <span className="text-sm sm:text-base leading-relaxed text-slate-800 dark:text-slate-200">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Formulas */}
          {answer.formulas.length > 0 && (
            <section className="space-y-3 print-break-inside-avoid">
              <h2 className="text-base font-bold text-[#0f2942] dark:text-white">
                {strings.workbook.formulas}
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {answer.formulas.map((f, fIdx) => (
                  <div
                    key={fIdx}
                    className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-2"
                  >
                    <div className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                      {f.title}
                    </div>
                    <div className="rounded-lg bg-white dark:bg-slate-950 px-3 py-2 border border-slate-200 dark:border-slate-800">
                      <MathFormula latex={f.latex} />
                    </div>
                    {f.symbols.length > 0 && (
                      <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                        {f.symbols.map((sym, symIdx) => (
                          <li key={symIdx}>
                            <strong className="font-mono text-slate-800 dark:text-slate-200">
                              {sym.symbol}
                            </strong>{" "}
                            = {sym.meaning} {sym.unit ? `(${sym.unit})` : ""}
                          </li>
                        ))}
                      </ul>
                    )}
                    {f.example && (
                      <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                        {f.example}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Diagrams */}
          {diagrams.length > 0 && (
            <section className="space-y-3 print-break-inside-avoid">
              <h2 className="text-base font-bold text-[#0f2942] dark:text-white">
                {strings.workbook.diagrams}
              </h2>
              <div className="grid gap-4">
                {diagrams.map((d) => (
                  <figure
                    key={d.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white p-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <figcaption className="text-sm font-bold text-slate-900">
                        {d.title}
                      </figcaption>
                      <button
                        type="button"
                        onClick={() => setZoomDiagram(d)}
                        className="no-print inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <Maximize2 className="h-3.5 w-3.5" /> Zoom
                      </button>
                    </div>
                    <img
                      src={d.image_url}
                      alt={d.alt_text}
                      className="mx-auto max-h-80 w-auto object-contain"
                    />
                    {d.labels.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {d.labels.map((lbl) => (
                          <span
                            key={lbl}
                            className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            {lbl}
                          </span>
                        ))}
                      </div>
                    )}
                  </figure>
                ))}
              </div>
            </section>
          )}

          {/* Code Blocks */}
          {answer.code_blocks.length > 0 && (
            <section className="space-y-3 print-break-inside-avoid">
              <h2 className="text-base font-bold text-[#0f2942] dark:text-white">
                Program / Implementation Code
              </h2>
              {answer.code_blocks.map((block, bIdx) => (
                <div
                  key={bIdx}
                  className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-slate-100"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2 text-xs">
                    <span className="font-semibold text-blue-300">{block.title}</span>
                    <span className="uppercase font-mono text-slate-400">{block.language}</span>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs sm:text-sm leading-relaxed">
                    <code>{block.code}</code>
                  </pre>
                </div>
              ))}
            </section>
          )}

          {/* Tables */}
          {answer.tables && answer.tables.length > 0 && (
            <section className="space-y-3 print-break-inside-avoid">
              {answer.tables.map((tbl, tIdx) => (
                <div key={tIdx} className="space-y-2">
                  <h3 className="text-sm font-bold text-[#0f2942] dark:text-white">{tbl.title}</h3>
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-100 dark:bg-slate-800 text-xs uppercase text-slate-700 dark:text-slate-200">
                        <tr>
                          {tbl.headers.map((h) => (
                            <th key={h} className="px-4 py-2.5 font-bold">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {tbl.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="bg-white dark:bg-slate-900/40">
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="px-4 py-2.5 text-slate-700 dark:text-slate-300">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* Examples & Applications */}
          {(answer.examples.length > 0 || answer.applications.length > 0) && (
            <div className="grid gap-4 md:grid-cols-2 print-break-inside-avoid">
              {answer.examples.length > 0 && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                  <h2 className="text-sm font-bold text-[#0f2942] dark:text-white">
                    {strings.workbook.examples}
                  </h2>
                  <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                    {answer.examples.map((ex, i) => (
                      <li key={i}>• {ex}</li>
                    ))}
                  </ul>
                </div>
              )}
              {answer.applications.length > 0 && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                  <h2 className="text-sm font-bold text-[#0f2942] dark:text-white">
                    {strings.workbook.applications}
                  </h2>
                  <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                    {answer.applications.map((app, i) => (
                      <li key={i}>• {app}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Conclusion */}
          {answer.conclusion && (
            <section className="space-y-1.5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#0f2942] dark:text-blue-300">
                {strings.workbook.conclusion}
              </h2>
              <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
                {answer.conclusion}
              </p>
            </section>
          )}

          {/* Exam Writing Tip */}
          {(localized?.exam_tip || answer.exam_tip) && (
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-4">
              <Lightbulb className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  {strings.workbook.examTip}
                </div>
                <p className="mt-0.5 text-sm font-medium text-emerald-900 dark:text-emerald-200">
                  {localized?.exam_tip || answer.exam_tip}
                </p>
              </div>
            </div>
          )}

          {/* Verification & Attribution Footer */}
          <div className="flex flex-col gap-2 border-t border-slate-200 dark:border-slate-800 pt-5 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {question.is_faculty_reviewed ? (
                <span>
                  Reviewed by{" "}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {question.reviewed_by_name}
                  </strong>{" "}
                  on {formatDate(question.reviewed_at)}
                </span>
              ) : (
                <span>
                  Status: {question.verification_status} (Illustrative demo sample — not official
                  college material)
                </span>
              )}
            </div>
            <div>
              {answer.references.length > 0 && (
                <span>
                  Source: {answer.references.map((r) => `${r.title} (${r.source})`).join(" • ")}
                </span>
              )}
            </div>
          </div>
        </div>
      </article>

      {/* Previous / Next Navigation */}
      {!distractionFree && (
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          {prevQuestion ? (
            <Button asChild variant="outline">
              <Link href={`/subjects/${subject.slug}/${chapter.slug}/${prevQuestion.slug}`}>
                <ArrowLeft className="h-4 w-4" />
                Prev: {prevQuestion.question_number} ({prevQuestion.marks}M)
              </Link>
            </Button>
          ) : (
            <div />
          )}
          {nextQuestion && (
            <Button asChild variant="outline">
              <Link href={`/subjects/${subject.slug}/${chapter.slug}/${nextQuestion.slug}`}>
                Next: {nextQuestion.question_number} ({nextQuestion.marks}M)
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          )}
        </div>
      )}

      {/* Related Questions */}
      {!distractionFree && relatedQuestions.length > 0 && (
        <section className="no-print space-y-3 pt-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Related Questions in {subject.title}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {relatedQuestions.map((rq) => (
              <Card key={rq.question.id} className="hover:border-blue-300 transition-colors">
                <CardContent className="p-4 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="navy">{rq.question.marks}M</Badge>
                      <span className="text-xs text-slate-500">{rq.chapter.title}</span>
                    </div>
                    <Link
                      href={`/subjects/${rq.subject.slug}/${rq.chapter.slug}/${rq.question.slug}`}
                      className="block text-sm font-bold text-slate-900 dark:text-slate-100 hover:text-blue-600"
                    >
                      {rq.question.title}
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Diagram Zoom Modal */}
      <Dialog open={Boolean(zoomDiagram)} onOpenChange={(o) => !o && setZoomDiagram(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{zoomDiagram?.title}</DialogTitle>
            <DialogDescription>{zoomDiagram?.description}</DialogDescription>
          </DialogHeader>
          {zoomDiagram && (
            <div className="rounded-xl bg-white p-4 border border-slate-200">
              <img
                src={zoomDiagram.image_url}
                alt={zoomDiagram.alt_text}
                className="w-full h-auto max-h-[65vh] object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Report Content Error Modal */}
      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report Content Issue</DialogTitle>
            <DialogDescription>
              Help teachers keep answers accurate. Report typos, missing steps, diagram issues, or
              syllabus mismatches.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleReportSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Issue Category
              </label>
              <Select value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
                <option value="factual_error">Factual / Formula Error</option>
                <option value="typo">Typographical Error</option>
                <option value="diagram_issue">Diagram Label / Clarity Issue</option>
                <option value="marks_mismatch">Marks Structure Mismatch</option>
                <option value="syllabus_mismatch">Syllabus Mismatch</option>
                <option value="other">Other</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Description (min 8 characters)
              </label>
              <Textarea
                required
                minLength={8}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Describe the exact correction needed..."
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setReportOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={reportSubmitting}>
                {reportSubmitting ? "Submitting..." : "Submit Report"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Collections Modal */}
      <Dialog open={collectionOpen} onOpenChange={setCollectionOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add to Personal Collection</DialogTitle>
            <DialogDescription>
              Group questions for focused revision or custom multi-question PDF export.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateCollection} className="flex gap-2">
            <Input
              placeholder="New collection name..."
              value={newCollectionName}
              onChange={(e) => setNewCollectionName(e.target.value)}
            />
            <Button type="submit" size="sm">
              Create
            </Button>
          </form>
          <div className="mt-3 space-y-2 max-h-60 overflow-y-auto">
            {collections.length === 0 ? (
              <p className="text-xs text-slate-500 py-3 text-center">
                No collections yet. Create one above!
              </p>
            ) : (
              collections.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => handleAddToCollection(col.id)}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-left text-sm hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <span className="font-semibold">{col.name}</span>
                  <span className="text-xs text-blue-600 font-semibold">Toggle</span>
                </button>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
