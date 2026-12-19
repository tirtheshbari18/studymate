"use client";

import React, { useState } from "react";
import { Download, Printer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MathFormula } from "@/components/workbooks/math-formula";
import { downloadVisualWorkbookPdf } from "@/lib/pdf/client-pdf";
import type { QuestionWithDetails } from "@/types";

export function PrintClient({
  title,
  items,
}: {
  title: string;
  items: QuestionWithDetails[];
}) {
  const [selected, setSelected] = useState<string[]>(items.map((i) => i.question.id));

  const activeItems = items.filter((i) => selected.includes(i.question.id));

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 space-y-6">
      {/* Screen-only selective printing controls */}
      <div className="no-print rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1b2d] p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Print &amp; Selective A4 Workbook
            </h1>
            <p className="text-xs text-slate-500">
              Choose which questions to include before printing or exporting PDF ({activeItems.length} selected).
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => window.print()}
              disabled={activeItems.length === 0}
            >
              <Printer className="h-4 w-4" /> Print A4
            </Button>
            <Button
              size="sm"
              variant="accent"
              disabled={activeItems.length === 0}
              onClick={() =>
                downloadVisualWorkbookPdf({
                  title,
                  subtitle: `${activeItems.length} selected workbook answers`,
                  items: activeItems,
                })
              }
            >
              <Download className="h-4 w-4" /> Download PDF
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {items.map((item) => (
            <label
              key={item.question.id}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selected.includes(item.question.id)}
                onChange={() => toggle(item.question.id)}
              />
              <span>
                {item.question.question_number} ({item.question.marks}M)
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* A4 Print Cover */}
      <div className="rounded-xl border border-slate-300 bg-white p-8 text-slate-900 print-page-break-after">
        <div className="border-b-2 border-[#0f2942] pb-4 mb-6">
          <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#9b1c24]">
            Terna Engineering College, Nerul — A4 Study Workbook
          </div>
          <h2 className="mt-2 font-serif-display text-2xl font-bold text-[#0f2544]">{title}</h2>
          <p className="mt-1 text-sm text-slate-600">
            Structured Revision Material • Generated {new Date().toLocaleDateString("en-IN")}
          </p>
        </div>

        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 mb-3">
          Included Questions ({activeItems.length})
        </h3>
        <ol className="space-y-2 text-sm">
          {activeItems.map((item, idx) => (
            <li key={item.question.id} className="flex justify-between gap-4 border-b border-slate-100 pb-1.5">
              <span>
                {idx + 1}. [{item.question.question_number}] {item.question.title}
              </span>
              <span className="font-bold shrink-0">{item.question.marks} Marks</span>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-xs text-slate-500 border-t border-slate-200 pt-3">
          Demonstration Notice: Sample answers illustrate structured answer formatting for Terna Engineering College students and are not official university or examination board solutions.
        </p>
      </div>

      {/* Printed Questions */}
      {activeItems.map((entry, idx) => (
        <article
          key={entry.question.id}
          className="rounded-xl border border-slate-300 bg-white p-7 text-slate-900 space-y-4 print-break-inside-avoid"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <div className="flex items-center gap-2">
              <Badge variant="navy">
                Q{idx + 1} • {entry.question.question_number}
              </Badge>
              <Badge variant="default">{entry.question.marks} Marks</Badge>
            </div>
            <span className="text-xs text-slate-500">
              {entry.subject.title} • {entry.chapter.title}
            </span>
          </div>

          <h2 className="text-lg font-extrabold text-[#0f2942]">{entry.question.title}</h2>
          <p className="text-sm text-slate-700">{entry.question.question_text}</p>

          {entry.answer.keywords.length > 0 && (
            <p className="text-xs text-blue-800">
              <strong>Keywords:</strong> {entry.answer.keywords.join(", ")}
            </p>
          )}

          {entry.answer.definition && (
            <p className="text-sm">
              <strong>Definition:</strong> {entry.answer.definition}
            </p>
          )}

          {entry.answer.sections.map((sec, sIdx) => (
            <div key={sIdx} className="space-y-1">
              <h3 className="text-sm font-bold text-[#0f2942]">{sec.heading}</h3>
              <p className="text-sm text-slate-700">{sec.content}</p>
              {sec.points && (
                <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                  {sec.points.map((pt, pIdx) => (
                    <li key={pIdx}>{pt}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          {entry.answer.steps.length > 0 && (
            <ol className="list-decimal pl-5 text-sm text-slate-700 space-y-1">
              {entry.answer.steps.map((st, stIdx) => (
                <li key={stIdx}>{st}</li>
              ))}
            </ol>
          )}

          {entry.answer.formulas.map((f, fIdx) => (
            <div key={fIdx} className="rounded border border-slate-200 p-2">
              <div className="text-xs font-bold">{f.title}</div>
              <MathFormula latex={f.latex} />
            </div>
          ))}

          {entry.diagrams.map((d) => (
            <figure key={d.id} className="border border-slate-200 rounded p-3 text-center">
              <img src={d.image_url} alt={d.alt_text} className="mx-auto max-h-56 object-contain" />
              <figcaption className="text-xs font-semibold mt-1">{d.title}</figcaption>
            </figure>
          ))}

          {entry.answer.conclusion && (
            <p className="text-sm">
              <strong>Conclusion:</strong> {entry.answer.conclusion}
            </p>
          )}

          {entry.answer.exam_tip && (
            <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded p-2">
              Exam Tip: {entry.answer.exam_tip}
            </p>
          )}
        </article>
      ))}
    </div>
  );
}
