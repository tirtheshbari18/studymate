import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { getCurrentUser } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { contentReportSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const limit = checkRateLimit(`report:${ip}`, 15, 60_000);
    if (!limit.allowed) {
      return NextResponse.json({ error: "Too many reports submitted. Please wait." }, { status: 429 });
    }

    const body = await req.json();
    const parsed = contentReportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid report details." },
        { status: 400 }
      );
    }

    const db = readDemoDb();
    const q = db.questions.find((item) => item.id === parsed.data.question_id);
    if (!q) {
      return NextResponse.json({ error: "Question not found." }, { status: 404 });
    }

    const user = await getCurrentUser();
    const now = new Date().toISOString();
    const reportId = `rep-${Date.now()}`;

    await mutateDemoDb((state) => {
      state.content_reports.unshift({
        id: reportId,
        question_id: q.id,
        reporter_id: user?.id ?? null,
        reporter_email: user?.email || parsed.data.reporter_email || null,
        reason: parsed.data.reason,
        details: parsed.data.details,
        status: "open",
        created_at: now,
        updated_at: now,
      });

      const admins = state.profiles.filter((p) => p.role === "admin");
      for (const admin of admins) {
        state.notifications.unshift({
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          user_id: admin.id,
          type: "account",
          title: "New Content Correction Report",
          message: `Reported on "${q.title.slice(0, 60)}" (${parsed.data.reason}).`,
          link_url: "/admin",
          is_read: false,
          created_at: now,
        });
      }
    });

    return NextResponse.json(
      { id: reportId, message: "Thank you. Your correction report has been logged for review." },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to submit report." }, { status: 500 });
  }
}
