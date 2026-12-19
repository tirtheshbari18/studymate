import Link from "next/link";
import { notFound } from "next/navigation";
import { PortalShell } from "@/components/layout/portal-sidebar";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { ChapterClient } from "@/components/workbooks/chapter-client";
import { getChapterBySlugs } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ subjectSlug: string; chapterSlug: string }>;
}) {
  const { subjectSlug, chapterSlug } = await params;
  const data = getChapterBySlugs(subjectSlug, chapterSlug);
  if (!data) notFound();

  return (
    <PortalShell
      title={data.chapter.title}
      subtitle={`${data.subject.title} (${data.subject.code}) • ${data.questions.length} structured sample answers`}
    >
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
        <Link href="/" className="hover:text-blue-600">
          Home
        </Link>
        <span>/</span>
        <Link href="/subjects" className="hover:text-blue-600">
          Subjects
        </Link>
        <span>/</span>
        <Link href={`/subjects/${data.subject.slug}`} className="hover:text-blue-600">
          {data.subject.title}
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          Chapter {data.chapter.chapter_number}
        </span>
      </nav>

      <DemoNoticeBanner compact />

      <ChapterClient
        subject={data.subject}
        chapter={data.chapter}
        questions={data.questions}
        diagrams={data.diagrams}
        materials={data.materials}
        relatedChapters={data.relatedChapters}
      />
    </PortalShell>
  );
}
