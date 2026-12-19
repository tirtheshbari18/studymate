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
  Bell,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  Download,
  FilePlus2,
  Globe,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { formatDate } from "@/lib/utils";
import type {
  AcademicCalendarEvent,
  AdmissionEnquiry,
  AuditLog,
  Branch,
  Chapter,
  CollegeEvent,
  ContactMessage,
  ContentReport,
  Course,
  Department,
  FacultyRecord,
  FeedbackItem,
  GalleryItem,
  Notice,
  NoticeCategory,
  PlatformStats,
  Question,
  SearchLog,
  Semester,
  StudyMaterial,
  Subject,
  UserProfile,
  WebsiteSettings,
} from "@/types";

type AdminTab =
  | "overview"
  | "website"
  | "academics"
  | "content"
  | "users"
  | "notices_events"
  | "enquiries_feedback"
  | "logs";

export function AdminPanelClient({ admin }: { admin: UserProfile }) {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [sidebarSearch, setSidebarSearch] = useState("");

  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [analytics, setAnalytics] = useState<{
    marksDistribution: { name: string; count: number }[];
    subjectDistribution: { name: string; questions: number }[];
    zeroResultSearches: SearchLog[];
    topSearchTerms: { query: string; count: number }[];
    downloadCount: number;
  } | null>(null);

  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<AcademicCalendarEvent[]>([]);

  const [questionsList, setQuestionsList] = useState<
    Array<{ question: Question; subject: Subject | null; chapter: Chapter | null }>
  >([]);
  const [qFilter, setQFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [users, setUsers] = useState<Array<UserProfile & { facultyProfile: FacultyRecord | null }>>(
    []
  );
  const [facultyDir, setFacultyDir] = useState<FacultyRecord[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [events, setEvents] = useState<CollegeEvent[]>([]);
  const [galleries, setGalleries] = useState<GalleryItem[]>([]);
  const [enquiries, setEnquiries] = useState<AdmissionEnquiry[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);
  const [reports, setReports] = useState<Array<ContentReport & { questionTitle: string }>>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Quick Academic Creation States
  const [newDeptName, setNewDeptName] = useState("");
  const [newDeptShort, setNewDeptShort] = useState("");
  const [newCourseName, setNewCourseName] = useState("");
  const [newSubTitle, setNewSubTitle] = useState("");
  const [newSubCode, setNewSubCode] = useState("");
  const [newSubDeptId, setNewSubDeptId] = useState("");
  const [newChapTitle, setNewChapTitle] = useState("");
  const [newChapSubId, setNewChapSubId] = useState("");
  const [newCalTitle, setNewCalTitle] = useState("");
  const [newCalDate, setNewCalDate] = useState("2027-02-01");

  // Question & Material Forms
  const [qSubId, setQSubId] = useState("");
  const [qChapId, setQChapId] = useState("");
  const [qTitle, setQTitle] = useState("");
  const [qText, setQText] = useState("");
  const [qMarks, setQMarks] = useState(5);
  const [qDef, setQDef] = useState("");
  const [bulkJson, setBulkJson] = useState("");

  const [matTitle, setMatTitle] = useState("");
  const [matType, setMatType] = useState("syllabus_pdf");
  const [matFile, setMatFile] = useState<File | null>(null);
  const [matUrl, setMatUrl] = useState("");

  // Faculty Directory Create
  const [facName, setFacName] = useState("");
  const [facDesig, setFacDesig] = useState("Assistant Professor (Placeholder)");
  const [facDeptId, setFacDeptId] = useState("");
  const [facEmail, setFacEmail] = useState("");

  // Notice & Event Forms
  const [notTitle, setNotTitle] = useState("");
  const [notContent, setNotContent] = useState("");
  const [notCat, setNotCat] = useState<NoticeCategory>("general");
  const [notImportant, setNotImportant] = useState(false);

  const [evTitle, setEvTitle] = useState("");
  const [evDate, setEvDate] = useState("2027-03-10");
  const [evLocation, setEvLocation] = useState("College Auditorium (Placeholder)");
  const [evDesc, setEvDesc] = useState("");

  const [galTitle, setGalTitle] = useState("");
  const [galUrl, setGalUrl] = useState("/images/campus-hero.svg");

  const loadAll = async () => {
    const [ovRes, siteRes, qRes, hRes, uRes, fRes, mRes, evRes, rRes] = await Promise.all([
      fetch("/api/admin/overview", { cache: "no-store" }),
      fetch("/api/site-settings", { cache: "no-store" }),
      fetch("/api/admin/questions", { cache: "no-store" }),
      fetch("/api/admin/hierarchy", { cache: "no-store" }),
      fetch("/api/admin/users", { cache: "no-store" }),
      fetch("/api/faculty", { cache: "no-store" }),
      fetch("/api/materials", { cache: "no-store" }),
      fetch("/api/events", { cache: "no-store" }),
      fetch("/api/admin/reports", { cache: "no-store" }),
    ]);

    if (ovRes.ok) {
      const ov = await ovRes.json();
      setStats(ov.stats);
      setAnalytics(ov.analytics);
      setAuditLogs(ov.recentAuditLogs || []);
      setNotices(ov.notices || []);
      setEnquiries(ov.enquiries || []);
      setContactMessages(ov.contactMessages || []);
      setFeedbackList(ov.feedback || []);
    }
    if (siteRes.ok) setSettings((await siteRes.json()).settings || null);
    if (qRes.ok) setQuestionsList((await qRes.json()).items || []);
    if (hRes.ok) {
      const h = await hRes.json();
      setDepartments(h.departments || []);
      setCourses(h.courses || []);
      setBranches(h.branches || []);
      setSemesters(h.semesters || []);
      setSubjects(h.subjects || []);
      setChapters(h.chapters || []);
      setCalendarEvents(h.calendar_events || []);
      if (h.departments?.[0]) {
        setNewSubDeptId((prev) => prev || h.departments[0].id);
        setFacDeptId((prev) => prev || h.departments[0].id);
      }
      if (h.subjects?.[0]) {
        const firstSub = h.subjects[0].id;
        setQSubId((prev) => prev || firstSub);
        setNewChapSubId((prev) => prev || firstSub);
        const firstCh = (h.chapters || []).find((c: Chapter) => c.subject_id === firstSub);
        if (firstCh) setQChapId((prev) => prev || firstCh.id);
      }
    }
    if (uRes.ok) setUsers((await uRes.json()).users || []);
    if (fRes.ok) setFacultyDir((await fRes.json()).faculty || []);
    if (mRes.ok) setMaterials((await mRes.json()).materials || []);
    if (evRes.ok) {
      const ev = await evRes.json();
      setEvents(ev.events || []);
      setGalleries(ev.galleries || []);
    }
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

  const handleSaveWebsiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch("/api/site-settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      toast.success("Website content & settings saved live!");
      loadAll();
    } else {
      toast.error("Failed to save website settings.");
    }
  };

  const handleLogoUpload = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", "asset");
    fd.append("title", "College Logo");
    const res = await fetch("/api/uploads", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Logo upload failed.");
      return;
    }
    if (settings && data.url) {
      setSettings({ ...settings, logo_url: data.url });
      toast.success("Logo uploaded! Click 'Save Website Settings' to publish.");
    }
  };

  const handleHierarchyCreate = async (kind: string, payload: Record<string, unknown>) => {
    const res = await fetch("/api/admin/hierarchy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, ...payload }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Create action failed.");
      return;
    }
    toast.success(`Created ${kind} successfully.`);
    loadAll();
  };

  const handleHierarchyArchive = async (kind: string, id: string) => {
    const res = await fetch(
      `/api/admin/hierarchy?kind=${encodeURIComponent(kind)}&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      toast.success(`Archived ${kind}.`);
      loadAll();
    }
  };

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
      loadAll();
    } else {
      toast.error("Action failed.");
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    const res = await fetch(`/api/admin/questions?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Question deleted.");
      loadAll();
    }
  };

  const handleAdminCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject_id: qSubId,
        chapter_id: qChapId,
        question_number: "Q.New",
        title: qTitle,
        question_text: qText,
        marks: Number(qMarks),
        difficulty: "medium",
        definition: qDef,
        keywords: qTitle.split(" ").slice(0, 3),
        publish_immediately: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Could not create question.");
      return;
    }
    toast.success("Question published.");
    setQTitle("");
    setQText("");
    setQDef("");
    loadAll();
  };

  const handleBulkImport = async () => {
    try {
      const parsed = JSON.parse(bulkJson);
      const items = Array.isArray(parsed) ? parsed : parsed.items;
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
      toast.success(`Imported ${data.imported} questions (${data.skippedDuplicates} duplicates skipped).`);
      setBulkJson("");
      loadAll();
    } catch {
      toast.error("Invalid JSON format.");
    }
  };

  const handleUploadMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (matFile) {
      const fd = new FormData();
      fd.append("file", matFile);
      fd.append("kind", "material");
      fd.append("title", matTitle);
      fd.append("material_type", matType);
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      if (res.ok) {
        toast.success("PDF material uploaded!");
        setMatTitle("");
        setMatFile(null);
        loadAll();
      } else {
        toast.error((await res.json()).error || "Upload failed.");
      }
    } else {
      const res = await fetch("/api/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: matTitle,
          material_type: matType,
          file_url: matUrl || "/api/pdf?type=calendar",
          file_format: "PDF",
        }),
      });
      if (res.ok) {
        toast.success("Study material saved!");
        setMatTitle("");
        setMatUrl("");
        loadAll();
      }
    }
  };

  const handleToggleUser = async (userId: string, patch: Record<string, unknown>) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId, ...patch }),
    });
    if (res.ok) {
      toast.success("User permissions/status updated.");
      loadAll();
    } else {
      toast.error((await res.json()).error || "Update failed.");
    }
  };

  const handleCreateFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/faculty", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        display_name: facName,
        designation: facDesig,
        department_id: facDeptId,
        email: facEmail,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Failed to add faculty profile.");
      return;
    }
    toast.success("Faculty directory entry added.");
    setFacName("");
    setFacEmail("");
    loadAll();
  };

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/notices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: notTitle,
        content: notContent,
        category: notCat,
        is_important: notImportant,
      }),
    });
    if (res.ok) {
      toast.success("Notice published.");
      setNotTitle("");
      setNotContent("");
      loadAll();
    } else {
      toast.error((await res.json()).error || "Failed to publish notice.");
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: evTitle,
        category: "workshop",
        event_date: evDate,
        location: evLocation,
        description: evDesc,
      }),
    });
    if (res.ok) {
      toast.success("Event added.");
      setEvTitle("");
      setEvDesc("");
      loadAll();
    }
  };

  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "gallery", title: galTitle, url: galUrl }),
    });
    if (res.ok) {
      toast.success("Gallery item added.");
      setGalTitle("");
      loadAll();
    }
  };

  const handleEnquiryStatus = async (id: string, status: string) => {
    const res = await fetch("/api/admissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      toast.success(`Enquiry marked ${status}.`);
      loadAll();
    }
  };

  const handleFeedbackStatus = async (id: string, status: string) => {
    const res = await fetch("/api/feedback", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      toast.success(`Feedback marked ${status}.`);
      loadAll();
    }
  };

  const handleReportStatus = async (id: string, status: "resolved" | "dismissed") => {
    const res = await fetch("/api/admin/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      toast.success(`Report marked ${status}.`);
      loadAll();
    }
  };

  const filteredQuestions = questionsList.filter((item) => {
    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ARCHIVED"
        ? item.question.is_archived
        : !item.question.is_archived && item.question.verification_status === statusFilter);
    const q = qFilter.trim().toLowerCase();
    const matchesText =
      !q ||
      item.question.title.toLowerCase().includes(q) ||
      (item.subject?.title || "").toLowerCase().includes(q);
    return matchesStatus && matchesText;
  });

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ElementType }> = [
    { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
    { id: "website", label: "Website CMS & Info", icon: Globe },
    { id: "academics", label: "Departments & Academics", icon: GraduationCap },
    { id: "content", label: "Study Materials & Q-Bank", icon: BookOpen },
    { id: "users", label: "Students & Faculty", icon: Users },
    { id: "notices_events", label: "Notices, Events & Gallery", icon: Bell },
    { id: "enquiries_feedback", label: "Admissions & Feedback", icon: MessageSquare },
    { id: "logs", label: "Audit Logs", icon: ShieldCheck },
  ];

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col md:flex-row gap-6 px-4 py-6 sm:px-6">
      {/* Clean Admin Sidebar */}
      <aside className="md:w-64 shrink-0 space-y-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b2f] p-3 shadow-sm space-y-3 md:sticky md:top-28">
          <div className="px-2">
            <Badge variant="gold">Administration Console</Badge>
            <div className="mt-1.5 text-sm font-extrabold text-[#0b1f3a] dark:text-white">
              Kasturi College of Engineering
            </div>
            <div className="text-[11px] text-slate-500 truncate">{admin.email}</div>
          </div>
          <Input
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            placeholder="Filter admin sections..."
            className="h-8 text-xs"
          />
          <nav aria-label="Admin Sidebar" className="space-y-1">
            {navItems
              .filter((n) => n.label.toLowerCase().includes(sidebarSearch.toLowerCase()))
              .map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                      tab === item.id
                        ? "bg-[#0b1f3a] text-[#e5be67] dark:bg-blue-600 dark:text-white"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
          </nav>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="min-w-0 flex-1 space-y-6">
        {/* 1. OVERVIEW */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div>
              <h1 className="font-serif-display text-2xl font-bold text-[#0b1f3a] dark:text-white sm:text-3xl">
                Administration Dashboard Overview
              </h1>
              <p className="text-xs text-slate-500">
                Live server-enforced institutional metrics, content governance, and analytics.
              </p>
            </div>

            {stats && (
              <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
                {[
                  { label: "Total Students", value: stats.total_students },
                  { label: "Total Faculty", value: stats.total_faculty },
                  { label: "Courses", value: stats.total_courses },
                  { label: "Departments", value: stats.total_departments },
                  { label: "Study Materials", value: stats.total_materials },
                  { label: "Active Notices", value: stats.total_notices },
                  { label: "Admissions Enquiries", value: stats.total_enquiries },
                  { label: "Pending Approvals", value: stats.pending_approvals },
                ].map((m) => (
                  <Card key={m.label}>
                    <CardContent className="p-4">
                      <div className="text-xs text-slate-500">{m.label}</div>
                      <div className="mt-1 text-2xl font-extrabold text-[#0b1f3a] dark:text-[#e5be67]">
                        {m.value}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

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
                        <Bar dataKey="count" fill="#0b1f3a" radius={[6, 6, 0, 0]} />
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
                        <Bar dataKey="questions" fill="#c89b3c" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recent Platform Activities (Audit Stream)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {auditLogs.slice(0, 6).map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 dark:border-slate-800 px-3 py-2 text-xs"
                  >
                    <div>
                      <Badge variant="outline" className="mr-2">
                        {log.action}
                      </Badge>
                      <span className="font-semibold">{log.details}</span>
                    </div>
                    <span className="text-slate-500">
                      {log.actor_email} • {formatDate(log.created_at)}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {/* 2. WEBSITE MANAGEMENT (CMS) */}
        {tab === "website" && settings && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Website Management — Kasturi College of Engineering CMS
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveWebsiteSettings} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">College Name</label>
                    <Input
                      value={settings.college_name}
                      onChange={(e) => setSettings({ ...settings, college_name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Upload Custom Logo (Optional)</label>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={(e) => e.target.files?.[0] && handleLogoUpload(e.target.files[0])}
                      className="block w-full text-xs pt-1.5"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold">Homepage Hero Heading</label>
                  <Input
                    value={settings.hero_heading}
                    onChange={(e) => setSettings({ ...settings, hero_heading: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Homepage Hero Subheading</label>
                  <Textarea
                    value={settings.hero_subheading}
                    onChange={(e) => setSettings({ ...settings, hero_subheading: e.target.value })}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Affiliation Status (Placeholder)</label>
                    <Input
                      value={settings.affiliation_status}
                      onChange={(e) =>
                        setSettings({ ...settings, affiliation_status: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Accreditation Status (Placeholder)</label>
                    <Input
                      value={settings.accreditation_status}
                      onChange={(e) =>
                        setSettings({ ...settings, accreditation_status: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold">About Overview</label>
                  <Textarea
                    value={settings.about_intro}
                    onChange={(e) => setSettings({ ...settings, about_intro: e.target.value })}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Vision</label>
                    <Textarea
                      value={settings.vision}
                      onChange={(e) => setSettings({ ...settings, vision: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Mission</label>
                    <Textarea
                      value={settings.mission}
                      onChange={(e) => setSettings({ ...settings, mission: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Principal Name (Placeholder)</label>
                    <Input
                      value={settings.principal_name}
                      onChange={(e) => setSettings({ ...settings, principal_name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Principal Message</label>
                    <Textarea
                      value={settings.principal_message}
                      onChange={(e) =>
                        setSettings({ ...settings, principal_message: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Contact Address</label>
                    <Input
                      value={settings.contact_address}
                      onChange={(e) =>
                        setSettings({ ...settings, contact_address: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Contact Phone</label>
                    <Input
                      value={settings.contact_phone}
                      onChange={(e) => setSettings({ ...settings, contact_phone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Contact Email</label>
                    <Input
                      value={settings.contact_email}
                      onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold">Footer Disclaimer</label>
                  <Input
                    value={settings.footer_disclaimer}
                    onChange={(e) =>
                      setSettings({ ...settings, footer_disclaimer: e.target.value })
                    }
                  />
                </div>

                <Button type="submit">Save Website Settings</Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* 3. ACADEMIC MANAGEMENT */}
        {tab === "academics" && (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Add Department</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  <Input
                    placeholder="Department Name (e.g., Information Technology)"
                    value={newDeptName}
                    onChange={(e) => setNewDeptName(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Input
                      placeholder="Short Code (IT)"
                      value={newDeptShort}
                      onChange={(e) => setNewDeptShort(e.target.value)}
                    />
                    <Button
                      size="sm"
                      onClick={() => {
                        handleHierarchyCreate("department", {
                          name: newDeptName,
                          short_name: newDeptShort,
                        });
                        setNewDeptName("");
                        setNewDeptShort("");
                      }}
                    >
                      <Plus className="h-4 w-4" /> Add
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Add Course / Program</CardTitle>
                </CardHeader>
                <CardContent className="flex gap-2">
                  <Input
                    placeholder="Course Name (e.g., M.Tech Structural Engg)"
                    value={newCourseName}
                    onChange={(e) => setNewCourseName(e.target.value)}
                  />
                  <Button
                    size="sm"
                    onClick={() => {
                      handleHierarchyCreate("course", { name: newCourseName });
                      setNewCourseName("");
                    }}
                  >
                    <Plus className="h-4 w-4" /> Add
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Add Subject</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Select value={newSubDeptId} onChange={(e) => setNewSubDeptId(e.target.value)}>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </Select>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Subject Title"
                      value={newSubTitle}
                      onChange={(e) => setNewSubTitle(e.target.value)}
                    />
                    <Input
                      placeholder="Code"
                      value={newSubCode}
                      onChange={(e) => setNewSubCode(e.target.value)}
                      className="w-28"
                    />
                    <Button
                      size="sm"
                      onClick={() => {
                        handleHierarchyCreate("subject", {
                          title: newSubTitle,
                          code: newSubCode,
                          department_id: newSubDeptId,
                          semester_id: semesters[0]?.id || "sem-1",
                        });
                        setNewSubTitle("");
                        setNewSubCode("");
                      }}
                    >
                      Add
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Add Chapter / Academic Calendar</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex gap-2">
                    <Select value={newChapSubId} onChange={(e) => setNewChapSubId(e.target.value)}>
                      {subjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title}
                        </option>
                      ))}
                    </Select>
                    <Input
                      placeholder="New chapter title"
                      value={newChapTitle}
                      onChange={(e) => setNewChapTitle(e.target.value)}
                    />
                    <Button
                      size="sm"
                      onClick={() => {
                        handleHierarchyCreate("chapter", {
                          title: newChapTitle,
                          subject_id: newChapSubId,
                        });
                        setNewChapTitle("");
                      }}
                    >
                      Add
                    </Button>
                  </div>
                  <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <Input
                      placeholder="Calendar Event Title"
                      value={newCalTitle}
                      onChange={(e) => setNewCalTitle(e.target.value)}
                    />
                    <Input
                      type="date"
                      value={newCalDate}
                      onChange={(e) => setNewCalDate(e.target.value)}
                      className="w-40"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        handleHierarchyCreate("calendar", {
                          title: newCalTitle,
                          start_date: newCalDate,
                        });
                        setNewCalTitle("");
                      }}
                    >
                      <Calendar className="h-3.5 w-3.5" /> Add
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Active Departments & Calendar Overview */}
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Departments ({departments.filter((d) => d.is_active).length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {departments.map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2"
                    >
                      <span className={!d.is_active ? "line-through text-slate-400" : "font-semibold"}>
                        <Building2 className="inline h-3.5 w-3.5 mr-1 text-[#c89b3c]" />
                        {d.name}
                      </span>
                      {d.is_active && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleHierarchyArchive("department", d.id)}
                        >
                          Archive
                        </Button>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Academic Calendar Events ({calendarEvents.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {calendarEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2"
                    >
                      <div>
                        <div className="font-semibold">{ev.title}</div>
                        <div className="text-slate-500">{ev.start_date}</div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleHierarchyArchive("calendar", ev.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                  <div className="text-[11px] text-slate-500 pt-1">
                    Hierarchy Counts: {courses.length} Courses • {branches.length} Branches •{" "}
                    {semesters.length} Semesters • {subjects.length} Subjects • {chapters.length} Chapters
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* 4. STUDY MATERIALS & QUESTION BANK */}
        {tab === "content" && (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Upload Study Material PDF */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Upload className="h-4 w-4 text-[#c89b3c]" /> Upload Study Material / PDF
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleUploadMaterial} className="space-y-3">
                    <Input
                      required
                      placeholder="Document title (e.g., Semester 2 Syllabus PDF)"
                      value={matTitle}
                      onChange={(e) => setMatTitle(e.target.value)}
                    />
                    <Select value={matType} onChange={(e) => setMatType(e.target.value)}>
                      <option value="syllabus_pdf">Syllabus PDF</option>
                      <option value="academic_calendar">Academic Calendar</option>
                      <option value="notes">Study Notes</option>
                      <option value="question_paper">Question Paper</option>
                      <option value="circular">Circular</option>
                      <option value="admission_document">Admission Document</option>
                    </Select>
                    <input
                      type="file"
                      accept="application/pdf,image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={(e) => setMatFile(e.target.files?.[0] || null)}
                      className="block w-full text-xs"
                    />
                    {!matFile && (
                      <Input
                        placeholder="Or URL (e.g. /api/pdf?type=calendar)"
                        value={matUrl}
                        onChange={(e) => setMatUrl(e.target.value)}
                      />
                    )}
                    <Button type="submit" size="sm">
                      Save Study Material
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Quick Publish Question */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <FilePlus2 className="h-4 w-4 text-[#c89b3c]" /> Quick Create &amp; Publish Question
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAdminCreateQuestion} className="space-y-2.5">
                    <div className="grid gap-2 sm:grid-cols-3">
                      <Select
                        value={qSubId}
                        onChange={(e) => {
                          setQSubId(e.target.value);
                          const ch = chapters.find((c) => c.subject_id === e.target.value);
                          setQChapId(ch?.id || "");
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
                              Ch {c.chapter_number}: {c.title}
                            </option>
                          ))}
                      </Select>
                      <Select value={String(qMarks)} onChange={(e) => setQMarks(Number(e.target.value))}>
                        {[2, 4, 5, 8, 10].map((m) => (
                          <option key={m} value={m}>
                            {m} Marks
                          </option>
                        ))}
                      </Select>
                    </div>
                    <Input
                      required
                      placeholder="Question title..."
                      value={qTitle}
                      onChange={(e) => setQTitle(e.target.value)}
                    />
                    <Input
                      required
                      placeholder="Full question prompt..."
                      value={qText}
                      onChange={(e) => setQText(e.target.value)}
                    />
                    <Textarea
                      required
                      placeholder="Core definition / answer summary..."
                      value={qDef}
                      onChange={(e) => setQDef(e.target.value)}
                    />
                    <Button type="submit" size="sm">
                      Create &amp; Publish Question
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Filter & Export Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  value={qFilter}
                  onChange={(e) => setQFilter(e.target.value)}
                  placeholder="Filter questions..."
                  className="w-56 h-9 text-xs"
                />
                <Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-44 h-9 text-xs"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="PUBLISHED">PUBLISHED</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="SUBMITTED">SUBMITTED</option>
                  <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                  <option value="DRAFT">DRAFT</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button asChild size="sm" variant="outline">
                  <a href="/api/admin/import-export?format=csv">
                    <Download className="h-3.5 w-3.5" /> Export CSV
                  </a>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <a href="/api/admin/import-export?format=json">
                    <Download className="h-3.5 w-3.5" /> Export JSON
                  </a>
                </Button>
              </div>
            </div>

            <div className="space-y-2.5">
              {filteredQuestions.map(({ question, subject }) => (
                <Card key={question.id}>
                  <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="navy">{question.marks}M</Badge>
                        <Badge
                          variant={
                            question.verification_status === "PUBLISHED"
                              ? "success"
                              : question.verification_status === "REJECTED"
                              ? "destructive"
                              : "warning"
                          }
                        >
                          {question.verification_status}
                        </Badge>
                        <span className="text-xs text-slate-500">{subject?.title}</span>
                      </div>
                      <div className="font-bold text-sm text-[#0b1f3a] dark:text-white truncate">
                        {question.title}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {question.verification_status !== "PUBLISHED" && !question.is_archived && (
                        <Button
                          size="sm"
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
                          <Archive className="h-3.5 w-3.5" />
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleQuestionAction(question.id, "restore")}
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteQuestion(question.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Bulk Question Import (JSON) &amp; Active Study Materials ({materials.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Textarea
                  value={bulkJson}
                  onChange={(e) => setBulkJson(e.target.value)}
                  placeholder='[{"subject_id":"sub-dbms","chapter_id":"ch-dbms-norm","title":"Define Candidate Key","marks":2,"definition":"Minimal superkey."}]'
                />
                <Button size="sm" variant="outline" onClick={handleBulkImport}>
                  <Upload className="h-3.5 w-3.5" /> Import JSON Questions
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* 5. STUDENT & FACULTY MANAGEMENT */}
        {tab === "users" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  User Accounts, Roles &amp; Faculty Permissions ({users.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {users.map((u) => (
                  <div
                    key={u.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-[#0b1f3a] dark:text-white">
                          {u.full_name}
                        </span>
                        <Badge variant={u.role === "admin" ? "gold" : "default"}>{u.role}</Badge>
                        {!u.is_active && <Badge variant="destructive">Inactive</Badge>}
                      </div>
                      <div className="text-xs text-slate-500">{u.email}</div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {(u.role === "faculty" || u.facultyProfile) && (
                        <>
                          <Button
                            size="sm"
                            variant={u.facultyProfile?.can_approve ? "default" : "outline"}
                            onClick={() =>
                              handleToggleUser(u.id, {
                                can_approve: !u.facultyProfile?.can_approve,
                              })
                            }
                          >
                            {u.facultyProfile?.can_approve ? "Can Approve ✓" : "Grant Approval"}
                          </Button>
                          <Button
                            size="sm"
                            variant={u.facultyProfile?.can_publish_notices ? "default" : "outline"}
                            onClick={() =>
                              handleToggleUser(u.id, {
                                can_publish_notices: !u.facultyProfile?.can_publish_notices,
                              })
                            }
                          >
                            {u.facultyProfile?.can_publish_notices
                              ? "Notice Auth ✓"
                              : "Grant Notice Auth"}
                          </Button>
                        </>
                      )}
                      {u.id !== admin.id && (
                        <Button
                          size="sm"
                          variant={u.is_active ? "destructive" : "outline"}
                          onClick={() => handleToggleUser(u.id, { is_active: !u.is_active })}
                        >
                          {u.is_active ? "Deactivate" : "Reactivate"}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Add Faculty Directory Placeholder ({facultyDir.length} Active)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateFaculty} className="grid gap-3 sm:grid-cols-2">
                  <Input
                    required
                    placeholder="Display Name / Placeholder"
                    value={facName}
                    onChange={(e) => setFacName(e.target.value)}
                  />
                  <Input
                    required
                    placeholder="Designation"
                    value={facDesig}
                    onChange={(e) => setFacDesig(e.target.value)}
                  />
                  <Select value={facDeptId} onChange={(e) => setFacDeptId(e.target.value)}>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </Select>
                  <Input
                    required
                    type="email"
                    placeholder="faculty@kasturicollege.demo"
                    value={facEmail}
                    onChange={(e) => setFacEmail(e.target.value)}
                  />
                  <Button type="submit" size="sm" className="w-fit">
                    Add Faculty Entry
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        )}

        {/* 6. NOTICES, EVENTS & GALLERIES */}
        {tab === "notices_events" && (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Publish Notice / Circular</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateNotice} className="space-y-3">
                    <Select
                      value={notCat}
                      onChange={(e) => setNotCat(e.target.value as NoticeCategory)}
                    >
                      <option value="general">General</option>
                      <option value="admissions">Admissions</option>
                      <option value="examinations">Examinations</option>
                      <option value="academics">Academics</option>
                      <option value="events">Events</option>
                      <option value="department">Department</option>
                    </Select>
                    <Input
                      required
                      placeholder="Notice title..."
                      value={notTitle}
                      onChange={(e) => setNotTitle(e.target.value)}
                    />
                    <Textarea
                      required
                      placeholder="Notice content..."
                      value={notContent}
                      onChange={(e) => setNotContent(e.target.value)}
                    />
                    <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notImportant}
                        onChange={(e) => setNotImportant(e.target.checked)}
                      />
                      Pin as Important Notice
                    </label>
                    <div>
                      <Button type="submit" size="sm">
                        Publish Notice
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Add Campus Event &amp; Gallery Item</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <form onSubmit={handleCreateEvent} className="space-y-2.5">
                    <Input
                      required
                      placeholder="Event title..."
                      value={evTitle}
                      onChange={(e) => setEvTitle(e.target.value)}
                    />
                    <div className="grid gap-2 grid-cols-2">
                      <Input type="date" value={evDate} onChange={(e) => setEvDate(e.target.value)} />
                      <Input
                        placeholder="Location"
                        value={evLocation}
                        onChange={(e) => setEvLocation(e.target.value)}
                      />
                    </div>
                    <Textarea
                      required
                      placeholder="Event description..."
                      value={evDesc}
                      onChange={(e) => setEvDesc(e.target.value)}
                    />
                    <Button type="submit" size="sm">
                      Add Campus Event
                    </Button>
                  </form>

                  <form
                    onSubmit={handleAddGallery}
                    className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3"
                  >
                    <div className="text-xs font-bold">Add Gallery Photo</div>
                    <div className="flex gap-2">
                      <Input
                        required
                        placeholder="Photo title"
                        value={galTitle}
                        onChange={(e) => setGalTitle(e.target.value)}
                      />
                      <Input
                        placeholder="Image URL"
                        value={galUrl}
                        onChange={(e) => setGalUrl(e.target.value)}
                      />
                      <Button type="submit" size="sm" variant="outline">
                        Add
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Active Notices ({notices.length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {notices.slice(0, 8).map((n) => (
                    <div
                      key={n.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2"
                    >
                      <span className="truncate font-semibold">{n.title}</span>
                      <Badge variant="outline" className="capitalize">
                        {n.category}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Events ({events.length}) &amp; Gallery ({galleries.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {events.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2"
                    >
                      <span className="font-semibold">{ev.title}</span>
                      <span className="text-slate-500">{ev.event_date}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* 7. ADMISSIONS ENQUIRIES, FEEDBACK, CONTACT MESSAGES & REPORTS */}
        {tab === "enquiries_feedback" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Admissions Enquiries ({enquiries.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {enquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-bold text-[#0b1f3a] dark:text-white">
                          {enq.student_name}
                        </span>{" "}
                        <span className="text-slate-500">
                          • {enq.email} • {enq.phone}
                        </span>
                      </div>
                      <Badge variant={enq.status === "closed" ? "success" : "gold"}>
                        {enq.status}
                      </Badge>
                    </div>
                    <div className="font-semibold text-blue-700 dark:text-[#e5be67]">
                      Course: {enq.course_interest}
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">{enq.message}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(["new", "contacted", "in_progress", "closed"] as const).map((st) => (
                        <Button
                          key={st}
                          size="sm"
                          variant={enq.status === st ? "default" : "outline"}
                          onClick={() => handleEnquiryStatus(enq.id, st)}
                        >
                          {st.replace("_", " ")}
                        </Button>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Student / Faculty / Visitor Feedback ({feedbackList.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5 text-xs">
                  {feedbackList.map((fb) => (
                    <div
                      key={fb.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <Badge variant="navy" className="capitalize">
                          {fb.submitter_role} • {fb.rating}/5
                        </Badge>
                        <Badge variant={fb.status === "resolved" ? "success" : "warning"}>
                          {fb.status}
                        </Badge>
                      </div>
                      <p>{fb.message}</p>
                      <div className="flex gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleFeedbackStatus(fb.id, "reviewed")}
                        >
                          Mark Reviewed
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleFeedbackStatus(fb.id, "resolved")}
                        >
                          Resolve
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Contact Messages ({contactMessages.length}) &amp; Reports ({reports.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5 text-xs">
                  {contactMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-1"
                    >
                      <div className="font-bold">
                        {msg.subject} ({msg.name})
                      </div>
                      <div className="text-slate-500">{msg.email}</div>
                      <p className="text-slate-600 dark:text-slate-300">{msg.message}</p>
                    </div>
                  ))}
                  {reports.map((rep) => (
                    <div
                      key={rep.id}
                      className="rounded-xl border border-amber-200 dark:border-amber-900 p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <Badge variant="warning">{rep.reason}</Badge>
                        <Badge variant={rep.status === "resolved" ? "success" : "outline"}>
                          {rep.status}
                        </Badge>
                      </div>
                      <div className="font-bold">{rep.questionTitle}</div>
                      <p>{rep.details}</p>
                      {rep.status !== "resolved" && (
                        <div className="flex gap-1.5">
                          <Button
                            size="sm"
                            onClick={() => handleReportStatus(rep.id, "resolved")}
                          >
                            Resolve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleReportStatus(rep.id, "dismissed")}
                          >
                            Dismiss
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* 8. AUDIT LOGS */}
        {tab === "logs" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Security &amp; Administration Audit Logs ({auditLogs.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Badge variant="navy">{log.action}</Badge>
                      <span className="font-bold text-[#0b1f3a] dark:text-white">
                        {log.entity_type}
                      </span>
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">{log.details}</div>
                  </div>
                  <div className="text-right text-[11px] text-slate-500">
                    <div>
                      {log.actor_email} ({log.actor_role})
                    </div>
                    <div>{formatDate(log.created_at)}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
