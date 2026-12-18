import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/auth/server";
import { mutateDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";
import { slugify } from "@/lib/utils";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIME: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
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
    const user = await requireRole(["teacher", "admin"]);
    const formData = await req.formData();
    const file = formData.get("file");
    const title = String(formData.get("title") || "Uploaded Diagram").trim();
    const subjectId = String(formData.get("subject_id") || "").trim();
    const chapterId = String(formData.get("chapter_id") || "").trim() || null;
    const altText = String(formData.get("alt_text") || title).trim();
    const category = String(formData.get("category") || "Custom Upload").trim();
    const labelsRaw = String(formData.get("labels") || "");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Diagram image file is required." }, { status: 400 });
    }
    if (!subjectId) {
      return NextResponse.json({ error: "subject_id is required." }, { status: 400 });
    }
    if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File size must be between 1 byte and 2 MB." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_MIME[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Only PNG, JPEG, WEBP, and SVG diagrams are allowed." },
        { status: 400 }
      );
    }

    let buf = Buffer.from(await file.arrayBuffer());
    if (!hasValidMagicBytes(buf, ext)) {
      return NextResponse.json(
        { error: "File content does not match the declared image format." },
        { status: 400 }
      );
    }

    if (ext === "svg") {
      const cleaned = sanitizeSvg(buf.toString("utf8"));
      buf = Buffer.from(cleaned, "utf8");
    }

    let imageUrl: string;
    if (process.env.VERCEL) {
      // Read-only Vercel filesystem: store validated image as safe data URI in demo mode
      imageUrl = `data:${file.type};base64,${buf.toString("base64")}`;
    } else {
      const uploadsDir = path.join(process.cwd(), "public", "uploads");
      if (!existsSync(uploadsDir)) {
        mkdirSync(uploadsDir, { recursive: true });
      }
      const filename = `${randomUUID()}.${ext}`;
      writeFileSync(path.join(uploadsDir, filename), buf);
      imageUrl = `/uploads/${filename}`;
    }

    const diagram = await mutateDemoDb((db) => {
      const created = {
        id: `diag-${Date.now()}`,
        subject_id: subjectId,
        chapter_id: chapterId,
        title,
        slug: `${slugify(title) || "diagram"}-${Date.now().toString().slice(-4)}`,
        category,
        image_url: imageUrl,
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

    return NextResponse.json({ diagram }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to upload diagram." }, { status: 500 });
  }
}
