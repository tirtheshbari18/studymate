import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { getAcademicHierarchy } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Courses & Programs",
};

export default function CoursesPage() {
  const h = getAcademicHierarchy();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-2">
        <Badge variant="gold">Academic Programs</Badge>
        <h1 className="font-serif-display text-3xl font-bold text-[#0b1f3a] dark:text-white">
          Courses &amp; Engineering Branches
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Configurable demonstration courses offered in the portal. Administrators can add or update
          courses, intake placeholders, and branch mappings in the Admin Dashboard.
        </p>
      </div>

      <DemoNoticeBanner compact />

      <div className="space-y-6">
        {h.courses.map((course) => {
          const branches = h.branches.filter((b) => b.course_id === course.id);
          return (
            <Card key={course.id}>
              <CardContent className="p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-[#c89b3c]" />
                    <h2 className="text-xl font-bold text-[#0b1f3a] dark:text-white">
                      {course.name}
                    </h2>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="navy">{course.level}</Badge>
                    <Badge variant="gold">{course.duration_years} Years</Badge>
                  </div>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">{course.description}</p>
                <div className="grid gap-3 sm:grid-cols-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 rounded-xl p-3.5">
                  <div>
                    <strong>Intake:</strong> {course.intake_placeholder}
                  </div>
                  <div>
                    <strong>Eligibility:</strong> {course.eligibility_summary}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Configured Branches ({branches.length})
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {branches.map((b) => (
                      <div
                        key={b.id}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1"
                      >
                        <div className="font-bold text-[#0b1f3a] dark:text-white">{b.name}</div>
                        <p className="text-slate-500 line-clamp-2">{b.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <Button asChild size="sm">
                    <Link href="/academics/syllabus">View Syllabus</Link>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <Link href="/admissions">Admissions Enquiry</Link>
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
