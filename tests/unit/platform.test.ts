import { describe, expect, it } from "vitest";
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth/crypto";
import {
  generateInstitutionalDocumentPdfBuffer,
  generateWorkbookPdfBuffer,
} from "@/lib/pdf/server-pdf";
import {
  editDistance,
  hydrateQuestionDetails,
  searchDemoCatalog,
  searchGlobalCatalog,
} from "@/lib/search/engine";
import { escapeHtml, getAnswerTemplateForMarks, getInitials, slugify } from "@/lib/utils";
import {
  admissionEnquirySchema,
  contentReportSchema,
  feedbackSchema,
  loginSchema,
  questionSubmissionSchema,
  registerSchema,
  studyMaterialSchema,
} from "@/lib/validation/schemas";
import { createInitialDemoData } from "@/supabase/seed/demo-data";

describe("Terna Engineering College Utilities & Identity", () => {
  it("slugifies titles cleanly", () => {
    expect(slugify("Lami's Theorem & Equilibrium (10 Marks)")).toBe(
      "lamis-theorem-equilibrium-10-marks"
    );
  });

  it("adapts structured answer templates for 2, 4, 5, 8, and 10 marks", () => {
    expect(getAnswerTemplateForMarks(2).templateType).toBe("2-mark");
    expect(getAnswerTemplateForMarks(4).templateType).toBe("4-mark");
    expect(getAnswerTemplateForMarks(5).templateType).toBe("5-mark");
    expect(getAnswerTemplateForMarks(8).templateType).toBe("8-mark");
    expect(getAnswerTemplateForMarks(10).templateType).toBe("10-mark");
  });

  it("escapes HTML and extracts initials cleanly", () => {
    expect(escapeHtml(`<script>alert("x")</script>`)).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;"
    );
    expect(getInitials("Terna Engineering")).toBe("TE");
    expect(getInitials("Deven Shah")).toBe("DS");
  });

  it("seeds verified Terna Engineering College identity and neutral media slots", () => {
    const db = createInitialDemoData(hashPassword);
    expect(db.website_settings.college_name).toBe("Terna Engineering College");
    expect(db.website_settings.contact_address).toContain("Nerul");
    expect(db.website_settings.admissions_email).toBe("admission@ternaengg.ac.in");
    expect(db.website_settings.hero_image_url).toBe("");
    expect(db.faculty.some((f) => f.display_name.includes("Placeholder"))).toBe(true);
    expect(db.questions.some((q) => !q.is_faculty_reviewed)).toBe(true);
  });
});

describe("Validation Schemas & Security Guards", () => {
  it("validates login credentials and rejects malformed emails", () => {
    expect(loginSchema.safeParse({ email: "bad", password: "123" }).success).toBe(false);
    expect(
      loginSchema.safeParse({
        email: "student@ternaengg.demo",
        password: "Student@123",
      }).success
    ).toBe(true);
  });

  it("prevents registering directly with role=admin", () => {
    const attempt = registerSchema.safeParse({
      full_name: "Unauthorized Escalation",
      email: "x@y.com",
      password: "Password123",
      role: "admin",
    });
    expect(attempt.success).toBe(false);
  });

  it("validates admissions enquiry fields strictly", () => {
    expect(
      admissionEnquirySchema.safeParse({
        student_name: "A",
        email: "invalid",
        phone: "123",
        course_interest: "",
        message: "hi",
      }).success
    ).toBe(false);

    expect(
      admissionEnquirySchema.safeParse({
        student_name: "Rohan Deshmukh",
        email: "rohan@example.com",
        phone: "+91 9876543210",
        course_interest: "B.E. Computer Engineering",
        message: "Please share MHT-CET CAP reporting instructions.",
      }).success
    ).toBe(true);
  });

  it("validates feedback and study material metadata schemas", () => {
    expect(
      feedbackSchema.safeParse({
        submitter_role: "student",
        name: "Ananya Joshi",
        email: "ananya@ternaengg.demo",
        category: "Academic",
        rating: 5,
        message: "Chapter-wise structured answers and KaTeX formulas are very clear.",
      }).success
    ).toBe(true);

    expect(
      studyMaterialSchema.safeParse({
        subject_id: "sub-dbms",
        title: "Normalization Reference Sheet",
        material_type: "notes",
        file_url: "/api/pdf?type=subject&id=sub-dbms",
        file_format: "PDF",
      }).success
    ).toBe(true);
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

describe("Question Bank & 9-Entity Global Search Engine", () => {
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

  it("searches across departments, courses, faculty, notices, events, and materials", () => {
    const deptSearch = searchGlobalCatalog(db, { query: "Computer Engineering", kind: "department" });
    expect(deptSearch.total).toBeGreaterThan(0);
    expect(deptSearch.items[0].kind).toBe("department");

    const allSearch = searchGlobalCatalog(db, { query: "Engineering", kind: "all", pageSize: 50 });
    expect(allSearch.countsByKind.department).toBeGreaterThan(0);
    expect(allSearch.countsByKind.subject).toBeGreaterThan(0);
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

describe("A4 PDF Workbook & Institutional Document Generator", () => {
  const db = createInitialDemoData(hashPassword);

  it("generates a non-empty valid A4 PDF workbook with Terna Engineering College branding", () => {
    const detail = hydrateQuestionDetails(db, "q-mech-beam-10");
    expect(detail).not.toBeNull();
    const buf = generateWorkbookPdfBuffer({
      title: "Engineering Mechanics Test Workbook",
      subtitle: "10-Mark Answer Sample",
      institutionName: "Terna Engineering College, Nerul",
      subjectName: "Engineering Mechanics",
      semesterOrStandard: "Semester 1",
      items: [detail!],
    });

    const bytes = new Uint8Array(buf);
    expect(bytes.byteLength).toBeGreaterThan(2000);
    const header = Buffer.from(bytes.slice(0, 5)).toString("ascii");
    expect(header).toBe("%PDF-");
  });

  it("generates valid institutional PDF documents for calendars and admissions", () => {
    const buf = generateInstitutionalDocumentPdfBuffer({
      title: "Terna Engineering College — Admissions Information",
      subtitle: "DTE Code 03190 & CAP admissions checklist",
      category: "Admissions",
      sections: [
        {
          heading: "Important Notice",
          lines: ["Plot No. 12, Sector-22, Nerul (W), Navi Mumbai 400706."],
        },
      ],
    });
    const bytes = new Uint8Array(buf);
    expect(bytes.byteLength).toBeGreaterThan(1000);
    expect(Buffer.from(bytes.slice(0, 5)).toString("ascii")).toBe("%PDF-");
  });
});

describe("Vercel Read-Only Serverless Compatibility", () => {
  it("initializes and reads demo store in tmpdir when VERCEL=1", async () => {
    const { readDemoDb } = await import("@/lib/database/demo-store");
    const prev = process.env.VERCEL;
    process.env.VERCEL = "1";
    try {
      const state = readDemoDb();
      expect(state.website_settings.college_name).toBe("Terna Engineering College");
      expect(state.departments.length).toBeGreaterThanOrEqual(8);
      expect(state.subjects.length).toBeGreaterThanOrEqual(6);
      expect(state.questions.length).toBeGreaterThan(15);
    } finally {
      if (prev === undefined) delete process.env.VERCEL;
      else process.env.VERCEL = prev;
    }
  });
});
