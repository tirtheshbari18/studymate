import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAuth } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";

export async function GET() {
  try {
    const user = await requireAuth();
    const db = readDemoDb();
    const notifications = db.notifications
      .filter((n) => n.user_id === user.id)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    const unreadCount = notifications.filter((n) => !n.is_read).length;
    return NextResponse.json({ notifications, unreadCount });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load notifications." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const id = typeof body.id === "string" ? body.id : undefined;
    const markAll = Boolean(body.markAll);

    await mutateDemoDb((db) => {
      for (const n of db.notifications) {
        if (n.user_id === user.id && (markAll || n.id === id)) {
          n.is_read = true;
        }
      }
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update notifications." }, { status: 500 });
  }
}
