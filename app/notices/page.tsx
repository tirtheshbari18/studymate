import { NoticesClient } from "@/components/notices/notices-client";
import { readDemoDb } from "@/lib/database/demo-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Notices & Announcements",
  description:
    "College notices, CAP admissions announcements, examination circulars, and department updates at Terna Engineering College, Nerul, Navi Mumbai.",
};

function getActiveNotices() {
  const db = readDemoDb();
  const nowMs = Date.now();
  return {
    activeNotices: db.notices.filter(
      (n) => n.is_active && (!n.expires_at || new Date(n.expires_at).getTime() >= nowMs)
    ),
    departments: db.departments.filter((d) => d.is_active),
  };
}

export default async function NoticesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const sp = await searchParams;
  const { activeNotices, departments } = getActiveNotices();
  return (
    <NoticesClient
      notices={activeNotices}
      departments={departments}
      initialCategory={sp.category || "all"}
    />
  );
}
