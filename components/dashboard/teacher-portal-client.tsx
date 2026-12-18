"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  FilePlus2,
  Send,
  Upload,
  UserCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { PortalShell } from "@/components/layout/portal-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/state-blocks";
import { formatDate } from "@/lib/utils";
import type {
  Chapter,
  Diagram,
  QuestionWithDetails,
  Subject,
  TeacherProfile,
  UserProfile,
  VerificationReview,
} from "@/types";

interface ReviewQueueItem {
  details: QuestionWithDetails;
  reviews: VerificationReview[];
}

export function TeacherPortalClient({
  user,
  subjects,
  chapters,
  diagrams: initialDiagrams,
  initialTeacherProfile = null,
  initialMySubmissions = [],
  initialReviewQueue = [],
}: {
  user: UserProfile;
  subjects: Subject[];
  chapters: Chapter[];
  diagrams: Diagram[];
  initialTeacherProfile?: TeacherProfile | null;
  initialMySubmissions?: QuestionWithDetails[];
  initialReviewQueue?: ReviewQueueItem[];
}) {
  const [tab, setTab] = useState<"queue" | "submit" | "contributions">("queue");
  const [teacherProfile, setTeacherProfile] = useState<TeacherProfile | null>(initialTeacherProfile);
  const [mySubmissions, setMySubmissions] = useState<QuestionWithDetails[]>(initialMySubmissions);
  const [reviewQueue, setReviewQueue] = useState<ReviewQueueItem[]>(initialReviewQueue);
  const [diagrams, setDiagrams] = useState<Diagram[]>(initialDiagrams);
  const [reviewComment, setReviewComment] = useState<Record<string, string>>({});

  // Submission Editor State
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || "");
  const availableChapters = useMemo(
    () => chapters.filter((c) => c.subject_id === subjectId),
    [chapters, subjectId]
  );
  const [chapterId, setChapterId] = useState(availableChapters[0]?.id || "");
  const [questionNumber, setQuestionNumber] = useState("Q1.4");
  const [title, setTitle] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [marks, setMarks] = useState(5);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [introduction, setIntroduction] = useState("");
  const [definition, setDefinition] = useState("");
  const [stepsRaw, setStepsRaw] = useState("");
  const [formulaTitle, setFormulaTitle] = useState("");
  const [formulaLatex, setFormulaLatex] = useState("");
  const [keywordsRaw, setKeywordsRaw] = useState("");
  const [conclusion, setConclusion] = useState("");
  const [examTip, setExamTip] = useState("");
  const [referenceTitle, setReferenceTitle] = useState("ExamEase Educator Submission");
  const [selectedDiagramId, setSelectedDiagramId] = useState("");
  const [previewMode, setPreviewMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Diagram upload state
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const loadWorkspace = async () => {
    const res = await fetch("/api/teacher/submissions", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setTeacherProfile(data.teacherProfile || null);
      setMySubmissions(data.mySubmissions || []);
      setReviewQueue(data.reviewQueue || []);
    }
  };

  const handleUploadDiagram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile || !uploadTitle.trim()) {
      toast.error("Provide a diagram title and PNG/JPEG/WEBP/SVG file.");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", uploadFile);
      fd.append("title", uploadTitle.trim());
      fd.append("subject_id", subjectId);
      if (chapterId) fd.append("chapter_id", chapterId);
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Diagram upload failed.");
        return;
      }
      setDiagrams((prev) => [data.diagram, ...prev]);
      setSelectedDiagramId(data.diagram.id);
      setUploadTitle("");
      setUploadFile(null);
      toast.success("Diagram uploaded and attached!");
    } finally {
      setUploading(false);
    }
  };

  const handleCreateSubmission = async (submitForReview: boolean) => {
    setSubmitting(true);
    try {
      const payload = {
        subject_id: subjectId,
        chapter_id: chapterId,
        question_number: questionNumber,
        title,
        question_text: questionText,
        marks,
        difficulty,
        estimated_length:
          marks <= 2 ? "45–70 words" : marks >= 8 ? "350–450 words" : "160–220 words",
        template_type: marks <= 2 ? "2-mark" : marks >= 8 ? "10-mark" : "5-mark",
        introduction,
        definition,
        steps: stepsRaw
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        formulas:
          formulaTitle && formulaLatex
            ? [{ title: formulaTitle, latex: formulaLatex, symbols: [] }]
            : [],
        conclusion,
        exam_tip: examTip,
        keywords: keywordsRaw
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean),
        diagram_ids: selectedDiagramId ? [selectedDiagramId] : [],
        references: referenceTitle ? [{ title: referenceTitle, source: user.full_name }] : [],
        submit_for_review: submitForReview,
      };

      const res = await fetch("/api/teacher/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to save submission.");
        return;
      }
      toast.success(
        submitForReview
          ? "Model answer submitted to Review Queue!"
          : "Saved as draft."
      );
      setTitle("");
      setQuestionText("");
      setIntroduction("");
      setDefinition("");
      setStepsRaw("");
      setKeywordsRaw("");
      setConclusion("");
      setExamTip("");
      await loadWorkspace();
      setTab("queue");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewDecision = async (
    questionId: string,
    decision: "UNDER_REVIEW" | "APPROVED" | "REJECTED"
  ) => {
    const comments =
      reviewComment[questionId]?.trim() ||
      (decision === "APPROVED"
        ? "Verified structure, accuracy, and exam-writing keywords."
        : decision === "UNDER_REVIEW"
        ? "Picked up for technical verification."
        : "Needs revision before approval.");

    const res = await fetch("/api/teacher/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question_id: questionId, decision, comments }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Review action failed.");
      return;
    }
    toast.success(`Question marked ${decision}.`);
    await loadWorkspace();
  };

  return (
    <PortalShell
      title="Teacher Contribution & Verification Portal"
      subtitle={`Signed in as ${user.full_name} • ${
        teacherProfile?.can_approve || user.role === "admin"
          ? "Authorized Content Reviewer"
          : "Content Contributor"
      }`}
    >
      {/* Workflow Legend */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 px-4 py-2.5 text-xs text-blue-900 dark:text-blue-200">
        <UserCheck className="h-4 w-4 shrink-0" />
        <span>
          <strong>Verification Workflow:</strong> DRAFT → SUBMITTED → UNDER REVIEW → APPROVED /
          REJECTED → PUBLISHED (by Admin).
        </span>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <Button
          size="sm"
          variant={tab === "queue" ? "default" : "outline"}
          onClick={() => setTab("queue")}
        >
          Verification Queue ({reviewQueue.length})
        </Button>
        <Button
          size="sm"
          variant={tab === "submit" ? "default" : "outline"}
          onClick={() => setTab("submit")}
        >
          <FilePlus2 className="h-4 w-4" /> Submit Model Answer
        </Button>
        <Button
          size="sm"
          variant={tab === "contributions" ? "default" : "outline"}
          onClick={() => setTab("contributions")}
        >
          My Contributions ({mySubmissions.length})
        </Button>
      </div>

      {/* REVIEW QUEUE */}
      {tab === "queue" && (
        <div className="space-y-4">
          {reviewQueue.length === 0 ? (
            <EmptyState
              title="Review queue is empty"
              description="Submit a new model answer to test the teacher verification workflow."
              actionLabel="Submit Answer"
              onAction={() => setTab("submit")}
            />
          ) : (
            reviewQueue.map(({ details, reviews }) => {
              const q = details.question;
              const a = details.answer;
              return (
                <Card key={q.id}>
                  <CardContent className="p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="navy">{q.marks} Marks</Badge>
                        <Badge variant="default">{details.subject.title}</Badge>
                        <Badge
                          variant={
                            q.verification_status === "APPROVED"
                              ? "success"
                              : q.verification_status === "REJECTED"
                              ? "destructive"
                              : "warning"
                          }
                        >
                          {q.verification_status}
                        </Badge>
                      </div>
                      <span className="text-xs text-slate-500">
                        Author: {q.author_name || "Educator"} • Updated {formatDate(q.updated_at)}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {q.question_number}: {q.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                        {q.question_text}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-3.5 text-sm space-y-1.5">
                      <div>
                        <strong>Definition:</strong> {a.definition || "—"}
                      </div>
                      {a.steps.length > 0 && (
                        <div>
                          <strong>Steps:</strong> {a.steps.join(" → ")}
                        </div>
                      )}
                      {a.keywords.length > 0 && (
                        <div>
                          <strong>Keywords:</strong> {a.keywords.join(", ")}
                        </div>
                      )}
                    </div>

                    {reviews.length > 0 && (
                      <div className="text-xs text-slate-500 space-y-1">
                        <strong>Review History:</strong>
                        {reviews.map((r) => (
                          <div key={r.id}>
                            • {r.decision} by {r.reviewer_name} ({formatDate(r.reviewed_at)}):{" "}
                            {r.comments}
                          </div>
                        ))}
                      </div>
                    )}

                    {(teacherProfile?.can_approve || user.role === "admin") && (
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center pt-2 border-t border-slate-100 dark:border-slate-800">
                        <Input
                          placeholder="Add reviewer comments or correction notes..."
                          value={reviewComment[q.id] || ""}
                          onChange={(e) =>
                            setReviewComment((prev) => ({ ...prev, [q.id]: e.target.value }))
                          }
                          className="flex-1"
                        />
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleReviewDecision(q.id, "UNDER_REVIEW")}
                          >
                            <Clock className="h-3.5 w-3.5" /> Under Review
                          </Button>
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleReviewDecision(q.id, "APPROVED")}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleReviewDecision(q.id, "REJECTED")}
                          >
                            <XCircle className="h-3.5 w-3.5" /> Reject
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}

      {/* SUBMIT MODEL ANSWER */}
      {tab === "submit" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Model Answer Editor</CardTitle>
              <Button
                size="sm"
                variant="outline"
                type="button"
                onClick={() => setPreviewMode((v) => !v)}
              >
                <Eye className="h-3.5 w-3.5" /> {previewMode ? "Edit Mode" : "Preview Mode"}
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {previewMode ? (
                <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-700 p-5">
                  <div className="flex gap-2">
                    <Badge variant="navy">{marks} Marks</Badge>
                    <Badge variant="outline">{difficulty}</Badge>
                    <Badge variant="warning">Preview (Pending Submission)</Badge>
                  </div>
                  <h3 className="text-lg font-bold">
                    {questionNumber}: {title || "Untitled Question"}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{questionText}</p>
                  {definition && (
                    <div className="border-l-4 border-blue-600 pl-3 text-sm">
                      <strong>Definition:</strong> {definition}
                    </div>
                  )}
                  {stepsRaw && (
                    <ol className="list-decimal pl-5 text-sm space-y-1">
                      {stepsRaw
                        .split("\n")
                        .filter(Boolean)
                        .map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                    </ol>
                  )}
                  {examTip && (
                    <p className="text-xs font-semibold text-emerald-700">Exam Tip: {examTip}</p>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Subject</label>
                      <Select
                        value={subjectId}
                        onChange={(e) => {
                          const nextSub = e.target.value;
                          setSubjectId(nextSub);
                          const firstCh = chapters.find((c) => c.subject_id === nextSub);
                          if (firstCh) setChapterId(firstCh.id);
                        }}
                      >
                        {subjects.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.title} ({s.code})
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Chapter</label>
                      <Select value={chapterId} onChange={(e) => setChapterId(e.target.value)}>
                        {availableChapters.map((c) => (
                          <option key={c.id} value={c.id}>
                            Ch {c.chapter_number}: {c.title}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Question No.</label>
                      <Input
                        value={questionNumber}
                        onChange={(e) => setQuestionNumber(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Marks</label>
                      <Select
                        value={String(marks)}
                        onChange={(e) => setMarks(Number(e.target.value))}
                      >
                        {[1, 2, 3, 4, 5, 6, 8, 10].map((m) => (
                          <option key={m} value={m}>
                            {m} Marks
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Difficulty</label>
                      <Select
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value as "easy" | "medium" | "hard")}
                      >
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Question Title</label>
                    <Input
                      required
                      placeholder="Concise question headline..."
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Full Question Text</label>
                    <Textarea
                      required
                      placeholder="Complete examination question prompt..."
                      value={questionText}
                      onChange={(e) => setQuestionText(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Definition</label>
                    <Textarea
                      placeholder="Direct examination definition..."
                      value={definition}
                      onChange={(e) => setDefinition(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Introduction (Optional)</label>
                    <Input
                      placeholder="Brief context sentence..."
                      value={introduction}
                      onChange={(e) => setIntroduction(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold">
                      Numbered Steps / Explanation Points (one per line)
                    </label>
                    <Textarea
                      placeholder="Step 1: ...&#10;Step 2: ..."
                      value={stepsRaw}
                      onChange={(e) => setStepsRaw(e.target.value)}
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Formula Title (Optional)</label>
                      <Input
                        placeholder="e.g. Bending Moment Equation"
                        value={formulaTitle}
                        onChange={(e) => setFormulaTitle(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">LaTeX Formula (Optional)</label>
                      <Input
                        placeholder="e.g. M = \frac{W \cdot L}{4}"
                        value={formulaLatex}
                        onChange={(e) => setFormulaLatex(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">
                        Keywords (comma-separated)
                      </label>
                      <Input
                        placeholder="Equilibrium, FBD, Reaction"
                        value={keywordsRaw}
                        onChange={(e) => setKeywordsRaw(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Attach Diagram</label>
                      <Select
                        value={selectedDiagramId}
                        onChange={(e) => setSelectedDiagramId(e.target.value)}
                      >
                        <option value="">No Diagram</option>
                        {diagrams.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.title}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Conclusion</label>
                      <Input
                        placeholder="Final concluding sentence..."
                        value={conclusion}
                        onChange={(e) => setConclusion(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Exam-Writing Tip</label>
                      <Input
                        placeholder="Practical tip to score full marks..."
                        value={examTip}
                        onChange={(e) => setExamTip(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Reference / Attribution</label>
                    <Input
                      value={referenceTitle}
                      onChange={(e) => setReferenceTitle(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={submitting}
                      onClick={() => handleCreateSubmission(false)}
                    >
                      Save Draft
                    </Button>
                    <Button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleCreateSubmission(true)}
                    >
                      <Send className="h-4 w-4" /> Submit for Teacher Review
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Secure Diagram Upload Box */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Upload className="h-4 w-4 text-blue-600" /> Upload Diagram
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUploadDiagram} className="space-y-3">
                <p className="text-xs text-slate-500">
                  Validated server-side: PNG, JPEG, WEBP, or sanitized SVG up to 2 MB.
                </p>
                <Input
                  required
                  placeholder="Diagram title..."
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                />
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-blue-700"
                />
                <Button type="submit" size="sm" className="w-full" disabled={uploading}>
                  {uploading ? "Uploading..." : "Upload Diagram"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* MY CONTRIBUTIONS */}
      {tab === "contributions" && (
        <div className="space-y-3">
          {mySubmissions.length === 0 ? (
            <EmptyState
              title="No contributions yet"
              description="Submit your first model answer to track review progress here."
            />
          ) : (
            mySubmissions.map((item) => (
              <Card key={item.question.id}>
                <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="navy">{item.question.marks}M</Badge>
                      <Badge variant="default">{item.subject.title}</Badge>
                      <Badge variant="outline">{item.question.verification_status}</Badge>
                    </div>
                    <div className="mt-1 font-bold text-slate-900 dark:text-white">
                      {item.question.title}
                    </div>
                  </div>
                  <span className="text-xs text-slate-500">
                    Updated {formatDate(item.question.updated_at)}
                  </span>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </PortalShell>
  );
}
