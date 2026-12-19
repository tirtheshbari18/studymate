"use client";

import React, { useMemo, useState } from "react";
import { FileText, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
      <div className="border-b border-[#dfdcd5] dark:border-[#252e3d] pb-6 space-y-2">
        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
          Terna Engineering College • Official Circular Archive
        </div>
        <h1 className="font-serif-display text-3xl font-bold text-[#0f2544] dark:text-white sm:text-4xl">
          Notices &amp; Announcements
        </h1>
        <p className="text-sm text-[#4b5563] dark:text-[#9aa4b2]">
          Document archive of general, admission, CAP, examination, academic, and department circulars with direct PDF access.
        </p>
      </div>

      <DemoNoticeBanner compact />

      <div className="grid gap-3 sm:grid-cols-4">
        <div className="sm:col-span-2 relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#6b7280]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search circulars by title or subject..."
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

      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ["all", "All Circulars"],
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
            className={`rounded-[3px] px-3 py-1.5 text-xs font-semibold cursor-pointer border transition-colors ${
              category === k
                ? "border-[#0f2544] bg-[#0f2544] text-white dark:border-[#1e4378] dark:bg-[#1e4378]"
                : "border-[#dfdcd5] dark:border-[#2a3342] bg-white dark:bg-[#141a23] text-[#374151] dark:text-[#cbd5e1] hover:border-[#9b1c24]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching notices"
          description="Try clearing filters or selecting All Circulars."
          actionLabel="Show All Notices"
          onAction={() => {
            setQuery("");
            setCategory("all");
            setDepartmentId("");
          }}
        />
      ) : (
        <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] divide-y divide-[#ece9e2] dark:divide-[#252e3d]">
          {filtered.map((n) => {
            const dept = departments.find((d) => d.id === n.department_id);
            return (
              <article
                key={n.id}
                className={`p-5 grid gap-4 md:grid-cols-12 md:items-start ${
                  n.is_important ? "border-l-[3px] border-l-[#9b1c24]" : ""
                }`}
              >
                <div className="md:col-span-3 space-y-1.5">
                  <div className="font-mono text-xs font-semibold text-[#0f2544] dark:text-white">
                    {formatDate(n.created_at)}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="default" className="uppercase text-[10px]">
                      {n.category}
                    </Badge>
                    {n.is_important && (
                      <Badge variant="crimson" className="text-[10px]">
                        Priority
                      </Badge>
                    )}
                    {dept && (
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {dept.short_name}
                      </Badge>
                    )}
                  </div>
                  <div className="text-[11px] text-[#6b7280]">
                    Issued by: {n.author_name || "Administration"}
                  </div>
                </div>

                <div className="md:col-span-7 space-y-1.5">
                  <h2 className="font-serif-display text-lg font-bold text-[#0f2544] dark:text-white leading-snug">
                    {n.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#374151] dark:text-[#cbd5e1] leading-relaxed">
                    {n.content}
                  </p>
                </div>

                <div className="md:col-span-2 flex md:justify-end">
                  {n.attachment_url ? (
                    <button
                      type="button"
                      onClick={() => setPdfModal({ title: n.title, url: n.attachment_url! })}
                      className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#0f2544] dark:border-[#3b5c8e] px-3 py-2 text-xs font-semibold text-[#0f2544] dark:text-white hover:bg-[#0f2544] hover:text-white dark:hover:bg-[#1e4378] cursor-pointer transition-colors"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Document PDF
                    </button>
                  ) : (
                    <span className="font-mono text-[11px] text-[#6b7280]">Circular Only</span>
                  )}
                </div>
              </article>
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
