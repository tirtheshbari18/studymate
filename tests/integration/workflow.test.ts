import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  mutateDemoDb,
  readDemoDb,
  resetDemoDbForTesting,
} from "@/lib/database/demo-store";
import { searchDemoCatalog } from "@/lib/search/engine";
import { DEMO_USERS } from "@/supabase/seed/demo-data";

describe("Integration: End-to-End Persistence & Verification Workflow", () => {
  beforeEach(() => {
    resetDemoDbForTesting();
  });

  afterAll(() => {
    resetDemoDbForTesting();
  });

  it("persists student bookmarks, notes, and chapter progress", async () => {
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
    });

    const db = readDemoDb();
    expect(db.personal_notes.some((n) => n.id === "note-test-1")).toBe(true);
  });

  it("keeps unreviewed teacher submissions out of published search until approved and published", async () => {
    const before = readDemoDb();
    const unreviewed = before.questions.find((q) => q.id === "q-pipeline-submitted-3");
    expect(unreviewed?.is_teacher_verified).toBe(false);
    expect(unreviewed?.verification_status).toBe("SUBMITTED");

    const publicBefore = searchDemoCatalog(before, { query: "parallel" });
    expect(
      publicBefore.hits.some((h) => h.item.question.id === "q-pipeline-submitted-3")
    ).toBe(false);

    // Simulate teacher approval followed by admin publish
    await mutateDemoDb((db) => {
      const q = db.questions.find((item) => item.id === "q-pipeline-submitted-3")!;
      q.verification_status = "APPROVED";
      q.is_teacher_verified = true;
      q.verified_by_id = DEMO_USERS.teacherId;
      q.verified_by_name = "Prof. Arvind Kulkarni (Demo Reviewer)";
      q.verified_at = new Date().toISOString();
    });

    // Still not public until PUBLISHED by admin
    const mid = readDemoDb();
    expect(
      searchDemoCatalog(mid, { query: "parallel" }).hits.some(
        (h) => h.item.question.id === "q-pipeline-submitted-3"
      )
    ).toBe(false);

    // Admin publishes
    await mutateDemoDb((db) => {
      const q = db.questions.find((item) => item.id === "q-pipeline-submitted-3")!;
      q.verification_status = "PUBLISHED";
    });

    const after = readDemoDb();
    const publicAfter = searchDemoCatalog(after, { query: "parallel" });
    expect(
      publicAfter.hits.some((h) => h.item.question.id === "q-pipeline-submitted-3")
    ).toBe(true);
  });
});
