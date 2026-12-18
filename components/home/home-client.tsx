"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileDown,
  GraduationCap,
  Layers,
  Search,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { GlobalSearchBar } from "@/components/layout/global-search-bar";
import { useAppContext } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import type {
  Chapter,
  EducationBoard,
  EducationLevel,
  PlatformStats,
  QuestionWithDetails,
  Subject,
  University,
} from "@/types";

const FAQS = [
  {
    q: "How is ExamEase different from generic lecture or notes websites?",
    a: "ExamEase organizes every answer strictly by Board/University → Course → Semester → Subject → Chapter → Marks (2, 5, 8, 10 marks), showing definitions, keywords, diagrams, formulas, and exam-writing structure tailored to marks.",
  },
  {
    q: "Is ExamEase completely free for students?",
    a: "Yes. Reading structured model answers, using revision tools, practicing mock tests, and exporting A4 PDF workbooks are completely free.",
  },
  {
    q: "Are demonstration answers marked as official university material?",
    a: "No. All sample data is clearly labeled as Demonstration Content, and answers only display a Teacher Reviewed badge after passing the explicit review workflow.",
  },
  {
    q: "Can teachers contribute and verify model answers?",
    a: "Yes. Educators can register or sign in to the Teacher Portal to submit structured answers with diagrams and formulas, and authorized reviewers can review, approve, or request revisions.",
  },
  {
    q: "Does ExamEase support printing and offline PDF study?",
    a: "Yes. Every question, chapter, subject, and personal collection can be printed in A4 format or exported as a clean multi-page PDF workbook with cover page and page numbering.",
  },
];

