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
      departments: db.departments,
      courses: db.courses,
      branches: db.branches,
      academic_years: db.academic_years,
      semesters: db.semesters,
      subjects: db.subjects,
      units: db.units,
      chapters: db.chapters,
      topics: db.topics,
      calendar_events: db.academic_calendar_events,
      timetable_entries: db.timetable_entries,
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

    if (kind === "department") {
      const name = String(body.name || "").trim();
      const shortName = String(body.short_name || "").trim();
      if (name.length < 2 || shortName.length < 2) {
        return NextResponse.json({ error: "Department name and short code required." }, { status: 400 });
      }
      const created = await mutateDemoDb((db) => {
        const item = {
          id: `dept-${Date.now()}`,
          name,
          short_name: shortName.toUpperCase(),
          slug: `${slugify(name)}-${Date.now().toString().slice(-3)}`,
          description: String(body.description || "Configurable engineering department."),
          overview: String(body.overview || "Department profile configured in Administration Dashboard."),
          vision: String(body.vision || "Editable Department Vision Placeholder"),
          mission: String(body.mission || "Editable Department Mission Placeholder"),
          image_url: String(body.image_url || "/images/dept-computer.svg"),
          hod_placeholder: String(body.hod_placeholder || "HOD (Editable Placeholder)"),
          programs: Array.isArray(body.programs) ? body.programs : ["B.E. / B.Tech (Demo)"],
          laboratories: [],
          facilities: [],
          achievements: [],
          is_demo: Boolean(body.is_demo ?? true),
          is_active: true,
          created_at: now,
          updated_at: now,
        };
        db.departments.push(item);
        return item;
      });
      await recordAuditLog({
        actorId: admin.id,
        actorEmail: admin.email,
        actorRole: admin.role,
        action: "CREATE_DEPARTMENT",
        entityType: "department",
        entityId: created.id,
        details: created.name,
      });
      return NextResponse.json({ item: created }, { status: 201 });
    }

    if (kind === "course") {
      const name = String(body.name || "").trim();
      const shortName = String(body.short_name || "").trim();
      if (name.length < 2) {
        return NextResponse.json({ error: "Course name required." }, { status: 400 });
      }
      const created = await mutateDemoDb((db) => {
        const item = {
          id: `crs-${Date.now()}`,
          department_id: String(body.department_id || "") || null,
          name,
          short_name: shortName || name.slice(0, 8),
          slug: `${slugify(name)}-${Date.now().toString().slice(-3)}`,
          level: (body.level as "Undergraduate" | "Postgraduate" | "Diploma" | "Other") || "Undergraduate",
          duration_years: Number(body.duration_years || 4),
          intake_placeholder: String(body.intake_placeholder || "Editable Intake Placeholder"),
          eligibility_summary: String(body.eligibility_summary || "Editable eligibility placeholder."),
          description: String(body.description || "Added via Admin Dashboard"),
          is_demo: Boolean(body.is_demo ?? true),
          is_active: true,
          created_at: now,
          updated_at: now,
        };
        db.courses.push(item);
        return item;
      });
      await recordAuditLog({
        actorId: admin.id,
        actorEmail: admin.email,
        actorRole: admin.role,
        action: "CREATE_COURSE",
        entityType: "course",
        entityId: created.id,
        details: created.name,
      });
      return NextResponse.json({ item: created }, { status: 201 });
    }

    if (kind === "branch") {
      const name = String(body.name || "").trim();
      const course_id = String(body.course_id || "crs-be");
      if (name.length < 2) {
        return NextResponse.json({ error: "Branch name required." }, { status: 400 });
      }
      const created = await mutateDemoDb((db) => {
        const item = {
          id: `br-${Date.now()}`,
          course_id,
          department_id: String(body.department_id || "") || null,
          name,
          short_name: String(body.short_name || name.slice(0, 4).toUpperCase()),
          slug: `${slugify(name)}-${Date.now().toString().slice(-3)}`,
          description: String(body.description || "Engineering branch created via Admin Dashboard."),
          is_demo: Boolean(body.is_demo ?? true),
        };
        db.branches.push(item);
        return item;
      });
      return NextResponse.json({ item: created }, { status: 201 });
    }

    if (kind === "semester") {
      const name = String(body.name || "").trim();
      const branch_id = String(body.branch_id || "br-fe");
      if (name.length < 2) {
        return NextResponse.json({ error: "Semester name required." }, { status: 400 });
      }
      const created = await mutateDemoDb((db) => {
        const item = {
          id: `sem-${Date.now()}`,
          branch_id,
          academic_year_id: String(body.academic_year_id || "") || null,
          name,
          semester_number: Number(body.semester_number || 1),
          slug: `${slugify(name)}-${Date.now().toString().slice(-3)}`,
          is_demo: Boolean(body.is_demo ?? true),
        };
        db.semesters.push(item);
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
          department_id: String(body.department_id || branch.department_id || "dept-comp"),
          course_id: course.id,
          branch_id: branch.id,
          code: code || "KCE-NEW",
          title,
          slug: `${slugify(title)}-${Date.now().toString().slice(-3)}`,
          overview: String(body.overview || "Structured engineering subject module."),
          credits: Number(body.credits || 4),
          total_marks: Number(body.total_marks || 100),
          marks_distribution: { "2": 10, "5": 30, "10": 60 },
          accent_color: "#0f2942",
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
          overview: String(body.overview || "Chapter overview and important topics."),
          learning_objectives: ["Understand core engineering concepts and structured answers."],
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

    if (kind === "calendar") {
      const title = String(body.title || "").trim();
      const start_date = String(body.start_date || "").trim();
      if (title.length < 3 || !start_date) {
        return NextResponse.json({ error: "Calendar event title and start date required." }, { status: 400 });
      }
      const created = await mutateDemoDb((db) => {
        const item = {
          id: `cal-${Date.now()}`,
          title,
          term_label: String(body.term_label || "Academic Term 2026–27"),
          start_date,
          end_date: String(body.end_date || start_date),
          category: (body.category as "semester" | "examination" | "holiday" | "event") || "semester",
          description: String(body.description || "Configured via Admin Dashboard."),
          is_demo: Boolean(body.is_demo ?? true),
        };
        db.academic_calendar_events.push(item);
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
      if (kind === "department") {
        const d = db.departments.find((x) => x.id === id);
        if (!d) return false;
        d.is_active = false;
        return true;
      }
      if (kind === "course") {
        const c = db.courses.find((x) => x.id === id);
        if (!c) return false;
        c.is_active = false;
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
      if (kind === "calendar") {
        db.academic_calendar_events = db.academic_calendar_events.filter((e) => e.id !== id);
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
