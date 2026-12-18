"use client";

import React, { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Archive,
  CheckCircle2,
  Download,
  FilePlus2,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { PortalShell } from "@/components/layout/portal-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { formatDate } from "@/lib/utils";
import type {
  Announcement,
  AuditLog,
  Chapter,
  ContentReport,
  EducationBoard,
  PlatformStats,
  Question,
  SearchLog,
  Subject,
  TeacherProfile,
  University,
  UserProfile,
} from "@/types";

export function AdminPanelClient({ admin }: { admin: UserProfile }) {
  const [tab, setTab] = useState<
    "overview" | "questions" | "hierarchy" | "users" | "reports" | "logs"
  >("overview");

  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [analytics, setAnalytics] = useState<{
    marksDistribution: { name: string; count: number }[];
    subjectDistribution: { name: string; questions: number }[];
    zeroResultSearches: SearchLog[];
    topSearchTerms: { query: string; count: number }[];
    downloadCount: number;
  } | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  const [questionsList, setQuestionsList] = useState<
    Array<{ question: Question; subject: Subject | null; chapter: Chapter | null }>
  >([]);
  const [qFilter, setQFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [universities, setUniversities] = useState<University[]>([]);
  const [boards, setBoards] = useState<EducationBoard[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [users, setUsers] = useState<
    Array<UserProfile & { teacherProfile: TeacherProfile | null }>
  >([]);
  const [reports, setReports] = useState<Array<ContentReport & { questionTitle: string }>>([]);

  // Quick creation forms
  const [newUniName, setNewUniName] = useState("");
  const [newUniShort, setNewUniShort] = useState("");
  const [newSubTitle, setNewSubTitle] = useState("");
  const [newSubCode, setNewSubCode] = useState("");
  const [newChapTitle, setNewChapTitle] = useState("");
  const [newChapSubId, setNewChapSubId] = useState("");
  const [newAnnTitle, setNewAnnTitle] = useState("");
  const [newAnnMsg, setNewAnnMsg] = useState("");

  // Admin question create form
  const [qSubId, setQSubId] = useState("");
  const [qChapId, setQChapId] = useState("");
  const [qTitle, setQTitle] = useState("");
  const [qText, setQText] = useState("");
  const [qMarks, setQMarks] = useState(5);
  const [qDef, setQDef] = useState("");
  const [qKeywords, setQKeywords] = useState("");
  const [bulkJson, setBulkJson] = useState("");

  const loadAll = async () => {
    const [ovRes, qRes, hRes, uRes, rRes] = await Promise.all([
      fetch("/api/admin/overview", { cache: "no-store" }),
      fetch("/api/admin/questions", { cache: "no-store" }),
      fetch("/api/admin/hierarchy", { cache: "no-store" }),
      fetch("/api/admin/users", { cache: "no-store" }),
      fetch("/api/admin/reports", { cache: "no-store" }),
    ]);

    if (ovRes.ok) {
      const ov = await ovRes.json();
      setStats(ov.stats);
      setAnalytics(ov.analytics);
      setAuditLogs(ov.recentAuditLogs || []);
      setAnnouncements(ov.announcements || []);
    }
    if (qRes.ok) setQuestionsList((await qRes.json()).items || []);
    if (hRes.ok) {
      const h = await hRes.json();
      setUniversities(h.universities || []);
      setBoards(h.education_boards || []);
      setSubjects(h.subjects || []);
      setChapters(h.chapters || []);
      if (h.subjects?.[0]) {
        setNewChapSubId((prev) => prev || h.subjects[0].id);
        setQSubId((prev) => prev || h.subjects[0].id);
      }
      if (h.chapters?.[0]) setQChapId((prev) => prev || h.chapters[0].id);
    }
    if (uRes.ok) setUsers((await uRes.json()).users || []);
    if (rRes.ok) setReports((await rRes.json()).reports || []);
  };

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadAll();
    });
    return () => {
      active = false;
    };
  }, []);

  const handleQuestionAction = async (
    id: string,
    action: "publish" | "unpublish" | "archive" | "restore"
  ) => {
    const res = await fetch("/api/admin/questions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    if (res.ok) {
      toast.success(`Question ${action}ed.`);
      await loadAll();
    } else {
      const d = await res.json();
      toast.error(d.error || "Action failed.");
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    const res = await fetch(`/api/admin/questions?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Question deleted.");
      await loadAll();
    }
  };

  const handleAdminCreateQuestion = async (publishNow: boolean) => {
    const res = await fetch("/api/admin/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject_id: qSubId,
        chapter_id: qChapId,
        question_number: "Q.New",
        title: qTitle,
        question_text: qText,
        marks: qMarks,
        difficulty: "medium",
        definition: qDef,
        keywords: qKeywords
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        publish_immediately: publishNow,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Failed to save question.");
      return;
    }
    toast.success(publishNow ? "Published immediately!" : "Draft saved.");
    setQTitle("");
    setQText("");
    setQDef("");
    setQKeywords("");
    await loadAll();
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(bulkJson);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      const res = await fetch("/api/admin/import-export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Bulk import failed.");
        return;
      }
      toast.success(
        `Imported ${data.imported} item(s). Skipped ${data.skippedDuplicates} duplicate(s).`
      );
      setBulkJson("");
      await loadAll();
    } catch {
      toast.error("Invalid JSON format.");
    }
  };

  const handleHierarchyCreate = async (kind: string, payload: Record<string, string>) => {
    const res = await fetch("/api/admin/hierarchy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, ...payload }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Failed to create item.");
      return false;
    }
    toast.success(`Created ${kind}.`);
    await loadAll();
    return true;
  };

  const handleUserToggle = async (
    userId: string,
    patch: { is_active?: boolean; can_approve?: boolean }
  ) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId, ...patch }),
    });
    if (res.ok) {
      toast.success("User permissions updated.");
      await loadAll();
    }
  };

  const handleReportStatus = async (
    id: string,
    status: "in_review" | "resolved" | "dismissed"
  ) => {
    const res = await fetch("/api/admin/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, resolution_note: `Marked ${status} by ${admin.email}` }),
    });
    if (res.ok) {
      toast.success(`Report marked ${status}.`);
      await loadAll();
    }
  };

  const visibleQuestions = questionsList.filter((item) => {
    const matchesQ =
      !qFilter.trim() ||
      item.question.title.toLowerCase().includes(qFilter.toLowerCase()) ||
      (item.subject?.title || "").toLowerCase().includes(qFilter.toLowerCase());
    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ARCHIVED"
        ? Boolean(item.question.is_archived)
        : !item.question.is_archived && item.question.verification_status === statusFilter);
    return matchesQ && matchesStatus;
  });

  return (
    <PortalShell
      title="ExamEase Admin Control Panel"
      subtitle={`Server-verified Administrator: ${admin.email} • Full content, hierarchy, user RBAC & analytics governance`}
    >
      {/* Admin Tab Bar */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: "overview", label: "Overview & Analytics" },
          { id: "questions", label: `Questions & Publishing (${questionsList.length})` },
          { id: "hierarchy", label: "Academic Hierarchy" },
          { id: "users", label: `Users & Reviewers (${users.length})` },
          { id: "reports", label: `Reports (${reports.filter((r) => r.status === "open").length} open)` },
          { id: "logs", label: "Audit Logs" },
        ].map((t) => (
          <Button
            key={t.id}
            size="sm"
            variant={tab === t.id ? "default" : "outline"}
            onClick={() => setTab(t.id as typeof tab)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {/* OVERVIEW & ANALYTICS */}
      {tab === "overview" && stats && (
        <div className="space-y-6">
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
            {[
              { label: "Students", val: stats.total_students },
              { label: "Teachers", val: stats.total_teachers },
              { label: "Universities & Boards", val: stats.total_universities + stats.total_boards },
              { label: "Subjects / Chapters", val: `${stats.total_subjects} / ${stats.total_chapters}` },
              { label: "Published Questions", val: `${stats.published_questions}/${stats.total_questions}` },
              { label: "Teacher Reviewed", val: stats.verified_questions },
              { label: "Pending Approvals", val: stats.pending_approvals },
              { label: "Open Reports", val: stats.open_reports },
              { label: "Diagrams", val: stats.total_diagrams },
              { label: "PDF Downloads", val: analytics?.downloadCount ?? 0 },
            ].map((kpi) => (
              <Card key={kpi.label}>
                <CardContent className="p-4">
                  <div className="text-xs text-slate-500">{kpi.label}</div>
                  <div className="mt-1 text-2xl font-extrabold text-[#0f2942] dark:text-blue-400">
                    {kpi.val}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {analytics && (
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Questions by Marks Category</CardTitle>
                </CardHeader>
                <CardContent className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.marksDistribution}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="name" fontSize={12} />
                      <YAxis allowDecimals={false} fontSize={12} />
                      <RechartsTooltip />
                      <Bar dataKey="count" fill="#1d4ed8" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Questions by Subject</CardTitle>
                </CardHeader>
                <CardContent className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.subjectDistribution}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="name" fontSize={11} />
                      <YAxis allowDecimals={false} fontSize={12} />
                      <RechartsTooltip />
                      <Bar dataKey="questions" fill="#0f2942" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          )}

          {analytics && (
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Most Searched Topics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  {analytics.topSearchTerms.map((t) => (
                    <div key={t.query} className="flex justify-between border-b border-slate-100 dark:border-slate-800 pb-1">
                      <span>{t.query}</span>
                      <Badge variant="default">{t.count}</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Zero-Result Search Terms (Content Gaps)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  {analytics.zeroResultSearches.length === 0 ? (
                    <p className="text-xs text-slate-500">No zero-result searches logged.</p>
                  ) : (
                    analytics.zeroResultSearches.map((s) => (
                      <div key={s.id} className="flex justify-between border-b border-slate-100 dark:border-slate-800 pb-1">
                        <span className="text-amber-700 dark:text-amber-400 font-medium">{s.query}</span>
                        <span className="text-xs text-slate-400">{formatDate(s.created_at)}</span>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* QUESTIONS & PUBLISHING */}
      {tab === "questions" && (
        <div className="space-y-6">
          {/* Toolbar + Bulk Export */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <Input
                placeholder="Filter questions..."
                value={qFilter}
                onChange={(e) => setQFilter(e.target.value)}
                className="w-60"
              />
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-44"
              >
                <option value="ALL">All Statuses</option>
                <option value="PUBLISHED">Published</option>
                <option value="APPROVED">Approved (Ready to Publish)</option>
                <option value="SUBMITTED">Submitted</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="DRAFT">Draft</option>
                <option value="REJECTED">Rejected</option>
                <option value="ARCHIVED">Archived</option>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button asChild size="sm" variant="outline">
                <a href="/api/admin/import-export?format=csv">
                  <Download className="h-3.5 w-3.5" /> Export CSV
                </a>
              </Button>
              <Button asChild size="sm" variant="outline">
                <a href="/api/admin/import-export?format=json" target="_blank" rel="noreferrer">
                  <Download className="h-3.5 w-3.5" /> Export JSON
                </a>
              </Button>
            </div>
          </div>

          {/* Question List */}
          <div className="space-y-2.5">
            {visibleQuestions.map(({ question, subject, chapter }) => (
              <Card key={question.id}>
                <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="navy">{question.marks}M</Badge>
                      <Badge variant="outline">{subject?.title}</Badge>
                      <Badge
                        variant={
                          question.verification_status === "PUBLISHED"
                            ? "success"
                            : question.verification_status === "APPROVED"
                            ? "default"
                            : question.verification_status === "REJECTED"
                            ? "destructive"
                            : "warning"
                        }
                      >
                        {question.verification_status}
                      </Badge>
                      {question.is_teacher_verified && (
                        <Badge variant="success">
                          <ShieldCheck className="h-3 w-3" /> Teacher Reviewed
                        </Badge>
                      )}
                      {question.is_archived && <Badge variant="destructive">Archived</Badge>}
                    </div>
                    <div className="font-bold text-sm text-slate-900 dark:text-white">
                      {question.question_number}: {question.title}
                    </div>
                    <div className="text-xs text-slate-500">{chapter?.title}</div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 shrink-0">
                    {question.verification_status !== "PUBLISHED" && !question.is_archived && (
                      <Button
                        size="sm"
                        variant="accent"
                        onClick={() => handleQuestionAction(question.id, "publish")}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Publish
                      </Button>
                    )}
                    {question.verification_status === "PUBLISHED" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleQuestionAction(question.id, "unpublish")}
                      >
                        Unpublish
                      </Button>
                    )}
                    {!question.is_archived ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleQuestionAction(question.id, "archive")}
                      >
                        <Archive className="h-3.5 w-3.5" /> Archive
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleQuestionAction(question.id, "restore")}
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Restore
                      </Button>
                    )}
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-red-600"
                      aria-label="Delete question"
                      onClick={() => handleDeleteQuestion(question.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Create Question & Bulk JSON Import */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FilePlus2 className="h-4 w-4 text-blue-600" /> Admin Quick Question Editor
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <Select
                    value={qSubId}
                    onChange={(e) => {
                      const nextSub = e.target.value;
                      setQSubId(nextSub);
                      const firstCh = chapters.find((c) => c.subject_id === nextSub);
                      if (firstCh) setQChapId(firstCh.id);
                    }}
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </Select>
                  <Select value={qChapId} onChange={(e) => setQChapId(e.target.value)}>
                    {chapters
                      .filter((c) => c.subject_id === qSubId)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                  </Select>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <Input
                    className="sm:col-span-2"
                    placeholder="Question title..."
                    value={qTitle}
                    onChange={(e) => setQTitle(e.target.value)}
                  />
                  <Select value={String(qMarks)} onChange={(e) => setQMarks(Number(e.target.value))}>
                    {[1, 2, 3, 4, 5, 6, 8, 10].map((m) => (
                      <option key={m} value={m}>
                        {m} Marks
                      </option>
                    ))}
                  </Select>
                </div>
                <Textarea
                  placeholder="Full question prompt..."
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                />
                <Textarea
                  placeholder="Model answer definition / explanation..."
                  value={qDef}
                  onChange={(e) => setQDef(e.target.value)}
                />
                <Input
                  placeholder="Keywords (comma-separated)"
                  value={qKeywords}
                  onChange={(e) => setQKeywords(e.target.value)}
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    type="button"
                    onClick={() => handleAdminCreateQuestion(false)}
                  >
                    Save Draft
                  </Button>
                  <Button
                    size="sm"
                    type="button"
                    onClick={() => handleAdminCreateQuestion(true)}
                  >
                    Publish Question
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Upload className="h-4 w-4 text-blue-600" /> Bulk Import (JSON with Duplicate Detection)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleBulkImport} className="space-y-3">
                  <Textarea
                    rows={7}
                    placeholder={`[{"subject_id":"${qSubId}","chapter_id":"${qChapId}","title":"Define Stress","question_text":"Define engineering stress and its SI unit.","marks":2,"definition":"Stress is internal resisting force per unit cross-sectional area."}]`}
                    value={bulkJson}
                    onChange={(e) => setBulkJson(e.target.value)}
                  />
                  <Button type="submit" size="sm">
                    Import Questions JSON
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* HIERARCHY & ANNOUNCEMENTS */}
      {tab === "hierarchy" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Add University</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input
                  placeholder="University name..."
                  value={newUniName}
                  onChange={(e) => setNewUniName(e.target.value)}
                />
                <Input
                  className="w-28"
                  placeholder="Short"
                  value={newUniShort}
                  onChange={(e) => setNewUniShort(e.target.value)}
                />
                <Button
                  size="sm"
                  onClick={async () => {
                    if (
                      await handleHierarchyCreate("university", {
                        name: newUniName,
                        short_name: newUniShort,
                      })
                    ) {
                      setNewUniName("");
                      setNewUniShort("");
                    }
                  }}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="text-xs text-slate-500 space-y-1">
                {universities.map((u) => (
                  <div key={u.id}>
                    • {u.name} ({u.short_name}) — {u.is_active ? "Active" : "Archived"}
                  </div>
                ))}
                {boards.map((b) => (
                  <div key={b.id}>
                    • {b.name} ({b.short_name}) — Board
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Add Subject &amp; Chapter</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Subject title..."
                  value={newSubTitle}
                  onChange={(e) => setNewSubTitle(e.target.value)}
                />
                <Input
                  className="w-28"
                  placeholder="Code"
                  value={newSubCode}
                  onChange={(e) => setNewSubCode(e.target.value)}
                />
                <Button
                  size="sm"
                  onClick={async () => {
                    if (
                      await handleHierarchyCreate("subject", {
                        title: newSubTitle,
                        code: newSubCode,
                      })
                    ) {
                      setNewSubTitle("");
                      setNewSubCode("");
                    }
                  }}
                >
                  Add Subject
                </Button>
              </div>

              <div className="flex gap-2">
                <Select value={newChapSubId} onChange={(e) => setNewChapSubId(e.target.value)}>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </Select>
                <Input
                  placeholder="New chapter title..."
                  value={newChapTitle}
                  onChange={(e) => setNewChapTitle(e.target.value)}
                />
                <Button
                  size="sm"
                  onClick={async () => {
                    if (
                      await handleHierarchyCreate("chapter", {
                        title: newChapTitle,
                        subject_id: newChapSubId,
                      })
                    ) {
                      setNewChapTitle("");
                    }
                  }}
                >
                  Add Chapter
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Broadcast Announcement (In-App Notification)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <Input
                  placeholder="Announcement title..."
                  value={newAnnTitle}
                  onChange={(e) => setNewAnnTitle(e.target.value)}
                />
                <Input
                  className="sm:col-span-2"
                  placeholder="Announcement message..."
                  value={newAnnMsg}
                  onChange={(e) => setNewAnnMsg(e.target.value)}
                />
              </div>
              <Button
                size="sm"
                onClick={async () => {
                  if (
                    await handleHierarchyCreate("announcement", {
                      title: newAnnTitle,
                      message: newAnnMsg,
                      audience: "all",
                    })
                  ) {
                    setNewAnnTitle("");
                    setNewAnnMsg("");
                  }
                }}
              >
                Publish Announcement
              </Button>
              <div className="space-y-1.5 pt-2">
                {announcements.map((a) => (
                  <div key={a.id} className="text-xs border-b border-slate-100 dark:border-slate-800 pb-1">
                    <strong>{a.title}:</strong> {a.message}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* USERS & PERMISSIONS */}
      {tab === "users" && (
        <div className="space-y-3">
          {users.map((u) => (
            <Card key={u.id}>
              <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">
                      {u.full_name}
                    </span>
                    <Badge variant="navy" className="uppercase">
                      {u.role}
                    </Badge>
                    <Badge variant={u.is_active ? "success" : "destructive"}>
                      {u.is_active ? "Active" : "Disabled"}
                    </Badge>
                    {u.teacherProfile?.can_approve && (
                      <Badge variant="default">Authorized Reviewer</Badge>
                    )}
                  </div>
                  <div className="text-xs text-slate-500">{u.email}</div>
                </div>
                <div className="flex gap-2">
                  {u.role === "teacher" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        handleUserToggle(u.id, {
                          can_approve: !u.teacherProfile?.can_approve,
                        })
                      }
                    >
                      {u.teacherProfile?.can_approve ? "Revoke Approval Rights" : "Grant Reviewer Rights"}
                    </Button>
                  )}
                  {u.id !== admin.id && (
                    <Button
                      size="sm"
                      variant={u.is_active ? "destructive" : "default"}
                      onClick={() => handleUserToggle(u.id, { is_active: !u.is_active })}
                    >
                      {u.is_active ? "Deactivate" : "Activate"}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* CONTENT REPORTS */}
      {tab === "reports" && (
        <div className="space-y-3">
          {reports.map((rep) => (
            <Card key={rep.id}>
              <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant={rep.status === "resolved" ? "success" : "warning"}>
                      {rep.status.toUpperCase()}
                    </Badge>
                    <Badge variant="outline">{rep.reason}</Badge>
                    <span className="text-xs text-slate-500">{formatDate(rep.created_at)}</span>
                  </div>
                  <div className="font-bold text-sm">{rep.questionTitle}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{rep.details}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleReportStatus(rep.id, "in_review")}
                  >
                    In Review
                  </Button>
                  <Button
                    size="sm"
                    variant="default"
                    onClick={() => handleReportStatus(rep.id, "resolved")}
                  >
                    Resolve
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleReportStatus(rep.id, "dismissed")}
                  >
                    Dismiss
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* AUDIT LOGS */}
      {tab === "logs" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Platform Audit Trail</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-700 text-slate-500">
                <tr>
                  <th className="py-2 pr-4">Timestamp</th>
                  <th className="py-2 pr-4">Actor</th>
                  <th className="py-2 pr-4">Action</th>
                  <th className="py-2">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2 pr-4 whitespace-nowrap text-slate-500">
                      {formatDate(log.created_at)}
                    </td>
                    <td className="py-2 pr-4 font-semibold">
                      {log.actor_email} ({log.actor_role})
                    </td>
                    <td className="py-2 pr-4 font-mono text-blue-700 dark:text-blue-400">
                      {log.action}
                    </td>
                    <td className="py-2 text-slate-600 dark:text-slate-300">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </PortalShell>
  );
}
