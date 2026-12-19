import { NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/auth/server";
import { readDemoDb } from "@/lib/database/demo-store";
import { getPlatformStats } from "@/lib/database/queries";

export async function GET() {
  try {
    await requireRole(["admin"]);
    const db = readDemoDb();
    const stats = getPlatformStats();

    const marksCounts = new Map<number, number>();
    const subjectCounts = new Map<string, number>();

    for (const q of db.questions) {
      if (q.is_archived) continue;
      marksCounts.set(q.marks, (marksCounts.get(q.marks) ?? 0) + 1);
      const subj = db.subjects.find((s) => s.id === q.subject_id);
      const label = subj ? subj.code.split(" ")[0] || subj.title.slice(0, 14) : q.subject_id;
      subjectCounts.set(label, (subjectCounts.get(label) ?? 0) + 1);
    }

    const marksDistribution = Array.from(marksCounts.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([marks, count]) => ({ name: `${marks}M`, count }));

    const subjectDistribution = Array.from(subjectCounts.entries()).map(([name, questions]) => ({
      name,
      questions,
    }));

    const zeroResultSearches = db.search_logs.filter((s) => s.results_count === 0).slice(0, 10);

    const topSearchTerms = Array.from(
      db.search_logs.reduce((acc, s) => {
        acc.set(s.query, (acc.get(s.query) ?? 0) + 1);
        return acc;
      }, new Map<string, number>())
    )
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([query, count]) => ({ query, count }));

    const downloadCount = db.downloads.length + db.study_history.filter((h) => h.action === "downloaded_pdf").length;

    return NextResponse.json({
      stats,
      analytics: {
        marksDistribution,
        subjectDistribution,
        zeroResultSearches,
        topSearchTerms,
        downloadCount,
        totalReviews: db.content_approvals.length,
      },
      notices: db.notices,
      enquiries: db.admissions_enquiries,
      contactMessages: db.contact_messages,
      feedback: db.feedback,
      recentAuditLogs: db.audit_logs.slice(0, 40),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load admin overview." }, { status: 500 });
  }
}
