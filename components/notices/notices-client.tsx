"use client";

import React, { useMemo, useState } from "react";
import { Bell, FileText, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { PdfViewerModal } from "@/components/ui/pdf-viewer-modal";
import { DemoNoticeBanner, EmptyState } from "@/components/ui/state-blocks";
import { formatDate } from "@/lib/utils";
import type { Department, Notice, NoticeCategory } from "@/types";

export function NoticesClient({
  notices,
  departments,
  initialCategory = "all",
}: {
  notices: Notice[];
  departments: Department[];
  initialCategory?: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | NoticeCategory>(
    (["general", "admissions", "examinations", "academics", "events", "department"].includes(
      initialCategory
    )
      ? initialCategory
      : "all") as "all" | NoticeCategory
  );
  const [departmentId, setDepartmentId] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [pdfModal, setPdfModal] = useState<{ title: string; url: string } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = notices.filter((n) => {
      if (category !== "all" && n.category !== category) return false;
      if (departmentId && n.department_id !== departmentId) return false;
      if (q && !`${n.title} ${n.content}`.toLowerCase().includes(q)) return false;
      return true;
    });

    return list.sort((a, b) => {
      if (a.is_important !== b.is_important) return Number(b.is_important) - Number(a.is_important);
      const tA = new Date(a.created_at).getTime();
      const tB = new Date(b.created_at).getTime();
      return sortOrder === "newest" ? tB - tA : tA - tB;
    });
  }, [notices, query, category, departmentId, sortOrder]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-2">
        <Badge variant="gold">Notice Board • Kasturi College of Engineering</Badge>
        <h1 className="font-serif-display text-3xl font-bold text-[#0b1f3a] dark:text-white sm:text-4xl">
          Notices &amp; Announcements
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Filter circulars by category, department, keyword, or date, and preview attached PDFs.
        </p>
      </div>

      <DemoNoticeBanner compact />

      <div className="grid gap-3 sm:grid-cols-4">
        <div className="sm:col-span-2 relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notices and circulars..."
            className="pl-9"
          />
        </div>
        <Select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.short_name} — {d.name}
            </option>
          ))}
        </Select>
        <Select value={sortOrder} onChange={(e) => setSortOrder(e.target.value as "newest" | "oldest")}>
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </Select>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", "All Categories"],
            ["general", "General"],
            ["admissions", "Admissions"],
            ["examinations", "Examinations"],
            ["academics", "Academics"],
            ["events", "Events"],
            ["department", "Department"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setCategory(k)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              category === k
                ? "bg-[#0b1f3a] text-[#e5be67] dark:bg-blue-600 dark:text-white"
                : "border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching notices"
          description="Try clearing filters or selecting All Categories."
          actionLabel="Show All Notices"
          onAction={() => {
            setQuery("");
            setCategory("all");
            setDepartmentId("");
          }}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((n) => {
            const dept = departments.find((d) => d.id === n.department_id);
            return (
              <Card
                key={n.id}
                className={n.is_important ? "border-l-4 border-l-[#c89b3c]" : ""}
              >
                <CardContent className="p-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={n.is_important ? "gold" : "navy"} className="capitalize">
                        <Bell className="h-3 w-3" />
                        {n.category}
                      </Badge>
                      {n.is_important && <Badge variant="warning">Important Notice</Badge>}
                      {dept && <Badge variant="outline">{dept.short_name}</Badge>}
                    </div>
                    <span className="text-xs text-slate-500">
                      Posted {formatDate(n.created_at)}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-[#0b1f3a] dark:text-white">{n.title}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {n.content}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500">
                    <span>Issued by: {n.author_name || "Administration"}</span>
                    {n.attachment_url && (
                      <button
                        type="button"
                        onClick={() => setPdfModal({ title: n.title, url: n.attachment_url! })}
                        className="inline-flex items-center gap-1.5 font-semibold text-blue-700 dark:text-[#e5be67] hover:underline cursor-pointer"
                      >
                        <FileText className="h-4 w-4" />
                        View / Download Attached PDF
                      </button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <PdfViewerModal
        open={Boolean(pdfModal)}
        onOpenChange={(o) => !o && setPdfModal(null)}
        title={pdfModal?.title || "Notice Document"}
        url={pdfModal?.url || ""}
      />
    </div>
  );
}
