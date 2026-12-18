import { expect, test } from "@playwright/test";

test.describe("ExamEase Full-Stack E2E Verification", () => {
  test("1. Homepage, Dark Mode, Mobile Viewport, and University->Subject->Chapter->Answer->PDF->Report Journey", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    // Homepage loads with exact heading & real stats
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Your Smartest Way to Prepare for Exams." })
    ).toBeVisible();

    // Toggle Dark Mode and verify .dark class on html
    const themeBtn = page.getByRole("button", { name: /Switch to dark mode/i });
    await themeBtn.click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.getByRole("button", { name: /Switch to light mode/i }).click();

    // Multilingual switcher check (EN -> HI -> EN)
    await page.getByLabel("Select interface language").selectOption("hi");
    await expect(
      page.getByRole("heading", { name: /परीक्षा की तैयारी का आपका सबसे स्मार्ट तरीका/i })
    ).toBeVisible();
    await page.getByLabel("Select interface language").selectOption("en");

    // Empty search state check
    await page.goto("/search?q=nonexistent-quantum-xyz");
    await expect(page.getByText(/No exact matches found/i)).toBeVisible();

    // Browse Mumbai University -> Engineering Mechanics -> Chapter -> Filter by Marks -> Open Answer
    await page.goto("/universities/mumbai-university");
    await expect(page.getByText("Mumbai University (Demo)").first()).toBeVisible();

    await page.getByRole("link", { name: /Open Subject Workbook/i }).first().click();
    await expect(page.getByRole("heading", { name: /Engineering Mechanics/i })).toBeVisible();

    await page.getByRole("link", { name: /Open Chapter/i }).first().click();
    await expect(
      page.getByRole("heading", { name: /Equilibrium of Coplanar Forces/i })
    ).toBeVisible();

    // Filter by 10 Marks
    await page.getByRole("button", { name: "10 Marks" }).click();
    await expect(
      page.getByRole("link", { name: /Explain Free Body Diagram/i })
    ).toBeVisible();

    // Open individual answer page
    await page.getByRole("link", { name: /Explain Free Body Diagram/i }).click();
    await expect(page.getByText("Teacher Reviewed (Demo Sample)")).toBeVisible();
    await expect(page.getByText("Important Keywords to Highlight")).toBeVisible();
    await expect(page.getByText("Exam-Writing Tip")).toBeVisible();

    // Verify server PDF endpoint downloads valid A4 PDF
    const pdfRes = await page.request.get("/api/pdf?type=question&id=q-mech-beam-10");
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
    const pdfBytes = await pdfRes.body();
    expect(pdfBytes.subarray(0, 5).toString("ascii")).toBe("%PDF-");

    // Submit a content report via UI dialog
    await page.getByRole("button", { name: /Report Error/i }).click();
    await page
      .getByPlaceholder("Describe the exact correction needed...")
      .fill("Playwright QA test report: check unit notation kN·m.");
    await page.getByRole("button", { name: "Submit Report" }).click();
    await expect(page.getByText(/Thank you\. Your correction report/i)).toBeVisible();

    // Verify Global Search page
    await page.goto("/search?q=Normalization");
    await expect(page.getByText(/Database Normalization/i).first()).toBeVisible();

    // Verify Print Layout page
    await page.goto("/print?ids=q-mech-beam-10");
    await expect(page.getByText("Print & Selective A4 Workbook")).toBeVisible();

    // Mobile responsiveness check (390x844)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2
    );
    expect(hasHorizontalOverflow).toBe(false);

    expect(consoleErrors).toEqual([]);
  });

  test("2. Student Registration, Bookmarking, Notes, Study Tools, and Permission Isolation", async ({
    page,
  }) => {
    const uniqueEmail = `qa.student.${Date.now()}@examease.demo`;

    // Register a new student
    await page.goto("/register");
    await page.locator("#reg-name").fill("Neha Patil");
    await page.locator("#reg-email").fill(uniqueEmail);
    await page.locator("#reg-password").fill("SecurePass123!");
    await page.getByRole("button", { name: "Create Free Account" }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText(/Welcome back, Neha Patil/i)).toBeVisible();

    // Bookmark an answer as the logged-in student
    await page.goto(
      "/subjects/engineering-mechanics/equilibrium-coplanar-forces/fbd-and-simply-supported-beam-reactions-10-marks"
    );
    await page.getByRole("button", { name: "Bookmark" }).click();
    await expect(page.getByRole("button", { name: "Bookmarked" })).toBeVisible();

    // Verify bookmark appears on Student Dashboard
    await page.goto("/dashboard");
    await page.getByRole("button", { name: /Bookmarks \(1\)/i }).click();
    await expect(page.getByText(/Explain Free Body Diagram/i)).toBeVisible();

    // Security Check: Student must be denied Admin Panel & Admin API
    await page.goto("/admin");
    await expect(page.getByText(/403 — Administrator Access Denied/i)).toBeVisible();
    const adminApiRes = await page.request.get("/api/admin/overview");
    expect(adminApiRes.status()).toBe(403);

    // Study Tools check (Practice Mode + Mock Test)
    await page.goto("/tools?tab=practice");
    await page.getByRole("button", { name: /Submit & Reveal Model Answer/i }).click();
    await expect(page.getByText("Self-Evaluation Checklist (Personal Study Aid)")).toBeVisible();

    await page.getByRole("button", { name: "Mock Test" }).click();
    await page.getByRole("button", { name: /Start Mock Test/i }).click();
    await page.getByRole("button", { name: /Finish & View Solutions/i }).click();
    await expect(page.getByText(/Model Explanation:/i).first()).toBeVisible();
  });

  test("3. Teacher Verification Workflow & Administrator Publishing", async ({ page }) => {
    // Log in as Teacher
    await page.goto("/login");
    await page.getByRole("button", { name: /Teacher Reviewer Account/i }).click();
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page).toHaveURL(/\/teacher/);

    // Approve submitted question in Review Queue
    await expect(
      page.getByText(/Derive equivalent resistance of three resistors/i)
    ).toBeVisible();
    const approveBtn = page.getByRole("button", { name: "Approve" }).first();
    await approveBtn.click();
    await expect(page.getByText("APPROVED").first()).toBeVisible();

    // Logout & Log in as Admin
    await page.getByRole("button", { name: "Logout" }).click();
    await page.goto("/login");
    await page.getByRole("button", { name: /Admin Control Account/i }).click();
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page).toHaveURL(/\/admin/);

    await expect(page.getByText("Questions by Marks Category")).toBeVisible();

    // Publish the APPROVED question from Admin Questions tab
    await page.getByRole("button", { name: /Questions & Publishing/i }).click();
    await page.getByRole("button", { name: "Publish", exact: true }).first().click();
    await expect(page.getByText(/Question published\./i)).toBeVisible();
  });
});
