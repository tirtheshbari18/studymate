import { redirect } from "next/navigation";
import { StudentDashboardClient } from "@/components/dashboard/student-dashboard-client";
import { getCurrentUser } from "@/lib/auth/server";
import { readDemoDb } from "@/lib/database/demo-store";
import { getAcademicHierarchy } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Student Portal",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const hierarchy = getAcademicHierarchy();
  const db = readDemoDb();

  return (
    <StudentDashboardClient
      user={user}
      departments={hierarchy.departments}
      courses={hierarchy.courses}
      semesters={hierarchy.semesters}
      subjects={hierarchy.subjects}
      chapters={hierarchy.chapters}
      assignments={db.assignments.filter((a) => a.is_published)}
      timetable={db.timetable_entries}
      notices={db.notices.filter((n) => n.is_active)}
    />
  );
}
