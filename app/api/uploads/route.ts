import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";
import { slugify } from "@/lib/utils";

export const runtime = "nodejs";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB
const MAX_PDF_SIZE = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
  "application/pdf": "pdf",
};

function hasValidMagicBytes(buf: Buffer, ext: string): boolean {
  if (ext === "png") {
    return buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (ext === "jpg") {
    return buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === "webp") {
    return buf.length > 12 && buf.subarray(0, 4).toString("ascii") === "RIFF";
  }
  if (ext === "svg") {
    const text = buf.toString("utf8").trim().toLowerCase();
    return text.includes("<svg");
  }
  if (ext === "pdf") {
    return buf.length > 5 && buf.subarray(0, 5).toString("ascii") === "%PDF-";
  }
  return false;
}

function sanitizeSvg(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(['"]).*?\1/gi, "")
    .replace(/javascript:/gi, "");
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireRole(["faculty", "admin"]);
    const formData = await req.formData();
    const file = formData.get("file");
    const kind = String(formData.get("kind") || "diagram").trim();
    const title = String(formData.get("title") || "Uploaded File").trim();
    const subjectId = String(formData.get("subject_id") || "").trim();
    const departmentId = String(formData.get("department_id") || "").trim() || null;
    const chapterId = String(formData.get("chapter_id") || "").trim() || null;
    const altText = String(formData.get("alt_text") || title).trim();
    const category = String(formData.get("category") || "Engineering").trim();
    const labelsRaw = String(formData.get("labels") || "");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "A valid file is required." }, { status: 400 });
    }

    const ext = ALLOWED_MIME[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Only PNG, JPEG, WEBP, SVG images and PDF documents are allowed." },
        { status: 400 }
      );
    }

    const maxSize = ext === "pdf" ? MAX_PDF_SIZE : MAX_IMAGE_SIZE;
    if (file.size <= 0 || file.size > maxSize) {
      return NextResponse.json(
        { error: `File size must be between 1 byte and ${ext === "pdf" ? "5 MB" : "2 MB"}.` },
        { status: 400 }
      );
    }

    // Server-side faculty subject permission check
    if (user.role === "faculty" && subjectId) {
      const db = readDemoDb();
      const fac = db.faculty.find((f) => f.user_id === user.id);
      if (fac && fac.subject_ids.length > 0 && !fac.subject_ids.includes(subjectId)) {
        return NextResponse.json(
          { error: "You are not authorized to upload materials for this subject." },
          { status: 403 }
        );
      }
    }

    let buf = Buffer.from(await file.arrayBuffer());
    if (!hasValidMagicBytes(buf, ext)) {
      return NextResponse.json(
        { error: "File content does not match the declared file format." },
        { status: 400 }
      );
    }

    if (ext === "svg") {
      buf = Buffer.from(sanitizeSvg(buf.toString("utf8")), "utf8");
    }

    let fileUrl: string;
    if (process.env.VERCEL) {
      fileUrl = `data:${file.type};base64,${buf.toString("base64")}`;
    } else {
      const uploadsDir = path.join(process.cwd(), "public", "uploads");
      if (!existsSync(uploadsDir)) {
        mkdirSync(uploadsDir, { recursive: true });
      }
      const filename = `${randomUUID()}.${ext}`;
      writeFileSync(path.join(uploadsDir, filename), buf);
      fileUrl = `/uploads/${filename}`;
    }

    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;

    if (ext === "pdf" || kind === "material") {
      const materialTypeRaw = String(formData.get("material_type") || "notes");
      const allowedMaterialTypes = [
        "notes",
        "syllabus_pdf",
        "academic_calendar",
        "question_paper",
        "circular",
        "admission_document",
        "formula_sheet",
        "reference",
      ];
      const material_type = allowedMaterialTypes.includes(materialTypeRaw)
        ? (materialTypeRaw as
            | "notes"
            | "syllabus_pdf"
            | "academic_calendar"
            | "question_paper"
            | "circular"
            | "admission_document"
            | "formula_sheet"
            | "reference")
        : "notes";

      const material = await mutateDemoDb((db) => {
        const created = {
          id: `mat-${Date.now()}`,
          subject_id: subjectId || null,
          department_id: departmentId,
          chapter_id: chapterId,
          semester_id: null,
          title,
          material_type,
          file_url: fileUrl,
          file_format: ext.toUpperCase(),
          file_size_label: sizeLabel,
          description: String(formData.get("description") || `Uploaded by ${user.full_name}`),
          uploaded_by: user.id,
          uploaded_by_name: user.full_name,
          is_demo: true,
          is_published: true,
          created_at: new Date().toISOString(),
        };
        db.study_materials.unshift(created);
        return created;
      });

      await recordAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        actorRole: user.role,
        action: "STUDY_MATERIAL_UPLOADED",
        entityType: "study_material",
        entityId: material.id,
        details: `${title} (${ext.toUpperCase()}, ${sizeLabel})`,
      });

      return NextResponse.json({ url: fileUrl, material }, { status: 201 });
    }

    if (kind === "asset") {
      await recordAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        actorRole: user.role,
        action: "ASSET_UPLOADED",
        entityType: "upload",
        entityId: title,
        details: `${title} (${ext})`,
      });
      return NextResponse.json({ url: fileUrl, sizeLabel }, { status: 201 });
    }

    if (!subjectId) {
      return NextResponse.json({ url: fileUrl, sizeLabel }, { status: 201 });
    }

    const diagram = await mutateDemoDb((db) => {
      const created = {
        id: `diag-${Date.now()}`,
        subject_id: subjectId,
        chapter_id: chapterId,
        title,
        slug: `${slugify(title) || "diagram"}-${Date.now().toString().slice(-4)}`,
        category,
        image_url: fileUrl,
        alt_text: altText,
        labels: labelsRaw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        description: `Uploaded by ${user.full_name}`,
        is_demo: true,
        uploaded_by: user.id,
        created_at: new Date().toISOString(),
      };
      db.diagrams.unshift(created);
      return created;
    });

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: "DIAGRAM_UPLOADED",
      entityType: "diagram",
      entityId: diagram.id,
      details: `${title} (${ext})`,
    });

    return NextResponse.json({ url: fileUrl, diagram }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to upload file." }, { status: 500 });
  }
}
