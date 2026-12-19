"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  FolderPlus,
  MessageSquare,
  NotebookPen,
  Search,
  Settings,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { PortalShell } from "@/components/layout/portal-sidebar";
import { useAppContext } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/state-blocks";
import { formatDate } from "@/lib/utils";
import type {
  Assignment,
  Chapter,
  Collection,
  Course,
  Department,
  DownloadLog,
  LanguageCode,
  Notice,
  NotificationItem,
  PersonalNote,
  QuestionWithDetails,
  RevisionTarget,
  Semester,
  StudentProgress,
  StudyHistory,
  Subject,
  TimetableEntry,
  UserProfile,
} from "@/types";

interface BookmarkItem {
  id: string;
  question_id: string;
  marked_for_revision: boolean;
  details: QuestionWithDetails;
}

interface CollectionWithItems extends Collection {
  items: QuestionWithDetails[];
}

export function StudentDashboardClient({
  user,
  departments,
  courses,
  semesters,
  subjects,
  chapters,
  assignments,
  timetable,
  notices,
}: {
  user: UserProfile;
  departments: Department[];
  courses: Course[];
  semesters: Semester[];
  subjects: Subject[];
  chapters: Chapter[];
  assignments: Assignment[];
  timetable: TimetableEntry[];
  notices: Notice[];
}) {
  const router = useRouter();
  const { setUser, setLanguage } = useAppContext();
  const [activeTab, setActiveTab] = useState<
    | "overview"
    | "bookmarks"
    | "collections"
    | "notes"
    | "planner"
    | "academics"
    | "feedback"
    | "settings"
  >("overview");

  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [collections, setCollections] = useState<CollectionWithItems[]>([]);
  const [notes, setNotes] = useState<PersonalNote[]>([]);
  const [progress, setProgress] = useState<StudentProgress[]>([]);
  const [history, setHistory] = useState<Array<StudyHistory & { details: QuestionWithDetails }>>(
    []
  );
  const [targets, setTargets] = useState<RevisionTarget[]>([]);
  const [downloads, setDownloads] = useState<DownloadLog[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  // Form states
  const [colName, setColName] = useState("");
  const [noteSubjectId, setNoteSubjectId] = useState(subjects[0]?.id || "");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [targetTitle, setTargetTitle] = useState("");
  const [targetSubjectId, setTargetSubjectId] = useState(subjects[0]?.id || "");
  const [targetDate, setTargetDate] = useState("2026-12-28");

  // Feedback form
  const [fbCategory, setFbCategory] = useState("Study Resources");
  const [fbSubjectId, setFbSubjectId] = useState(subjects[0]?.id || "");
  const [fbRating, setFbRating] = useState(5);
  const [fbMessage, setFbMessage] = useState("");

  // Settings form
  const [fullName, setFullName] = useState(user.full_name);
  const [deptId, setDeptId] = useState(user.department_id || "");
  const [courseId, setCourseId] = useState(user.course_id || "");
  const [semId, setSemId] = useState(user.semester_id || "");
  const [rollNumber, setRollNumber] = useState(user.roll_number || "");
  const [prefLang, setPrefLang] = useState<LanguageCode>(user.preferred_language);
  const [bio, setBio] = useState(user.bio || "");

  const loadAll = async () => {
    const [bRes, cRes, nRes, pRes, rRes, dRes, notRes] = await Promise.all([
      fetch("/api/student/bookmarks", { cache: "no-store" }),
      fetch("/api/student/collections", { cache: "no-store" }),
      fetch("/api/student/notes", { cache: "no-store" }),
      fetch("/api/student/progress", { cache: "no-store" }),
      fetch("/api/student/planner", { cache: "no-store" }),
      fetch("/api/downloads", { cache: "no-store" }),
      fetch("/api/notifications", { cache: "no-store" }),
    ]);

    if (bRes.ok) setBookmarks((await bRes.json()).bookmarks || []);
    if (cRes.ok) setCollections((await cRes.json()).collections || []);
    if (nRes.ok) setNotes((await nRes.json()).notes || []);
    if (pRes.ok) {
      const pData = await pRes.json();
      setProgress(pData.progress || []);
      setHistory(pData.history || []);
    }
    if (rRes.ok) setTargets((await rRes.json()).targets || []);
    if (dRes.ok) setDownloads((await dRes.json()).downloads || []);
    if (notRes.ok) setNotifications((await notRes.json()).notifications || []);
  };

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      void loadAll();
      try {
        const saved = window.localStorage.getItem("tec_recent_searches");
        if (saved) setRecentSearches(JSON.parse(saved));
      } catch {
        // ignore
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const completedChaptersCount = progress.filter((p) => p.completed).length;
  const userDept = departments.find((d) => d.id === user.department_id);
  const userCourse = courses.find((c) => c.id === user.course_id);
  const userSem = semesters.find((s) => s.id === user.semester_id);

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!colName.trim()) return;
    const res = await fetch("/api/student/collections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: colName.trim() }),
    });
    if (res.ok) {
      setColName("");
      toast.success("Collection created.");
      loadAll();
    }
  };

  const handleDeleteCollection = async (id: string) => {
    const res = await fetch(`/api/student/collections?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Collection deleted.");
      loadAll();
    }
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/student/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject_id: noteSubjectId,
        title: noteTitle,
        content: noteContent,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Could not save note.");
      return;
    }
    setNoteTitle("");
    setNoteContent("");
    toast.success("Personal note saved.");
    loadAll();
  };

  const handleDeleteNote = async (id: string) => {
    const res = await fetch(`/api/student/notes?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Note deleted.");
      loadAll();
    }
  };

  const handleAddTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/student/planner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject_id: targetSubjectId,
        title: targetTitle,
        target_date: targetDate,
      }),
    });
    if (res.ok) {
      setTargetTitle("");
      toast.success("Study target added.");
      loadAll();
    }
  };

  const handleToggleTarget = async (id: string, completed: boolean) => {
    const res = await fetch("/api/student/planner", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, completed: !completed }),
    });
    if (res.ok) loadAll();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: fullName,
        department_id: deptId || null,
        course_id: courseId || null,
        semester_id: semId || null,
        roll_number: rollNumber || null,
        preferred_language: prefLang,
        bio,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Update failed.");
      return;
    }
    setUser(data.user);
    setLanguage(prefLang);
    toast.success("Student profile updated.");
  };

  const handleDeleteAccount = async () => {
    if (
      !window.confirm(
        "Deactivate your student account and remove saved personal notes/bookmarks? This logs you out immediately."
      )
    ) {
      return;
    }
    const res = await fetch("/api/auth/me", { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Could not deactivate account.");
      return;
    }
    setUser(null);
    toast.success(data.message);
    router.push("/");
    router.refresh();
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        submitter_role: "student",
        name: user.full_name,
        email: user.email,
        department_id: user.department_id || null,
        subject_id: fbSubjectId || null,
        category: fbCategory,
        rating: fbRating,
        message: fbMessage,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Could not submit feedback.");
      return;
    }
    toast.success(data.message);
    setFbMessage("");
  };

  const tabs = [
    { id: "overview", label: "Overview", icon: BookOpen },
    { id: "academics", label: "Timetable, Assignments & Downloads", icon: ClipboardCheck },
    { id: "bookmarks", label: `Bookmarks (${bookmarks.length})`, icon: CheckCircle2 },
    { id: "collections", label: `Collections (${collections.length})`, icon: FolderPlus },
    { id: "notes", label: `Notes (${notes.length})`, icon: NotebookPen },
    { id: "planner", label: `Progress & Planner (${targets.length})`, icon: CalendarCheck },
    { id: "feedback", label: "Feedback", icon: MessageSquare },
    { id: "settings", label: "Profile & Privacy", icon: Settings },
  ] as const;

  return (
    <PortalShell
      title={`Welcome back, ${user.full_name}`}
      subtitle={`Terna Engineering College Student Portal • ${userDept?.short_name || "Engineering"} • ${userCourse?.short_name || "B.E."} • ${userSem?.name || "Semester 1"}`}
    >
      {/* Academic Profile Strip */}
      <div className="rounded-[4px] border border-[#9b1c24]/40 bg-[#0f2544] text-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5 text-xs">
          <div className="text-[#f2c8c9] font-mono text-[10px] font-bold uppercase tracking-wider">
            Student Academic Profile
          </div>
          <div>
            <strong>Roll/ID:</strong> {user.roll_number || "TEC-DEMO-101"} •{" "}
            <strong>Department:</strong> {userDept?.name || "Not Assigned"} •{" "}
            <strong>Semester:</strong> {userSem?.name || "Not Assigned"}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm" variant="gold">
            <Link href="/resources">Open Study Resources</Link>
          </Button>
          <Button asChild size="sm" variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20">
            <Link href="/tools">Practice &amp; Mock Tests</Link>
          </Button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === t.id
                  ? "bg-[#0b1f3a] text-[#e5be67] dark:bg-blue-600 dark:text-white"
                  : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1b2f] text-slate-700 dark:text-slate-300"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="p-4">
                <div className="text-xs text-slate-500">Chapters Completed</div>
                <div className="mt-1 text-2xl font-extrabold text-[#0b1f3a] dark:text-[#e5be67]">
                  {completedChaptersCount} / {chapters.length}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-xs text-slate-500">Bookmarked Answers</div>
                <div className="mt-1 text-2xl font-extrabold text-[#0b1f3a] dark:text-white">
                  {bookmarks.length}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-xs text-slate-500">Active Assignments (Demo)</div>
                <div className="mt-1 text-2xl font-extrabold text-blue-700 dark:text-blue-400">
                  {assignments.length}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-xs text-slate-500">Downloads Logged</div>
                <div className="mt-1 text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                  {downloads.length}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Recently Viewed Materials */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recently Viewed Study Materials</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {history.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Open any question or study answer to log your study history.
                  </p>
                ) : (
                  history.slice(0, 6).map((h) => (
                    <Link
                      key={h.id}
                      href={`/subjects/${h.details.subject.slug}/${h.details.chapter.slug}/${h.details.question.slug}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 dark:border-slate-800 p-3 hover:border-[#c89b3c]"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                          {h.details.question.title}
                        </div>
                        <div className="text-xs text-slate-500">
                          {h.details.subject.title} • {formatDate(h.created_at)}
                        </div>
                      </div>
                      <Badge variant="navy">{h.details.question.marks}M</Badge>
                    </Link>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Announcements & Notifications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Bell className="h-4 w-4 text-[#c89b3c]" />
                  Recent Notices &amp; Portal Notifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {notifications.slice(0, 3).map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-slate-100 dark:border-slate-800 p-3 text-xs space-y-0.5"
                  >
                    <div className="font-bold text-[#0b1f3a] dark:text-white">{n.title}</div>
                    <p className="text-slate-600 dark:text-slate-400">{n.message}</p>
                  </div>
                ))}
                {notices.slice(0, 2).map((n) => (
                  <Link
                    key={n.id}
                    href="/notices"
                    className="block rounded-xl border border-amber-200/60 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 p-3 text-xs"
                  >
                    <Badge variant="gold" className="mb-1 capitalize">
                      {n.category}
                    </Badge>
                    <div className="font-bold text-[#0b1f3a] dark:text-white">{n.title}</div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </div>

          {recentSearches.length > 0 && (
            <Card>
              <CardContent className="p-4 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                  <Search className="h-3.5 w-3.5" /> Recent Searches:
                </span>
                {recentSearches.map((term) => (
                  <Button key={term} asChild size="sm" variant="outline">
                    <Link href={`/search?q=${encodeURIComponent(term)}`}>{term}</Link>
                  </Button>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* TIMETABLE, ASSIGNMENTS & DOWNLOAD HISTORY */}
      {activeTab === "academics" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ClipboardCheck className="h-4 w-4 text-[#c89b3c]" />
                Subject Assignments (Demo)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {assignments.length === 0 ? (
                <p className="text-xs text-slate-500">No assignments posted yet.</p>
              ) : (
                assignments.map((asg) => {
                  const subj = subjects.find((s) => s.id === asg.subject_id);
                  return (
                    <div
                      key={asg.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="navy">{subj?.code || "Subject"}</Badge>
                          <Badge variant="warning">Due: {asg.due_date}</Badge>
                          <Badge variant="outline">{asg.max_marks} Marks</Badge>
                        </div>
                        <div className="text-sm font-bold text-[#0b1f3a] dark:text-white">
                          {asg.title}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {asg.description}
                        </p>
                      </div>
                      {asg.attachment_url && (
                        <Button asChild size="sm" variant="outline">
                          <a href={asg.attachment_url} download>
                            <Download className="h-3.5 w-3.5" />
                            Reference PDF
                          </a>
                        </Button>
                      )}
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="h-4 w-4 text-[#c89b3c]" />
                Class Timetable (Demo Placeholder)
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500">
                    <th className="py-2 pr-3">Day</th>
                    <th className="py-2 pr-3">Time</th>
                    <th className="py-2 pr-3">Subject</th>
                    <th className="py-2 pr-3">Room</th>
                    <th className="py-2">Faculty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {timetable.map((tt) => (
                    <tr key={tt.id}>
                      <td className="py-2 pr-3 font-bold">{tt.day}</td>
                      <td className="py-2 pr-3">{tt.time_slot}</td>
                      <td className="py-2 pr-3">{tt.subject_title}</td>
                      <td className="py-2 pr-3 text-slate-500">{tt.room_placeholder}</td>
                      <td className="py-2 text-slate-500">{tt.faculty_placeholder}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Download className="h-4 w-4 text-[#c89b3c]" />
                Download History ({downloads.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {downloads.length === 0 ? (
                <p className="text-xs text-slate-500">No downloads recorded yet.</p>
              ) : (
                downloads.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 dark:border-slate-800 px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {d.title}
                    </span>
                    <span className="text-slate-500">{formatDate(d.downloaded_at)}</span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* BOOKMARKS */}
      {activeTab === "bookmarks" && (
        <div className="space-y-3">
          {bookmarks.length === 0 ? (
            <EmptyState
              title="No bookmarked answers yet"
              description="Open any question in Study Resources and click Bookmark to save it here."
              actionLabel="Explore Study Resources"
              actionHref="/resources"
            />
          ) : (
            bookmarks.map((bm) => (
              <Card key={bm.id}>
                <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="navy">{bm.details.question.marks} Marks</Badge>
                      {bm.marked_for_revision && <Badge variant="warning">Revision Flag</Badge>}
                      <span className="text-xs text-slate-500">{bm.details.subject.title}</span>
                    </div>
                    <Link
                      href={`/subjects/${bm.details.subject.slug}/${bm.details.chapter.slug}/${bm.details.question.slug}`}
                      className="text-sm font-bold text-[#0b1f3a] dark:text-white hover:text-blue-600"
                    >
                      {bm.details.question.title}
                    </Link>
                  </div>
                  <Button asChild size="sm" variant="outline">
                    <a href={`/api/pdf?type=question&id=${bm.question_id}`}>
                      <Download className="h-3.5 w-3.5" /> PDF
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* COLLECTIONS */}
      {activeTab === "collections" && (
        <div className="space-y-5">
          <form onSubmit={handleCreateCollection} className="flex flex-wrap gap-2">
            <Input
              required
              value={colName}
              onChange={(e) => setColName(e.target.value)}
              placeholder="New collection name (e.g., Unit 1 Must-Revise Questions)"
              className="max-w-md"
            />
            <Button type="submit" size="sm">
              Create Collection
            </Button>
          </form>

          {collections.length === 0 ? (
            <EmptyState
              title="No collections created"
              description="Group questions into revision sets and download combined A4 PDF workbooks."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {collections.map((col) => (
                <Card key={col.id}>
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-[#0b1f3a] dark:text-white">
                          {col.name}
                        </h3>
                        <p className="text-xs text-slate-500">{col.items.length} questions</p>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Delete collection"
                        onClick={() => handleDeleteCollection(col.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <Button asChild size="sm" variant="outline">
                        <a href={`/api/pdf?type=collection&id=${col.id}`}>
                          <Download className="h-3.5 w-3.5" /> Export Collection PDF
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PERSONAL NOTES */}
      {activeTab === "notes" && (
        <div className="grid gap-6 lg:grid-cols-5">
          <Card className="lg:col-span-2 h-fit">
            <CardHeader>
              <CardTitle className="text-base">Write a Personal Study Note</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveNote} className="space-y-3">
                <Select value={noteSubjectId} onChange={(e) => setNoteSubjectId(e.target.value)}>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </Select>
                <Input
                  required
                  minLength={2}
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note heading..."
                />
                <Textarea
                  required
                  minLength={3}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Key formulas, reminders, or exam tips..."
                />
                <Button type="submit" className="w-full" size="sm">
                  Save Note
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="lg:col-span-3 space-y-3">
            {notes.length === 0 ? (
              <EmptyState
                title="No personal notes yet"
                description="Save quick revision takeaways and key formulas on the left."
              />
            ) : (
              notes.map((n) => {
                const subj = subjects.find((s) => s.id === n.subject_id);
                return (
                  <Card key={n.id}>
                    <CardContent className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="default">{subj?.title || "General"}</Badge>
                        <button
                          type="button"
                          onClick={() => handleDeleteNote(n.id)}
                          aria-label="Delete note"
                          className="text-red-500 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <h3 className="text-sm font-bold text-[#0b1f3a] dark:text-white">{n.title}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                        {n.content}
                      </p>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* PROGRESS & REVISION PLANNER */}
      {activeTab === "planner" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Add Study Revision Target</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddTarget} className="grid gap-3 sm:grid-cols-4">
                <Select value={targetSubjectId} onChange={(e) => setTargetSubjectId(e.target.value)}>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </Select>
                <Input
                  required
                  value={targetTitle}
                  onChange={(e) => setTargetTitle(e.target.value)}
                  placeholder="Revision target (e.g., Revise Normalization)"
                  className="sm:col-span-2"
                />
                <div className="flex gap-2">
                  <Input
                    type="date"
                    required
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                  />
                  <Button type="submit" size="sm">
                    Add
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-2.5">
            {targets.map((t) => {
              const subj = subjects.find((s) => s.id === t.subject_id);
              return (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b2f] p-4"
                >
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={t.completed}
                      onChange={() => handleToggleTarget(t.id, t.completed)}
                    />
                    <div>
                      <div
                        className={`text-sm font-bold ${
                          t.completed
                            ? "line-through text-slate-400"
                            : "text-slate-900 dark:text-white"
                        }`}
                      >
                        {t.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {subj?.title} • Target: {t.target_date}
                      </div>
                    </div>
                  </label>
                  <Badge variant={t.completed ? "success" : "warning"}>
                    {t.completed ? "Done" : "Planned"}
                  </Badge>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STUDENT FEEDBACK */}
      {activeTab === "feedback" && (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle className="text-base">Submit Student Academic Feedback</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmitFeedback} className="space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-3">
                <Select value={fbCategory} onChange={(e) => setFbCategory(e.target.value)}>
                  <option value="Study Resources">Study Resources</option>
                  <option value="Subject Teaching">Subject Teaching</option>
                  <option value="Laboratories">Laboratories</option>
                  <option value="Portal & Facilities">Portal &amp; Facilities</option>
                </Select>
                <Select value={fbSubjectId} onChange={(e) => setFbSubjectId(e.target.value)}>
                  <option value="">General</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </Select>
                <Select
                  value={String(fbRating)}
                  onChange={(e) => setFbRating(Number(e.target.value))}
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      Rating: {r} / 5
                    </option>
                  ))}
                </Select>
              </div>
              <Textarea
                required
                minLength={8}
                value={fbMessage}
                onChange={(e) => setFbMessage(e.target.value)}
                placeholder="Share feedback with faculty and administration..."
              />
              <Button type="submit" size="sm">
                Submit Feedback
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* PROFILE & PRIVACY */}
      {activeTab === "settings" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Student Profile Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Full Name</label>
                    <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Roll Number / ID</label>
                    <Input
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      placeholder="TEC-2026-101"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Department</label>
                    <Select value={deptId} onChange={(e) => setDeptId(e.target.value)}>
                      <option value="">Select Department</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Course</label>
                    <Select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                      <option value="">Select Course</option>
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Semester</label>
                    <Select value={semId} onChange={(e) => setSemId(e.target.value)}>
                      <option value="">Select Semester</option>
                      {semesters.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Preferred Language</label>
                  <Select
                    value={prefLang}
                    onChange={(e) => setPrefLang(e.target.value as LanguageCode)}
                  >
                    <option value="en">English</option>
                    <option value="hi">हिन्दी</option>
                    <option value="mr">मराठी</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Bio / Academic Focus</label>
                  <Textarea value={bio} onChange={(e) => setBio(e.target.value)} />
                </div>
                <Button type="submit">Save Profile</Button>
              </form>
            </CardContent>
          </Card>

          <Card className="h-fit border-red-200 dark:border-red-900/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldAlert className="h-4 w-4 text-[#c89b3c]" />
                Privacy &amp; Data Controls
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
              <p>
                Download a copy of your profile, notes, bookmarks, and download logs, or deactivate
                your account and clear personal study data.
              </p>
              <Button asChild variant="outline" size="sm" className="w-full">
                <a href="/api/auth/me?export=1" download>
                  <Download className="h-3.5 w-3.5" />
                  Export My Data (JSON)
                </a>
              </Button>
              {user.role !== "admin" && (
                <Button
                  variant="destructive"
                  size="sm"
                  className="w-full"
                  onClick={handleDeleteAccount}
                >
                  Deactivate &amp; Delete Study Data
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </PortalShell>
  );
}
