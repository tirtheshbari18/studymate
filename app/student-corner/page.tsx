import Link from "next/link";
import {
  Bell,
  BookOpen,
  Calendar,
  ClipboardCheck,
  Clock,
  Compass,
  Download,
  FileText,
  FlaskConical,
  LayoutDashboard,
  MessageSquare,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { readDemoDb } from "@/lib/database/demo-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Student Corner",
  description:
    "Student portal, timetable, syllabus, study materials, question bank, assignments, exam updates, and downloads at Kasturi College of Engineering.",
};

export default function StudentCornerPage() {
  const db = readDemoDb();

  const cards = [
    { href: "/dashboard", title: "Student Dashboard", desc: "Personalized profile, bookmarks, notes & progress.", icon: LayoutDashboard },
    { href: "/notices", title: "Academic Notices", desc: "Department & college announcements.", icon: Bell },
    { href: "/academics/examinations", title: "Timetable & Exam Info", desc: "Demo timetable & exam mark guidelines.", icon: Clock },
    { href: "/academics/syllabus", title: "Syllabus", desc: "Subject syllabus modules & PDFs.", icon: BookOpen },
    { href: "/resources", title: "Study Material & Question Bank", desc: "2, 4, 5, 8 & 10-mark answers with KaTeX & diagrams.", icon: Compass },
    { href: "/dashboard", title: "Assignments (Login Required)", desc: "View subject assignments & due dates in portal.", icon: ClipboardCheck },
    { href: "/academics/results", title: "Results & Notifications", desc: "Official result portal placeholder & updates.", icon: FileText },
    { href: "/academics/calendar", title: "Academic Calendar", desc: "Term start, exam windows & events.", icon: Calendar },
    { href: "/tools", title: "Study Tools & Mock Tests", desc: "Practice mode, formula library & quick revision.", icon: FlaskConical },
    { href: "/contact", title: "Student Feedback", desc: "Submit constructive academic feedback.", icon: MessageSquare },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <Badge variant="gold">Student Corner • Kasturi College of Engineering</Badge>
          <h1 className="font-serif-display text-3xl font-bold text-[#0b1f3a] dark:text-white sm:text-4xl">
            Student Corner &amp; Academic Resources
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Quick access to student services, study material, question bank, timetable preview, and
            personalized student dashboard login.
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
      </div>

      <DemoNoticeBanner compact />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.title}
              href={c.href}
              prefetch={false}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b2f] p-4 hover:border-[#c89b3c] hover:shadow-md transition-all"
            >
              <Icon className="h-5 w-5 text-[#c89b3c] mb-2.5" />
              <div className="text-sm font-bold text-[#0b1f3a] dark:text-white">{c.title}</div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{c.desc}</p>
            </Link>
          );
        })}
      </div>

      {/* Downloads preview */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#0b1f3a] dark:text-white">
            <Download className="h-5 w-5 text-[#c89b3c]" />
            Quick Downloads &amp; Circulars (Demo)
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {db.study_materials.slice(0, 6).map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-[#0b1f3a] dark:text-white truncate">{m.title}</div>
                  <div className="text-[11px] text-slate-500">
                    {m.file_format} • {m.file_size_label}
                  </div>
                </div>
                <Button asChild size="sm" variant="outline">
                  <a href={m.file_url} download>
                    Get
                  </a>
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
