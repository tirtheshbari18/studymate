import { describe, expect, it } from "vitest";
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth/crypto";
import { generateWorkbookPdfBuffer } from "@/lib/pdf/server-pdf";
import { editDistance, hydrateQuestionDetails, searchDemoCatalog } from "@/lib/search/engine";
import { escapeHtml, getAnswerTemplateForMarks, getInitials, slugify } from "@/lib/utils";
import {
  contentReportSchema,
  loginSchema,
  questionSubmissionSchema,
  registerSchema,
} from "@/lib/validation/schemas";
import { createInitialDemoData } from "@/supabase/seed/demo-data";

describe("ExamEase Utilities", () => {
  it("slugifies titles cleanly", () => {
    expect(slugify("Lami's Theorem & Equilibrium (10 Marks)")).toBe(
      "lamis-theorem-equilibrium-10-marks"
    );
  });

  it("adapts answer templates accurately by marks", () => {
    expect(getAnswerTemplateForMarks(2).templateType).toBe("2-mark");
    expect(getAnswerTemplateForMarks(5).templateType).toBe("5-mark");
    expect(getAnswerTemplateForMarks(10).templateType).toBe("10-mark");
    expect(getAnswerTemplateForMarks(6).templateType).toBe("custom");
  });

  it("escapes HTML and extracts initials", () => {
    expect(escapeHtml(`<script>alert("x")</script>`)).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;"
    );
    expect(getInitials("Aarav Sharma")).toBe("AS");
    expect(getInitials("ExamEase")).toBe("EX");
  });
});

describe("Validation Schemas & Security Guards", () => {
  it("rejects invalid emails and short passwords", () => {
    expect(loginSchema.safeParse({ email: "bad", password: "123" }).success).toBe(false);
    expect(
      loginSchema.safeParse({ email: "student@examease.demo", password: "Student@123" }).success
    ).toBe(true);
  });

  it("prevents registering directly with role=admin", () => {
    const attempt = registerSchema.safeParse({
      full_name: "Hacker",
      email: "x@y.com",
      password: "Password123",
      role: "admin",
    });
    expect(attempt.success).toBe(false);
  });

  it("validates content report minimum length", () => {
    expect(
      contentReportSchema.safeParse({
        question_id: "q1",
        reason: "typo",
        details: "short",
      }).success
    ).toBe(false);

    expect(
      contentReportSchema.safeParse({
        question_id: "q1",
        reason: "typo",
        details: "Reaction symbol should be RA instead of R1.",
      }).success
    ).toBe(true);
  });

  it("validates structured question submission payload", () => {
    const ok = questionSubmissionSchema.safeParse({
      subject_id: "sub-eng-mech",
      chapter_id: "ch-mech-eq",
      title: "State Varignon's Theorem of Moments",
      question_text: "State and prove Varignon's theorem for coplanar non-concurrent forces.",
      marks: 5,
      difficulty: "medium",
    });
    expect(ok.success).toBe(true);
  });
});

describe("Authentication Crypto & Token Signing", () => {
  it("hashes and verifies passwords with per-user salts", () => {
    const h1 = hashPassword("Secret@123");
    const h2 = hashPassword("Secret@123");
    expect(h1).not.toBe(h2);
    expect(verifyPassword("Secret@123", h1)).toBe(true);
    expect(verifyPassword("WrongPassword", h1)).toBe(false);
  });

  it("signs and verifies session tokens and rejects tampered tokens", () => {
    const token = signSessionToken({
      userId: "usr-1",
      email: "a@b.com",
      role: "student",
      exp: Date.now() + 60_000,
    });
    const verified = verifySessionToken(token);
    expect(verified?.userId).toBe("usr-1");
    expect(verified?.role).toBe("student");

    const tampered = `${token.slice(0, -3)}xxx`;
    expect(verifySessionToken(tampered)).toBeNull();
  });
});

describe("Search Engine & Typo Tolerance", () => {
  const db = createInitialDemoData(hashPassword);

  it("finds relevant questions across subjects and keywords", () => {
    const res = searchDemoCatalog(db, { query: "Normalization" });
    expect(res.total).toBeGreaterThan(0);
    expect(res.hits[0].item.subject.slug).toBe("database-management-systems");
  });

  it("filters by marks and excludes unpublished pipeline items by default", () => {
    const res = searchDemoCatalog(db, { marks: 10 });
    expect(res.total).toBeGreaterThan(0);
    expect(res.hits.every((h) => h.item.question.marks === 10)).toBe(true);
    expect(res.hits.every((h) => h.item.question.verification_status === "PUBLISHED")).toBe(true);
  });

  it("handles small typos via edit distance", () => {
    expect(editDistance("normlization", "normalization")).toBe(1);
    const res = searchDemoCatalog(db, { query: "Normalisation" });
    expect(res.total).toBeGreaterThan(0);
  });

  it("provides helpful suggestions when search yields 0 results", () => {
    const res = searchDemoCatalog(db, { query: "quantum-warp-propulsion-xyz" });
    expect(res.total).toBe(0);
    expect(res.suggestions.length).toBeGreaterThan(0);
  });
});

describe("A4 PDF Workbook Generator", () => {
  const db = createInitialDemoData(hashPassword);

  it("generates a non-empty valid PDF binary buffer", () => {
    const detail = hydrateQuestionDetails(db, "q-mech-beam-10");
    expect(detail).not.toBeNull();
    const buf = generateWorkbookPdfBuffer({
      title: "Engineering Mechanics Test Workbook",
      subtitle: "10-Mark Answer Sample",
      institutionName: "Mumbai University (Demo)",
      subjectName: "Engineering Mechanics",
      semesterOrStandard: "Semester 1",
      items: [detail!],
    });

    const bytes = new Uint8Array(buf);
    expect(bytes.byteLength).toBeGreaterThan(2000);
    const header = Buffer.from(bytes.slice(0, 5)).toString("ascii");
    expect(header).toBe("%PDF-");
  });
});

describe("Vercel Read-Only Serverless Compatibility", () => {
  it("initializes and reads demo store in tmpdir when VERCEL=1", async () => {
    const { readDemoDb } = await import("@/lib/database/demo-store");
    const prev = process.env.VERCEL;
    process.env.VERCEL = "1";
    try {
      const state = readDemoDb();
      expect(state.subjects.length).toBeGreaterThan(5);
      expect(state.questions.length).toBeGreaterThan(15);
    } finally {
      if (prev === undefined) delete process.env.VERCEL;
      else process.env.VERCEL = prev;
    }
  });
});
