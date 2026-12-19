import type { MetadataRoute } from "next";
import { readDemoDb } from "@/lib/database/demo-store";
import { getAcademicHierarchy } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
  const now = new Date();

  const staticRoutes = [
    "/",
    "/about",
    "/academics",
    "/academics/courses",
    "/academics/calendar",
    "/academics/regulations",
    "/academics/syllabus",
    "/academics/examinations",
    "/academics/results",
    "/departments",
    "/admissions",
    "/faculty",
    "/facilities",
    "/campus-life",
    "/student-corner",
    "/resources",
    "/subjects",
    "/tools",
    "/notices",
    "/contact",
    "/search",
    "/privacy",
    "/terms",
    "/login",
    "/register",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "/" || route === "/notices" ? "daily" : "weekly",
    priority: route === "/" ? 1 : 0.8,
  }));

  try {
    const hierarchy = getAcademicHierarchy();
    const db = readDemoDb();

    for (const dept of hierarchy.departments) {
      entries.push({
        url: `${baseUrl}/departments/${dept.slug}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.75,
      });
    }

    for (const subject of hierarchy.subjects) {
      entries.push({
        url: `${baseUrl}/subjects/${subject.slug}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.75,
      });
    }

    for (const chapter of hierarchy.chapters) {
      const subject = hierarchy.subjects.find((s) => s.id === chapter.subject_id);
      if (subject) {
        entries.push({
          url: `${baseUrl}/subjects/${subject.slug}/${chapter.slug}`,
          lastModified: now,
          changeFrequency: "weekly",
          priority: 0.7,
        });
      }
    }

    for (const question of db.questions) {
      if (question.is_archived || question.verification_status !== "PUBLISHED") continue;
      const chapter = hierarchy.chapters.find((c) => c.id === question.chapter_id);
      const subject = chapter ? hierarchy.subjects.find((s) => s.id === chapter.subject_id) : undefined;
      if (subject && chapter) {
        entries.push({
          url: `${baseUrl}/subjects/${subject.slug}/${chapter.slug}/${question.slug}`,
          lastModified: now,
          changeFrequency: "monthly",
          priority: 0.65,
        });
      }
    }
  } catch {
    // Fallback to static routes if store is unavailable during build
  }

  return entries;
}