export function HomeClient({
  stats,
  universities,
  boards,
  levels,
  subjects,
  recentQuestions,
  chapters,
}: {
  stats: PlatformStats;
  universities: University[];
  boards: EducationBoard[];
  levels: EducationLevel[];
  subjects: Subject[];
  recentQuestions: QuestionWithDetails[];
  chapters: Chapter[];
}) {
  const { strings } = useAppContext();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="flex flex-col">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-gradient-to-b from-blue-50/80 via-white to-slate-50 dark:from-[#0b1729] dark:via-[#070d18] dark:to-[#070d18]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 px-3.5 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300 shadow-xs">
                <Sparkles className="h-3.5 w-3.5" />
                {strings.tagline}
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-[#0f2942] dark:text-white sm:text-5xl lg:leading-[1.12]">
                {strings.hero.heading}
              </h1>

              <p className="max-w-2xl text-base text-slate-600 dark:text-slate-300 sm:text-lg leading-relaxed">
                {strings.hero.description}
              </p>

              <div className="max-w-2xl">
                <GlobalSearchBar size="lg" />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild size="lg">
                  <Link href="/browse">
                    {strings.hero.browseCta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/subjects">{strings.hero.exploreCta}</Link>
                </Button>
                <Button asChild size="lg" variant="ghost">
                  <Link href="/tools">Try Study Tools</Link>
                </Button>
              </div>

              {/* Honest Live Database Counts */}
              <div className="grid grid-cols-2 gap-3 pt-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-3">
                  <div className="text-xl font-extrabold text-[#0f2942] dark:text-blue-400">
                    {stats.total_subjects}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    Demo Subjects
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-3">
                  <div className="text-xl font-extrabold text-[#0f2942] dark:text-blue-400">
                    {stats.total_chapters}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    Structured Chapters
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-3">
                  <div className="text-xl font-extrabold text-[#0f2942] dark:text-blue-400">
                    {stats.published_questions}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    Published Q&amp;As
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-3">
                  <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                    {stats.verified_questions}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    Reviewed Samples
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl border border-blue-200/70 dark:border-slate-800 bg-white dark:bg-[#0f1b2d] p-3 shadow-xl">
                <img
                  src="/images/hero-workbook.svg"
                  alt="Illustration of an ExamEase marks-wise structured answer workbook"
                  className="w-full h-auto rounded-2xl"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6">
        <DemoNoticeBanner />
      </div>

      {/* 2 & 3. POPULAR UNIVERSITIES & BOARDS */}
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 space-y-10">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Popular Universities */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Building2 className="h-5 w-5 text-blue-600" />
                Popular Universities
              </h2>
              <Link href="/browse" className="text-xs font-semibold text-blue-600 hover:underline">
                View all →
              </Link>
            </div>
            <div className="grid gap-4">
              {universities.map((uni) => (
                <Card key={uni.id} className="hover:border-blue-300 transition-all">
                  <CardContent className="p-5 flex items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <Badge variant="navy">{uni.short_name}</Badge>
                        {uni.is_demo && <Badge variant="warning">Demo Hierarchy</Badge>}
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {uni.name}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {uni.description}
                      </p>
                      <div className="pt-1">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/universities/${uni.slug}`}>
                            Explore Courses &amp; Semesters <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Popular Boards */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-blue-600" />
                Popular Education Boards
              </h2>
              <Link href="/browse" className="text-xs font-semibold text-blue-600 hover:underline">
                Browse Std 8–12 →
              </Link>
            </div>
            <div className="grid gap-4">
              {boards.map((board) => (
                <Card key={board.id} className="hover:border-blue-300 transition-all">
                  <CardContent className="p-5 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <Badge variant="default">{board.short_name}</Badge>
                      {board.is_demo && <Badge variant="warning">Demo Category</Badge>}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {board.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      {board.description}
                    </p>
                    <div className="pt-1">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/universities/${board.slug}`}>
                          Open Board Workbooks <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* 4. BROWSE BY EDUCATION LEVEL */}
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Browse by Education Level
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {levels.map((lvl) => (
              <Link
                key={lvl.id}
                href={`/browse?levelId=${encodeURIComponent(lvl.id)}`}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1b2d] p-5 shadow-sm transition-all hover:border-blue-400 hover:shadow-md"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                  <Layers className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600">
                  {lvl.name}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {lvl.description}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* 5. FEATURED SUBJECTS */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Featured Subjects
            </h2>
            <Link href="/subjects" className="text-xs font-semibold text-blue-600 hover:underline">
              Explore all {subjects.length} subjects →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {subjects.slice(0, 6).map((subj) => {
              const chCount = chapters.filter((c) => c.subject_id === subj.id).length;
              return (
                <Link
                  key={subj.id}
                  href={`/subjects/${subj.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1b2d] p-5 shadow-sm transition-all hover:border-blue-400 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <Badge variant="default">{subj.code}</Badge>
                      <span className="text-xs text-slate-500">{chCount} Chapters</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600">
                      {subj.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {subj.overview}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs font-semibold text-blue-700 dark:text-blue-400">
                    <span>Marks: {subj.total_marks}</span>
                    <span className="inline-flex items-center gap-1">
                      Open Subject <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* 6. RECENTLY ADDED WORKBOOKS */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Recently Added Model Answers
            </h2>
            <Link href="/search" className="text-xs font-semibold text-blue-600 hover:underline">
              Search all questions →
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {recentQuestions.slice(0, 4).map((item) => (
              <Card key={item.question.id} className="hover:border-blue-300 transition-colors">
                <CardContent className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="navy">{item.question.marks} Marks</Badge>
                      <Badge variant="outline">{item.subject.title}</Badge>
                    </div>
                    {item.question.is_teacher_verified ? (
                      <Badge variant="success">
                        <CheckCircle2 className="h-3 w-3" /> Teacher Reviewed
                      </Badge>
                    ) : (
                      <Badge variant="warning">Pending Review</Badge>
                    )}
                  </div>
                  <Link
                    href={`/subjects/${item.subject.slug}/${item.chapter.slug}/${item.question.slug}`}
                    className="block text-base font-bold text-slate-900 dark:text-white hover:text-blue-600"
                  >
                    {item.question.title}
                  </Link>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {item.answer.definition || item.question.question_text}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 7. HOW EXAMEASE WORKS */}
      <section
        id="how-it-works"
        className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1526] py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <Badge variant="default">4-Step Workflow</Badge>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              How ExamEase Works
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Navigate directly from your syllabus hierarchy to examination-ready answers.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                title: "Select Hierarchy",
                desc: "Choose your University or Board, Degree/Standard, Branch, and Semester.",
              },
              {
                step: "02",
                title: "Filter by Marks",
                desc: "Pick 2-mark definitions, 5-mark structured explanations, or 10-mark derivations.",
              },
              {
                step: "03",
                title: "Study Structure & Keywords",
                desc: "Review highlighted marking keywords, labeled diagrams, formulas, and exam tips.",
              },
              {
                step: "04",
                title: "Practice & Export PDF",
                desc: "Write practice responses, test yourself with timers, or export A4 workbooks.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5"
              >
                <div className="text-xs font-extrabold text-blue-600 dark:text-blue-400">
                  STEP {item.step}
                </div>
                <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8 & 9. PLATFORM FEATURES & WHY STUDENTS CHOOSE EXAMEASE */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 space-y-12">
        <div className="grid gap-8 lg:grid-cols-2 items-start">
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Platform Features Built for Scoring Higher
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { icon: BookOpen, title: "Marks-Adapted Templates", desc: "2M, 5M, and 10M structures tailored to word-length expectations." },
                { icon: Search, title: "Typo-Tolerant Search", desc: "Instant suggestions across questions, formulas, and keywords." },
                { icon: FileDown, title: "A4 PDF & Print Engine", desc: "Clean cover pages, headers, page numbers, and diagram scaling." },
                { icon: Award, title: "Revision & Practice Suite", desc: "Practice mode checklists, mock tests, formula & diagram libraries." },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1b2d] p-4"
                  >
                    <Icon className="h-5 w-5 text-blue-600 mb-2" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {feat.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      {feat.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1b2d] p-6 space-y-4">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Why Students Choose ExamEase
            </h2>
            <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
              {[
                "Eliminates scattered notes by organizing every answer strictly by syllabus chapter.",
                "Highlights exact technical keywords examiners look for while checking papers.",
                "Shows how much to write for 2, 5, and 10 marks without fluff or confusion.",
                "Displays mathematical KaTeX formulas, code snippets, and crisp vector diagrams.",
                "100% free access with honest verification labels and zero paywalls.",
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 10. TEACHER CONTRIBUTION SECTION */}
        <div className="rounded-3xl bg-gradient-to-r from-[#0f2942] to-[#1d4ed8] p-8 text-white shadow-lg">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                <UserCheck className="h-3.5 w-3.5" /> Educator &amp; Reviewer Portal
              </div>
              <h2 className="text-2xl font-extrabold sm:text-3xl">
                Are You an Educator? Help Students Write Better Answers.
              </h2>
              <p className="text-sm text-blue-100">
                Submit structured model answers, upload crisp labeled diagrams, peer-review
                submissions through our verification workflow, and earn public reviewer attribution.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Button asChild size="lg" className="bg-white text-[#0f2942] hover:bg-blue-50">
                <Link href="/teacher">Open Teacher Portal</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/40 bg-transparent text-white hover:bg-white/10"
              >
                <Link href="/register">Register as Teacher</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* 11. FAQ SECTION */}
        <div className="mx-auto max-w-3xl space-y-4">
          <h2 className="text-center text-2xl font-extrabold text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <div className="space-y-2.5">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1b2d]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-slate-900 dark:text-white cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 dark:border-slate-800 px-5 py-3.5 text-sm text-slate-600 dark:text-slate-300">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
