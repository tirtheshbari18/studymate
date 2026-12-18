"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Clock, FileText, Search, X } from "lucide-react";
import { useAppContext } from "@/components/providers/app-providers";

interface SuggestionItem {
  kind: "subject" | "question";
  label: string;
  href: string;
  marks?: number;
  subject?: string;
}

export function GlobalSearchBar({
  placeholder,
  initialQuery = "",
  className = "",
  size = "md",
}: {
  placeholder?: string;
  initialQuery?: string;
  className?: string;
  size?: "md" | "lg";
}) {
  const router = useRouter();
  const { strings } = useAppContext();
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const stored = window.localStorage.getItem("examease_recent_searches");
        if (stored) setRecent(JSON.parse(stored));
      } catch {
        // ignore localStorage failure
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?suggest=1&q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.suggestions || []);
        }
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [query, open]);

  const saveRecentSearch = (term: string) => {
    const clean = term.trim();
    if (clean.length < 2) return;
    const updated = [clean, ...recent.filter((r) => r.toLowerCase() !== clean.toLowerCase())].slice(
      0,
      6
    );
    setRecent(updated);
    try {
      window.localStorage.setItem("examease_recent_searches", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (clean) saveRecentSearch(clean);
    setOpen(false);
    router.push(clean ? `/search?q=${encodeURIComponent(clean)}` : "/search");
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search
          className={`pointer-events-none absolute left-3.5 text-slate-400 ${
            size === "lg" ? "h-5 w-5" : "h-4 w-4"
          }`}
        />
        <input
          type="search"
          aria-label="Global examination search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            if (val.trim().length < 2) setSuggestions([]);
            setOpen(true);
          }}
          placeholder={placeholder || strings.hero.searchPlaceholder}
          className={`w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
            size === "lg" ? "h-13 pl-11 pr-28 text-base" : "h-10 pl-10 pr-20 text-sm"
          }`}
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setQuery("")}
            className={`absolute rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 ${
              size === "lg" ? "right-24" : "right-16"
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          className={`absolute right-1.5 rounded-lg bg-[#0f2942] dark:bg-blue-600 font-semibold text-white hover:bg-[#173b5e] dark:hover:bg-blue-500 transition-colors cursor-pointer ${
            size === "lg" ? "h-10 px-4 text-sm" : "h-7 px-3 text-xs"
          }`}
        >
          Search
        </button>
      </form>

      {open && (suggestions.length > 0 || recent.length > 0 || loading) && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f1b2d] shadow-xl">
          {loading && (
            <div className="px-4 py-3 text-xs text-slate-500">Searching workbooks...</div>
          )}

          {!loading && suggestions.length > 0 && (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              <div className="px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Instant Matches
              </div>
              {suggestions.map((item, idx) => (
                <Link
                  key={`${item.href}-${idx}`}
                  href={item.href}
                  onClick={() => {
                    saveRecentSearch(query);
                    setOpen(false);
                  }}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm hover:bg-blue-50/70 dark:hover:bg-slate-800/70 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {item.kind === "subject" ? (
                      <BookOpen className="h-4 w-4 shrink-0 text-blue-600" />
                    ) : (
                      <FileText className="h-4 w-4 shrink-0 text-slate-500" />
                    )}
                    <span className="truncate font-medium text-slate-800 dark:text-slate-100">
                      {item.label}
                    </span>
                  </div>
                  {item.marks ? (
                    <span className="shrink-0 rounded-full bg-blue-50 dark:bg-blue-950 px-2 py-0.5 text-xs font-semibold text-blue-700 dark:text-blue-300">
                      {item.marks}M
                    </span>
                  ) : (
                    <span className="shrink-0 text-xs text-blue-600 dark:text-blue-400">
                      Subject
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}

          {!loading && query.trim().length < 2 && recent.length > 0 && (
            <div>
              <div className="px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Recent Searches
              </div>
              <div className="flex flex-wrap gap-2 px-3.5 pb-3">
                {recent.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term);
                      setOpen(false);
                      router.push(`/search?q=${encodeURIComponent(term)}`);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1 text-xs text-slate-700 dark:text-slate-200 hover:border-blue-400 cursor-pointer"
                  >
                    <Clock className="h-3 w-3 text-slate-400" />
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
