"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Clock, Search } from "lucide-react";
import { PortalShell } from "@/components/layout/portal-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/state-blocks";
import type { GlobalEntityKind, GlobalSearchResultItem } from "@/lib/search/engine";
import type { Department } from "@/types";

function HighlightText({ text, query }: { text: string; query: string }) {
  const terms = query
    .trim()
    .split(/\s+/)
    .filter((t) => t.length >= 2)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (terms.length === 0) return <>{text}</>;
  const regex = new RegExp(`(${terms.join("|")})`, "gi");
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark
            key={i}
            className="rounded bg-amber-100 dark:bg-amber-900/60 px-0.5 text-[#0b1f3a] dark:text-[#e5be67]"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

const ENTITY_TABS: Array<{ key: GlobalEntityKind; label: string }> = [
  { key: "all", label: "All" },
  { key: "department", label: "Departments" },
  { key: "course", label: "Courses" },
  { key: "subject", label: "Subjects" },
  { key: "chapter", label: "Chapters" },
  { key: "question", label: "Questions" },
  { key: "faculty", label: "Faculty" },
  { key: "notice", label: "Notices" },
  { key: "event", label: "Events" },
  { key: "material", label: "Study Resources" },
];

export function SearchClient({ departments }: { departments: Department[] }) {
  const sp = useSearchParams();
  const router = useRouter();
  const initialQ = sp.get("q") || "";
  const [prevUrlQ, setPrevUrlQ] = useState(initialQ);
  const [query, setQuery] = useState(initialQ);
  if (initialQ !== prevUrlQ) {
    setPrevUrlQ(initialQ);
    setQuery(initialQ);
  }

  const [kind, setKind] = useState<GlobalEntityKind>("all");
  const [departmentId, setDepartmentId] = useState("");
  const [marks, setMarks] = useState(sp.get("marks") || "");
  const [sort, setSort] = useState("relevance");
  const [items, setItems] = useState<GlobalSearchResultItem[]>([]);
  const [countsByKind, setCountsByKind] = useState<Record<string, number>>({});
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [recentHistory, setRecentHistory] = useState<string[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem("tec_recent_searches");
        if (saved) setRecentHistory(JSON.parse(saved));
      } catch {
        // ignore
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const run = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        params.set("kind", kind);
        if (departmentId) params.set("departmentId", departmentId);
        if (marks) params.set("marks", marks);
        params.set("sort", sort);
        params.set("pageSize", "24");

        const res = await fetch(`/api/search?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setItems(data.items || []);
          setCountsByKind(data.countsByKind || {});
          setTotal(data.total || 0);
          setSuggestions(data.suggestions || []);
        }
      } catch {
        // ignore abort
      } finally {
        setLoading(false);
      }
    };
    run();
    return () => controller.abort();
  }, [query, kind, departmentId, marks, sort]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (clean.length >= 2) {
      const next = [clean, ...recentHistory.filter((x) => x.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
      setRecentHistory(next);
      try {
        window.localStorage.setItem("tec_recent_searches", JSON.stringify(next));
      } catch {
        // ignore
      }
    }
    router.replace(clean ? `/search?q=${encodeURIComponent(clean)}` : "/search");
  };

  return (
    <PortalShell
      title="Global College Search"
      subtitle="Typo-tolerant search across Departments, Courses, Subjects, Chapters, Questions, Faculty, Notices, Events, and Study Resources."
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b2f] p-4 shadow-sm"
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search departments, subjects, questions, faculty, notices, events..."
              className="pl-9"
            />
          </div>
          <Button type="submit">Search</Button>
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          <Select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>

          <Select value={marks} onChange={(e) => setMarks(e.target.value)}>
            <option value="">All Question Marks</option>
            {[2, 4, 5, 8, 10].map((m) => (
              <option key={m} value={String(m)}>
                {m} Marks
              </option>
            ))}
          </Select>

          <Select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="relevance">Sort: Relevance</option>
            <option value="newest">Sort: Newest</option>
            <option value="marks_asc">Marks: Low to High</option>
            <option value="marks_desc">Marks: High to Low</option>
          </Select>
        </div>

        {/* Entity Filter Pills */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {ENTITY_TABS.map((tab) => {
            const count = tab.key === "all" ? undefined : countsByKind[tab.key];
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setKind(tab.key)}
                className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                  kind === tab.key
                    ? "bg-[#0b1f3a] text-[#e5be67] dark:bg-blue-600 dark:text-white"
                    : "border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                }`}
              >
                {tab.label}
                {typeof count === "number" ? ` (${count})` : ""}
              </button>
            );
          })}
        </div>

        {recentHistory.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs pt-1">
            <span className="text-slate-500 inline-flex items-center gap-1">
              <Clock className="h-3 w-3" /> Recent:
            </span>
            {recentHistory.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] hover:text-blue-600 cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
        )}
      </form>

      <div className="text-sm text-slate-600 dark:text-slate-400">
        Found <strong>{total}</strong> result{total === 1 ? "" : "s"}
        {query.trim() ? ` for "${query.trim()}"` : ""}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            title="No exact matches found"
            description="Try one of the suggested topics below or clear your active filters."
            actionLabel="Clear Search"
            onAction={() => {
              setQuery("");
              setKind("all");
              setDepartmentId("");
              setMarks("");
            }}
          />
          {suggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-500">Suggested searches:</span>
              {suggestions.map((sug) => (
                <Button key={sug} size="sm" variant="outline" onClick={() => setQuery(sug)}>
                  {sug}
                </Button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={`${item.kind}-${item.id}`}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b2f] p-4 space-y-1.5 shadow-sm hover:border-[#c89b3c] transition-colors"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="navy" className="capitalize">
                  {item.kind}
                </Badge>
                {item.badge && <Badge variant="gold">{item.badge}</Badge>}
                {item.departmentName && <Badge variant="outline">{item.departmentName}</Badge>}
              </div>
              <Link
                href={item.href}
                className="block text-base font-bold text-[#0b1f3a] dark:text-white hover:text-blue-600 dark:hover:text-[#e5be67]"
              >
                <HighlightText text={item.title} query={query} />
              </Link>
              <div className="text-xs text-slate-500">{item.subtitle}</div>
              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                <HighlightText text={item.snippet} query={query} />
              </p>
            </div>
          ))}
        </div>
      )}
    </PortalShell>
  );
}
