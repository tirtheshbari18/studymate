"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  FileText,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Phone,
  UserCheck,
} from "lucide-react";
import { GlobalSearchBar } from "@/components/layout/global-search-bar";
import { ArchivalPhotoFrame } from "@/components/ui/archival-photo-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PdfViewerModal } from "@/components/ui/pdf-viewer-modal";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { formatDate } from "@/lib/utils";
import type {
  CollegeEvent,
  Course,
  Department,
  GalleryItem,
  Notice,
  NoticeCategory,
  PlatformStats,
  StudentProject,
  Subject,
  WebsiteSettings,
} from "@/types";

export function HomeClient({
  settings,
  departments,
  courses,
  subjects,
  notices,
  events,
  projects,
}: {
  settings: WebsiteSettings;
  stats: PlatformStats;
  departments: Department[];
  courses: Course[];
  subjects: Subject[];
  notices: Notice[];
  events: CollegeEvent[];
  projects: StudentProject[];
  galleries: GalleryItem[];
}) {
  const [noticeFilter, setNoticeFilter] = useState<NoticeCategory | "all">("all");
  const [pdfPreview, setPdfPreview] = useState<{ title: string; url: string } | null>(null);

  const visibleNotices = notices
    .filter((n) => noticeFilter === "all" || n.category === noticeFilter)
    .slice(0, 6);

  return (
    <div className="flex flex-col overflow-x-hidden">
      {/* BAND 1: Editorial Institutional Masthead */}
      <section className="border-b border-[#dfdcd5] dark:border-[#252e3d] bg-[#faf9f6] dark:bg-[#0d1117]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7 min-w-0 space-y-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
                <span>Est. 1991</span>
                <span className="text-[#cfc9be] dark:text-[#2a3444]">•</span>
                <span>Terna Public Charitable Trust</span>
                <span className="text-[#cfc9be] dark:text-[#2a3444]">•</span>
                <span>Nerul, Navi Mumbai</span>
              </div>

              <div className="border-l-[3px] border-[#9b1c24] pl-5 space-y-3">
                <h1 className="font-serif-display text-3xl font-bold tracking-tight text-[#0f2544] dark:text-white sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                  {settings.hero_heading}
                </h1>
                <p className="max-w-[58ch] text-base leading-relaxed text-[#374151] dark:text-[#cbd5e1]">
                  {settings.hero_subheading}
                </p>
              </div>

              <div className="max-w-2xl">
                <GlobalSearchBar size="lg" />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild size="lg" variant="default">
                  <Link href="/academics">
                    Explore Academics
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/admissions">Admissions &amp; DTE Info</Link>
                </Button>
                <Button asChild size="lg" variant="ghost">
                  <Link href="/resources">Study Resources &amp; Question Bank</Link>
                </Button>
              </div>

              {/* Quick Campus Wayfinding Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[#dfdcd5] dark:bg-[#252e3d] border border-[#dfdcd5] dark:border-[#252e3d] rounded-[4px] overflow-hidden pt-0">
                {[
                  { href: "/departments", label: "Departments", icon: Layers },
                  { href: "/admissions", label: "Admissions (CAP)", icon: GraduationCap },
                  { href: "/student-corner", label: "Student Corner", icon: BookOpen },
                  { href: "/faculty", label: "Faculty Directory", icon: UserCheck },
                ].map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="flex items-center gap-2 bg-white dark:bg-[#141a23] px-3.5 py-3 text-xs font-semibold text-[#141a24] dark:text-[#eceae4] hover:bg-[#f2efe9] dark:hover:bg-[#1b222e] transition-colors"
                    >
                      <Icon className="h-3.5 w-3.5 text-[#9b1c24] dark:text-[#d94e56] shrink-0" />
                      <span className="truncate">{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Right Framed Photograph Plate & Verified Facts Ledger */}
            <div className="lg:col-span-5 min-w-0 space-y-4">
              <ArchivalPhotoFrame
                src={settings.hero_image_url}
                alt="Terna Engineering College — Academic Complex, Nerul"
                plateCode="PLATE 01"
                caption="Main Institutional Campus — Plot No. 12, Sector-22, Opp. Nerul Railway Station"
                aspectClass="aspect-[16/10]"
              />

              <dl className="grid grid-cols-2 gap-px bg-[#dfdcd5] dark:bg-[#252e3d] border border-[#dfdcd5] dark:border-[#252e3d] rounded-[4px] overflow-hidden">
                {settings.stats_placeholders.map((item) => (
                  <div key={item.label} className="bg-white dark:bg-[#141a23] px-3.5 py-3">
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-[#6b7280] dark:text-[#9aa4b2]">
                      {item.label}
                    </dt>
                    <dd className="mt-1 text-xs font-semibold text-[#0f2544] dark:text-white">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 2: About, Governance & Vision / Mission Editorial Spread */}
      <section className="border-b border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#11161f] py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
          <DemoNoticeBanner />

          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 min-w-0 space-y-4">
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
                Institution Profile
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#0f2544] dark:text-white leading-tight">
                Engineering Education in Navi Mumbai Since 1991
              </h2>
              <p className="text-sm leading-relaxed text-[#374151] dark:text-[#cbd5e1]">
                {settings.about_intro}
              </p>
              <div className="border-t border-[#e5e2db] dark:border-[#252e3d] pt-3 text-xs text-[#4b5563] dark:text-[#9aa4b2] space-y-1">
                <div>
                  <strong className="text-[#0f2544] dark:text-white">Office of the Principal:</strong>{" "}
                  {settings.principal_name}
                </div>
                <div>{settings.principal_designation}</div>
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <Button asChild size="sm" variant="default">
                  <Link href="/about">
                    History &amp; Principal&apos;s Message
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link href="/academics/regulations">Ordinances &amp; Regulations</Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7 min-w-0 divide-y divide-[#dfdcd5] dark:divide-[#252e3d] border-y border-[#dfdcd5] dark:border-[#252e3d]">
              <div className="py-5 sm:py-6 flex flex-col sm:flex-row gap-4">
                <div className="sm:w-36 shrink-0 font-mono text-xs font-bold uppercase tracking-wider text-[#9b1c24] dark:text-[#ef9a9f]">
                  Institutional Vision
                </div>
                <p className="font-serif-display text-base sm:text-lg leading-relaxed text-[#0f2544] dark:text-[#eceae4]">
                  &ldquo;{settings.vision}&rdquo;
                </p>
              </div>
              <div className="py-5 sm:py-6 flex flex-col sm:flex-row gap-4">
                <div className="sm:w-36 shrink-0 font-mono text-xs font-bold uppercase tracking-wider text-[#0f2544] dark:text-[#cbd5e1]">
                  Institutional Mission
                </div>
                <p className="text-sm sm:text-base leading-relaxed text-[#374151] dark:text-[#cbd5e1]">
                  {settings.mission}
                </p>
              </div>
              <div className="py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#4b5563] dark:text-[#9aa4b2]">
                <span>
                  <strong className="text-[#0f2544] dark:text-white">Affiliations &amp; Recognition:</strong>{" "}
                  {settings.affiliation_status}
                </span>
                <Link
                  href="/about#management"
                  className="font-semibold text-[#9b1c24] dark:text-[#ef9a9f] hover:underline shrink-0"
                >
                  Trust &amp; Governance →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 3: Academic Departments Prospectus Ledger (Structured Directory, Not Card Soup) */}
      <section className="border-b border-[#dfdcd5] dark:border-[#252e3d] bg-[#faf9f6] dark:bg-[#0d1117] py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#cfc9be] dark:border-[#252e3d] pb-4">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
                Academic Departments &amp; Programs
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#0f2544] dark:text-white mt-1">
                Engineering Departments ({departments.length})
              </h2>
              <p className="text-sm text-[#4b5563] dark:text-[#9aa4b2] mt-1 max-w-2xl">
                Explore B.E. and postgraduate streams, departmental laboratories, student chapters, and faculty rosters.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm" variant="outline">
                <Link href="/academics/courses">Courses ({courses.length})</Link>
              </Button>
              <Button asChild size="sm" variant="default">
                <Link href="/departments">
                  Full Department Directory
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] divide-y divide-[#ece9e2] dark:divide-[#252e3d]">
            {departments.map((dept, index) => (
              <div
                key={dept.id}
                className="grid gap-3 p-4 sm:px-6 sm:py-4 md:grid-cols-12 md:items-center hover:bg-[#faf9f6] dark:hover:bg-[#18202c] transition-colors"
              >
                <div className="md:col-span-4 min-w-0 flex items-start gap-3">
                  <span className="font-mono text-xs text-[#6b7280] pt-0.5 w-6 shrink-0">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/departments/${dept.slug}`}
                        className="font-serif-display text-base font-bold text-[#0f2544] dark:text-white hover:text-[#9b1c24] dark:hover:text-[#ef9a9f]"
                      >
                        {dept.name}
                      </Link>
                      <Badge variant="default" className="font-mono text-[10px]">
                        {dept.short_name}
                      </Badge>
                    </div>
                    <div className="text-[11px] text-[#6b7280] mt-0.5">
                      {dept.programs.join(" • ")}
                    </div>
                  </div>
                </div>

                <p className="md:col-span-5 min-w-0 text-xs sm:text-sm text-[#4b5563] dark:text-[#9aa4b2] leading-relaxed">
                  {dept.description}
                </p>

                <div className="md:col-span-3 min-w-0 flex flex-wrap md:justify-end items-center gap-2">
                  <span className="text-[11px] text-[#6b7280] md:hidden lg:inline">
                    {dept.laboratories[0]?.name || "Laboratories Configured"}
                  </span>
                  <Link
                    href={`/departments/${dept.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#9b1c24] dark:text-[#ef9a9f] hover:underline shrink-0"
                  >
                    Department Page <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BAND 4: Official Notices Gazette & Campus Calendar (Asymmetric Newspaper Split) */}
      <section className="border-b border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#11161f] py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Left 7: Document-Style Notice Archive */}
            <div className="lg:col-span-7 min-w-0 space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#cfc9be] dark:border-[#252e3d] pb-3">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
                    Circulars &amp; Announcements
                  </div>
                  <h2 className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white mt-0.5">
                    Notices &amp; Circular Archive
                  </h2>
                </div>
                <Link
                  href="/notices"
                  className="text-xs font-semibold text-[#0f2544] dark:text-[#cbd5e1] hover:text-[#9b1c24] inline-flex items-center gap-1"
                >
                  All Circulars <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["all", "All"],
                    ["general", "General"],
                    ["admissions", "Admissions"],
                    ["examinations", "Examinations"],
                    ["academics", "Academics"],
                    ["department", "Department"],
                  ] as const
                ).map(([cat, label]) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setNoticeFilter(cat)}
                    className={`rounded-[3px] px-2.5 py-1 text-xs font-semibold cursor-pointer transition-colors border ${
                      noticeFilter === cat
                        ? "border-[#0f2544] bg-[#0f2544] text-white dark:border-[#1e4378] dark:bg-[#1e4378]"
                        : "border-[#dfdcd5] dark:border-[#2a3342] bg-[#faf9f6] dark:bg-[#141a23] text-[#374151] dark:text-[#cbd5e1] hover:border-[#9b1c24]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="divide-y divide-[#e5e2db] dark:divide-[#252e3d] border-y border-[#e5e2db] dark:border-[#252e3d]">
                {visibleNotices.map((n) => (
                  <article key={n.id} className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#6b7280]">
                          {formatDate(n.created_at)}
                        </span>
                        <Badge variant="default" className="uppercase text-[10px]">
                          {n.category}
                        </Badge>
                        {n.is_important && (
                          <Badge variant="crimson" className="text-[10px]">
                            Priority
                          </Badge>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold text-[#0f2544] dark:text-white leading-snug">
                        {n.title}
                      </h3>
                      <p className="text-xs text-[#4b5563] dark:text-[#9aa4b2] line-clamp-2">
                        {n.content}
                      </p>
                    </div>
                    {n.attachment_url && (
                      <button
                        type="button"
                        onClick={() => setPdfPreview({ title: n.title, url: n.attachment_url! })}
                        className="inline-flex items-center gap-1 rounded-[3px] border border-[#d6d2c9] dark:border-[#2a3342] px-2.5 py-1.5 text-[11px] font-semibold text-[#0f2544] dark:text-white hover:border-[#9b1c24] shrink-0 cursor-pointer self-start"
                      >
                        <FileText className="h-3.5 w-3.5 text-[#9b1c24]" />
                        View PDF
                      </button>
                    )}
                  </article>
                ))}
              </div>
            </div>

            {/* Right 5: Chronological Events & Student Chapter Schedule */}
            <div className="lg:col-span-5 min-w-0 space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#cfc9be] dark:border-[#252e3d] pb-3">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
                    Seminars, Workshops &amp; Chapters
                  </div>
                  <h2 className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white mt-0.5">
                    Campus Calendar &amp; Events
                  </h2>
                </div>
                <Link
                  href="/campus-life"
                  className="text-xs font-semibold text-[#0f2544] dark:text-[#cbd5e1] hover:text-[#9b1c24] inline-flex items-center gap-1"
                >
                  Campus Life <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="divide-y divide-[#e5e2db] dark:divide-[#252e3d] border-y border-[#e5e2db] dark:border-[#252e3d]">
                {events.slice(0, 4).map((evt) => (
                  <div key={evt.id} className="py-3.5 flex gap-3.5 items-start">
                    <div className="w-16 shrink-0 rounded-[4px] border border-[#dfdcd5] dark:border-[#2a3342] bg-[#faf9f6] dark:bg-[#141a23] px-2 py-2 text-center">
                      <div className="font-mono text-[10px] uppercase text-[#9b1c24] dark:text-[#ef9a9f] font-bold">
                        {evt.category.replace("_", " ").slice(0, 8)}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] font-semibold text-[#0f2544] dark:text-white">
                        {evt.event_date.slice(5)}
                      </div>
                    </div>
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-sm font-semibold text-[#0f2544] dark:text-white leading-snug">
                        {evt.title}
                      </h3>
                      <p className="text-xs text-[#4b5563] dark:text-[#9aa4b2] line-clamp-2">
                        {evt.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#6b7280] font-mono">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {evt.time_label}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {evt.location}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {projects.length > 0 && (
                <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-[#faf9f6] dark:bg-[#141a23] p-4 space-y-2">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#9b1c24] dark:text-[#ef9a9f] font-bold">
                    Student Projects &amp; Chapters
                  </div>
                  <p className="text-xs text-[#374151] dark:text-[#cbd5e1] leading-relaxed">
                    Active technical chapters including <strong>IEI, IEEE, CSI, ACM</strong> alongside student projects at{" "}
                    <strong>Terna Incubation Centre (TIC)</strong> and <strong>e-Yantra Lab</strong>.
                  </p>
                  <Link
                    href="/campus-life"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0f2544] dark:text-white hover:underline"
                  >
                    Explore Student Projects &amp; Gallery <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* BAND 5: Central Library, Laboratories & Infrastructure Lead Spread */}
      <section className="border-b border-[#dfdcd5] dark:border-[#252e3d] bg-[#faf9f6] dark:bg-[#0d1117] py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
                Campus Infrastructure
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#0f2544] dark:text-white mt-0.5">
                Library, Laboratories &amp; Centres of Excellence
              </h2>
            </div>
            <Link
              href="/facilities"
              className="text-xs font-semibold text-[#0f2544] dark:text-[#cbd5e1] hover:text-[#9b1c24] inline-flex items-center gap-1"
            >
              Inspect All Facilities <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6 min-w-0">
              <ArchivalPhotoFrame
                src={settings.facilities[0]?.image_url}
                alt="Central Engineering Library (Est. 1991) & Research Workspaces"
                plateCode="PLATE 02"
                caption="Central Library (est. 1991), OPAC digital repository, and computing laboratories"
                aspectClass="aspect-[16/10]"
              />
            </div>

            <div className="lg:col-span-6 min-w-0 divide-y divide-[#dfdcd5] dark:divide-[#252e3d] border-y border-[#dfdcd5] dark:border-[#252e3d]">
              {settings.facilities.map((fac, idx) => (
                <div key={fac.id} className="py-4 flex gap-4 items-start">
                  <span className="font-mono text-sm font-bold text-[#9b1c24] dark:text-[#ef9a9f] w-7 shrink-0 pt-0.5">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#0f2544] dark:text-white">
                        {fac.name}
                      </h3>
                      <span className="font-mono text-[10px] text-[#6b7280] uppercase">
                        {fac.category}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#4b5563] dark:text-[#9aa4b2]">
                      {fac.description}
                    </p>
                    <div className="text-[11px] font-medium text-[#0f2544] dark:text-[#cbd5e1] pt-0.5">
                      {fac.highlights.join(" • ")}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BAND 6: Academic Resources, Portals & Admissions Desk Strip */}
      <section className="bg-white dark:bg-[#11161f] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-px bg-[#dfdcd5] dark:bg-[#252e3d] border border-[#dfdcd5] dark:border-[#252e3d] rounded-[4px] overflow-hidden md:grid-cols-3">
            <div className="bg-[#faf9f6] dark:bg-[#141a23] p-6 space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#9b1c24] dark:text-[#ef9a9f] font-bold">
                01 / Academic Workbooks
              </div>
              <h3 className="font-serif-display text-lg font-bold text-[#0f2544] dark:text-white">
                Study Resources &amp; Question Bank
              </h3>
              <p className="text-xs leading-relaxed text-[#4b5563] dark:text-[#9aa4b2]">
                Navigate {subjects.length} foundational subjects with 2, 4, 5, 8, and 10-mark sample workbooks, KaTeX equations, diagrams, and A4 PDF downloads.
              </p>
              <Link
                href="/resources"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0f2544] dark:text-white hover:text-[#9b1c24]"
              >
                Open Study Resources <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="bg-[#faf9f6] dark:bg-[#141a23] p-6 space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#9b1c24] dark:text-[#ef9a9f] font-bold">
                02 / Role-Based Portals
              </div>
              <h3 className="font-serif-display text-lg font-bold text-[#0f2544] dark:text-white">
                Student, Faculty &amp; Admin Portals
              </h3>
              <p className="text-xs leading-relaxed text-[#4b5563] dark:text-[#9aa4b2]">
                Authenticated portals for personal notes, timetables, bookmarks, faculty assignment uploads, review queues, and website governance.
              </p>
              <div className="flex flex-wrap gap-3 text-xs font-semibold">
                <Link href="/dashboard" prefetch={false} className="text-[#0f2544] dark:text-white hover:underline">
                  Student Portal →
                </Link>
                <Link href="/faculty-portal" prefetch={false} className="text-[#9b1c24] dark:text-[#ef9a9f] hover:underline">
                  Faculty Portal →
                </Link>
              </div>
            </div>

            <div className="bg-[#faf9f6] dark:bg-[#141a23] p-6 space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#9b1c24] dark:text-[#ef9a9f] font-bold">
                03 / Nerul Campus Admissions
              </div>
              <h3 className="font-serif-display text-lg font-bold text-[#0f2544] dark:text-white">
                Admissions Enquiry &amp; Guidance
              </h3>
              <div className="space-y-1 text-xs text-[#4b5563] dark:text-[#9aa4b2]">
                <p className="flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-[#9b1c24] shrink-0" />
                  DTE Code: 03190 (MHT-CET / JEE Main / GATE)
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-[#9b1c24] shrink-0" />
                  022-61115444 (30 Lines)
                </p>
                <p className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[#9b1c24] shrink-0" />
                  {settings.admissions_email}
                </p>
              </div>
              <Link
                href="/admissions"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#9b1c24] dark:text-[#ef9a9f] hover:underline"
              >
                Admissions &amp; Enquiry Form <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <PdfViewerModal
        open={Boolean(pdfPreview)}
        onOpenChange={(open) => !open && setPdfPreview(null)}
        title={pdfPreview?.title || "Document Preview"}
        url={pdfPreview?.url || ""}
      />
    </div>
  );
}
