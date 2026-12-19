import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";
import { slugify } from "@/lib/utils";
import { eventSchema } from "@/lib/validation/schemas";

export async function GET() {
  const db = readDemoDb();
  return NextResponse.json({
    events: db.events.filter((e) => e.is_active),
    galleries: db.galleries,
    projects: db.student_projects,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Public/Student event registration
    if (body.action === "register") {
      const eventId = String(body.event_id || "");
      const email = String(body.email || "").trim().toLowerCase();
      if (!eventId || !email.includes("@")) {
        return NextResponse.json({ error: "Valid event and email required." }, { status: 400 });
      }
      const updated = await mutateDemoDb((db) => {
        const ev = db.events.find((e) => e.id === eventId && e.is_active);
        if (!ev) return null;
        if (!ev.registered_emails.includes(email)) {
          ev.registered_emails.push(email);
        }
        return ev;
      });
      if (!updated) return NextResponse.json({ error: "Event not found." }, { status: 404 });
      return NextResponse.json({
        ok: true,
        message: `Demo registration recorded for ${updated.title}.`,
      });
    }

    const admin = await requireRole(["admin"]);

    if (body.kind === "gallery") {
      const title = String(body.title || "").trim();
      const url = String(body.url || "/images/campus-hero.svg").trim();
      if (title.length < 3) {
        return NextResponse.json({ error: "Gallery item title required." }, { status: 400 });
      }
      const item = await mutateDemoDb((db) => {
        const created = {
          id: `gal-${Date.now()}`,
          title,
          media_type: (body.media_type === "video" ? "video" : "photo") as "photo" | "video",
          category: String(body.category || "Campus"),
          department_id: body.department_id || null,
          url,
          thumbnail_url: url,
          caption: String(body.caption || "Uploaded via Admin Dashboard"),
          is_demo: true,
          created_at: new Date().toISOString(),
        };
        db.galleries.unshift(created);
        return created;
      });
      return NextResponse.json({ galleryItem: item }, { status: 201 });
    }

    const parsed = eventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    const created = await mutateDemoDb((db) => {
      const item = {
        id: `evt-${Date.now()}`,
        ...parsed.data,
        department_id: parsed.data.department_id || null,
        slug: `${slugify(parsed.data.title)}-${Date.now().toString().slice(-3)}`,
        registered_emails: [],
        is_demo: true,
        is_active: true,
        created_at: new Date().toISOString(),
      };
      db.events.unshift(item);
      return item;
    });

    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "CREATE_EVENT",
      entityType: "event",
      entityId: created.id,
      details: created.title,
    });

    return NextResponse.json({ event: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to process event action." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireRole(["admin"]);
    const id = req.nextUrl.searchParams.get("id");
    const kind = req.nextUrl.searchParams.get("kind") || "event";
    if (!id) return NextResponse.json({ error: "id required." }, { status: 400 });

    const ok = await mutateDemoDb((db) => {
      if (kind === "gallery") {
        const before = db.galleries.length;
        db.galleries = db.galleries.filter((g) => g.id !== id);
        return db.galleries.length < before;
      }
      const ev = db.events.find((e) => e.id === id);
      if (!ev) return false;
      ev.is_active = false;
      return true;
    });
    if (!ok) return NextResponse.json({ error: "Item not found." }, { status: 404 });

    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: `DELETE_${kind.toUpperCase()}`,
      entityType: kind,
      entityId: id,
      details: `Removed ${kind} ${id}`,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to delete item." }, { status: 500 });
  }
}
