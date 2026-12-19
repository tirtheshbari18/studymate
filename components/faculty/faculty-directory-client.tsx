"use client";

import React, { useMemo, useState } from "react";
import { Mail, Search, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { DemoNoticeBanner, EmptyState } from "@/components/ui/state-blocks";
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
        const hay = `${f.display_name} ${f.designation} ${f.department_name} ${f.qualification} ${f.areas_of_expertise.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [faculty, query, departmentId]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-2">
        <Badge variant="gold">Faculty &amp; Staff Directory (Demo Placeholders)</Badge>
        <h1 className="font-serif-display text-3xl font-bold text-[#0b1f3a] dark:text-white sm:text-4xl">
          Faculty &amp; Academic Staff Directory
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
          Placeholder faculty profiles are shown to demonstrate department search and expertise
          filtering without fabricating real faculty names. Administrators can replace placeholders
          with verified faculty records.
        </p>
      </div>

      <DemoNoticeBanner compact />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2 relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search faculty by name, designation, or area of expertise..."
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
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((f) => (
            <Card key={f.id} className="hover:border-[#c89b3c] transition-colors">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start gap-3.5">
                  { }
                  <img
                    src={f.photo_url}
                    alt={f.display_name}
                    className="h-16 w-16 rounded-xl object-cover border border-[#c89b3c]/40"
                  />
                  <div className="space-y-1 min-w-0">
                    <Badge variant="warning">Demo Placeholder</Badge>
                    <h2 className="text-sm font-bold text-[#0b1f3a] dark:text-white leading-snug">
                      {f.display_name}
                    </h2>
                    <p className="text-xs font-semibold text-[#9a7222] dark:text-[#e5be67]">
                      {f.designation}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <p className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>{f.department_name}</span>
                  </p>
                  <p>
                    <strong>Qualification:</strong> {f.qualification}
                  </p>
                  <p>
                    <strong>Experience:</strong> {f.experience}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{f.email}</span>
                  </p>
                </div>

                {f.areas_of_expertise.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {f.areas_of_expertise.map((exp) => (
                      <Badge key={exp} variant="outline" className="text-[11px]">
                        {exp}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
