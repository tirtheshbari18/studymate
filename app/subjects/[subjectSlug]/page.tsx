import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Download, Printer } from "lucide-react";
import { PortalShell } from "@/components/layout/portal-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { getSubjectBySlug } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export default async function SubjectPage({
  params,
}: {
  params: Promise<{ subjectSlug: string }>;
}) {
  const { subjectSlug } = await params;
  const data = getSubjectBySlug(subjectSlug);
  if (!data) notFound();

  const { subject, department, semester, course, branch, units, chapters, questions, materials } =
    data;

  return (
    <PortalShell title={`${subject.title} (${subject.code})`} subtitle={subject.overview}>
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
        <Link href="/" className="hover:text-blue-600">
          Home
        </Link>
        <span>/</span>
        <Link href="/subjects" className="hover:text-blue-600">
          Subjects
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-800 dark:text-slate-200">{subject.title}</span>
      </nav>

      <DemoNoticeBanner compact />

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b2f] p-5 shadow-sm">
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {department && <Badge variant="navy">{department.name}</Badge>}
            {course && <Badge variant="outline">{course.short_name}</Badge>}
            {branch && <Badge variant="outline">{branch.name}</Badge>}
            {semester && <Badge variant="gold">{semester.name}</Badge>}
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span>
              <strong>Marks Distribution:</strong>{" "}
              {Object.entries(subject.marks_distribution)
                .map(([m, total]) => `${m}M (${total} pts)`)
                .join(" • ")}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href={`/print?type=subject&id=${encodeURIComponent(subject.id)}`}>
              <Printer className="h-4 w-4" /> Print Subject
            </Link>
          </Button>
          <Button asChild variant="accent" size="sm">
            <a href={`/api/pdf?type=subject&id=${encodeURIComponent(subject.id)}`}>
              <Download className="h-4 w-4" /> Download Subject PDF
            </a>
          </Button>
        </div>
      </div>

      {materials.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {materials.map((m) => (
            <Card key={m.id}>
              <CardContent className="p-4 flex items-center justify-between gap-3">
                <div>
                  <Badge variant="outline">{m.file_format}</Badge>
                  <div className="text-sm font-bold text-[#0b1f3a] dark:text-white mt-1">
                    {m.title}
                  </div>
                </div>
                <Button asChild size="sm" variant="outline">
                  <a href={m.file_url} download>
                    Download
                  </a>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="space-y-5">
        <h2 className="text-xl font-extrabold text-[#0b1f3a] dark:text-white">
          Syllabus Units &amp; Chapters ({chapters.length})
        </h2>

        <div className="grid gap-4">
          {chapters.map((chapter) => {
            const unit = units.find((u) => u.id === chapter.unit_id);
            const chQuestions = questions.filter((q) => q.chapter_id === chapter.id);
            const marksBreakdown = Array.from(new Set(chQuestions.map((q) => q.marks))).sort(
              (a, b) => a - b
            );

            return (
              <Card key={chapter.id} className="hover:border-[#c89b3c] transition-colors">
                <CardContent className="p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="navy">Chapter {chapter.chapter_number}</Badge>
                      {unit && <Badge variant="outline">{unit.title}</Badge>}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {marksBreakdown.map((m) => (
                        <Badge key={m} variant="gold">
                          {m} Marks
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Link
                      href={`/subjects/${subject.slug}/${chapter.slug}`}
                      className="text-lg font-bold text-[#0b1f3a] dark:text-white hover:text-blue-600 flex items-center gap-2"
                    >
                      <BookOpen className="h-4 w-4 text-[#c89b3c] shrink-0" />
                      {chapter.title}
                    </Link>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {chapter.overview}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
                    <span className="text-xs font-medium text-slate-500">
                      {chQuestions.length} structured sample answers • Topics:{" "}
                      {chapter.important_topics.slice(0, 3).join(", ")}
                    </span>
                    <div className="flex gap-2">
                      <Button asChild size="sm" variant="outline">
                        <a href={`/api/pdf?type=chapter&id=${encodeURIComponent(chapter.id)}`}>
                          <Download className="h-3.5 w-3.5" /> Chapter PDF
                        </a>
                      </Button>
                      <Button asChild size="sm">
                        <Link href={`/subjects/${subject.slug}/${chapter.slug}`}>
                          Open Chapter <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </PortalShell>
  );
}
