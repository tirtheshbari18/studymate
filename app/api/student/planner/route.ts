import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAuth } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { revisionTargetSchema } from "@/lib/validation/schemas";

export async function GET() {
  try {
    const user = await requireAuth();
    const db = readDemoDb();
    const targets = db.revision_targets
      .filter((t) => t.user_id === user.id)
      .sort((a, b) => a.target_date.localeCompare(b.target_date));
    return NextResponse.json({ targets });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load revision planner." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const parsed = revisionTargetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    const created = await mutateDemoDb((db) => {
      const target = {
        id: `rt-${Date.now()}`,
        user_id: user.id,
        subject_id: parsed.data.subject_id,
        chapter_id: parsed.data.chapter_id ?? null,
        title: parsed.data.title,
        target_date: parsed.data.target_date,
        completed: false,
        created_at: new Date().toISOString(),
      };
      db.revision_targets.push(target);
      return target;
    });

    return NextResponse.json({ target: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to create revision target." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const id = typeof body.id === "string" ? body.id : "";
    const completed = Boolean(body.completed);

    const updated = await mutateDemoDb((db) => {
      const target = db.revision_targets.find((t) => t.id === id && t.user_id === user.id);
      if (!target) return null;
      target.completed = completed;
      return target;
    });

    if (!updated) {
      return NextResponse.json({ error: "Revision target not found." }, { status: 404 });
    }
    return NextResponse.json({ target: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update revision target." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await requireAuth();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Target ID required." }, { status: 400 });
    }

    const ok = await mutateDemoDb((db) => {
      const idx = db.revision_targets.findIndex((t) => t.id === id && t.user_id === user.id);
      if (idx < 0) return false;
      db.revision_targets.splice(idx, 1);
      return true;
    });

    if (!ok) {
      return NextResponse.json({ error: "Target not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to delete revision target." }, { status: 500 });
  }
}
