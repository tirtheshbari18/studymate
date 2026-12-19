import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";
import { slugify } from "@/lib/utils";
import { departmentSchema } from "@/lib/validation/schemas";

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug");
  const db = readDemoDb();
  if (slug) {
    const dept = db.departments.find((d) => d.slug === slug && d.is_active);
    if (!dept) return NextResponse.json({ error: "Department not found." }, { status: 404 });
    return NextResponse.json({ department: dept });
  }
  return NextResponse.json({ departments: db.departments.filter((d) => d.is_active) });
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireRole(["admin"]);
    const body = await req.json();
    const parsed = departmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    const now = new Date().toISOString();
    const created = await mutateDemoDb((db) => {
      const baseSlug = slugify(parsed.data.name) || `dept-${Date.now()}`;
      const uniqueSlug = db.departments.some((d) => d.slug === baseSlug)
        ? `${baseSlug}-${Date.now().toString().slice(-3)}`
        : baseSlug;
      const item = {
        id: `dept-${Date.now()}`,
        ...parsed.data,
        slug: uniqueSlug,
        laboratories: [],
        is_demo: true,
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

    return NextResponse.json({ department: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to create department." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireRole(["admin"]);
    const body = await req.json();
    const id = String(body.id || "");
    if (!id) return NextResponse.json({ error: "Department id required." }, { status: 400 });

    const updated = await mutateDemoDb((db) => {
      const dept = db.departments.find((d) => d.id === id);
      if (!dept) return null;
      if (typeof body.name === "string") dept.name = body.name.trim();
      if (typeof body.short_name === "string") dept.short_name = body.short_name.trim();
      if (typeof body.description === "string") dept.description = body.description.trim();
      if (typeof body.overview === "string") dept.overview = body.overview.trim();
      if (typeof body.vision === "string") dept.vision = body.vision.trim();
      if (typeof body.mission === "string") dept.mission = body.mission.trim();
      if (typeof body.hod_placeholder === "string") dept.hod_placeholder = body.hod_placeholder.trim();
      if (typeof body.is_active === "boolean") dept.is_active = body.is_active;
      dept.updated_at = new Date().toISOString();
      return dept;
    });

    if (!updated) return NextResponse.json({ error: "Department not found." }, { status: 404 });
    return NextResponse.json({ department: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update department." }, { status: 500 });
  }
}
