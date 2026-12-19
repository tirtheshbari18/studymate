import { FacultyDirectoryClient } from "@/components/faculty/faculty-directory-client";
import { readDemoDb } from "@/lib/database/demo-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Faculty Directory",
  description:
    "Searchable faculty and academic staff directory by department and areas of expertise at Terna Engineering College, Nerul, Navi Mumbai.",
};

export default async function FacultyPage({
  searchParams,
}: {
  searchParams: Promise<{ dept?: string }>;
}) {
  const sp = await searchParams;
  const db = readDemoDb();
  const faculty = db.faculty.filter((f) => f.is_active && f.public_display_authorized);
  const departments = db.departments.filter((d) => d.is_active);
  return (
    <FacultyDirectoryClient
      faculty={faculty}
      departments={departments}
      initialDepartmentId={sp.dept || ""}
    />
  );
}
