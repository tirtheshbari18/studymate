import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { readDemoDb } from "@/lib/database/demo-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Student Corner",
  description:
    "Student portal, timetable, syllabus, study materials, question bank, assignments, examination updates, and downloads at Terna Engineering College, Nerul.",
};

export default function StudentCornerPage() {
  const db = readDemoDb();

  const directories = [
    { href: "/dashboard", title: "Student Dashboard", desc: "Personal profile, saved bookmarks, study notes, collections, and progress.", tag: "Login Required" },
    { href: "/notices", title: "Notices & Circulars", desc: "Campus announcements, CAP updates, and department circulars.", tag: "Archive" },
    { href: "/academics/examinations", title: "Timetable & Exam Guidelines", desc: "Weekly timetable preview and 2/4/5/8/10-mark guidelines.", tag: "Academics" },
    { href: "/academics/syllabus", title: "Curriculum & Syllabus", desc: "Semester-wise syllabus modules and downloadable workbook PDFs.", tag: "Syllabus" },
    { href: "/resources", title: "Study Material & Question Bank", desc: "Course-wise structured answers with KaTeX math and diagrams.", tag: "Resources" },
    { href: "/dashboard", title: "Subject Assignments", desc: "View faculty-posted subject assignments and due dates.", tag: "Login Required" },
    { href: "/academics/results", title: "Results & Notifications", desc: "Examination announcements and result portal links.", tag: "Updates" },
    { href: "/academics/calendar", title: "Academic Calendar", desc: "Semester terms, assessment slots, and event dates.", tag: "Schedule" },
    { href: "/tools", title: "Revision & Practice Tools", desc: "Self-practice mode, formula sheets, and timed mock drills.", tag: "Workbench" },
    { href: "/contact", title: "Student Feedback", desc: "Submit constructive academic and campus feedback.", tag: "Feedback" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#dfdcd5] dark:border-[#252e3d] pb-6">
        <div className="space-y-2 max-w-3xl">
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
            Terna Engineering College • Nerul, Navi Mumbai
          </div>
          <h1 className="font-serif-display text-3xl font-bold text-[#0f2544] dark:text-white sm:text-4xl">
            Student Corner &amp; Academic Resources
          </h1>
          <p className="text-sm text-[#4b5563] dark:text-[#9aa4b2]">
            Direct access to study workbooks, syllabus archives, examination schedules, and the authenticated Student Portal.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/dashboard">Open Student Portal</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/login">Student Login</Link>
          </Button>
        </div>
      </header>

      <DemoNoticeBanner compact />

      <div className="grid gap-10 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-serif-display text-xl font-bold text-[#0f2544] dark:text-white">
            Student Services Index
          </h2>
          <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] divide-y divide-[#ece9e2] dark:divide-[#252e3d]">
            {directories.map((item, idx) => (
              <Link
                key={item.title}
                href={item.href}
                prefetch={false}
                className="flex items-center justify-between gap-4 p-4 hover:bg-[#faf9f6] dark:hover:bg-[#18202c] transition-colors group"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-[#6b7280]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm font-bold text-[#0f2544] dark:text-white group-hover:text-[#9b1c24]">
                      {item.title}
                    </span>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {item.tag}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#4b5563] dark:text-[#9aa4b2] pl-6">{item.desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#6b7280] group-hover:text-[#9b1c24]" />
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-serif-display text-xl font-bold text-[#0f2544] dark:text-white">
            Recent Documents &amp; Syllabus PDFs
          </h2>
          <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] divide-y divide-[#ece9e2] dark:divide-[#252e3d]">
            {db.study_materials.slice(0, 6).map((m) => (
              <div key={m.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="font-semibold text-[#0f2544] dark:text-white truncate">{m.title}</div>
                  <div className="font-mono text-[11px] text-[#6b7280]">
                    {m.file_format} • {m.file_size_label}
                  </div>
                </div>
                <a
                  href={m.file_url}
                  download={m.file_format === "PDF"}
                  className="inline-flex items-center gap-1 rounded-[3px] border border-[#d6d2c9] dark:border-[#2a3342] px-2.5 py-1.5 text-[11px] font-semibold text-[#0f2544] dark:text-white hover:border-[#9b1c24] shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  Open
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
