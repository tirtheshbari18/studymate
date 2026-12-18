import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Building2, Layers } from "lucide-react";
import { PortalShell } from "@/components/layout/portal-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { getUniversityBySlug } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export default async function UniversityPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = getUniversityBySlug(slug);
  if (!data) notFound();

  const { institution, kind, courses, branches, semesters, subjects, chapters } = data;

  return (
    <PortalShell
      title={institution.name}
      subtitle={institution.description}
    >
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex items-center gap-1.5">
        <Link href="/" className="hover:text-blue-600">
          Home
        </Link>
        <span>/</span>
        <Link href="/browse" className="hover:text-blue-600">
          Workbooks
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          {institution.short_name}
        </span>
      </nav>

      <DemoNoticeBanner compact />

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="navy">
          <Building2 className="h-3 w-3" /> {kind === "university" ? "University" : "Education Board"}
        </Badge>
        <Badge variant="default">{institution.country}</Badge>
        {institution.state && <Badge variant="outline">{institution.state}</Badge>}
        {institution.is_demo && <Badge variant="warning">Demonstration Hierarchy</Badge>}
      </div>

      {/* Courses & Branches */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-600" /> Available Courses &amp; Branches
            </h2>
            <div className="space-y-2.5">
              {courses.map((course) => {
                const cBranches = branches.filter((b) => b.course_id === course.id);
                return (
                  <div
                    key={course.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5"
                  >
                    <div className="font-bold text-sm text-slate-900 dark:text-white">
                      {course.name}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{course.description}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {cBranches.map((br) => (
                        <Badge key={br.id} variant="outline">
                          {br.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-blue-600" /> Semesters &amp; Available Chapters
            </h2>
            <div className="flex flex-wrap gap-2">
              {semesters.map((sem) => (
                <Link
                  key={sem.id}
                  href={`/browse?semesterId=${encodeURIComponent(sem.id)}`}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:border-blue-500 hover:text-blue-600"
                >
                  {sem.name}
                </Link>
              ))}
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
              {subjects.length} subjects • {chapters.length} published workbook chapters available.
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Subjects List */}
      <div className="space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          Subjects Under {institution.short_name}
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subj) => {
            const subjChapters = chapters.filter((c) => c.subject_id === subj.id);
            return (
              <Card key={subj.id} className="hover:border-blue-400 transition-colors">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="default">{subj.code}</Badge>
                    <span className="text-xs text-slate-500">{subjChapters.length} Chapters</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {subj.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {subj.overview}
                  </p>
                  <Button asChild size="sm" className="w-full">
                    <Link href={`/subjects/${subj.slug}`}>
                      Open Subject Workbook <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </PortalShell>
  );
}
