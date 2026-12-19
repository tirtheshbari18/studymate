import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";
import { facultyCreateSchema } from "@/lib/validation/schemas";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const q = (sp.get("q") || "").trim().toLowerCase();
  const departmentId = sp.get("departmentId") || "";
  const db = readDemoDb();

  const items = db.faculty.filter((f) => {
    if (!f.is_active || !f.public_display_authorized) return false;
    if (departmentId && f.department_id !== departmentId) return false;
    if (q) {
      const hay = `${f.display_name} ${f.designation} ${f.department_name} ${f.qualification} ${f.areas_of_expertise.join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return NextResponse.json({ faculty: items, departments: db.departments.filter((d) => d.is_active) });
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireRole(["admin"]);
    const body = await req.json();
    const parsed = facultyCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    const now = new Date().toISOString();
    const created = await mutateDemoDb((db) => {
      const dept = db.departments.find((d) => d.id === parsed.data.department_id);
      const item = {
        id: `fac-${Date.now()}`,
        user_id: null,
        ...parsed.data,
        department_name: dept?.name || "Engineering",
        photo_url: "/images/faculty-placeholder.svg",
        public_display_authorized: true,
        is_demo: true,
        is_active: true,
        created_at: now,
        updated_at: now,
      };
      db.faculty.push(item);
      return item;
    });

    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "CREATE_FACULTY_PROFILE",
      entityType: "faculty",
      entityId: created.id,
      details: created.display_name,
    });

    return NextResponse.json({ faculty: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to add faculty member." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireRole(["admin"]);
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id required." }, { status: 400 });

    const ok = await mutateDemoDb((db) => {
      const f = db.faculty.find((x) => x.id === id);
      if (!f) return false;
      f.is_active = false;
      return true;
    });
    if (!ok) return NextResponse.json({ error: "Faculty member not found." }, { status: 404 });

    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "ARCHIVE_FACULTY",
      entityType: "faculty",
      entityId: id,
      details: `Deactivated faculty directory entry ${id}`,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to remove faculty entry." }, { status: 500 });
  }
}
