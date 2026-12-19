import Link from "next/link";
import { BookOpen, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { readDemoDb } from "@/lib/database/demo-store";
import { getAcademicHierarchy } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Syllabus",
};

export default function SyllabusPage() {
  const h = getAcademicHierarchy();
  const db = readDemoDb();
  const syllabusDocs = db.study_materials.filter(
    (m) => m.is_published && m.material_type === "syllabus_pdf"
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-2">
        <Badge variant="gold">Configurable Curriculum &amp; PDFs</Badge>
        <h1 className="font-serif-display text-3xl font-bold text-[#0b1f3a] dark:text-white">
          Engineering Syllabus &amp; Subject Outlines
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Browse subject syllabi organized by semester and download structured A4 syllabus/study
          workbooks.
        </p>
      </div>

      <DemoNoticeBanner compact />

      {syllabusDocs.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {syllabusDocs.map((doc) => (
            <Card key={doc.id}>
              <CardContent className="p-5 flex items-center justify-between gap-3">
                <div>
                  <Badge variant="default">{doc.file_format}</Badge>
                  <h2 className="mt-1.5 text-sm font-bold text-[#0b1f3a] dark:text-white">
                    {doc.title}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">{doc.description}</p>
                </div>
                <Button asChild size="sm">
                  <a href={doc.file_url} download>
                    <Download className="h-3.5 w-3.5" />
                    PDF
                  </a>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {h.subjects.map((subj) => {
          const sem = h.semesters.find((s) => s.id === subj.semester_id);
          const dept = h.departments.find((d) => d.id === subj.department_id);
          const units = h.units.filter((u) => u.subject_id === subj.id);
          return (
            <Card key={subj.id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="navy">{subj.code}</Badge>
                  <span className="text-xs text-slate-500">
                    {dept?.short_name} • {sem?.name}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#0b1f3a] dark:text-white">{subj.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">{subj.overview}</p>
                {units.length > 0 && (
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                    {units.map((u) => (
                      <li key={u.id}>• {u.title}</li>
                    ))}
                  </ul>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button asChild size="sm">
                    <Link href={`/subjects/${subj.slug}`}>
                      <BookOpen className="h-3.5 w-3.5" />
                      Open Subject
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <a href={`/api/pdf?type=subject&id=${subj.id}`} download>
                      <Download className="h-3.5 w-3.5" />
                      Workbook PDF
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
