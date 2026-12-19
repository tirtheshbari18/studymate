import { expect, test } from "@playwright/test";

test.describe("Kasturi College of Engineering Full-Stack E2E Verification", () => {
  test("1. Homepage, Public Pages, Admissions Enquiry, Dark Mode & Mobile Layout", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    // Homepage loads with exact Kasturi College of Engineering heading & action buttons
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Welcome to Kasturi College of Engineering/i })
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /Explore Academics/i }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Admissions Information/i }).first()).toBeVisible();

    // Toggle Dark Mode and verify .dark class on html
    await page.getByRole("button", { name: /Switch to dark mode/i }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.getByRole("button", { name: /Switch to light mode/i }).click();

    // About College page (editable placeholders & honesty rules)
    await page.goto("/about");
    await expect(page.getByText(/About Kasturi College of Engineering/i).first()).toBeVisible();
    await expect(page.getByText(/Affiliation & Accreditation Status/i)).toBeVisible();

    // Academics & Department pages
    await page.goto("/academics");
    await expect(
      page.getByRole("heading", { name: /Academic Overview & Curriculum System/i })
    ).toBeVisible();

    await page.goto("/departments/computer-engineering");
    await expect(page.getByRole("heading", { name: /Computer Engineering/i }).first()).toBeVisible();

    // Faculty directory & Campus sections
    await page.goto("/faculty");
    await expect(
      page.getByRole("heading", { name: /Faculty & Academic Staff Directory/i })
    ).toBeVisible();

    await page.goto("/facilities");
    await expect(
      page.getByRole("heading", { name: /Campus Facilities & Laboratories/i })
    ).toBeVisible();

    await page.goto("/campus-life");
    await expect(
      page.getByRole("heading", { name: /Campus Life & Student Activities/i })
    ).toBeVisible();

    await page.goto("/notices");
    await expect(page.getByRole("heading", { name: /Notices & Announcements/i })).toBeVisible();

    // Admissions page + enquiry form validation & submission
    await page.goto("/admissions");
    await expect(
      page.getByRole("heading", { name: /Admissions Information & Enquiry Portal/i })
    ).toBeVisible();

    const enquiryCard = page
      .locator("form")
      .filter({ hasText: "Submit Admissions Enquiry" })
      .first();
    await enquiryCard.locator("#adm-name").fill("Aarav Kulkarni");
    await enquiryCard.locator("#adm-email").fill("aarav.kulkarni@example.com");
    await enquiryCard.locator("#adm-phone").fill("+91 9876543210");
    await enquiryCard
      .locator("textarea")
      .fill("Interested in Computer Engineering program details and schedule.");
    await enquiryCard.getByRole("button", { name: /Submit Admissions Enquiry/i }).click();
    await expect(page.getByText(/Enquiry saved/i)).toBeVisible();

    // Contact page
    await page.goto("/contact");
    await expect(
      page.getByRole("heading", { name: /Contact Us & Institutional Feedback/i })
    ).toBeVisible();

    // Mobile responsiveness check (390x844) across homepage
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2
    );
    expect(hasHorizontalOverflow).toBe(false);

    expect(consoleErrors).toEqual([]);
  });

  test("2. Study Resources, Subject->Chapter->Answer, Search, PDF Generation & Report", async ({
    page,
  }) => {
    // Navigate Study Resources -> Subject -> Chapter -> Filter Marks -> Answer
    await page.goto("/resources");
    await expect(page.getByText(/Study Resources & Question Bank/i).first()).toBeVisible();

    await page.goto("/subjects/engineering-mechanics");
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
    await expect(page.getByText("Important Keywords to Highlight")).toBeVisible();
    await expect(page.getByText("Exam-Writing Tip")).toBeVisible();

    // Verify server PDF endpoints return valid A4 PDFs
    const pdfRes = await page.request.get("/api/pdf?type=question&id=q-mech-beam-10");
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
    const pdfBytes = await pdfRes.body();
    expect(pdfBytes.subarray(0, 5).toString("ascii")).toBe("%PDF-");

    const calPdfRes = await page.request.get("/api/pdf?type=calendar");
    expect(calPdfRes.status()).toBe(200);
    expect(calPdfRes.headers()["content-type"]).toContain("application/pdf");

    // Submit a content report via UI dialog
    await page.getByRole("button", { name: /Report Error/i }).click();
    await page
      .getByPlaceholder("Describe the exact correction needed...")
      .fill("Playwright QA test report: check unit notation kN·m.");
    await page.getByRole("button", { name: "Submit Report" }).click();
    await expect(page.getByText(/Thank you\. Your correction report/i)).toBeVisible();

    // Global Search checks (empty & matched)
    await page.goto("/search?q=nonexistent-quantum-xyz");
    await expect(page.getByText(/No exact matches found/i)).toBeVisible();

    await page.goto("/search?q=Normalization");
    await expect(page.getByText(/Database Normalization/i).first()).toBeVisible();

    // Print Layout check
    await page.goto("/print?ids=q-mech-beam-10");
    await expect(page.getByText(/Print & Selective A4 Workbook/i)).toBeVisible();
  });

  test("3. Student Registration, Student Dashboard, Study Tools & RBAC Isolation", async ({
    page,
  }) => {
    const uniqueEmail = `qa.student.${Date.now()}@kasturicollege.demo`;

    // Register a new student
    await page.goto("/register");
    await page.locator("#reg-name").fill("Neha Patil");
    await page.locator("#reg-email").fill(uniqueEmail);
    await page.locator("#reg-password").fill("SecurePass123!");
    await page.getByRole("button", { name: /Create Portal Account/i }).click();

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

    // Security Check: Student must be denied Admin Panel & Faculty/Admin APIs
    await page.goto("/admin");
    await expect(page.getByText(/403 — Administrator Access Denied/i)).toBeVisible();
    const adminApiRes = await page.request.get("/api/admin/overview");
    expect(adminApiRes.status()).toBe(403);
    const facultyApiRes = await page.request.get("/api/teacher/submissions");
    expect(facultyApiRes.status()).toBe(403);

    // Study Tools check (Practice Mode + Mock Test)
    await page.goto("/tools?tab=practice");
    await page.getByRole("button", { name: /Submit & Reveal Model Answer/i }).click();
    await expect(page.getByText("Self-Evaluation Checklist (Personal Study Aid)")).toBeVisible();

    await page.getByRole("button", { name: "Mock Test" }).click();
    await page.getByRole("button", { name: /Start Mock Test/i }).click();
    await page.getByRole("button", { name: /Finish & View Solutions/i }).click();
    await expect(page.getByText(/Model Explanation:/i).first()).toBeVisible();
  });

  test("4. Faculty Portal Review Workflow & Administration Dashboard Publishing", async ({
    page,
  }) => {
    // Log in as Faculty
    await page.goto("/login");
    await page.getByRole("button", { name: /Faculty Portal Account/i }).click();
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page).toHaveURL(/\/faculty-portal/);

    // Switch to Review Queue & Approve submitted question
    await page.getByRole("button", { name: /Review Queue/i }).click();
    await expect(
      page.getByRole("heading", { name: /Derive equivalent resistance of three resistors/i })
    ).toBeVisible();
    await page.getByRole("button", { name: "Approve" }).first().click();
    await expect(page.getByText("APPROVED").first()).toBeVisible();

    // Logout & Log in as Admin
    await page.getByRole("button", { name: "Logout" }).click();
    await page.goto("/login");
    await page.getByRole("button", { name: /Admin Dashboard Account/i }).click();
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page).toHaveURL(/\/admin/);

    await expect(page.getByText("Administration Dashboard Overview")).toBeVisible();

    // Navigate to Study Materials & Q-Bank tab and publish APPROVED question
    await page.getByRole("button", { name: /Study Materials & Q-Bank/i }).click();
    await page.getByRole("button", { name: "Publish", exact: true }).first().click();
    await expect(page.getByText(/Question published\./i)).toBeVisible();
  });
});
