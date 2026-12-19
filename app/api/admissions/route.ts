import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { AuthError, getCurrentUser, requireRole } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";
import { admissionEnquirySchema } from "@/lib/validation/schemas";

export async function GET() {
  const user = await getCurrentUser();
  const db = readDemoDb();
  if (user && user.role === "admin") {
    return NextResponse.json({
      admissions_config: db.website_settings.admissions_config,
      courses: db.courses.filter((c) => c.is_active),
      enquiries: db.admissions_enquiries,
    });
  }
  return NextResponse.json({
    admissions_config: db.website_settings.admissions_config,
    courses: db.courses.filter((c) => c.is_active),
  });
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const limit = checkRateLimit(`admissions:${ip}`, 10, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many enquiries submitted. Please wait a minute before trying again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = admissionEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please verify all enquiry fields." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const enquiry = await mutateDemoDb((db) => {
      const created = {
        id: `enq-${Date.now()}`,
        student_name: parsed.data.student_name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        course_interest: parsed.data.course_interest,
        message: parsed.data.message,
        status: "new" as const,
        admin_notes: "",
        created_at: now,
        updated_at: now,
      };
      db.admissions_enquiries.unshift(created);
      return created;
    });

    await recordAuditLog({
      actorId: "public",
      actorEmail: parsed.data.email,
      actorRole: "student",
      action: "ADMISSION_ENQUIRY_SUBMITTED",
      entityType: "admissions_enquiry",
      entityId: enquiry.id,
      details: `${enquiry.student_name} (${enquiry.course_interest})`,
    });

    return NextResponse.json(
      {
        enquiry,
        message:
          "Your admissions enquiry has been recorded for Terna Engineering College, Nerul. Our admissions team will follow up.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to submit enquiry." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireRole(["admin"]);
    const body = await req.json();
    const id = String(body.id || "");
    const status = body.status;
    if (!id || !["new", "contacted", "in_progress", "closed"].includes(status)) {
      return NextResponse.json({ error: "Valid enquiry id and status required." }, { status: 400 });
    }

    const updated = await mutateDemoDb((db) => {
      const enq = db.admissions_enquiries.find((e) => e.id === id);
      if (!enq) return null;
      enq.status = status;
      if (typeof body.admin_notes === "string") enq.admin_notes = body.admin_notes;
      enq.updated_at = new Date().toISOString();
      return enq;
    });

    if (!updated) return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });

    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "UPDATE_ADMISSION_ENQUIRY",
      entityType: "admissions_enquiry",
      entityId: id,
      details: `Marked status=${status}`,
    });

    return NextResponse.json({ enquiry: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update enquiry." }, { status: 500 });
  }
}
