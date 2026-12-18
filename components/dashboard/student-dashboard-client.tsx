"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Download,
  FolderPlus,
  NotebookPen,
  Search,
  Settings,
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
  Chapter,
  Collection,
  LanguageCode,
  PersonalNote,
  QuestionWithDetails,
  RevisionTarget,
  StudentProgress,
  StudyHistory,
  Subject,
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
  subjects,
  chapters,
}: {
  user: UserProfile;
  subjects: Subject[];
  chapters: Chapter[];
}) {
  const { setUser, setLanguage } = useAppContext();
  const [activeTab, setActiveTab] = useState<
    "overview" | "bookmarks" | "collections" | "notes" | "planner" | "settings"
  >("overview");

  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [collections, setCollections] = useState<CollectionWithItems[]>([]);
  const [notes, setNotes] = useState<PersonalNote[]>([]);
  const [progress, setProgress] = useState<StudentProgress[]>([]);
  const [history, setHistory] = useState<Array<StudyHistory & { details: QuestionWithDetails }>>(
    []
  );
  const [targets, setTargets] = useState<RevisionTarget[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  // Form states
  const [colName, setColName] = useState("");
  const [noteSubjectId, setNoteSubjectId] = useState(subjects[0]?.id || "");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [targetTitle, setTargetTitle] = useState("");
  const [targetSubjectId, setTargetSubjectId] = useState(subjects[0]?.id || "");
  const [targetDate, setTargetDate] = useState("2026-12-28");

  // Settings form
  const [fullName, setFullName] = useState(user.full_name);
  const [prefLang, setPrefLang] = useState<LanguageCode>(user.preferred_language);
  const [bio, setBio] = useState(user.bio || "");

  const loadAll = async () => {
    const [bRes, cRes, nRes, pRes, rRes] = await Promise.all([
      fetch("/api/student/bookmarks", { cache: "no-store" }),
      fetch("/api/student/collections", { cache: "no-store" }),
      fetch("/api/student/notes", { cache: "no-store" }),
      fetch("/api/student/progress", { cache: "no-store" }),
      fetch("/api/student/planner", { cache: "no-store" }),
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
  };

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      void loadAll();
      try {
        const saved = window.localStorage.getItem("examease_recent_searches");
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
  const overallProgressPercent =
    chapters.length > 0 ? Math.round((completedChaptersCount / chapters.length) * 100) : 0;

  const recentDownloads = history.filter((h) => h.action === "downloaded_pdf");

  const handleToggleRevision = async (questionId: string, currentFlag: boolean) => {
    const res = await fetch("/api/student/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question_id: questionId, marked_for_revision: !currentFlag }),
    });
    if (res.ok) {
      setBookmarks((prev) =>
        prev.map((b) =>
          b.question_id === questionId ? { ...b, marked_for_revision: !currentFlag } : b
        )
      );
      toast.success(!currentFlag ? "Flagged for revision." : "Revision flag cleared.");
    }
  };

  const handleRemoveBookmark = async (questionId: string) => {
    const res = await fetch("/api/student/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question_id: questionId }),
    });
    if (res.ok) {
      setBookmarks((prev) => prev.filter((b) => b.question_id !== questionId));
      toast.success("Bookmark removed.");
    }
  };

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!colName.trim()) return;
    const res = await fetch("/api/student/collections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: colName.trim() }),
    });
    if (res.ok) {
      const data = await res.json();
      setCollections((prev) => [data.collection, ...prev]);
      setColName("");
      toast.success("Collection created.");
    }
  };

  const handleDeleteCollection = async (id: string) => {
    const res = await fetch(`/api/student/collections?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setCollections((prev) => prev.filter((c) => c.id !== id));
      toast.success("Collection deleted.");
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
    setNotes((prev) => [data.note, ...prev]);
    setNoteTitle("");
    setNoteContent("");
    toast.success("Personal note saved.");
  };

  const handleDeleteNote = async (id: string) => {
    const res = await fetch(`/api/student/notes?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      toast.success("Note deleted.");
    }
  };

  const handleCreateTarget = async (e: React.FormEvent) => {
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
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Failed to add revision target.");
      return;
    }
    setTargets((prev) => [...prev, data.target]);
    setTargetTitle("");
    toast.success("Revision target added.");
  };

  const handleToggleTarget = async (id: string, completed: boolean) => {
    const res = await fetch("/api/student/planner", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, completed: !completed }),
    });
    if (res.ok) {
      setTargets((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !completed } : t)));
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: fullName,
        preferred_language: prefLang,
        bio,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Failed to save settings.");
      return;
    }
    setUser(data.user);
    setLanguage(prefLang);
    toast.success("Account settings saved.");
  };

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "bookmarks", label: `Bookmarks (${bookmarks.length})` },
    { id: "collections", label: `Collections (${collections.length})` },
    { id: "notes", label: `Notes (${notes.length})` },
    { id: "planner", label: `Revision Planner (${targets.length})` },
    { id: "settings", label: "Settings" },
  ] as const;

  return (
    <PortalShell
      title={`Welcome back, ${user.full_name}`}
      subtitle={`${user.email} • Role: ${user.role.toUpperCase()} • Preferred Language: ${user.preferred_language.toUpperCase()}`}
    >
      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
              activeTab === tab.id
                ? "bg-[#0f2942] text-white dark:bg-blue-600"
                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* 5. Study Progress Summary */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="p-4">
                <div className="text-xs font-medium text-slate-500">Study Progress</div>
                <div className="mt-1 text-2xl font-extrabold text-[#0f2942] dark:text-blue-400">
                  {overallProgressPercent}%
                </div>
                <div className="mt-2 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-2 rounded-full bg-blue-600"
                    style={{ width: `${overallProgressPercent}%` }}
                  />
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  {completedChaptersCount} of {chapters.length} chapters completed
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-xs font-medium text-slate-500">Bookmarked Answers</div>
                <div className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {bookmarks.length}
                </div>
                <div className="mt-1 text-[11px] text-amber-600">
                  {bookmarks.filter((b) => b.marked_for_revision).length} flagged for revision
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-xs font-medium text-slate-500">Personal Notes</div>
                <div className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {notes.length}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">Organized by subject</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-xs font-medium text-slate-500">PDF Downloads Logged</div>
                <div className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {recentDownloads.length}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">Offline A4 workbooks</div>
              </CardContent>
            </Card>
          </div>

          {/* 6. Subject Shortcuts & 7. Recommended Chapters */}
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-blue-600" />
                  Subject Shortcuts
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-2 sm:grid-cols-2">
                {subjects.slice(0, 6).map((s) => (
                  <Link
                    key={s.id}
                    href={`/subjects/${s.slug}`}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 hover:border-blue-400 transition-colors"
                  >
                    <div className="text-[11px] font-bold text-blue-600">{s.code}</div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {s.title}
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Recommended Next Chapters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {chapters.slice(0, 4).map((ch) => {
                  const subj = subjects.find((s) => s.id === ch.subject_id);
                  if (!subj) return null;
                  return (
                    <Link
                      key={ch.id}
                      href={`/subjects/${subj.slug}/${ch.slug}`}
                      className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 hover:border-blue-400"
                    >
                      <div className="min-w-0">
                        <div className="text-xs text-slate-500">{subj.title}</div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          Ch {ch.chapter_number}: {ch.title}
                        </div>
                      </div>
                      <Badge variant="outline">Open</Badge>
                    </Link>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          {/* 2. Recently Viewed, 4. Recent Searches, 8. Downloads */}
          <div className="grid gap-5 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">Recently Viewed Workbooks</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {history.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Open any model answer to build your study history automatically.
                  </p>
                ) : (
                  history.slice(0, 5).map((h) => (
                    <Link
                      key={h.id}
                      href={`/subjects/${h.details.subject.slug}/${h.details.chapter.slug}/${h.details.question.slug}`}
                      className="flex items-center justify-between rounded-lg border border-slate-100 dark:border-slate-800 px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <span className="truncate font-medium">{h.details.question.title}</span>
                      <Badge variant="outline" className="shrink-0 ml-2">
                        {h.action}
                      </Badge>
                    </Link>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Search className="h-4 w-4 text-blue-600" /> Recently Searched
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {recentSearches.length === 0 ? (
                  <p className="text-xs text-slate-500">No recent searches saved yet.</p>
                ) : (
                  recentSearches.map((term) => (
                    <Link
                      key={term}
                      href={`/search?q=${encodeURIComponent(term)}`}
                      className="rounded-full border border-slate-200 dark:border-slate-700 px-3 py-1 text-xs font-medium hover:border-blue-500"
                    >
                      {term}
                    </Link>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* BOOKMARKS */}
      {activeTab === "bookmarks" && (
        <div className="space-y-3">
          {bookmarks.length === 0 ? (
            <EmptyState
              title="No bookmarked answers yet"
              description="Click 'Bookmark' on any question page to save it for fast exam revision."
              actionLabel="Browse Workbooks"
              actionHref="/browse"
            />
          ) : (
            bookmarks.map((bm) => (
              <Card key={bm.id}>
                <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="navy">{bm.details.question.marks} Marks</Badge>
                      <Badge variant="default">{bm.details.subject.title}</Badge>
                      {bm.marked_for_revision && <Badge variant="warning">Revision Flagged</Badge>}
                    </div>
                    <Link
                      href={`/subjects/${bm.details.subject.slug}/${bm.details.chapter.slug}/${bm.details.question.slug}`}
                      className="block text-base font-bold text-slate-900 dark:text-white hover:text-blue-600"
                    >
                      {bm.details.question.title}
                    </Link>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant={bm.marked_for_revision ? "default" : "outline"}
                      onClick={() => handleToggleRevision(bm.question_id, bm.marked_for_revision)}
                    >
                      {bm.marked_for_revision ? "Revision On" : "Flag Revision"}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-600"
                      onClick={() => handleRemoveBookmark(bm.question_id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* COLLECTIONS */}
      {activeTab === "collections" && (
        <div className="space-y-5">
          <form onSubmit={handleCreateCollection} className="flex gap-2 max-w-md">
            <Input
              required
              placeholder="New collection name..."
              value={colName}
              onChange={(e) => setColName(e.target.value)}
            />
            <Button type="submit">
              <FolderPlus className="h-4 w-4" /> Create
            </Button>
          </form>

          {collections.length === 0 ? (
            <EmptyState
              title="No collections created"
              description="Group selected questions from different chapters and export them together as one PDF."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {collections.map((col) => (
                <Card key={col.id}>
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white">{col.name}</h3>
                        <p className="text-xs text-slate-500">
                          {col.items.length} question{col.items.length === 1 ? "" : "s"}
                        </p>
                      </div>
                      <div className="flex gap-1.5">
                        {col.items.length > 0 && (
                          <Button asChild size="sm" variant="outline">
                            <a href={`/api/pdf?type=collection&id=${encodeURIComponent(col.id)}`}>
                              <Download className="h-3.5 w-3.5" /> PDF
                            </a>
                          </Button>
                        )}
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-red-600"
                          onClick={() => handleDeleteCollection(col.id)}
                          aria-label="Delete collection"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <ul className="space-y-1 text-xs">
                      {col.items.map((item) => (
                        <li key={item.question.id}>
                          <Link
                            href={`/subjects/${item.subject.slug}/${item.chapter.slug}/${item.question.slug}`}
                            className="text-blue-600 hover:underline"
                          >
                            • [{item.question.marks}M] {item.question.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PERSONAL NOTES */}
      {activeTab === "notes" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <NotebookPen className="h-4 w-4 text-blue-600" /> Add Study Note
              </CardTitle>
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
                  placeholder="Note title..."
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                />
                <Textarea
                  required
                  minLength={3}
                  placeholder="Write formula reminders, shortcuts, or key points..."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                />
                <Button type="submit" className="w-full">
                  Save Note
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-3">
            {notes.length === 0 ? (
              <EmptyState
                title="No personal notes yet"
                description="Save quick reminders and key formulas per subject."
              />
            ) : (
              notes.map((note) => {
                const subj = subjects.find((s) => s.id === note.subject_id);
                return (
                  <Card key={note.id}>
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Badge variant="default">{subj?.title || "Subject"}</Badge>
                          <h3 className="mt-1 font-bold text-slate-900 dark:text-white">
                            {note.title}
                          </h3>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-red-600"
                          onClick={() => handleDeleteNote(note.id)}
                          aria-label="Delete note"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {note.content}
                      </p>
                      <div className="text-[11px] text-slate-400">
                        Updated {formatDate(note.updated_at)}
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* REVISION PLANNER */}
      {activeTab === "planner" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <CalendarCheck className="h-4 w-4 text-blue-600" /> Add Study Target
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateTarget} className="space-y-3">
                <Select
                  value={targetSubjectId}
                  onChange={(e) => setTargetSubjectId(e.target.value)}
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </Select>
                <Input
                  required
                  placeholder="Target e.g. Revise DBMS 3NF steps"
                  value={targetTitle}
                  onChange={(e) => setTargetTitle(e.target.value)}
                />
                <Input
                  type="date"
                  required
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                />
                <Button type="submit" className="w-full">
                  Add Target
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-2.5">
            {targets.length === 0 ? (
              <EmptyState
                title="No revision targets scheduled"
                description="Add subject goals and dates to stay consistent before exams."
              />
            ) : (
              targets.map((t) => {
                const subj = subjects.find((s) => s.id === t.subject_id);
                return (
                  <Card key={t.id}>
                    <CardContent className="p-4 flex items-center justify-between gap-3">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={t.completed}
                          onChange={() => handleToggleTarget(t.id, t.completed)}
                          className="mt-1 h-4 w-4"
                        />
                        <div>
                          <div
                            className={`text-sm font-bold ${
                              t.completed ? "line-through text-slate-400" : ""
                            }`}
                          >
                            {t.title}
                          </div>
                          <div className="text-xs text-slate-500">
                            {subj?.title} • Target Date: {t.target_date}
                          </div>
                        </div>
                      </label>
                      <Badge variant={t.completed ? "success" : "warning"}>
                        {t.completed ? "Done" : "Pending"}
                      </Badge>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {activeTab === "settings" && (
        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Settings className="h-4 w-4 text-blue-600" /> Profile &amp; Language Settings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Full Name</label>
                <Input
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Preferred Interface Language</label>
                <Select
                  value={prefLang}
                  onChange={(e) => setPrefLang(e.target.value as LanguageCode)}
                >
                  <option value="en">English (Default)</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="mr">मराठी (Marathi)</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Academic Bio</label>
                <Textarea value={bio} onChange={(e) => setBio(e.target.value)} />
              </div>
              <Button type="submit">Save Settings</Button>
            </form>
          </CardContent>
        </Card>
      )}
    </PortalShell>
  );
}
