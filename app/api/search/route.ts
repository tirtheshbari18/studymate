import { NextRequest, NextResponse } from "next/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { searchCatalog } from "@/lib/database/queries";
import type { DifficultyLevel } from "@/types";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const query = sp.get("q") ?? "";
    const suggest = sp.get("suggest") === "1";
    const marksRaw = sp.get("marks");
    const marks = marksRaw ? Number(marksRaw) : null;

    const result = await searchCatalog({
      query,
      universityId: sp.get("universityId") || undefined,
      boardId: sp.get("boardId") || undefined,
      levelId: sp.get("levelId") || undefined,
      standardId: sp.get("standardId") || undefined,
      courseId: sp.get("courseId") || undefined,
      branchId: sp.get("branchId") || undefined,
      semesterId: sp.get("semesterId") || undefined,
      subjectId: sp.get("subjectId") || undefined,
      chapterId: sp.get("chapterId") || undefined,
      marks: marks && !Number.isNaN(marks) ? marks : null,
      difficulty: (sp.get("difficulty") as DifficultyLevel) || "",
      verifiedOnly: sp.get("verifiedOnly") === "1",
      sort: (sp.get("sort") as "relevance" | "marks_asc" | "marks_desc" | "newest" | "important") || "relevance",
      page: Number(sp.get("page") || "1"),
      pageSize: suggest ? 6 : Number(sp.get("pageSize") || "12"),
    });

    if (query.trim().length >= 2 && !suggest) {
      await mutateDemoDb((db) => {
        db.search_logs.unshift({
          id: `sl-${Date.now()}`,
          query: query.trim().slice(0, 120),
          results_count: result.total,
          created_at: new Date().toISOString(),
        });
        if (db.search_logs.length > 300) db.search_logs.length = 300;
      });
    }

    if (suggest) {
      const db = readDemoDb();
      const qLow = query.trim().toLowerCase();
      const matchingSubjects = db.subjects
        .filter((s) => s.is_published && (!qLow || s.title.toLowerCase().includes(qLow) || s.code.toLowerCase().includes(qLow)))
        .slice(0, 4)
        .map((s) => ({
          kind: "subject" as const,
          label: `${s.title} (${s.code})`,
          href: `/subjects/${s.slug}`,
        }));

      const matchingQuestions = result.hits.map((h) => ({
        kind: "question" as const,
        label: h.item.question.title,
        marks: h.item.question.marks,
        subject: h.item.subject.title,
        href: `/subjects/${h.item.subject.slug}/${h.item.chapter.slug}/${h.item.question.slug}`,
      }));

      return NextResponse.json({
        suggestions: [...matchingSubjects, ...matchingQuestions],
        keywords: result.suggestions,
      });
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Search failed." }, { status: 500 });
  }
}
