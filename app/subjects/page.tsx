import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { PortalShell } from "@/components/layout/portal-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { getAcademicHierarchy } from "@/lib/database/queries";
import { readDemoDb } from "@/lib/database/demo-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Subjects",
};

export default function SubjectsIndexPage() {
  const hierarchy = getAcademicHierarchy();
  const db = readDemoDb();

  return (
    <PortalShell
      title="All Examination Subjects"
      subtitle="Select a subject to explore syllabus units, chapters, marks distributions, and downloadable A4 workbooks."
    >
      <DemoNoticeBanner compact />

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {hierarchy.subjects.map((subj) => {
          const uni = hierarchy.universities.find((u) => u.id === subj.university_id);
          const board = hierarchy.education_boards.find((b) => b.id === subj.education_board_id);
          const sem = hierarchy.semesters.find((s) => s.id === subj.semester_id);
          const chCount = hierarchy.chapters.filter((c) => c.subject_id === subj.id).length;
          const qCount = db.questions.filter(
            (q) =>
              q.subject_id === subj.id &&
              !q.is_archived &&
              q.verification_status === "PUBLISHED"
          ).length;

          return (
            <Card key={subj.id} className="flex flex-col justify-between hover:border-blue-400 transition-all">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="navy">{subj.code}</Badge>
                  <Badge variant="outline">{uni?.short_name || board?.short_name || "Demo"}</Badge>
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-start gap-2">
                  <BookOpen className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                  <span>{subj.title}</span>
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3">
                  {subj.overview}
                </p>
                <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-slate-500 pt-1">
                  <span>{sem?.name}</span>
                  <span>• {chCount} Chapters</span>
                  <span>• {qCount} Questions</span>
                </div>
                <div className="pt-2 flex gap-2">
                  <Button asChild size="sm" className="flex-1">
                    <Link href={`/subjects/${subj.slug}`}>
                      Open Subject <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <a href={`/api/pdf?type=subject&id=${encodeURIComponent(subj.id)}`}>PDF</a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </PortalShell>
  );
}
