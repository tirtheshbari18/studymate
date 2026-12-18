import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { mutateDemoDb } from "@/lib/database/demo-store";
import { contactMessageSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const limit = checkRateLimit(`contact:${ip}`, 10, 60_000);
    if (!limit.allowed) {
      return NextResponse.json({ error: "Too many messages sent. Please try later." }, { status: 429 });
    }

    const body = await req.json();
    const parsed = contactMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid contact form input." },
        { status: 400 }
      );
    }

    await mutateDemoDb((db) => {
      db.audit_logs.unshift({
        id: `aud-${Date.now()}`,
        actor_id: "guest",
        actor_email: parsed.data.email,
        actor_role: "student",
        action: "CONTACT_INQUIRY",
        entity_type: "contact",
        entity_id: `msg-${Date.now()}`,
        details: `${parsed.data.name}: ${parsed.data.subject} — ${parsed.data.message.slice(0, 140)}`,
        created_at: new Date().toISOString(),
      });
    });

    return NextResponse.json(
      { message: "Your message has been received by the ExamEase team." },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to send message." }, { status: 500 });
  }
}
