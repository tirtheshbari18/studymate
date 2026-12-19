import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";

export async function GET() {
  const settings = readDemoDb().website_settings;
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireRole(["admin"]);
    const body = await req.json();

    const updated = await mutateDemoDb((db) => {
      const s = db.website_settings;
      const stringFields = [
        "college_name",
        "short_code",
        "tagline",
        "logo_url",
        "affiliation_status",
        "accreditation_status",
        "hero_heading",
        "hero_subheading",
        "hero_image_url",
        "about_intro",
        "about_history",
        "vision",
        "mission",
        "principal_name",
        "principal_designation",
        "principal_message",
        "principal_image_url",
        "management_overview",
        "infrastructure_overview",
        "achievements_overview",
        "contact_address",
        "contact_phone",
        "contact_email",
        "admissions_email",
        "office_hours",
        "map_placeholder_note",
        "footer_disclaimer",
        "academic_regulations_summary",
        "exam_guidelines_summary",
        "results_portal_note",
      ] as const;

      for (const field of stringFields) {
        if (typeof body[field] === "string") {
          s[field] = body[field].trim();
        }
      }

      if (Array.isArray(body.stats_placeholders)) {
        s.stats_placeholders = body.stats_placeholders;
      }
      if (Array.isArray(body.policies)) {
        s.policies = body.policies;
      }
      if (Array.isArray(body.social_links)) {
        s.social_links = body.social_links;
      }
      if (Array.isArray(body.facilities)) {
        s.facilities = body.facilities;
      }
      if (body.admissions_config && typeof body.admissions_config === "object") {
        s.admissions_config = { ...s.admissions_config, ...body.admissions_config };
      }

      s.updated_at = new Date().toISOString();
      return s;
    });

    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "UPDATE_WEBSITE_SETTINGS",
      entityType: "website_settings",
      entityId: "default",
      details: "Updated college website content and settings via Admin Dashboard.",
    });

    return NextResponse.json({ settings: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update website settings." }, { status: 500 });
  }
}
