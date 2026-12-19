import { HomeClient } from "@/components/home/home-client";
import { readDemoDb } from "@/lib/database/demo-store";
import {
  getAcademicHierarchy,
  getPlatformStats,
  getWebsiteSettings,
} from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const settings = getWebsiteSettings();
  const stats = getPlatformStats();
  const hierarchy = getAcademicHierarchy();
  const db = readDemoDb();

  const notices = db.notices
    .filter((n) => n.is_active)
    .sort((a, b) => Number(b.is_important) - Number(a.is_important))
    .slice(0, 8);

  const events = db.events.filter((e) => e.is_active);

  return (
    <HomeClient
      settings={settings}
      stats={stats}
      departments={hierarchy.departments}
      courses={hierarchy.courses}
      subjects={hierarchy.subjects}
      notices={notices}
      events={events}
      projects={db.student_projects}
      galleries={db.galleries}
    />
  );
}
