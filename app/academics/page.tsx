import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AcademicHierarchyExplorer } from "@/components/academics/hierarchy-explorer";
import { Button } from "@/components/ui/button";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { getAcademicHierarchy, getWebsiteSettings } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Academics & Curriculum System",
  description:
    "Academic overview, programs, departments, calendar, regulations, syllabus, examination guidelines, and results for Terna Engineering College, Nerul, Navi Mumbai.",
};

export default function AcademicsPage() {
  const h = getAcademicHierarchy();
  const s = getWebsiteSettings();

  const academicSections = [
    { href: "/academics/courses", title: "Courses & Programs", desc: "Undergraduate & diploma curricula and duration." },
    { href: "/departments", title: "Departments", desc: "All 8 configured engineering streams & labs." },
    { href: "/academics/calendar", title: "Academic Calendar", desc: "Term start, assessment dates & event placeholders." },
    { href: "/academics/regulations", title: "Academic Regulations", desc: "Credit evaluation, attendance & Autonomous ordinances." },
    { href: "/academics/syllabus", title: "Syllabus & PDFs", desc: "Downloadable syllabus structures by semester." },
    { href: "/academics/examinations", title: "Examination Information", desc: "Evaluation format & weekly timetable preview." },
    { href: "/academics/results", title: "Results & Circulars", desc: "University of Mumbai & Autonomous notifications." },
    { href: "/faculty", title: "Faculty Directory", desc: "Search department faculty rosters & specializations." },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      <header className="border-b border-[#dfdcd5] dark:border-[#252e3d] pb-6 space-y-2.5">
        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
          Terna Engineering College • Nerul, Navi Mumbai
        </div>
        <h1 className="font-serif-display text-3xl font-bold text-[#0f2544] dark:text-white sm:text-4xl">
          Academic Overview &amp; Curriculum System
        </h1>
        <p className="text-sm sm:text-base text-[#374151] dark:text-[#cbd5e1] max-w-3xl leading-relaxed">
          Navigate Terna Engineering College&apos;s academic taxonomy across Degree, Branch, Academic Year, Semester, Subject, Unit, Chapter, and Topic.
        </p>
        <p className="text-xs font-mono text-[#6b7280]">{s.affiliation_status}</p>
      </header>

      <DemoNoticeBanner compact />

      <div className="grid gap-px bg-[#dfdcd5] dark:bg-[#252e3d] border border-[#dfdcd5] dark:border-[#252e3d] rounded-[4px] overflow-hidden sm:grid-cols-2 lg:grid-cols-4">
        {academicSections.map((item, idx) => (
          <Link
            key={item.href}
            href={item.href}
            className="group bg-white dark:bg-[#141a23] p-5 hover:bg-[#faf9f6] dark:hover:bg-[#18202c] transition-colors flex flex-col justify-between gap-2"
          >
            <div>
              <div className="font-mono text-[10px] text-[#9b1c24] dark:text-[#ef9a9f]">
                0{idx + 1}
              </div>
              <h2 className="mt-1 font-serif-display text-base font-bold text-[#0f2544] dark:text-white group-hover:text-[#9b1c24]">
                {item.title}
              </h2>
              <p className="mt-1 text-xs text-[#4b5563] dark:text-[#9aa4b2]">{item.desc}</p>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0f2544] dark:text-[#cbd5e1]">
              Open Section <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        ))}
      </div>

      <AcademicHierarchyExplorer
        courses={h.courses}
        branches={h.branches}
        academicYears={h.academic_years}
        semesters={h.semesters}
        subjects={h.subjects}
        units={h.units}
        chapters={h.chapters}
        topics={h.topics}
      />

      <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-[#faf9f6] dark:bg-[#141a23] p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-serif-display text-lg font-bold text-[#0f2544] dark:text-white">
            Structured Notes &amp; Question Bank Archive
          </h3>
          <p className="text-xs text-[#4b5563] dark:text-[#9aa4b2]">
            Browse 2, 4, 5, 8, and 10-mark sample workbooks, KaTeX formulas, diagrams, and A4 PDF exports.
          </p>
        </div>
        <Button asChild>
          <Link href="/resources">Open Study Resources</Link>
        </Button>
      </div>
    </div>
  );
}
