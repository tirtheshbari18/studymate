import { NextRequest, NextResponse } from "next/server";
import { AuthError, getCurrentUser, requireRole } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";
import { assignmentSchema, studyMaterialSchema } from "@/lib/validation/schemas";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const subjectId = sp.get("subjectId") || "";
  const departmentId = sp.get("departmentId") || "";
  const materialType = sp.get("type") || "";
  const db = readDemoDb();
  const user = await getCurrentUser();

  const materials = db.study_materials.filter((m) => {
    if (!m.is_published) return false;
    if (subjectId && m.subject_id !== subjectId) return false;
    if (departmentId && m.department_id !== departmentId) return false;
    if (materialType && m.material_type !== materialType) return false;
    return true;
  });

  // Assignments are visible only to authenticated users (student/faculty/admin)
  const assignments = user
    ? db.assignments.filter(
        (a) =>
          a.is_published &&
          (!subjectId || a.subject_id === subjectId) &&
          (!departmentId || a.department_id === departmentId)
      )
    : [];

  return NextResponse.json({
    materials,
    assignments,
    calendar: db.academic_calendar_events,
    timetable: db.timetable_entries,
  });
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireRole(["faculty", "admin"]);
    const body = await req.json();
    const kind = String(body.kind || "material");
    const dbSnapshot = readDemoDb();

    if (kind === "assignment") {
      const parsed = assignmentSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
      }
      if (user.role === "faculty") {
        const fac = dbSnapshot.faculty.find((f) => f.user_id === user.id);
        if (fac && fac.subject_ids.length > 0 && !fac.subject_ids.includes(parsed.data.subject_id)) {
          return NextResponse.json(
            { error: "You are not authorized to create assignments for this subject." },
            { status: 403 }
          );
        }
      }

      const now = new Date().toISOString();
      const created = await mutateDemoDb((db) => {
        const subj = db.subjects.find((s) => s.id === parsed.data.subject_id);
        const item = {
          id: `asg-${Date.now()}`,
          subject_id: parsed.data.subject_id,
          department_id: parsed.data.department_id || subj?.department_id || null,
          faculty_id: user.id,
          faculty_name: user.full_name,
          title: parsed.data.title,
          description: parsed.data.description,
          due_date: parsed.data.due_date,
          max_marks: parsed.data.max_marks,
          attachment_url: parsed.data.attachment_url || null,
          is_demo: true,
          is_published: true,
          created_at: now,
        };
        db.assignments.unshift(item);
        return item;
      });

      await recordAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        actorRole: user.role,
        action: "CREATE_ASSIGNMENT",
        entityType: "assignment",
        entityId: created.id,
        details: created.title,
      });

      return NextResponse.json({ assignment: created }, { status: 201 });
    }

    const parsed = studyMaterialSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    if (user.role === "faculty" && parsed.data.subject_id) {
      const fac = dbSnapshot.faculty.find((f) => f.user_id === user.id);
      if (fac && fac.subject_ids.length > 0 && !fac.subject_ids.includes(parsed.data.subject_id)) {
        return NextResponse.json(
          { error: "You are not authorized to add study material for this subject." },
          { status: 403 }
        );
      }
    }

    const created = await mutateDemoDb((db) => {
      const item = {
        id: `mat-${Date.now()}`,
        subject_id: parsed.data.subject_id || null,
        department_id: parsed.data.department_id || null,
        chapter_id: parsed.data.chapter_id || null,
        semester_id: parsed.data.semester_id || null,
        title: parsed.data.title,
        material_type: parsed.data.material_type,
        file_url: parsed.data.file_url,
        file_format: parsed.data.file_format,
        file_size_label: parsed.data.file_size_label,
        description: parsed.data.description,
        uploaded_by: user.id,
        uploaded_by_name: user.full_name,
        is_demo: true,
        is_published: true,
        created_at: new Date().toISOString(),
      };
      db.study_materials.unshift(item);
      return item;
    });

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: "CREATE_STUDY_MATERIAL",
      entityType: "study_material",
      entityId: created.id,
      details: `${created.material_type}: ${created.title}`,
    });

    return NextResponse.json({ material: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to create study material." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await requireRole(["faculty", "admin"]);
    const id = req.nextUrl.searchParams.get("id");
    const kind = req.nextUrl.searchParams.get("kind") || "material";
    if (!id) return NextResponse.json({ error: "id required." }, { status: 400 });

    const ok = await mutateDemoDb((db) => {
      if (kind === "assignment") {
        const asg = db.assignments.find((a) => a.id === id);
        if (!asg) return false;
        if (user.role !== "admin" && asg.faculty_id !== user.id) return "FORBIDDEN";
        db.assignments = db.assignments.filter((a) => a.id !== id);
        return true;
      }
      const mat = db.study_materials.find((m) => m.id === id);
      if (!mat) return false;
      if (user.role !== "admin" && mat.uploaded_by !== user.id) return "FORBIDDEN";
      mat.is_published = false;
      return true;
    });

    if (ok === "FORBIDDEN") {
      return NextResponse.json({ error: "Permission denied for this item." }, { status: 403 });
    }
    if (!ok) return NextResponse.json({ error: "Item not found." }, { status: 404 });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to delete item." }, { status: 500 });
  }
}
