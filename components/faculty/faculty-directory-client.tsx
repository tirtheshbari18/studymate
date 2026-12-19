"use client";

import React, { useMemo, useState } from "react";
import { Mail, Search, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input, Select } from "@/components/ui/input";
import { DemoNoticeBanner, EmptyState } from "@/components/ui/state-blocks";
import { getInitials } from "@/lib/utils";
import type { Department, FacultyRecord } from "@/types";

export function FacultyDirectoryClient({
  faculty,
  departments,
  initialDepartmentId = "",
}: {
  faculty: FacultyRecord[];
  departments: Department[];
  initialDepartmentId?: string;
}) {
  const [query, setQuery] = useState("");
  const [departmentId, setDepartmentId] = useState(initialDepartmentId);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faculty.filter((f) => {
      if (departmentId && f.department_id !== departmentId) return false;
      if (q) {
        const hay =
          `${f.display_name} ${f.designation} ${f.department_name} ${f.qualification} ${f.areas_of_expertise.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [faculty, query, departmentId]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="border-b border-[#dfdcd5] dark:border-[#252e3d] pb-6 space-y-2">
        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
          Terna Engineering College • Nerul, Navi Mumbai
        </div>
        <h1 className="font-serif-display text-3xl font-bold text-[#0f2544] dark:text-white sm:text-4xl">
          Faculty &amp; Academic Staff Directory
        </h1>
        <p className="text-sm text-[#4b5563] dark:text-[#9aa4b2] max-w-3xl leading-relaxed">
          Department faculty entries below display editable placeholder records until verified faculty biographies, photographs, and qualifications are entered by Terna Engineering College administration.
        </p>
      </div>

      <DemoNoticeBanner compact />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2 relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#6b7280]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search faculty by name, designation, or subject area..."
            className="pl-9"
          />
        </div>
        <Select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching faculty profiles"
          description="Try clearing the search query or selecting All Departments."
          actionLabel="Reset Filters"
          onAction={() => {
            setQuery("");
            setDepartmentId("");
          }}
        />
      ) : (
        <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] divide-y divide-[#ece9e2] dark:divide-[#252e3d]">
          {filtered.map((f) => (
            <div
              key={f.id}
              className="grid gap-4 p-5 md:grid-cols-12 md:items-center hover:bg-[#faf9f6] dark:hover:bg-[#18202c] transition-colors"
            >
              <div className="md:col-span-5 flex items-start gap-3.5">
                {f.photo_url ? (
                  <img
                    src={f.photo_url}
                    alt={f.display_name}
                    className="h-14 w-14 rounded-[4px] object-cover border border-[#dfdcd5]"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[4px] border border-[#dfdcd5] dark:border-[#2a3342] bg-[#f2efe9] dark:bg-[#1b222e] font-serif-display text-sm font-bold text-[#0f2544] dark:text-white">
                    {getInitials(f.display_name)}
                  </div>
                )}
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="default" className="text-[10px]">
                      Placeholder Record
                    </Badge>
                    <span className="font-mono text-[11px] text-[#9b1c24] dark:text-[#ef9a9f]">
                      {f.designation}
                    </span>
                  </div>
                  <h2 className="font-serif-display text-base font-bold text-[#0f2544] dark:text-white leading-snug">
                    {f.display_name}
                  </h2>
                  <p className="flex items-center gap-1.5 text-xs text-[#4b5563] dark:text-[#9aa4b2]">
                    <Users className="h-3.5 w-3.5 shrink-0" />
                    <span>{f.department_name}</span>
                  </p>
                </div>
              </div>

              <div className="md:col-span-4 space-y-1 text-xs text-[#374151] dark:text-[#cbd5e1]">
                <p>
                  <strong className="text-[#0f2544] dark:text-white">Qualification:</strong>{" "}
                  {f.qualification}
                </p>
                <p>
                  <strong className="text-[#0f2544] dark:text-white">Experience:</strong>{" "}
                  {f.experience}
                </p>
                <p className="flex items-center gap-1.5 font-mono text-[11px] text-[#4b5563]">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{f.email}</span>
                </p>
              </div>

              <div className="md:col-span-3 flex flex-wrap md:justify-end gap-1.5">
                {f.areas_of_expertise.map((exp) => (
                  <Badge key={exp} variant="outline" className="text-[11px]">
                    {exp}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
