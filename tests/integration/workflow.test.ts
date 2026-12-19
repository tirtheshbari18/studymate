import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  mutateDemoDb,
  readDemoDb,
  resetDemoDbForTesting,
} from "@/lib/database/demo-store";
import { searchDemoCatalog } from "@/lib/search/engine";
import { DEMO_USERS } from "@/supabase/seed/demo-data";

describe("Integration: End-to-End Persistence, Enquiries & Review Workflow", () => {
  beforeEach(() => {
    resetDemoDbForTesting();
  });

  afterAll(() => {
    resetDemoDbForTesting();
  });

  it("persists student personal notes and admissions enquiries atomically", async () => {
    await mutateDemoDb((db) => {
      db.personal_notes.unshift({
        id: "note-test-1",
        user_id: DEMO_USERS.studentId,
        subject_id: "sub-dbms",
        title: "BCNF Check",
        content: "Every determinant must be a superkey.",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

      db.admissions_enquiries.unshift({
        id: "enq-test-1",
        student_name: "Priya Nair",
        email: "priya.nair@example.com",
        phone: "9876543210",
        course_interest: "Computer Engineering (B.E. / B.Tech Demo)",
        message: "Requesting configurable admissions brochure details.",
        status: "new",
        admin_notes: "",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    });

    const db = readDemoDb();
    expect(db.personal_notes.some((n) => n.id === "note-test-1")).toBe(true);
    expect(db.admissions_enquiries.some((e) => e.id === "enq-test-1")).toBe(true);
  });

  it("keeps unreviewed faculty submissions out of published search until approved and published", async () => {
    const before = readDemoDb();
    const unreviewed = before.questions.find((q) => q.id === "q-pipeline-submitted-4");
    expect(unreviewed?.is_faculty_reviewed).toBe(false);
    expect(unreviewed?.verification_status).toBe("SUBMITTED");

    const publicBefore = searchDemoCatalog(before, { query: "parallel" });
    expect(
      publicBefore.hits.some((h) => h.item.question.id === "q-pipeline-submitted-4")
    ).toBe(false);

    // Simulate faculty review approval followed by admin publish
    await mutateDemoDb((db) => {
      const q = db.questions.find((item) => item.id === "q-pipeline-submitted-4")!;
      q.verification_status = "APPROVED";
      q.is_faculty_reviewed = true;
      q.reviewed_by_id = DEMO_USERS.facultyId;
      q.reviewed_by_name = "Demo Faculty Account (Editable Placeholder)";
      q.reviewed_at = new Date().toISOString();
    });

    // Still not public until PUBLISHED by admin
    const mid = readDemoDb();
    expect(
      searchDemoCatalog(mid, { query: "parallel" }).hits.some(
        (h) => h.item.question.id === "q-pipeline-submitted-4"
      )
    ).toBe(false);

    // Admin publishes
    await mutateDemoDb((db) => {
      const q = db.questions.find((item) => item.id === "q-pipeline-submitted-4")!;
      q.verification_status = "PUBLISHED";
    });

    const after = readDemoDb();
    const publicAfter = searchDemoCatalog(after, { query: "parallel" });
    expect(
      publicAfter.hits.some((h) => h.item.question.id === "q-pipeline-submitted-4")
    ).toBe(true);
  });

  it("supports updating configurable website settings cleanly", async () => {
    await mutateDemoDb((db) => {
      db.website_settings.hero_heading = "Welcome to Kasturi College of Engineering";
      db.website_settings.contact_phone = "+91-0000-111-222 (Updated Placeholder)";
      db.website_settings.updated_at = new Date().toISOString();
    });

    const after = readDemoDb();
    expect(after.website_settings.college_name).toBe("Kasturi College of Engineering");
    expect(after.website_settings.contact_phone).toContain("Updated Placeholder");
  });
});
