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

    const now = new Date().toISOString();
    const msgId = `msg-${Date.now()}`;

    await mutateDemoDb((db) => {
      db.contact_messages.unshift({
        id: msgId,
        name: parsed.data.name,
        email: parsed.data.email,
        subject: parsed.data.subject,
        message: parsed.data.message,
        status: "new",
        created_at: now,
      });
      db.audit_logs.unshift({
        id: `aud-${Date.now()}`,
        actor_id: "public",
        actor_email: parsed.data.email,
        actor_role: "student",
        action: "CONTACT_INQUIRY",
        entity_type: "contact_message",
        entity_id: msgId,
        details: `${parsed.data.name}: ${parsed.data.subject}`,
        created_at: now,
      });
    });

    return NextResponse.json(
      {
        message: "Your message has been received by Kasturi College of Engineering administration.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to send message." }, { status: 500 });
  }
}
