"use client";

import React, { useMemo, useState } from "react";
import {
  Bell,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FilePlus2,
  MessageSquare,
  Send,
  Trash2,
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
  Assignment,
  Chapter,
  ContentApproval,
  Diagram,
  FacultyRecord,
  FeedbackItem,
  QuestionWithDetails,
  StudyMaterial,
  Subject,
  UserProfile,
} from "@/types";

interface ReviewQueueItem {
  details: QuestionWithDetails;
  approvals: ContentApproval[];
}

export function FacultyPortalClient({
  user,
  subjects,
  chapters,
  diagrams: initialDiagrams,
  initialFacultyProfile = null,
  initialAuthorizedSubjectIds = [],
  initialMySubmissions = [],
  initialReviewQueue = [],
  initialAssignments = [],
  initialMaterials = [],
  initialFeedback = [],
}: {
  user: UserProfile;
  subjects: Subject[];
  chapters: Chapter[];
  diagrams: Diagram[];
  initialFacultyProfile?: FacultyRecord | null;
  initialAuthorizedSubjectIds?: string[];
  initialMySubmissions?: QuestionWithDetails[];
  initialReviewQueue?: ReviewQueueItem[];
  initialAssignments?: Assignment[];
  initialMaterials?: StudyMaterial[];
  initialFeedback?: FeedbackItem[];
}) {
  const [tab, setTab] = useState<
    "profile" | "materials" | "submit" | "assignments" | "notices" | "queue" | "feedback"
  >("profile");

  const [facultyProfile, setFacultyProfile] = useState<FacultyRecord | null>(initialFacultyProfile);
  const [authorizedIds, setAuthorizedIds] = useState<string[]>(initialAuthorizedSubjectIds);
  const [mySubmissions, setMySubmissions] = useState<QuestionWithDetails[]>(initialMySubmissions);
  const [reviewQueue, setReviewQueue] = useState<ReviewQueueItem[]>(initialReviewQueue);
  const [diagrams, setDiagrams] = useState<Diagram[]>(initialDiagrams);
  const [assignments, setAssignments] = useState<Assignment[]>(initialAssignments);
  const [materials, setMaterials] = useState<StudyMaterial[]>(initialMaterials);
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>(initialFeedback);
  const [reviewComment, setReviewComment] = useState<Record<string, string>>({});

  const authorizedSubjects = useMemo(() => {
    if (user.role === "admin" || authorizedIds.length === 0) return subjects;
    return subjects.filter((s) => authorizedIds.includes(s.id));
  }, [subjects, authorizedIds, user.role]);

  // Question & Answer Editor State
  const [subjectId, setSubjectId] = useState(authorizedSubjects[0]?.id || subjects[0]?.id || "");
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
  const [selectedDiagramId, setSelectedDiagramId] = useState("");
  const [previewMode, setPreviewMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Diagram Upload
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Study Material / PDF Upload
  const [matTitle, setMatTitle] = useState("");
  const [matType, setMatType] = useState<"notes" | "syllabus_pdf" | "question_paper" | "formula_sheet">("notes");
  const [matSubjectId, setMatSubjectId] = useState(authorizedSubjects[0]?.id || subjects[0]?.id || "");
  const [matDesc, setMatDesc] = useState("");
  const [matFile, setMatFile] = useState<File | null>(null);
  const [matUrl, setMatUrl] = useState("");
  const [matBusy, setMatBusy] = useState(false);

  // Assignments
  const [asgSubjectId, setAsgSubjectId] = useState(authorizedSubjects[0]?.id || subjects[0]?.id || "");
  const [asgTitle, setAsgTitle] = useState("");
  const [asgDesc, setAsgDesc] = useState("");
  const [asgDueDate, setAsgDueDate] = useState("2027-01-15");
  const [asgMaxMarks, setAsgMaxMarks] = useState(20);

  // Notice Publishing (if authorized)
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeContent, setNoticeContent] = useState("");
  const [noticeCategory, setNoticeCategory] = useState<"academics" | "department" | "examinations">("academics");
  const [noticeImportant, setNoticeImportant] = useState(false);

  const loadWorkspace = async () => {
    const res = await fetch("/api/teacher/submissions", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setFacultyProfile(data.facultyProfile || null);
      setAuthorizedIds(data.authorizedSubjectIds || []);
      setMySubmissions(data.mySubmissions || []);
      setReviewQueue(data.reviewQueue || []);
      setAssignments(data.myAssignments || []);
      setMaterials(data.myMaterials || []);
      setFeedbackList(data.studentFeedback || []);
    }
  };

  const handleUploadDiagram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile || !uploadTitle.trim()) {
      toast.error("Provide a diagram title and image file (PNG/JPEG/WEBP/SVG).");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", uploadFile);
      fd.append("kind", "diagram");
      fd.append("title", uploadTitle.trim());
      fd.append("subject_id", subjectId);
      if (chapterId) fd.append("chapter_id", chapterId);
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Diagram upload failed.");
        return;
      }
      if (data.diagram) {
        setDiagrams((prev) => [data.diagram, ...prev]);
        setSelectedDiagramId(data.diagram.id);
      }
      setUploadTitle("");
      setUploadFile(null);
      toast.success("Diagram uploaded successfully.");
    } finally {
      setUploading(false);
    }
  };

  const handleUploadMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    setMatBusy(true);
    try {
      if (matFile) {
        const fd = new FormData();
        fd.append("file", matFile);
        fd.append("kind", "material");
        fd.append("title", matTitle.trim());
        fd.append("material_type", matType);
        fd.append("subject_id", matSubjectId);
        fd.append("description", matDesc.trim());
        const res = await fetch("/api/uploads", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || "File upload failed.");
          return;
        }
        toast.success("PDF/Material uploaded and published!");
      } else {
        const res = await fetch("/api/materials", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: matTitle.trim(),
            material_type: matType,
            subject_id: matSubjectId,
            file_url: matUrl.trim() || `/api/pdf?type=subject&id=${matSubjectId}`,
            file_format: "PDF",
            description: matDesc.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || "Failed to create study material.");
          return;
        }
        toast.success("Study material saved!");
      }
      setMatTitle("");
      setMatDesc("");
      setMatUrl("");
      setMatFile(null);
      loadWorkspace();
    } finally {
      setMatBusy(false);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/materials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "assignment",
        subject_id: asgSubjectId,
        title: asgTitle,
        description: asgDesc,
        due_date: asgDueDate,
        max_marks: asgMaxMarks,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Failed to publish assignment.");
      return;
    }
    toast.success("Assignment created!");
    setAsgTitle("");
    setAsgDesc("");
    loadWorkspace();
  };

  const handleDeleteAssignment = async (id: string) => {
    const res = await fetch(`/api/materials?kind=assignment&id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Assignment removed.");
      loadWorkspace();
    } else {
      const data = await res.json();
      toast.error(data.error || "Cannot remove assignment.");
    }
  };

  const handlePublishNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/notices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: noticeTitle,
        content: noticeContent,
        category: noticeCategory,
        department_id: facultyProfile?.department_id || null,
        audience: "students",
        is_important: noticeImportant,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Permission denied.");
      return;
    }
    toast.success("Notice published!");
    setNoticeTitle("");
    setNoticeContent("");
  };

  const handleSubmitAnswer = async (submitForReview: boolean) => {
    const resolvedChapterId = chapterId || availableChapters[0]?.id;
    if (!subjectId || !resolvedChapterId) {
      toast.error("Select a valid subject and chapter.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/teacher/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject_id: subjectId,
          chapter_id: resolvedChapterId,
          question_number: questionNumber,
          title,
          question_text: questionText,
          marks: Number(marks),
          difficulty,
          template_type: marks <= 2 ? "2-mark" : marks >= 8 ? "10-mark" : "5-mark",
          introduction,
          definition,
          steps: stepsRaw
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          formulas: formulaLatex.trim()
            ? [{ title: formulaTitle || "Key Formula", latex: formulaLatex.trim(), symbols: [] }]
            : [],
          keywords: keywordsRaw
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean),
          conclusion,
          exam_tip: examTip,
          diagram_ids: selectedDiagramId ? [selectedDiagramId] : [],
          references: [{ title: "Faculty Contributed Sample (Demo)", source: user.full_name }],
          submit_for_review: submitForReview,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not save question.");
        return;
      }
      toast.success(submitForReview ? "Submitted to review queue!" : "Saved as draft.");
      setTitle("");
      setQuestionText("");
      setDefinition("");
      setIntroduction("");
      setStepsRaw("");
      loadWorkspace();
      setTab("queue");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecision = async (
    questionId: string,
    decision: "UNDER_REVIEW" | "APPROVED" | "REJECTED"
  ) => {
    const comments =
      reviewComment[questionId]?.trim() ||
      (decision === "APPROVED"
        ? "Approved in faculty review workflow."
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
    toast.success(`Question marked as ${decision}.`);
    loadWorkspace();
  };

  return (
    <PortalShell
      title="Faculty Portal — Kasturi College of Engineering"
      subtitle={`Signed in as ${user.full_name} • Server-enforced subject & notice permissions`}
    >
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {(
          [
            ["profile", "Profile & Subjects", UserCheck],
            ["materials", `Notes & PDFs (${materials.length})`, Upload],
            ["submit", "Add Question & Answer", FilePlus2],
            ["assignments", `Assignments (${assignments.length})`, ClipboardCheck],
            ["notices", "Publish Notices", Bell],
            ["queue", `Review Queue (${reviewQueue.length})`, Clock],
            ["feedback", `Student Feedback (${feedbackList.length})`, MessageSquare],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              tab === id
                ? "bg-[#0b1f3a] text-[#e5be67] dark:bg-blue-600 dark:text-white"
                : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1b2f] text-slate-700 dark:text-slate-300"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* 1. PROFILE & AUTHORIZED SUBJECTS */}
      {tab === "profile" && (
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Faculty Profile &amp; Permissions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
              <p>
                <strong>Name:</strong> {facultyProfile?.display_name || user.full_name}
              </p>
              <p>
                <strong>Designation:</strong> {facultyProfile?.designation || "Faculty Member"}
              </p>
              <p>
                <strong>Department:</strong> {facultyProfile?.department_name || "Engineering"}
              </p>
              <p>
                <strong>Email:</strong> {user.email}
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <Badge variant={facultyProfile?.can_approve || user.role === "admin" ? "success" : "warning"}>
                  Approval Rights:{" "}
                  {facultyProfile?.can_approve || user.role === "admin" ? "Enabled" : "Not Assigned"}
                </Badge>
                <Badge
                  variant={
                    facultyProfile?.can_publish_notices || user.role === "admin"
                      ? "success"
                      : "warning"
                  }
                >
                  Notice Publishing:{" "}
                  {facultyProfile?.can_publish_notices || user.role === "admin"
                    ? "Authorized"
                    : "Admin Only"}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Authorized Subjects ({authorizedSubjects.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {authorizedSubjects.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs"
                >
                  <span className="font-bold text-[#0b1f3a] dark:text-white">{s.title}</span>
                  <Badge variant="navy">{s.code}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* 2. UPLOAD NOTES & PDFS */}
      {tab === "materials" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Upload Study Notes or PDF</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUploadMaterial} className="space-y-3">
                <Select value={matSubjectId} onChange={(e) => setMatSubjectId(e.target.value)}>
                  {authorizedSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title} ({s.code})
                    </option>
                  ))}
                </Select>
                <Select
                  value={matType}
                  onChange={(e) =>
                    setMatType(
                      e.target.value as "notes" | "syllabus_pdf" | "question_paper" | "formula_sheet"
                    )
                  }
                >
                  <option value="notes">Lecture / Study Notes</option>
                  <option value="syllabus_pdf">Syllabus PDF</option>
                  <option value="question_paper">Sample Question Paper</option>
                  <option value="formula_sheet">Formula Sheet</option>
                </Select>
                <Input
                  required
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                  placeholder="Material title..."
                />
                <Textarea
                  value={matDesc}
                  onChange={(e) => setMatDesc(e.target.value)}
                  placeholder="Brief description of chapters or topics covered..."
                />
                <div className="space-y-1">
                  <label className="text-xs font-semibold">
                    Upload PDF / Image (max 5MB PDF) OR provide link below
                  </label>
                  <input
                    type="file"
                    accept="application/pdf,image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={(e) => setMatFile(e.target.files?.[0] || null)}
                    className="block w-full text-xs"
                  />
                </div>
                {!matFile && (
                  <Input
                    value={matUrl}
                    onChange={(e) => setMatUrl(e.target.value)}
                    placeholder="Optional external/PDF link (leave blank for subject PDF)"
                  />
                )}
                <Button type="submit" disabled={matBusy}>
                  <Upload className="h-4 w-4" />
                  {matBusy ? "Uploading..." : "Publish Study Material"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-3">
            <h2 className="text-base font-bold text-[#0b1f3a] dark:text-white">
              Your Subject Materials ({materials.length})
            </h2>
            {materials.map((m) => (
              <Card key={m.id}>
                <CardContent className="p-4 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <Badge variant="default" className="capitalize mb-1">
                      {m.material_type.replace("_", " ")}
                    </Badge>
                    <div className="font-bold text-sm text-[#0b1f3a] dark:text-white">
                      {m.title}
                    </div>
                    <div className="text-slate-500">
                      {m.file_format} • {m.file_size_label}
                    </div>
                  </div>
                  <Button asChild size="sm" variant="outline">
                    <a href={m.file_url} target="_blank" rel="noreferrer">
                      Open
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 3. SUBMIT STRUCTURED QUESTION & ANSWER */}
      {tab === "submit" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">
                Create Structured Question &amp; Answer (2, 4, 5, 8, 10 Marks)
              </CardTitle>
              <Button size="sm" variant="outline" onClick={() => setPreviewMode((p) => !p)}>
                {previewMode ? "Edit Mode" : "Preview"}
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {previewMode ? (
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-5 space-y-3">
                  <Badge variant="navy">{marks} Marks</Badge>
                  <h3 className="text-lg font-bold">{title || "Untitled Question"}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{questionText}</p>
                  {definition && (
                    <div className="rounded-lg bg-slate-50 dark:bg-slate-900 p-3 text-sm">
                      <strong>Definition:</strong> {definition}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Select
                      value={subjectId}
                      onChange={(e) => {
                        setSubjectId(e.target.value);
                        setChapterId("");
                      }}
                    >
                      {authorizedSubjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title} ({s.code})
                        </option>
                      ))}
                    </Select>
                    <Select
                      value={chapterId || availableChapters[0]?.id || ""}
                      onChange={(e) => setChapterId(e.target.value)}
                    >
                      {availableChapters.map((c) => (
                        <option key={c.id} value={c.id}>
                          Ch {c.chapter_number}: {c.title}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-4">
                    <Input
                      value={questionNumber}
                      onChange={(e) => setQuestionNumber(e.target.value)}
                      placeholder="Q1.4"
                    />
                    <Select value={String(marks)} onChange={(e) => setMarks(Number(e.target.value))}>
                      {[2, 4, 5, 8, 10].map((m) => (
                        <option key={m} value={m}>
                          {m} Marks
                        </option>
                      ))}
                    </Select>
                    <Select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value as "easy" | "medium" | "hard")}
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </Select>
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

                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Question title (min 5 characters)..."
                  />
                  <Textarea
                    value={questionText}
                    onChange={(e) => setQuestionText(e.target.value)}
                    placeholder="Full question prompt..."
                  />
                  <Textarea
                    value={introduction}
                    onChange={(e) => setIntroduction(e.target.value)}
                    placeholder="Introduction (optional)..."
                  />
                  <Textarea
                    value={definition}
                    onChange={(e) => setDefinition(e.target.value)}
                    placeholder="Core definition..."
                  />
                  <Textarea
                    value={stepsRaw}
                    onChange={(e) => setStepsRaw(e.target.value)}
                    placeholder="Step-by-step derivation or points (one step per line)..."
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      value={formulaTitle}
                      onChange={(e) => setFormulaTitle(e.target.value)}
                      placeholder="Formula title (optional)"
                    />
                    <Input
                      value={formulaLatex}
                      onChange={(e) => setFormulaLatex(e.target.value)}
                      placeholder="LaTeX formula e.g. F = m \\cdot a"
                    />
                  </div>
                  <Input
                    value={keywordsRaw}
                    onChange={(e) => setKeywordsRaw(e.target.value)}
                    placeholder="Comma-separated keywords..."
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      value={conclusion}
                      onChange={(e) => setConclusion(e.target.value)}
                      placeholder="Conclusion..."
                    />
                    <Input
                      value={examTip}
                      onChange={(e) => setExamTip(e.target.value)}
                      placeholder="Exam tip..."
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={submitting}
                      onClick={() => handleSubmitAnswer(false)}
                    >
                      Save as Draft
                    </Button>
                    <Button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleSubmitAnswer(true)}
                    >
                      <Send className="h-4 w-4" />
                      Submit for Review
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Diagram Upload */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="text-base">Upload Diagram</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUploadDiagram} className="space-y-3">
                <Input
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="Diagram title..."
                  required
                />
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  className="block w-full text-xs"
                />
                <Button type="submit" size="sm" variant="outline" className="w-full" disabled={uploading}>
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? "Uploading..." : "Upload Diagram"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 4. ASSIGNMENTS */}
      {tab === "assignments" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="text-base">Create Subject Assignment</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateAssignment} className="space-y-3">
                <Select value={asgSubjectId} onChange={(e) => setAsgSubjectId(e.target.value)}>
                  {authorizedSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title} ({s.code})
                    </option>
                  ))}
                </Select>
                <Input
                  required
                  value={asgTitle}
                  onChange={(e) => setAsgTitle(e.target.value)}
                  placeholder="Assignment title..."
                />
                <Textarea
                  required
                  value={asgDesc}
                  onChange={(e) => setAsgDesc(e.target.value)}
                  placeholder="Instructions and submission expectations..."
                />
                <div className="grid gap-3 grid-cols-2">
                  <Input
                    type="date"
                    required
                    value={asgDueDate}
                    onChange={(e) => setAsgDueDate(e.target.value)}
                  />
                  <Input
                    type="number"
                    min={1}
                    max={100}
                    value={asgMaxMarks}
                    onChange={(e) => setAsgMaxMarks(Number(e.target.value))}
                  />
                </div>
                <Button type="submit" size="sm">
                  Publish Assignment
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {assignments.map((a) => {
              const subj = subjects.find((s) => s.id === a.subject_id);
              return (
                <Card key={a.id}>
                  <CardContent className="p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <Badge variant="navy">{subj?.code || "Subject"}</Badge>
                      <button
                        type="button"
                        onClick={() => handleDeleteAssignment(a.id)}
                        aria-label="Delete assignment"
                        className="text-red-500 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="font-bold text-sm text-[#0b1f3a] dark:text-white">
                      {a.title}
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">{a.description}</p>
                    <div className="text-slate-500">
                      Due: {a.due_date} • Max Marks: {a.max_marks}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. NOTICES (SERVER-ENFORCED PERMISSION) */}
      {tab === "notices" && (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle className="text-base">Publish Academic / Department Notice</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!facultyProfile?.can_publish_notices && user.role !== "admin" ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/30 p-4 text-xs text-amber-900 dark:text-amber-200">
                Your faculty account does not currently have notice-publishing authorization. Request
                an administrator to enable <strong>Notice Publishing</strong> for your account.
              </div>
            ) : (
              <form onSubmit={handlePublishNotice} className="space-y-3">
                <Select
                  value={noticeCategory}
                  onChange={(e) =>
                    setNoticeCategory(e.target.value as "academics" | "department" | "examinations")
                  }
                >
                  <option value="academics">Academics</option>
                  <option value="department">Department Notice</option>
                  <option value="examinations">Examinations</option>
                </Select>
                <Input
                  required
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  placeholder="Notice headline..."
                />
                <Textarea
                  required
                  value={noticeContent}
                  onChange={(e) => setNoticeContent(e.target.value)}
                  placeholder="Notice body..."
                />
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={noticeImportant}
                    onChange={(e) => setNoticeImportant(e.target.checked)}
                  />
                  Highlight as Important Notice
                </label>
                <div>
                  <Button type="submit" size="sm">
                    Publish Notice
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      )}

      {/* 6. CONTENT APPROVAL & REVIEW QUEUE */}
      {tab === "queue" && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-base font-bold text-[#0b1f3a] dark:text-white">
              Content Approval Queue ({reviewQueue.length})
            </h2>
            {reviewQueue.length === 0 ? (
              <EmptyState title="Review queue is empty" description="All submissions processed." />
            ) : (
              reviewQueue.map((item) => {
                const q = item.details.question;
                return (
                  <Card key={q.id}>
                    <CardContent className="p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="navy">{q.marks} Marks</Badge>
                          <Badge variant={q.verification_status === "APPROVED" ? "success" : "warning"}>
                            {q.verification_status}
                          </Badge>
                          <span className="text-xs text-slate-500">
                            {item.details.subject.title} • {item.details.chapter.title}
                          </span>
                        </div>
                        <span className="text-xs text-slate-500">
                          Author: {q.author_name || "Faculty"}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-[#0b1f3a] dark:text-white">
                        {q.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {item.details.answer.definition || q.question_text}
                      </p>

                      {(facultyProfile?.can_approve || user.role === "admin") && (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                          <Input
                            placeholder="Review notes..."
                            value={reviewComment[q.id] || ""}
                            onChange={(e) =>
                              setReviewComment((prev) => ({ ...prev, [q.id]: e.target.value }))
                            }
                            className="flex-1 min-w-[200px] h-9 text-xs"
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDecision(q.id, "UNDER_REVIEW")}
                          >
                            Under Review
                          </Button>
                          <Button size="sm" onClick={() => handleDecision(q.id, "APPROVED")}>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDecision(q.id, "REJECTED")}
                          >
                            <XCircle className="h-3.5 w-3.5" /> Reject
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>

          {mySubmissions.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-base font-bold text-[#0b1f3a] dark:text-white">
                My Submitted Items ({mySubmissions.length})
              </h2>
              {mySubmissions.map((d) => (
                <Card key={d.question.id}>
                  <CardContent className="p-4 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-sm">{d.question.title}</div>
                      <div className="text-slate-500">
                        {d.subject.title} • Updated {formatDate(d.question.updated_at)}
                      </div>
                    </div>
                    <Badge variant={d.question.verification_status === "PUBLISHED" ? "success" : "warning"}>
                      {d.question.verification_status}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 7. STUDENT FEEDBACK */}
      {tab === "feedback" && (
        <div className="space-y-3">
          {feedbackList.length === 0 ? (
            <EmptyState
              title="No student feedback for your subjects yet"
              description="Feedback submitted by students for your department or subjects appears here."
            />
          ) : (
            feedbackList.map((fb) => (
              <Card key={fb.id}>
                <CardContent className="p-4 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="gold">{fb.rating} / 5</Badge>
                      <Badge variant="outline">{fb.category}</Badge>
                    </div>
                    <span className="text-slate-500">{formatDate(fb.created_at)}</span>
                  </div>
                  <p className="text-sm text-slate-800 dark:text-slate-200">{fb.message}</p>
                  <div className="text-slate-500">Submitted by: {fb.name}</div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </PortalShell>
  );
}
