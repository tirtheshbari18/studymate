import { CampusLifeClient } from "@/components/campus/campus-life-client";
import { readDemoDb } from "@/lib/database/demo-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Campus Life & Events",
  description:
    "Technical fests, IEI/IEEE/CSI/ACM student chapters, e-Yantra workshops, student projects, and campus galleries at Terna Engineering College, Nerul, Navi Mumbai.",
};

export default function CampusLifePage() {
  const db = readDemoDb();
  return (
    <CampusLifeClient
      events={db.events.filter((e) => e.is_active)}
      galleries={db.galleries}
      projects={db.student_projects}
      departments={db.departments.filter((d) => d.is_active)}
    />
  );
}
