import { redirect } from "next/navigation";
import { StudentDashboardClient } from "@/components/dashboard/student-dashboard-client";
import { getCurrentUser } from "@/lib/auth/server";
import { getAcademicHierarchy } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Student Dashboard",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const hierarchy = getAcademicHierarchy();
  return (
    <StudentDashboardClient
      user={user}
      subjects={hierarchy.subjects}
      chapters={hierarchy.chapters}
    />
  );
}
