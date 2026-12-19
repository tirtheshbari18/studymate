import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { getAcademicHierarchy } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Engineering Departments",
  description:
    "Explore undergraduate and postgraduate engineering departments, laboratories, faculty, and curriculum at Terna Engineering College, Nerul, Navi Mumbai.",
};

export default function DepartmentsPage() {
  const h = getAcademicHierarchy();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="border-b border-[#dfdcd5] dark:border-[#252e3d] pb-6 space-y-2">
        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
          Terna Engineering College • Nerul, Navi Mumbai
        </div>
        <h1 className="font-serif-display text-3xl font-bold text-[#0f2544] dark:text-white sm:text-4xl">
          Academic Departments Directory
        </h1>
        <p className="text-sm sm:text-base text-[#4b5563] dark:text-[#9aa4b2] max-w-3xl leading-relaxed">
          Engineering streams offered under University of Mumbai affiliation and Autonomous academic governance. Select any department below to inspect laboratories, programs, faculty rosters, and study materials.
        </p>
      </div>

      <DemoNoticeBanner compact />

      <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] divide-y divide-[#ece9e2] dark:divide-[#252e3d]">
        {h.departments.map((dept, idx) => {
          const subjectCount = h.subjects.filter((s) => s.department_id === dept.id).length;
          return (
            <div
              key={dept.id}
              className="grid gap-4 p-5 sm:px-6 md:grid-cols-12 md:items-center hover:bg-[#faf9f6] dark:hover:bg-[#18202c] transition-colors"
            >
              <div className="md:col-span-5 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-[#6b7280]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <Badge variant="navy" className="font-mono text-[10px]">
                    {dept.short_name}
                  </Badge>
                  <span className="font-mono text-[11px] text-[#6b7280]">
                    {subjectCount} Workbook Subjects
                  </span>
                </div>
                <h2 className="font-serif-display text-xl font-bold text-[#0f2544] dark:text-white">
                  <Link href={`/departments/${dept.slug}`} className="hover:text-[#9b1c24]">
                    {dept.name}
                  </Link>
                </h2>
                <p className="text-xs font-medium text-[#4b5563] dark:text-[#9aa4b2]">
                  {dept.programs.join(" • ")}
                </p>
              </div>

              <div className="md:col-span-5 space-y-1.5">
                <p className="text-xs sm:text-sm text-[#374151] dark:text-[#cbd5e1] leading-relaxed">
                  {dept.description}
                </p>
                {dept.laboratories.length > 0 && (
                  <p className="text-[11px] font-mono text-[#6b7280]">
                    Labs: {dept.laboratories.map((l) => l.name).join(" • ")}
                  </p>
                )}
              </div>

              <div className="md:col-span-2 flex md:justify-end">
                <Button asChild size="sm" variant="outline">
                  <Link href={`/departments/${dept.slug}`}>
                    Department Page
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
