"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, Sparkles } from "lucide-react";
import { PortalShell } from "@/components/layout/portal-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/state-blocks";
import type { QuestionWithDetails, Subject } from "@/types";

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
        regex.test(part) ? (
          <mark
            key={i}
            className="rounded bg-blue-100 dark:bg-blue-900/70 px-0.5 text-blue-900 dark:text-blue-100"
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

export function SearchClient({ subjects }: { subjects: Subject[] }) {
  const sp = useSearchParams();
  const router = useRouter();
  const initialQ = sp.get("q") || "";
  const [prevUrlQ, setPrevUrlQ] = useState(initialQ);
  const [query, setQuery] = useState(initialQ);
  if (initialQ !== prevUrlQ) {
    setPrevUrlQ(initialQ);
    setQuery(initialQ);
  }
  const [subjectId, setSubjectId] = useState(sp.get("subjectId") || "");
  const [marks, setMarks] = useState(sp.get("marks") || "");
  const [difficulty, setDifficulty] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState("relevance");
  const [results, setResults] = useState<QuestionWithDetails[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const run = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        if (subjectId) params.set("subjectId", subjectId);
        if (marks) params.set("marks", marks);
        if (difficulty) params.set("difficulty", difficulty);
        if (verifiedOnly) params.set("verifiedOnly", "1");
        params.set("sort", sort);

        const res = await fetch(`/api/search?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setResults((data.hits || []).map((h: { item: QuestionWithDetails }) => h.item));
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
  }, [query, subjectId, marks, difficulty, verifiedOnly, sort]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.replace(query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : "/search");
  };

  return (
    <PortalShell
      title="Global Search Engine"
      subtitle="Typo-tolerant search across questions, model answers, formulas, keywords, subjects, and chapters."
    >
      <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1b2d] p-4 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search e.g. 'Free Body Diagram', 'Normalization', 'Ohm's Law', 'Euler'..."
              className="pl-9"
            />
          </div>
          <Button type="submit">Search</Button>
        </div>

        <div className="grid gap-2 sm:grid-cols-4">
          <Select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            <option value="">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </Select>

          <Select value={marks} onChange={(e) => setMarks(e.target.value)}>
            <option value="">All Marks</option>
            {[1, 2, 3, 4, 5, 6, 8, 10].map((m) => (
              <option key={m} value={String(m)}>
                {m} Marks
              </option>
            ))}
          </Select>

          <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="">All Difficulty</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </Select>

          <Select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="relevance">Sort: Relevance</option>
            <option value="marks_asc">Marks: Low to High</option>
            <option value="marks_desc">Marks: High to Low</option>
            <option value="important">Important First</option>
          </Select>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
          />
          Only Teacher-Reviewed Samples
        </label>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600 dark:text-slate-400">
        <span>
          Found <strong>{total}</strong> result{total === 1 ? "" : "s"}
          {query.trim() ? ` for "${query.trim()}"` : ""}
        </span>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36 w-full" />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            title="No exact matches found"
            description="Try one of the suggested exam topics below or clear your filters."
            actionLabel="Clear Search"
            onAction={() => {
              setQuery("");
              setSubjectId("");
              setMarks("");
              setDifficulty("");
              setVerifiedOnly(false);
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
          {results.map((item) => (
            <div
              key={item.question.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1b2d] p-5 space-y-2 shadow-sm hover:border-blue-400 transition-colors"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="navy">{item.question.marks} Marks</Badge>
                <Badge variant="default">{item.subject.title}</Badge>
                <Badge variant="outline">{item.chapter.title}</Badge>
                {item.question.is_important && (
                  <Badge variant="warning">
                    <Sparkles className="h-3 w-3" /> Important
                  </Badge>
                )}
              </div>
              <Link
                href={`/subjects/${item.subject.slug}/${item.chapter.slug}/${item.question.slug}`}
                className="block text-base font-bold text-slate-900 dark:text-white hover:text-blue-600"
              >
                <HighlightText text={item.question.title} query={query} />
              </Link>
              <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                <HighlightText
                  text={item.answer.definition || item.question.question_text}
                  query={query}
                />
              </p>
            </div>
          ))}
        </div>
      )}
    </PortalShell>
  );
}
