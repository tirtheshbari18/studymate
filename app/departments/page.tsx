import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { getAcademicHierarchy } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Departments",
  description:
    "Explore configurable engineering departments, laboratories, faculty, syllabus, and study resources at Kasturi College of Engineering.",
};

export default function DepartmentsPage() {
  const h = getAcademicHierarchy();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-2">
        <Badge variant="gold">Configurable Department Modules (Demo Examples)</Badge>
        <h1 className="font-serif-display text-3xl font-bold text-[#0b1f3a] dark:text-white sm:text-4xl">
          Academic Departments
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
          The departments below are configurable example modules demonstrating department pages,
          laboratories, faculty, and study resources. Administrators can add, rename, or deactivate
          departments from the Administration Dashboard.
        </p>
      </div>

      <DemoNoticeBanner compact />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {h.departments.map((dept) => {
          const subjectCount = h.subjects.filter((s) => s.department_id === dept.id).length;
          return (
            <Card key={dept.id} className="overflow-hidden flex flex-col">
              <div className="h-44 bg-[#0b1f3a]">
                { }
                <img src={dept.image_url} alt={dept.name} className="h-full w-full object-cover" />
              </div>
              <CardContent className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="navy">{dept.short_name}</Badge>
                    <span className="text-xs text-slate-500">{subjectCount} Demo Subjects</span>
                  </div>
                  <h2 className="text-lg font-bold text-[#0b1f3a] dark:text-white flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-[#c89b3c] shrink-0" />
                    {dept.name}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {dept.description}
                  </p>
                </div>
                <Button asChild className="w-full" size="sm">
                  <Link href={`/departments/${dept.slug}`}>
                    Explore Department
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
