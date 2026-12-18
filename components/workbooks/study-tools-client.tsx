"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BookCheck,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  FlaskConical,
  Image as ImageIcon,
  Maximize2,
  PenTool,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
} from "lucide-react";
import { PortalShell } from "@/components/layout/portal-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, Textarea } from "@/components/ui/input";
import { MathFormula } from "@/components/workbooks/math-formula";
import type { Chapter, Diagram, QuestionWithDetails, Subject } from "@/types";

interface FormulaEntry {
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
}

export function StudyToolsClient({
  subjects,
  chapters,
  questions,
  formulas,
  diagrams,
}: {
  subjects: Subject[];
  chapters: Chapter[];
  questions: QuestionWithDetails[];
  formulas: FormulaEntry[];
  diagrams: Diagram[];
}) {
  const sp = useSearchParams();
  const initialTab = sp.get("tab");
  const validTabs = ["revision", "practice", "mock", "formulas", "diagrams", "guide"] as const;
  type TabId = (typeof validTabs)[number];

  const [tab, setTab] = useState<TabId>(
    validTabs.includes(initialTab as TabId) ? (initialTab as TabId) : "revision"
  );
  const [subjectFilter, setSubjectFilter] = useState(sp.get("subject") || "");

  // Practice Mode state
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [studentDraft, setStudentDraft] = useState("");
  const [showModel, setShowModel] = useState(false);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});

  // Mock Test state
  const [mockSubjectId, setMockSubjectId] = useState("");
  const [mockCount, setMockCount] = useState(4);
  const [mockMinutes, setMockMinutes] = useState(10);
  const [mockStarted, setMockStarted] = useState(false);
  const [mockFinished, setMockFinished] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [mockAnswers, setMockAnswers] = useState<Record<string, string>>({});
  const [mockMcqChoice, setMockMcqChoice] = useState<Record<string, number>>({});

  // Diagram Fullscreen state
  const [fullDiagram, setFullDiagram] = useState<Diagram | null>(null);

  const filteredQuestions = useMemo(
    () => questions.filter((q) => !subjectFilter || q.subject.id === subjectFilter),
    [questions, subjectFilter]
  );

  const filteredChapters = useMemo(
    () => chapters.filter((c) => !subjectFilter || c.subject_id === subjectFilter),
    [chapters, subjectFilter]
  );

  const filteredFormulas = useMemo(
    () =>
      formulas.filter(
        (f) =>
          !subjectFilter ||
          subjects.find((s) => s.id === subjectFilter)?.slug === f.subjectSlug
      ),
    [formulas, subjectFilter, subjects]
  );

  const filteredDiagrams = useMemo(
    () => diagrams.filter((d) => !subjectFilter || d.subject_id === subjectFilter),
    [diagrams, subjectFilter]
  );

  const practiceQuestion = filteredQuestions[practiceIdx % Math.max(1, filteredQuestions.length)];

  const mockPool = useMemo(() => {
    const pool = questions.filter((q) => !mockSubjectId || q.subject.id === mockSubjectId);
    // Put objective questions first if available, then others
    const sorted = [...pool].sort(
      (a, b) => Number(Boolean(b.question.is_objective)) - Number(Boolean(a.question.is_objective))
    );
    return sorted.slice(0, mockCount);
  }, [questions, mockSubjectId, mockCount]);

  useEffect(() => {
    if (!mockStarted || mockFinished) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setMockFinished(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [mockStarted, mockFinished]);

  const startMockTest = () => {
    setMockAnswers({});
    setMockMcqChoice({});
    setSecondsLeft(mockMinutes * 60);
    setMockFinished(false);
    setMockStarted(true);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const totalMockMarks = mockPool.reduce((sum, item) => sum + item.question.marks, 0);

  return (
    <PortalShell
      title="Learning & Exam Preparation Tools"
      subtitle="Quick Revision, Practice Mode, Timed Mock Tests, Formula Library, Diagram Gallery, and Answer Writing Guide."
    >
      {/* Top Tool Tabs + Global Subject Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "revision", label: "Quick Revision", icon: Sparkles },
            { id: "practice", label: "Practice Mode", icon: PenTool },
            { id: "mock", label: "Mock Test", icon: Timer },
            { id: "formulas", label: "Formula Library", icon: FlaskConical },
            { id: "diagrams", label: "Diagram Library", icon: ImageIcon },
            { id: "guide", label: "Answer Writing Guide", icon: BookCheck },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.id}
                size="sm"
                variant={tab === item.id ? "default" : "outline"}
                onClick={() => setTab(item.id as TabId)}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Button>
            );
          })}
        </div>

        <Select
          aria-label="Filter tools by subject"
          value={subjectFilter}
          onChange={(e) => {
            setSubjectFilter(e.target.value);
            setPracticeIdx(0);
          }}
          className="w-56 h-9 text-xs"
        >
          <option value="">All Subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </Select>
      </div>

      {/* A. QUICK REVISION MODE */}
      {tab === "revision" && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            {filteredChapters.map((ch) => {
              const subj = subjects.find((s) => s.id === ch.subject_id);
              return (
                <Card key={ch.id}>
                  <CardContent className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="default">{subj?.title}</Badge>
                      <span className="text-xs text-slate-500">Chapter {ch.chapter_number}</span>
                    </div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {ch.title}
                    </h2>
                    <p className="text-xs rounded-lg bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 p-3 text-slate-700 dark:text-slate-300">
                      <strong>Summary:</strong> {ch.revision_summary || ch.overview}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {ch.important_topics.map((t) => (
                        <Badge key={t} variant="outline" className="text-[11px]">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Important Definitions &amp; Exam-Priority Questions
            </h2>
            <div className="grid gap-3 md:grid-cols-2">
              {filteredQuestions
                .filter((q) => q.question.is_important)
                .map((item) => (
                  <Card key={item.question.id}>
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="navy">{item.question.marks} Marks</Badge>
                        <span className="text-xs text-slate-500">{item.subject.title}</span>
                      </div>
                      <Link
                        href={`/subjects/${item.subject.slug}/${item.chapter.slug}/${item.question.slug}`}
                        className="block text-sm font-bold text-slate-900 dark:text-white hover:text-blue-600"
                      >
                        {item.question.title}
                      </Link>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        <strong>Key Definition:</strong> {item.answer.definition}
                      </p>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* B. PRACTICE MODE */}
      {tab === "practice" && practiceQuestion && (
        <div className="space-y-5">
          <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200">
            <strong>Self-Evaluation Disclaimer:</strong> Practice Mode helps you structure your
            handwritten or typed answer before revealing the model answer. Self-evaluation
            checklists are for study practice only—not official examiner grading.
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="navy">{practiceQuestion.question.marks} Marks</Badge>
                  <Badge variant="default">{practiceQuestion.subject.title}</Badge>
                </div>
                <CardTitle className="text-lg pt-1">
                  {practiceQuestion.question.title}
                </CardTitle>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setPracticeIdx((i) => i + 1);
                  setStudentDraft("");
                  setShowModel(false);
                  setChecklist({});
                }}
              >
                Next Question
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-slate-700 dark:text-slate-300">
                {practiceQuestion.question.question_text}
              </p>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Write Your Practice Answer ({practiceQuestion.question.estimated_length})
                </label>
                <Textarea
                  rows={6}
                  placeholder="Write your definition, structured points, formula, and conclusion here..."
                  value={studentDraft}
                  onChange={(e) => setStudentDraft(e.target.value)}
                />
              </div>

              <div className="flex gap-2">
                <Button onClick={() => setShowModel(true)}>
                  Submit &amp; Reveal Model Answer
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setStudentDraft("");
                    setShowModel(false);
                    setChecklist({});
                  }}
                >
                  <RotateCcw className="h-4 w-4" /> Clear
                </Button>
              </div>

              {showModel && (
                <div className="grid gap-4 lg:grid-cols-2 border-t border-slate-200 dark:border-slate-800 pt-4">
                  <div className="rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/40 dark:bg-blue-950/20 p-4 space-y-2 text-sm">
                    <div className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                      Model Answer Reference
                    </div>
                    {practiceQuestion.answer.definition && (
                      <p>
                        <strong>Definition:</strong> {practiceQuestion.answer.definition}
                      </p>
                    )}
                    {practiceQuestion.answer.steps.length > 0 && (
                      <ol className="list-decimal pl-5 space-y-1">
                        {practiceQuestion.answer.steps.map((s, idx) => (
                          <li key={idx}>{s}</li>
                        ))}
                      </ol>
                    )}
                    {practiceQuestion.answer.keywords.length > 0 && (
                      <p className="text-xs text-blue-700 dark:text-blue-300">
                        <strong>Keywords:</strong> {practiceQuestion.answer.keywords.join(", ")}
                      </p>
                    )}
                    {practiceQuestion.answer.conclusion && (
                      <p>
                        <strong>Conclusion:</strong> {practiceQuestion.answer.conclusion}
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      Self-Evaluation Checklist (Personal Study Aid)
                    </div>
                    {[
                      "Included a clear, accurate definition",
                      `Covered core keywords (${practiceQuestion.answer.keywords.slice(0, 3).join(", ") || "key terms"})`,
                      "Used numbered points or step-by-step layout",
                      "Mentioned units / formula / diagram label where required",
                      "Added a concise concluding line",
                    ].map((item) => (
                      <label key={item} className="flex items-center gap-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(checklist[item])}
                          onChange={() =>
                            setChecklist((prev) => ({ ...prev, [item]: !prev[item] }))
                          }
                        />
                        <span>{item}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* C. MOCK TEST */}
      {tab === "mock" && (
        <div className="space-y-5">
          {!mockStarted ? (
            <Card className="max-w-xl">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Timer className="h-5 w-5 text-blue-600" /> Configure Timed Mock Test
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Subject Scope</label>
                  <Select value={mockSubjectId} onChange={(e) => setMockSubjectId(e.target.value)}>
                    <option value="">Mixed Subjects (Demo Paper)</option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Number of Questions</label>
                    <Select
                      value={String(mockCount)}
                      onChange={(e) => setMockCount(Number(e.target.value))}
                    >
                      <option value="3">3 Questions</option>
                      <option value="4">4 Questions</option>
                      <option value="6">6 Questions</option>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Duration (Minutes)</label>
                    <Select
                      value={String(mockMinutes)}
                      onChange={(e) => setMockMinutes(Number(e.target.value))}
                    >
                      <option value="5">5 Minutes</option>
                      <option value="10">10 Minutes</option>
                      <option value="20">20 Minutes</option>
                    </Select>
                  </div>
                </div>
                <Button onClick={startMockTest} disabled={mockPool.length === 0}>
                  <Play className="h-4 w-4" /> Start Mock Test ({mockPool.length} Qs / {totalMockMarks} Marks)
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 dark:border-blue-900 bg-white dark:bg-[#0f1b2d] p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-blue-600" />
                  <span className="text-lg font-extrabold font-mono text-slate-900 dark:text-white">
                    {formatTimer(secondsLeft)}
                  </span>
                  <Badge variant="navy">{totalMockMarks} Total Marks</Badge>
                </div>
                <div className="flex gap-2">
                  {!mockFinished ? (
                    <Button onClick={() => setMockFinished(true)}>Finish &amp; View Solutions</Button>
                  ) : (
                    <Button variant="outline" onClick={() => setMockStarted(false)}>
                      Configure New Test
                    </Button>
                  )}
                </div>
              </div>

              {mockPool.map((item, idx) => {
                const q = item.question;
                const selectedOpt = mockMcqChoice[q.id];
                const isMcqCorrect =
                  q.is_objective && selectedOpt !== undefined && selectedOpt === q.correct_option_index;

                return (
                  <Card key={q.id}>
                    <CardContent className="p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <Badge variant="navy">
                          Q{idx + 1} • {q.marks} Marks
                        </Badge>
                        <span className="text-xs text-slate-500">{item.subject.title}</span>
                      </div>
                      <h3 className="font-bold text-slate-900 dark:text-white">{q.title}</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300">{q.question_text}</p>

                      {q.is_objective && q.objective_options && (
                        <div className="grid gap-2 sm:grid-cols-2">
                          {q.objective_options.map((opt, optIdx) => (
                            <button
                              key={opt}
                              type="button"
                              disabled={mockFinished}
                              onClick={() =>
                                setMockMcqChoice((prev) => ({ ...prev, [q.id]: optIdx }))
                              }
                              className={`rounded-xl border px-3.5 py-2.5 text-left text-sm cursor-pointer ${
                                selectedOpt === optIdx
                                  ? "border-blue-600 bg-blue-50 dark:bg-blue-950/50 font-semibold"
                                  : "border-slate-200 dark:border-slate-700"
                              }`}
                            >
                              {String.fromCharCode(65 + optIdx)}. {opt}
                            </button>
                          ))}
                        </div>
                      )}

                      <Textarea
                        disabled={mockFinished}
                        rows={3}
                        placeholder="Outline your written response points..."
                        value={mockAnswers[q.id] || ""}
                        onChange={(e) =>
                          setMockAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                      />

                      {mockFinished && (
                        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 text-sm space-y-1.5">
                          {q.is_objective && (
                            <div className="font-bold">
                              Objective Check:{" "}
                              {isMcqCorrect ? (
                                <span className="text-emerald-700">Correct!</span>
                              ) : (
                                <span className="text-amber-700">
                                  Expected Option{" "}
                                  {String.fromCharCode(65 + (q.correct_option_index ?? 0))}
                                </span>
                              )}
                            </div>
                          )}
                          <div>
                            <strong>Model Explanation:</strong>{" "}
                            {item.answer.definition || item.answer.conclusion}
                          </div>
                          {item.answer.keywords.length > 0 && (
                            <div className="text-xs text-blue-700 dark:text-blue-300">
                              <strong>Key Marking Terms:</strong>{" "}
                              {item.answer.keywords.join(", ")}
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* D. FORMULA LIBRARY */}
      {tab === "formulas" && (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredFormulas.map((f, idx) => (
            <Card key={`${f.questionId}-${idx}`}>
              <CardContent className="p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="default">{f.subjectTitle}</Badge>
                  <Link
                    href={`/subjects/${f.subjectSlug}/${f.chapterSlug}/${f.questionSlug}`}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Open Answer →
                  </Link>
                </div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {f.formulaTitle}
                </h2>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                  <MathFormula latex={f.latex} />
                </div>
                {f.symbols.length > 0 && (
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                    {f.symbols.map((sym, i) => (
                      <li key={i}>
                        <strong className="font-mono text-slate-800 dark:text-slate-200">
                          {sym.symbol}
                        </strong>{" "}
                        — {sym.meaning} {sym.unit ? `(${sym.unit})` : ""}
                      </li>
                    ))}
                  </ul>
                )}
                {f.example && (
                  <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    Example: {f.example}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* E. DIAGRAM LIBRARY */}
      {tab === "diagrams" && (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredDiagrams.map((d) => (
            <Card key={d.id}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="default">{d.category}</Badge>
                  <div className="flex gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`Fullscreen ${d.title}`}
                      onClick={() => setFullDiagram(d)}
                    >
                      <Maximize2 className="h-4 w-4" />
                    </Button>
                    <Button asChild size="icon" variant="ghost" aria-label={`Download ${d.title}`}>
                      <a href={d.image_url} download>
                        <Download className="h-4 w-4" />
                      </a>
                    </Button>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <img
                    src={d.image_url}
                    alt={d.alt_text}
                    className="h-44 w-full object-contain"
                  />
                </div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">{d.title}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">{d.description}</p>
                <div className="flex flex-wrap gap-1">
                  {d.labels.map((lbl) => (
                    <span
                      key={lbl}
                      className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-medium"
                    >
                      {lbl}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* H. ANSWER WRITING GUIDE */}
      {tab === "guide" && (
        <div className="grid gap-5 md:grid-cols-2">
          {[
            {
              title: "1. How to Write Definitions (1–2 Marks)",
              points: [
                "Lead with an exact, textbook-faithful definition in the first 1–2 sentences.",
                "Include the SI unit and mathematical formula immediately after the statement.",
                "Underline 2–3 core technical terms (e.g., 'within the proportional limit').",
              ],
            },
            {
              title: "2. How to Structure Long Answers (5 & 10 Marks)",
              points: [
                "Follow a clear visual flow: Introduction → Definition → Headings & Numbered Points → Diagram/Example → Conclusion.",
                "Avoid dense walls of text; use short subheadings for each sub-question.",
                "Match answer depth to marks: ~180 words for 5 marks, ~400 words for 10 marks.",
              ],
            },
            {
              title: "3. How to Present Numerical Solutions",
              points: [
                "Always start with a 'Given Data' block converting values into consistent SI units.",
                "State the formula symbolically before substituting numbers.",
                "Box the final answer clearly along with its physical unit and direction.",
              ],
            },
            {
              title: "4. How to Draw Diagrams & Organize Formulas",
              points: [
                "Draw neat Free Body Diagrams, circuits, or ER diagrams using a pencil and ruler.",
                "Label every axis, reaction arrow, component, and dimension cleanly.",
                "List symbol meanings right beside each derived formula.",
              ],
            },
          ].map((sec) => (
            <Card key={sec.title}>
              <CardContent className="p-5 space-y-2.5">
                <h2 className="text-base font-bold text-[#0f2942] dark:text-blue-300 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  {sec.title}
                </h2>
                <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  {sec.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Diagram Fullscreen Dialog */}
      <Dialog open={Boolean(fullDiagram)} onOpenChange={(o) => !o && setFullDiagram(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{fullDiagram?.title}</DialogTitle>
            <DialogDescription>{fullDiagram?.description}</DialogDescription>
          </DialogHeader>
          {fullDiagram && (
            <div className="rounded-xl bg-white p-4 border border-slate-200">
              <img
                src={fullDiagram.image_url}
                alt={fullDiagram.alt_text}
                className="w-full h-auto max-h-[68vh] object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </PortalShell>
  );
}
