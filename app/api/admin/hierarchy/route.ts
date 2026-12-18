import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireRole(["admin"]);
    const db = readDemoDb();
    return NextResponse.json({
      universities: db.universities,
      education_boards: db.education_boards,
      education_levels: db.education_levels,
      standards: db.standards,
      courses: db.courses,
      branches: db.branches,
      semesters: db.semesters,
      subjects: db.subjects,
      chapters: db.chapters,
      announcements: db.announcements,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load hierarchy." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireRole(["admin"]);
    const body = await req.json();
    const kind = String(body.kind || "");
    const now = new Date().toISOString();

    if (kind === "university") {
      const name = String(body.name || "").trim();
      const shortName = String(body.short_name || "").trim();
      if (name.length < 2 || shortName.length < 1) {
        return NextResponse.json({ error: "University name and short name are required." }, { status: 400 });
      }
      const created = await mutateDemoDb((db) => {
        const item = {
          id: `uni-${Date.now()}`,
          name,
          short_name: shortName,
          slug: slugify(name),
          country: String(body.country || "India"),
          state: String(body.state || ""),
          description: String(body.description || "Added via Admin Console"),
          is_demo: Boolean(body.is_demo ?? true),
          is_active: true,
          created_at: now,
          updated_at: now,
        };
        db.universities.push(item);
        return item;
      });
      await recordAuditLog({
        actorId: admin.id,
        actorEmail: admin.email,
        actorRole: admin.role,
        action: "CREATE_UNIVERSITY",
        entityType: "university",
        entityId: created.id,
        details: created.name,
      });
      return NextResponse.json({ item: created }, { status: 201 });
    }

    if (kind === "board") {
      const name = String(body.name || "").trim();
      const shortName = String(body.short_name || "").trim();
      if (name.length < 2 || shortName.length < 1) {
        return NextResponse.json({ error: "Board name and short name required." }, { status: 400 });
      }
      const created = await mutateDemoDb((db) => {
        const item = {
          id: `board-${Date.now()}`,
          name,
          short_name: shortName,
          slug: slugify(name),
          country: String(body.country || "India"),
          state: String(body.state || ""),
          description: String(body.description || "Added via Admin Console"),
          is_demo: Boolean(body.is_demo ?? true),
          is_active: true,
          created_at: now,
          updated_at: now,
        };
        db.education_boards.push(item);
        return item;
      });
      return NextResponse.json({ item: created }, { status: 201 });
    }

    if (kind === "subject") {
      const title = String(body.title || "").trim();
      const code = String(body.code || "").trim();
      const semester_id = String(body.semester_id || "sem-1");
      if (title.length < 2) {
        return NextResponse.json({ error: "Subject title required." }, { status: 400 });
      }
      const created = await mutateDemoDb((db) => {
        const sem = db.semesters.find((s) => s.id === semester_id) || db.semesters[0];
        const branch = db.branches.find((b) => b.id === sem.branch_id) || db.branches[0];
        const course = db.courses.find((c) => c.id === branch.course_id) || db.courses[0];
        const item = {
          id: `sub-${Date.now()}`,
          semester_id: sem.id,
          university_id: course.university_id ?? null,
          education_board_id: course.education_board_id ?? null,
          education_level_id: course.education_level_id,
          course_id: course.id,
          branch_id: branch.id,
          code: code || "NEW101",
          title,
          slug: `${slugify(title)}-${Date.now().toString().slice(-3)}`,
          overview: String(body.overview || "Structured exam preparation workbook."),
          total_marks: Number(body.total_marks || 80),
          marks_distribution: { "2": 10, "5": 30, "10": 40 },
          accent_color: "#1d4ed8",
          is_demo: Boolean(body.is_demo ?? true),
          is_published: true,
          updated_at: now,
        };
        db.subjects.push(item);
        return item;
      });
      await recordAuditLog({
        actorId: admin.id,
        actorEmail: admin.email,
        actorRole: admin.role,
        action: "CREATE_SUBJECT",
        entityType: "subject",
        entityId: created.id,
        details: `${created.title} (${created.code})`,
      });
      return NextResponse.json({ item: created }, { status: 201 });
    }

    if (kind === "chapter") {
      const title = String(body.title || "").trim();
      const subject_id = String(body.subject_id || "").trim();
      if (title.length < 2 || !subject_id) {
        return NextResponse.json({ error: "Chapter title and subject_id required." }, { status: 400 });
      }
      const created = await mutateDemoDb((db) => {
        const count = db.chapters.filter((c) => c.subject_id === subject_id).length;
        const item = {
          id: `ch-${Date.now()}`,
          subject_id,
          chapter_number: Number(body.chapter_number || count + 1),
          title,
          slug: `${slugify(title)}-${Date.now().toString().slice(-3)}`,
          overview: String(body.overview || "Chapter overview and important exam topics."),
          learning_objectives: ["Understand core concepts and structured answer layout."],
          important_topics: [title],
          revision_summary: String(body.revision_summary || ""),
          is_demo: Boolean(body.is_demo ?? true),
          is_published: true,
          updated_at: now,
        };
        db.chapters.push(item);
        return item;
      });
      await recordAuditLog({
        actorId: admin.id,
        actorEmail: admin.email,
        actorRole: admin.role,
        action: "CREATE_CHAPTER",
        entityType: "chapter",
        entityId: created.id,
        details: created.title,
      });
      return NextResponse.json({ item: created }, { status: 201 });
    }

    if (kind === "announcement") {
      const title = String(body.title || "").trim();
      const message = String(body.message || "").trim();
      if (title.length < 2 || message.length < 5) {
        return NextResponse.json({ error: "Title and message required." }, { status: 400 });
      }
      const created = await mutateDemoDb((db) => {
        const item = {
          id: `ann-${Date.now()}`,
          title,
          message,
          audience: (body.audience as "all" | "students" | "teachers") || "all",
          is_active: true,
          created_by: admin.id,
          created_at: now,
        };
        db.announcements.unshift(item);
        for (const p of db.profiles) {
          if (
            item.audience === "all" ||
            (item.audience === "students" && p.role === "student") ||
            (item.audience === "teachers" && p.role === "teacher")
          ) {
            db.notifications.unshift({
              id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              user_id: p.id,
              type: "announcement",
              title,
              message,
              link_url: "/",
              is_read: false,
              created_at: now,
            });
          }
        }
        return item;
      });
      return NextResponse.json({ item: created }, { status: 201 });
    }

    return NextResponse.json({ error: "Unsupported hierarchy entity kind." }, { status: 400 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to create hierarchy item." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireRole(["admin"]);
    const kind = req.nextUrl.searchParams.get("kind");
    const id = req.nextUrl.searchParams.get("id");
    if (!kind || !id) {
      return NextResponse.json({ error: "kind and id are required." }, { status: 400 });
    }

    const ok = await mutateDemoDb((db) => {
      if (kind === "university") {
        const u = db.universities.find((x) => x.id === id);
        if (!u) return false;
        u.is_active = false;
        return true;
      }
      if (kind === "subject") {
        const s = db.subjects.find((x) => x.id === id);
        if (!s) return false;
        s.is_published = false;
        return true;
      }
      if (kind === "chapter") {
        const c = db.chapters.find((x) => x.id === id);
        if (!c) return false;
        c.is_published = false;
        return true;
      }
      if (kind === "announcement") {
        db.announcements = db.announcements.filter((a) => a.id !== id);
        return true;
      }
      return false;
    });

    if (!ok) {
      return NextResponse.json({ error: "Item not found." }, { status: 404 });
    }

    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: `ARCHIVE_${kind.toUpperCase()}`,
      entityType: kind,
      entityId: id,
      details: `Deactivated/archived ${kind} ${id}`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to archive item." }, { status: 500 });
  }
}
