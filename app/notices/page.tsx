import { NoticesClient } from "@/components/notices/notices-client";
import { readDemoDb } from "@/lib/database/demo-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Notices & Announcements",
  description:
    "College notices, examination circulars, admission announcements, and department updates at Kasturi College of Engineering.",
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
