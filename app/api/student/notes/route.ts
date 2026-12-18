import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAuth } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { personalNoteSchema } from "@/lib/validation/schemas";

export async function GET() {
  try {
    const user = await requireAuth();
    const db = readDemoDb();
    const notes = db.personal_notes
      .filter((n) => n.user_id === user.id)
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
    return NextResponse.json({ notes });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load notes." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const parsed = personalNoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    const now = new Date().toISOString();
    const note = await mutateDemoDb((db) => {
      const created = {
        id: `note-${Date.now()}`,
        user_id: user.id,
        subject_id: parsed.data.subject_id,
        chapter_id: parsed.data.chapter_id ?? null,
        question_id: parsed.data.question_id ?? null,
        title: parsed.data.title,
        content: parsed.data.content,
        created_at: now,
        updated_at: now,
      };
      db.personal_notes.unshift(created);
      return created;
    });

    return NextResponse.json({ note }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to save note." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const id = typeof body.id === "string" ? body.id : "";
    const parsed = personalNoteSchema.safeParse(body);
    if (!id || !parsed.success) {
      return NextResponse.json({ error: "Valid note ID and content required." }, { status: 400 });
    }

    const updated = await mutateDemoDb((db) => {
      const note = db.personal_notes.find((n) => n.id === id && n.user_id === user.id);
      if (!note) return null;
      note.title = parsed.data.title;
      note.content = parsed.data.content;
      note.subject_id = parsed.data.subject_id;
      note.chapter_id = parsed.data.chapter_id ?? null;
      note.updated_at = new Date().toISOString();
      return note;
    });

    if (!updated) {
      return NextResponse.json({ error: "Note not found." }, { status: 404 });
    }
    return NextResponse.json({ note: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update note." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await requireAuth();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Note ID required." }, { status: 400 });
    }

    const ok = await mutateDemoDb((db) => {
      const idx = db.personal_notes.findIndex((n) => n.id === id && n.user_id === user.id);
      if (idx < 0) return false;
      db.personal_notes.splice(idx, 1);
      return true;
    });

    if (!ok) {
      return NextResponse.json({ error: "Note not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to delete note." }, { status: 500 });
  }
}
