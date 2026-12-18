import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";

export async function GET() {
  try {
    await requireRole(["admin"]);
    const db = readDemoDb();
    const reports = db.content_reports.map((r) => {
      const q = db.questions.find((item) => item.id === r.question_id);
      return {
        ...r,
        questionTitle: q?.title ?? "Unknown Question",
      };
    });
    return NextResponse.json({ reports });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load content reports." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireRole(["admin"]);
    const body = await req.json();
    const id = String(body.id || "");
    const status = body.status;
    if (!id || !["open", "in_review", "resolved", "dismissed"].includes(status)) {
      return NextResponse.json({ error: "Valid report id and status required." }, { status: 400 });
    }

    const updated = await mutateDemoDb((db) => {
      const rep = db.content_reports.find((r) => r.id === id);
      if (!rep) return null;
      rep.status = status;
      rep.resolution_note = typeof body.resolution_note === "string" ? body.resolution_note : "";
      rep.updated_at = new Date().toISOString();
      return rep;
    });

    if (!updated) {
      return NextResponse.json({ error: "Report not found." }, { status: 404 });
    }

    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "ADMIN_REPORT_UPDATED",
      entityType: "content_report",
      entityId: id,
      details: `Marked ${status}`,
    });

    return NextResponse.json({ report: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update report." }, { status: 500 });
  }
}
