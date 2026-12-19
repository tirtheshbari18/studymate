import Link from "next/link";
import {
  BookOpen,
  Calendar,
  ClipboardCheck,
  FileCheck2,
  FileText,
  GraduationCap,
  Layers,
  Users,
} from "lucide-react";
import { AcademicHierarchyExplorer } from "@/components/academics/hierarchy-explorer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { getAcademicHierarchy, getWebsiteSettings } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Academics",
  description:
    "Academic overview, courses, branches, semesters, subjects, syllabus, calendar, regulations, and examination info at Kasturi College of Engineering.",
};

export default function AcademicsPage() {
  const h = getAcademicHierarchy();
  const s = getWebsiteSettings();

  const academicSections = [
    { href: "/academics/courses", title: "Courses & Programs", desc: "B.E. / B.Tech and Diploma demo curricula & duration.", icon: GraduationCap },
    { href: "/departments", title: "Departments", desc: "Explore configured academic departments & labs.", icon: Layers },
    { href: "/academics/calendar", title: "Academic Calendar", desc: "Term start, assessment dates & holiday placeholders.", icon: Calendar },
    { href: "/academics/regulations", title: "Academic Regulations", desc: "Credit system & attendance guidelines (editable).", icon: FileCheck2 },
    { href: "/academics/syllabus", title: "Syllabus & PDFs", desc: "Downloadable syllabus structures by semester.", icon: FileText },
    { href: "/academics/examinations", title: "Examination Info", desc: "Evaluation guidelines, 2/4/5/8/10M formats & timetable.", icon: ClipboardCheck },
    { href: "/academics/results", title: "Results & Notifications", desc: "Exam notifications & official result portal placeholder.", icon: BookOpen },
    { href: "/faculty", title: "Faculty Directory", desc: "Search faculty profiles & subject areas.", icon: Users },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-3">
        <Badge variant="gold">Academics • Kasturi College of Engineering</Badge>
        <h1 className="font-serif-display text-3xl font-bold text-[#0b1f3a] dark:text-white sm:text-4xl">
          Academic Overview &amp; Curriculum System
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
          Navigate Kasturi College of Engineering&apos;s configurable academic structure from Course
          and Branch down to Academic Year, Semester, Subject, Unit, Chapter, and Topic.
        </p>
        <p className="text-xs text-slate-500">
          <strong>University Affiliation:</strong> {s.affiliation_status}
        </p>
      </div>

      <DemoNoticeBanner compact />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {academicSections.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b2f] p-5 shadow-xs hover:border-[#c89b3c] hover:shadow-md transition-all"
            >
              <Icon className="h-6 w-6 text-[#0b1f3a] dark:text-[#e5be67] mb-3" />
              <h2 className="text-base font-bold text-[#0b1f3a] dark:text-white group-hover:text-blue-700 dark:group-hover:text-[#e5be67]">
                {item.title}
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{item.desc}</p>
            </Link>
          );
        })}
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

      <Card>
        <CardContent className="p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-[#0b1f3a] dark:text-white">
              Looking for Structured Notes &amp; Question Bank?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Jump straight to the Study Resources Hub to browse 2, 4, 5, 8, and 10-mark study answers and PDFs.
            </p>
          </div>
          <Button asChild>
            <Link href="/resources">Open Study Resources</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
