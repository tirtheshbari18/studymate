import Link from "next/link";
import { ClipboardCheck, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { readDemoDb } from "@/lib/database/demo-store";
import { getWebsiteSettings } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Examination Information",
};

export default function ExaminationsPage() {
  const s = getWebsiteSettings();
  const db = readDemoDb();
  const examNotices = db.notices.filter((n) => n.is_active && n.category === "examinations");

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-2">
        <Badge variant="gold">Examinations &amp; Evaluation</Badge>
        <h1 className="font-serif-display text-3xl font-bold text-[#0b1f3a] dark:text-white">
          Examination Information
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">{s.exam_guidelines_summary}</p>
      </div>

      <DemoNoticeBanner compact />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { marks: "2 Marks", format: "Direct definition + 2 bullet points + formula", len: "40–70 words" },
          { marks: "4–5 Marks", format: "Introduction, definition, numbered points & sketch", len: "120–240 words" },
          { marks: "8 Marks", format: "Structured headings, derivation & comparison table", len: "260–360 words" },
          { marks: "10 Marks", format: "Full derivation, labeled diagram, code/example & conclusion", len: "350–500 words" },
        ].map((item) => (
          <Card key={item.marks}>
            <CardContent className="p-4 space-y-1.5">
              <Badge variant="navy">{item.marks}</Badge>
              <p className="text-xs font-semibold text-[#0b1f3a] dark:text-white">{item.format}</p>
              <p className="text-[11px] text-slate-500">Suggested: {item.len}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-6 space-y-3">
          <div className="flex items-center gap-2 font-bold text-[#0b1f3a] dark:text-[#e5be67]">
            <ClipboardCheck className="h-5 w-5" />
            Examination Notices (Demo)
          </div>
          {examNotices.map((n) => (
            <div key={n.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1">
              <h2 className="text-sm font-bold text-[#0b1f3a] dark:text-white">{n.title}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">{n.content}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6 space-y-3">
          <div className="flex items-center gap-2 font-bold text-[#0b1f3a] dark:text-[#e5be67]">
            <Clock className="h-5 w-5" />
            Sample Class Timetable Preview (Demo Placeholder)
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500">
                  <th className="py-2 pr-3">Day</th>
                  <th className="py-2 pr-3">Time</th>
                  <th className="py-2 pr-3">Subject</th>
                  <th className="py-2">Room (Placeholder)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {db.timetable_entries.map((row) => (
                  <tr key={row.id}>
                    <td className="py-2 pr-3 font-semibold">{row.day}</td>
                    <td className="py-2 pr-3">{row.time_slot}</td>
                    <td className="py-2 pr-3">{row.subject_title}</td>
                    <td className="py-2 text-slate-500">{row.room_placeholder}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex gap-3 pt-2">
            <Button asChild size="sm">
              <Link href="/resources">Open Question Bank</Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/academics/results">Results &amp; Notifications</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
