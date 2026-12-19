"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Bell,
  Building2,
  Calendar,
  Compass,
  FileCheck2,
  FileText,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import { GlobalSearchBar } from "@/components/layout/global-search-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  stats,
  departments,
  courses,
  subjects,
  notices,
  events,
  projects,
  galleries,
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
  const [noticeTab, setNoticeTab] = useState<"all" | NoticeCategory>("all");
  const [pdfPreview, setPdfPreview] = useState<{ title: string; url: string } | null>(null);

  const filteredNotices =
    noticeTab === "all" ? notices : notices.filter((n) => n.category === noticeTab);

  const quickLinks = [
    { href: "/admissions", label: "Admissions", desc: "Courses, checklist & enquiry", icon: GraduationCap },
    { href: "/academics/courses", label: "Academic Programs", desc: "B.E. / B.Tech & Diploma", icon: Layers },
    { href: "/departments", label: "Departments", desc: "Labs, faculty & syllabus", icon: Building2 },
    { href: "/dashboard", label: "Student Portal", desc: "Notes, timetable & progress", icon: Compass },
    { href: "/faculty-portal", label: "Faculty Portal", desc: "Upload notes & assignments", icon: UserCheck },
    { href: "/academics/examinations", label: "Examination Info", desc: "Guidelines & question bank", icon: FileCheck2 },
    { href: "/notices", label: "Notices", desc: "Circulars & updates", icon: Bell },
    { href: "/contact", label: "Contact", desc: "Address, feedback & queries", icon: Mail },
  ];

  return (
    <div className="flex flex-col">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-[#0b1f3a] text-white border-b border-[#c89b3c]/30">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-25 bg-cover bg-center"
          style={{ backgroundImage: `url(${settings.hero_image_url || "/images/campus-hero.svg"})` }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#071529]/95 via-[#0b1f3a]/90 to-[#0b1f3a]/70"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-18">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[#c89b3c]/60 bg-[#071529]/80 px-3.5 py-1 text-xs font-semibold text-[#e5be67]">
                <Sparkles className="h-3.5 w-3.5" />
                Kasturi College of Engineering • Demonstration Academic Portal
              </div>

              <h1 className="font-serif-display text-3xl font-bold tracking-tight text-white sm:text-5xl lg:leading-[1.12]">
                {settings.hero_heading}
              </h1>

              <p className="max-w-2xl text-base text-slate-200 sm:text-lg leading-relaxed">
                {settings.hero_subheading}
              </p>

              <div className="max-w-2xl">
                <GlobalSearchBar size="lg" />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild size="lg" variant="gold">
                  <Link href="/academics">
                    Explore Academics
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-white/30 bg-white/10 text-white hover:bg-white/20 dark:bg-white/10"
                >
                  <Link href="/admissions">Admissions Information</Link>
                </Button>
                <Button asChild size="lg" variant="ghost" className="text-[#e5be67] hover:bg-white/10">
                  <Link href="/resources">Study Resources &amp; Question Bank</Link>
                </Button>
              </div>
            </motion.div>

            {/* Right Showcase Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="lg:col-span-5"
            >
              <div className="overflow-hidden rounded-2xl border border-[#c89b3c]/50 bg-[#071529]/85 shadow-2xl">
                { }
                <img
                  src={settings.hero_image_url || "/images/campus-hero.svg"}
                  alt="Illustrative campus view of Kasturi College of Engineering"
                  className="h-56 w-full object-cover sm:h-64"
                />
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#e5be67]">
                      Institutional Status
                    </span>
                    <Badge variant="gold">Demo Mode</Badge>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {settings.affiliation_status}
                  </p>
                  <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                    <div className="rounded-lg bg-white/5 border border-white/10 p-2">
                      <div className="text-base font-extrabold text-white">{stats.total_departments}</div>
                      <div className="text-[10px] text-slate-300">Demo Depts</div>
                    </div>
                    <div className="rounded-lg bg-white/5 border border-white/10 p-2">
                      <div className="text-base font-extrabold text-white">{stats.total_subjects}</div>
                      <div className="text-[10px] text-slate-300">Subjects</div>
                    </div>
                    <div className="rounded-lg bg-white/5 border border-white/10 p-2">
                      <div className="text-base font-extrabold text-[#e5be67]">{stats.published_questions}</div>
                      <div className="text-[10px] text-slate-300">Sample Q&amp;As</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* DEMO NOTICE */}
      <div className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6">
        <DemoNoticeBanner compact />
      </div>

      {/* 2. QUICK LINKS GRID */}
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#9a7222] dark:text-[#e5be67]">
              Campus &amp; Portal Directory
            </span>
            <h2 className="font-serif-display text-2xl font-bold text-[#0b1f3a] dark:text-white">
              Quick Links
            </h2>
          </div>
        </div>
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-4 lg:grid-cols-8">
          {quickLinks.map((q) => {
            const Icon = q.icon;
            return (
              <Link
                key={q.href}
                href={q.href}
                prefetch={false}
                className="group flex flex-col items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b2f] p-4 text-center shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#c89b3c] hover:shadow-md"
              >
                <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl bg-[#0b1f3a]/8 text-[#0b1f3a] dark:bg-blue-950/60 dark:text-[#e5be67] group-hover:bg-[#0b1f3a] group-hover:text-[#e5be67] transition-colors">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold text-slate-900 dark:text-white">{q.label}</span>
                <span className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1">
                  {q.desc}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. ABOUT PREVIEW */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-[#091526]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <Badge variant="gold">About Kasturi College of Engineering</Badge>
              <h2 className="font-serif-display text-2xl font-bold text-[#0b1f3a] dark:text-white sm:text-3xl">
                Institutional Overview, Vision &amp; Mission
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {settings.about_intro}
              </p>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-3.5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                <p>
                  <strong className="text-[#0b1f3a] dark:text-[#e5be67]">Accreditation:</strong>{" "}
                  {settings.accreditation_status}
                </p>
                <p>
                  <strong className="text-[#0b1f3a] dark:text-[#e5be67]">Affiliation:</strong>{" "}
                  {settings.affiliation_status}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <Button asChild>
                  <Link href="/about">
                    Learn More
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/about#principal">Principal&apos;s Message</Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              <Card className="border-t-4 border-t-[#0b1f3a] dark:border-t-blue-500">
                <CardContent className="p-6 space-y-2.5">
                  <Award className="h-6 w-6 text-[#c89b3c]" />
                  <h3 className="text-lg font-bold text-[#0b1f3a] dark:text-white">Our Vision</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {settings.vision}
                  </p>
                </CardContent>
              </Card>
              <Card className="border-t-4 border-t-[#c89b3c]">
                <CardContent className="p-6 space-y-2.5">
                  <GraduationCap className="h-6 w-6 text-[#0b1f3a] dark:text-[#e5be67]" />
                  <h3 className="text-lg font-bold text-[#0b1f3a] dark:text-white">Our Mission</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {settings.mission}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ACADEMIC PROGRAMS */}
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#9a7222] dark:text-[#e5be67]">
              Configurable Curriculum Structure
            </span>
            <h2 className="font-serif-display text-2xl font-bold text-[#0b1f3a] dark:text-white">
              Academic Programs
            </h2>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/academics/courses">View All Courses &amp; Syllabus</Link>
          </Button>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {courses.map((course) => (
            <Card key={course.id} className="hover:border-[#c89b3c] transition-colors">
              <CardContent className="p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="navy">{course.level}</Badge>
                  <Badge variant="gold">
                    {course.duration_years} Years • {course.intake_placeholder}
                  </Badge>
                </div>
                <h3 className="text-lg font-bold text-[#0b1f3a] dark:text-white">{course.name}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">{course.description}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <strong>Eligibility:</strong> {course.eligibility_summary}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button asChild size="sm">
                    <Link href="/academics/syllabus">Explore Syllabus</Link>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <Link href="/admissions">Admission Info</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 5. DEPARTMENTS */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#081221]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#9a7222] dark:text-[#e5be67]">
                Configurable Department Examples (Editable in Admin)
              </span>
              <h2 className="font-serif-display text-2xl font-bold text-[#0b1f3a] dark:text-white">
                Engineering Departments
              </h2>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/departments">Explore All Departments</Link>
            </Button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map((dept) => {
              const deptSubjectsCount = subjects.filter((s) => s.department_id === dept.id).length;
              return (
                <Card
                  key={dept.id}
                  className="group overflow-hidden hover:border-[#c89b3c] hover:shadow-md transition-all"
                >
                  <div className="h-40 w-full overflow-hidden bg-[#0b1f3a]">
                    { }
                    <img
                      src={dept.image_url}
                      alt={dept.name}
                      loading="lazy"
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <CardContent className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <Badge variant="navy">{dept.short_name}</Badge>
                      <span className="text-xs text-slate-500">
                        {deptSubjectsCount} Demo Subjects
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0b1f3a] dark:text-white">
                      {dept.name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {dept.description}
                    </p>
                    <Button asChild size="sm" variant="outline" className="w-full mt-2">
                      <Link href={`/departments/${dept.slug}`}>
                        Open Department
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. LATEST ANNOUNCEMENTS & NOTICES */}
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#9a7222] dark:text-[#e5be67]">
              Official-Style Circulars &amp; Updates
            </span>
            <h2 className="font-serif-display text-2xl font-bold text-[#0b1f3a] dark:text-white">
              Latest Announcements
            </h2>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/notices">View Full Notice Board</Link>
          </Button>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {(
            [
              ["all", "All Notices"],
              ["general", "College Notices"],
              ["examinations", "Examination Updates"],
              ["admissions", "Admission Announcements"],
              ["events", "Events"],
              ["academics", "Academic Notifications"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setNoticeTab(key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                noticeTab === key
                  ? "bg-[#0b1f3a] text-[#e5be67] dark:bg-blue-600 dark:text-white"
                  : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-[#c89b3c]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filteredNotices.slice(0, 6).map((n) => (
            <Card
              key={n.id}
              className={
                n.is_important
                  ? "border-l-4 border-l-[#c89b3c]"
                  : "border-l-4 border-l-[#0b1f3a]/30"
              }
            >
              <CardContent className="p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={n.is_important ? "gold" : "default"} className="capitalize">
                      {n.category}
                    </Badge>
                    {n.is_important && <Badge variant="warning">Important</Badge>}
                  </div>
                  <span className="text-[11px] text-slate-500">{formatDate(n.created_at)}</span>
                </div>
                <h3 className="text-sm font-bold text-[#0b1f3a] dark:text-white">{n.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {n.content}
                </p>
                {n.attachment_url && (
                  <button
                    type="button"
                    onClick={() => setPdfPreview({ title: n.title, url: n.attachment_url! })}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-[#e5be67] hover:underline cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Preview Attached PDF
                  </button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 7. CAMPUS FACILITIES */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-[#091526]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#9a7222] dark:text-[#e5be67]">
                Infrastructure &amp; Learning Spaces
              </span>
              <h2 className="font-serif-display text-2xl font-bold text-[#0b1f3a] dark:text-white">
                Campus Facilities
              </h2>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/facilities">View All Facilities</Link>
            </Button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {settings.facilities.map((fac) => (
              <Card key={fac.id} className="overflow-hidden">
                <div className="h-36 w-full bg-[#0b1f3a]">
                  { }
                  <img
                    src={fac.image_url}
                    alt={fac.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <CardContent className="p-4 space-y-2">
                  <Badge variant="outline">{fac.category}</Badge>
                  <h3 className="text-sm font-bold text-[#0b1f3a] dark:text-white">{fac.name}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    {fac.description}
                  </p>
                  <p className="text-[11px] font-medium text-[#9a7222] dark:text-[#e5be67]">
                    {fac.capacity_placeholder}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CAMPUS LIFE & EVENTS */}
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#9a7222] dark:text-[#e5be67]">
              Student Activities, Workshops &amp; Innovation
            </span>
            <h2 className="font-serif-display text-2xl font-bold text-[#0b1f3a] dark:text-white">
              Campus Life
            </h2>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/campus-life">Explore Events &amp; Gallery</Link>
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {events.slice(0, 2).map((ev) => (
            <Card key={ev.id} className="overflow-hidden">
              <div className="h-40 bg-[#0b1f3a]">
                { }
                <img src={ev.image_url} alt={ev.title} loading="lazy" className="h-full w-full object-cover" />
              </div>
              <CardContent className="p-5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <Badge variant="gold" className="capitalize">
                    {ev.category.replace("_", " ")}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
                    {ev.event_date}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#0b1f3a] dark:text-white">{ev.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {ev.description}
                </p>
                <p className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                  <MapPin className="h-3 w-3" />
                  {ev.location}
                </p>
              </CardContent>
            </Card>
          ))}

          <Card className="flex flex-col justify-between bg-[#0b1f3a] text-white border-[#c89b3c]/40">
            <CardContent className="p-6 space-y-4">
              <Badge variant="gold">Student Projects &amp; Gallery</Badge>
              <h3 className="font-serif-display text-xl font-bold">
                Student Projects &amp; Campus Showcase
              </h3>
              <ul className="space-y-2.5 text-xs text-slate-200">
                {projects.slice(0, 3).map((proj) => (
                  <li key={proj.id} className="rounded-lg bg-white/5 border border-white/10 p-2.5">
                    <div className="font-semibold text-[#e5be67]">{proj.title}</div>
                    <div className="text-slate-300 line-clamp-1">{proj.summary}</div>
                  </li>
                ))}
              </ul>
              <p className="text-[11px] text-slate-300">
                {galleries.length} illustrative campus gallery items configured.
              </p>
              <Button asChild variant="gold" className="w-full">
                <Link href="/campus-life">
                  View Events, Projects &amp; Gallery
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 9. HONEST EDITABLE PLACEHOLDER STATISTICS */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-gradient-to-b from-slate-50 to-white dark:from-[#081221] dark:to-[#060f1d]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif-display text-2xl font-bold text-[#0b1f3a] dark:text-white">
                Institutional Overview &amp; Editable Metrics
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                No fabricated placement or accreditation statistics are shown. Replace placeholder cards from the Admin Dashboard once verified.
              </p>
            </div>
            <Badge variant="outline">
              <ShieldAlert className="h-3.5 w-3.5 text-[#c89b3c]" />
              Verified Data Only Policy
            </Badge>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {settings.stats_placeholders.map((st) => (
              <Card key={st.label}>
                <CardContent className="p-5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">{st.label}</span>
                    {st.is_placeholder && <Badge variant="warning">Placeholder</Badge>}
                  </div>
                  <div className="text-lg font-extrabold text-[#0b1f3a] dark:text-[#e5be67]">
                    {st.value}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-[#c89b3c]/40 bg-[#0b1f3a] p-6 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-serif-display text-xl font-bold">
                Access Student, Faculty &amp; Study Resource Portals
              </h3>
              <p className="text-xs text-slate-300 max-w-2xl">
                Explore structured 2, 4, 5, 8, and 10-mark study answers, PDF workbooks, faculty notes, or sign in to manage college content.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Button asChild variant="gold">
                <Link href="/resources">Study Resources</Link>
              </Button>
              <Button asChild variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20">
                <Link href="/login">
                  <Users className="h-4 w-4" />
                  Portal Login
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <PdfViewerModal
        open={Boolean(pdfPreview)}
        onOpenChange={(open) => !open && setPdfPreview(null)}
        title={pdfPreview?.title || "Document"}
        url={pdfPreview?.url || ""}
      />
    </div>
  );
}
