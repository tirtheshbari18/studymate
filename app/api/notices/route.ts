import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";
import { noticeSchema } from "@/lib/validation/schemas";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const category = sp.get("category") || "all";
  const departmentId = sp.get("departmentId") || "";
  const q = (sp.get("q") || "").trim().toLowerCase();
  const includeExpired = sp.get("includeExpired") === "1";
  const nowMs = Date.now();

  const db = readDemoDb();
  const notices = db.notices
    .filter((n) => {
      if (!n.is_active) return false;
      if (!includeExpired && n.expires_at && new Date(n.expires_at).getTime() < nowMs) return false;
      if (category !== "all" && n.category !== category) return false;
      if (departmentId && n.department_id !== departmentId) return false;
      if (q && !`${n.title} ${n.content}`.toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) => {
      if (a.is_important !== b.is_important) return Number(b.is_important) - Number(a.is_important);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  return NextResponse.json({ notices });
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireRole(["faculty", "admin"]);
    const dbSnapshot = readDemoDb();
    if (user.role === "faculty") {
      const fac = dbSnapshot.faculty.find((f) => f.user_id === user.id);
      if (!fac?.can_publish_notices) {
        return NextResponse.json(
          { error: "Only administrators or authorized faculty members can publish notices." },
          { status: 403 }
        );
      }
    }

    const body = await req.json();
    const parsed = noticeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    const now = new Date().toISOString();
    const created = await mutateDemoDb((db) => {
      const item = {
        id: `not-${Date.now()}`,
        title: parsed.data.title,
        content: parsed.data.content,
        category: parsed.data.category,
        department_id: parsed.data.department_id || null,
        audience: parsed.data.audience,
        is_important: parsed.data.is_important,
        attachment_url: parsed.data.attachment_url || null,
        expires_at: parsed.data.expires_at || null,
        is_active: true,
        author_id: user.id,
        author_name: user.full_name,
        is_demo: true,
        created_at: now,
        updated_at: now,
      };
      db.notices.unshift(item);

      for (const p of db.profiles) {
        if (
          item.audience === "all" ||
          item.audience === "public" ||
          (item.audience === "students" && p.role === "student") ||
          (item.audience === "faculty" && p.role === "faculty")
        ) {
          db.notifications.unshift({
            id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            user_id: p.id,
            type: "notice",
            title: item.title,
            message: item.content.slice(0, 120),
            link_url: "/notices",
            is_read: false,
            created_at: now,
          });
        }
      }
      return item;
    });

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: "PUBLISH_NOTICE",
      entityType: "notice",
      entityId: created.id,
      details: `${created.category}: ${created.title}`,
    });

    return NextResponse.json({ notice: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to publish notice." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireRole(["admin"]);
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Notice id required." }, { status: 400 });

    const ok = await mutateDemoDb((db) => {
      const n = db.notices.find((x) => x.id === id);
      if (!n) return false;
      n.is_active = false;
      return true;
    });
    if (!ok) return NextResponse.json({ error: "Notice not found." }, { status: 404 });

    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "ARCHIVE_NOTICE",
      entityType: "notice",
      entityId: id,
      details: `Archived notice ${id}`,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to archive notice." }, { status: 500 });
  }
}
