import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { AuthError, getCurrentUser, requireAuth, requireRole } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";
import { feedbackSchema } from "@/lib/validation/schemas";

export async function GET() {
  try {
    const user = await requireAuth();
    const db = readDemoDb();
    if (user.role === "admin") {
      return NextResponse.json({ feedback: db.feedback, contactMessages: db.contact_messages });
    }
    if (user.role === "faculty") {
      const fac = db.faculty.find((f) => f.user_id === user.id);
      const items = db.feedback.filter(
        (fb) =>
          fb.user_id === user.id ||
          fb.department_id === fac?.department_id ||
          (fb.subject_id && fac?.subject_ids.includes(fb.subject_id))
      );
      return NextResponse.json({ feedback: items });
    }
    return NextResponse.json({
      feedback: db.feedback.filter((fb) => fb.user_id === user.id),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to fetch feedback." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const limit = checkRateLimit(`feedback:${ip}`, 15, 60_000);
    if (!limit.allowed) {
      return NextResponse.json({ error: "Too many feedback submissions. Please wait." }, { status: 429 });
    }

    const user = await getCurrentUser();
    const body = await req.json();
    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    const item = await mutateDemoDb((db) => {
      const created = {
        id: `fb-${Date.now()}`,
        user_id: user?.id ?? null,
        submitter_role: parsed.data.submitter_role,
        name: parsed.data.name,
        email: parsed.data.email,
        department_id: parsed.data.department_id || null,
        subject_id: parsed.data.subject_id || null,
        category: parsed.data.category,
        rating: parsed.data.rating,
        message: parsed.data.message,
        status: "new" as const,
        created_at: new Date().toISOString(),
      };
      db.feedback.unshift(created);
      return created;
    });

    await recordAuditLog({
      actorId: user?.id ?? "public",
      actorEmail: parsed.data.email,
      actorRole: user?.role ?? "student",
      action: "FEEDBACK_SUBMITTED",
      entityType: "feedback",
      entityId: item.id,
      details: `${item.submitter_role} (${item.category}): ${item.rating}/5`,
    });

    return NextResponse.json(
      { feedback: item, message: "Thank you. Your feedback has been submitted securely." },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to submit feedback." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireRole(["faculty", "admin"]);
    const body = await req.json();
    const id = String(body.id || "");
    const status = body.status;
    if (!id || !["new", "reviewed", "resolved"].includes(status)) {
      return NextResponse.json({ error: "Valid feedback id and status required." }, { status: 400 });
    }

    const updated = await mutateDemoDb((db) => {
      const fb = db.feedback.find((x) => x.id === id);
      if (!fb) return null;
      fb.status = status;
      if (typeof body.response_note === "string") fb.response_note = body.response_note;
      return fb;
    });

    if (!updated) return NextResponse.json({ error: "Feedback not found." }, { status: 404 });

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: "FEEDBACK_UPDATED",
      entityType: "feedback",
      entityId: id,
      details: `Status -> ${status}`,
    });

    return NextResponse.json({ feedback: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update feedback." }, { status: 500 });
  }
}
