import Link from "next/link";
import { Bell, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { readDemoDb } from "@/lib/database/demo-store";
import { getWebsiteSettings } from "@/lib/database/queries";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Results and Notifications",
};

export default function ResultsNotificationsPage() {
  const s = getWebsiteSettings();
  const db = readDemoDb();
  const notices = db.notices.filter(
    (n) => n.is_active && (n.category === "examinations" || n.category === "academics")
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-2">
        <Badge variant="gold">Examination Cell Updates</Badge>
        <h1 className="font-serif-display text-3xl font-bold text-[#0b1f3a] dark:text-white">
          Results &amp; Academic Notifications
        </h1>
      </div>

      <DemoNoticeBanner compact />

      <Card className="border-l-4 border-l-[#c89b3c]">
        <CardContent className="p-6 space-y-3">
          <div className="flex items-center gap-2 font-bold text-[#0b1f3a] dark:text-[#e5be67]">
            <ShieldAlert className="h-5 w-5" />
            Official Results Link Placeholder (No Fabricated Results)
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {s.results_portal_note}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm" variant="outline">
              <Link href="/notices?category=examinations">View Examination Circulars</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/student-corner">Go to Student Corner</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#0b1f3a] dark:text-white">
          <Bell className="h-5 w-5 text-[#c89b3c]" />
          Recent Academic &amp; Exam Notifications (Demo)
        </h2>
        {notices.map((n) => (
          <Card key={n.id}>
            <CardContent className="p-4 space-y-1">
              <div className="flex items-center justify-between text-xs">
                <Badge variant="default" className="capitalize">
                  {n.category}
                </Badge>
                <span className="text-slate-500">{formatDate(n.created_at)}</span>
              </div>
              <h3 className="text-sm font-bold text-[#0b1f3a] dark:text-white">{n.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">{n.content}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
