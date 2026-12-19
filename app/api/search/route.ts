import { NextRequest, NextResponse } from "next/server";
import { mutateDemoDb } from "@/lib/database/demo-store";
import { searchCatalog, searchPlatformAll } from "@/lib/database/queries";
import type { GlobalEntityKind } from "@/lib/search/engine";
import type { DifficultyLevel } from "@/types";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const query = sp.get("q") ?? "";
    const suggest = sp.get("suggest") === "1";
    const scope = sp.get("scope") || "global";
    const kind = (sp.get("kind") as GlobalEntityKind) || "all";
    const departmentId = sp.get("departmentId") || undefined;
    const marksRaw = sp.get("marks");
    const marks = marksRaw ? Number(marksRaw) : null;
    const difficulty = (sp.get("difficulty") as DifficultyLevel) || "";
    const sort =
      (sp.get("sort") as "relevance" | "newest" | "marks_asc" | "marks_desc") || "relevance";
    const page = Number(sp.get("page") || "1");
    const pageSize = suggest ? 8 : Number(sp.get("pageSize") || "12");

    if (scope === "questions") {
      const result = await searchCatalog({
        query,
        departmentId,
        courseId: sp.get("courseId") || undefined,
        branchId: sp.get("branchId") || undefined,
        semesterId: sp.get("semesterId") || undefined,
        subjectId: sp.get("subjectId") || undefined,
        chapterId: sp.get("chapterId") || undefined,
        marks: marks && !Number.isNaN(marks) ? marks : null,
        difficulty,
        reviewedOnly: sp.get("reviewedOnly") === "1",
        sort: sort as "relevance" | "marks_asc" | "marks_desc" | "newest" | "important",
        page,
        pageSize,
      });
      return NextResponse.json(result);
    }

    const globalResult = searchPlatformAll({
      query,
      kind,
      departmentId,
      marks: marks && !Number.isNaN(marks) ? marks : null,
      difficulty,
      sort,
      page,
      pageSize,
    });

    if (query.trim().length >= 2 && !suggest) {
      await mutateDemoDb((db) => {
        db.search_logs.unshift({
          id: `sl-${Date.now()}`,
          query: query.trim().slice(0, 120),
          results_count: globalResult.total,
          created_at: new Date().toISOString(),
        });
        if (db.search_logs.length > 300) db.search_logs.length = 300;
      });
    }

    if (suggest) {
      return NextResponse.json({
        suggestions: globalResult.items.slice(0, 8).map((item) => ({
          kind: item.kind,
          label: item.title,
          subtitle: item.subtitle,
          badge: item.badge,
          href: item.href,
          marks: item.marks,
        })),
        keywords: globalResult.suggestions,
      });
    }

    return NextResponse.json(globalResult);
  } catch {
    return NextResponse.json({ error: "Search failed." }, { status: 500 });
  }
}
