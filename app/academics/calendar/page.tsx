import Link from "next/link";
import { Calendar, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { readDemoDb } from "@/lib/database/demo-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Academic Calendar",
};

export default function AcademicCalendarPage() {
  const db = readDemoDb();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Badge variant="gold">Editable Demo Schedule</Badge>
          <h1 className="font-serif-display text-3xl font-bold text-[#0b1f3a] dark:text-white">
            Academic Calendar
          </h1>
          <p className="text-sm text-[#4b5563] dark:text-[#9aa4b2]">
            Demonstration term dates for Terna Engineering College, Nerul. Administrators can update official term and examination dates in Website Management.
          </p>
        </div>
        <Button asChild>
          <a href="/api/pdf?type=calendar" download>
            <Download className="h-4 w-4" />
            Download Calendar PDF
          </a>
        </Button>
      </div>

      <DemoNoticeBanner compact />

      <div className="space-y-3">
        {db.academic_calendar_events.map((ev) => (
          <Card key={ev.id}>
            <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="navy" className="capitalize">
                    {ev.category}
                  </Badge>
                  <span className="text-xs font-semibold text-[#9a7222] dark:text-[#e5be67]">
                    {ev.term_label}
                  </span>
                </div>
                <h2 className="text-base font-bold text-[#0b1f3a] dark:text-white">{ev.title}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">{ev.description}</p>
              </div>
              <div className="shrink-0 flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold">
                <Calendar className="h-4 w-4 text-[#c89b3c]" />
                <span>
                  {ev.start_date}
                  {ev.end_date !== ev.start_date ? ` → ${ev.end_date}` : ""}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div>
        <Button asChild variant="outline" size="sm">
          <Link href="/academics">Back to Academics</Link>
        </Button>
      </div>
    </div>
  );
}
