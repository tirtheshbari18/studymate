import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Download } from "lucide-react";
import { ArchivalPhotoFrame } from "@/components/ui/archival-photo-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { getDepartmentBySlug } from "@/lib/database/queries";
import { formatDate, getInitials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = getDepartmentBySlug(slug);
  if (!data) return { title: "Department Not Found" };
  return {
    title: `${data.department.name} | Department`,
    description: data.department.description,
  };
}

export default async function DepartmentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = getDepartmentBySlug(slug);
  if (!data) notFound();

  const { department, subjects, faculty, notices, materials, projects, events } = data;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-12">
      {/* Department Editorial Masthead */}
      <header className="grid gap-8 lg:grid-cols-12 items-start border-b border-[#dfdcd5] dark:border-[#252e3d] pb-10">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="navy" className="font-mono">{department.short_name}</Badge>
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#6b7280]">
              Terna Engineering College • Nerul
            </span>
          </div>

          <h1 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#0f2544] dark:text-white leading-tight">
            Department of {department.name}
          </h1>

          <p className="text-sm sm:text-base text-[#374151] dark:text-[#cbd5e1] leading-relaxed max-w-[60ch]">
            {department.overview}
          </p>

          <dl className="grid gap-3 sm:grid-cols-2 border-t border-[#e5e2db] dark:border-[#252e3d] pt-4 text-xs">
            <div>
              <dt className="font-mono text-[10px] uppercase text-[#6b7280]">Department Office</dt>
              <dd className="font-semibold text-[#0f2544] dark:text-white mt-0.5">
                {department.hod_placeholder}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase text-[#6b7280]">Degree Programs</dt>
              <dd className="font-semibold text-[#0f2544] dark:text-white mt-0.5">
                {department.programs.join(" • ")}
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-5">
          <ArchivalPhotoFrame
            src={department.image_url}
            alt={`Department of ${department.name} Laboratory & Classrooms`}
            plateCode={`DEPT • ${department.short_name}`}
            caption={`${department.name} Academic Wing — Nerul Campus`}
            aspectClass="aspect-[16/10]"
          />
        </div>
      </header>

      <DemoNoticeBanner compact />

      {/* Vision & Mission Two-Column Ledger */}
      <section className="grid gap-6 md:grid-cols-2 border-b border-[#dfdcd5] dark:border-[#252e3d] pb-10">
        <div className="border-l-2 border-[#9b1c24] pl-4 space-y-1.5">
          <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#9b1c24] dark:text-[#ef9a9f]">
            Department Vision
          </h2>
          <p className="text-sm text-[#374151] dark:text-[#cbd5e1] leading-relaxed">
            {department.vision}
          </p>
        </div>
        <div className="border-l-2 border-[#0f2544] dark:border-[#4c71a8] pl-4 space-y-1.5">
          <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#0f2544] dark:text-[#cbd5e1]">
            Department Mission
          </h2>
          <p className="text-sm text-[#374151] dark:text-[#cbd5e1] leading-relaxed">
            {department.mission}
          </p>
        </div>
      </section>

      {/* Laboratories & Infrastructure Table */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
              Practical Facilities
            </div>
            <h2 className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white">
              Department Laboratories &amp; Technical Facilities
            </h2>
          </div>
          <span className="font-mono text-xs text-[#6b7280]">
            {department.laboratories.length} Labs Configured
          </span>
        </div>

        <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] divide-y divide-[#ece9e2] dark:divide-[#252e3d]">
          {department.laboratories.map((lab) => (
            <div key={lab.name} className="grid gap-3 p-4 sm:px-5 sm:grid-cols-12 sm:items-center">
              <div className="sm:col-span-4 font-semibold text-sm text-[#0f2544] dark:text-white">
                {lab.name}
              </div>
              <div className="sm:col-span-6 text-xs text-[#4b5563] dark:text-[#9aa4b2] leading-relaxed">
                {lab.description}
              </div>
              <div className="sm:col-span-2 font-mono text-[11px] sm:text-right text-[#6b7280]">
                {lab.capacity}
              </div>
            </div>
          ))}
        </div>

        {department.facilities.length > 0 && (
          <div className="text-xs text-[#4b5563] dark:text-[#9aa4b2]">
            <strong className="text-[#0f2544] dark:text-white">Additional Facilities &amp; Societies:</strong>{" "}
            {department.facilities.join(" • ")}
          </div>
        )}
      </section>

      {/* Curriculum Subjects & Question Bank Workbooks */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
              Syllabus &amp; Study Material
            </div>
            <h2 className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white">
              Department Subjects &amp; Question Bank Workbooks ({subjects.length})
            </h2>
          </div>
          <Link
            href="/resources"
            className="text-xs font-semibold text-[#0f2544] dark:text-white hover:text-[#9b1c24]"
          >
            All Study Resources →
          </Link>
        </div>

        {subjects.length === 0 ? (
          <div className="rounded-[4px] border border-dashed border-[#d6d2c9] dark:border-[#2a3342] p-6 text-sm text-[#4b5563]">
            No subjects assigned directly to this department yet. Browse{" "}
            <Link href="/academics/syllabus" className="text-[#9b1c24] underline font-semibold">
              the full syllabus index
            </Link>{" "}
            or assign subjects in the Administration Console.
          </div>
        ) : (
          <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] divide-y divide-[#ece9e2] dark:divide-[#252e3d]">
            {subjects.map((sub) => (
              <div
                key={sub.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:px-5"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="navy" className="font-mono text-[10px]">
                      {sub.code}
                    </Badge>
                    <span className="font-mono text-[11px] text-[#6b7280]">
                      {sub.credits} Credits • {sub.total_marks} Marks
                    </span>
                  </div>
                  <h3 className="font-serif-display text-base font-bold text-[#0f2544] dark:text-white">
                    {sub.title}
                  </h3>
                  <p className="text-xs text-[#4b5563] dark:text-[#9aa4b2]">{sub.overview}</p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <Button asChild size="sm">
                    <Link href={`/subjects/${sub.slug}`}>
                      Study Workbook
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <a href={`/api/pdf?type=subject&id=${sub.id}`} download>
                      <Download className="h-3.5 w-3.5" />
                      PDF
                    </a>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {materials.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 pt-2">
            {materials.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-3 rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-[#faf9f6] dark:bg-[#141a23] px-4 py-3"
              >
                <div>
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {m.file_format}
                  </Badge>
                  <div className="mt-1 text-xs sm:text-sm font-semibold text-[#0f2544] dark:text-white">
                    {m.title}
                  </div>
                </div>
                <Button asChild size="sm" variant="outline">
                  <a href={m.file_url} download>
                    Download
                  </a>
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Faculty Members */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
              Teaching Staff
            </div>
            <h2 className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white">
              Department Faculty Roster
            </h2>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/faculty">Full Faculty Directory</Link>
          </Button>
        </div>

        <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] divide-y divide-[#ece9e2] dark:divide-[#252e3d]">
          {faculty.map((f) => (
            <div key={f.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:px-5">
              <div className="flex items-start gap-3">
                {f.photo_url ? (
                  <img
                    src={f.photo_url}
                    alt={f.display_name}
                    className="h-12 w-12 rounded-[4px] object-cover border border-[#dfdcd5]"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[4px] border border-[#dfdcd5] dark:border-[#2a3342] bg-[#f2efe9] dark:bg-[#1b222e] font-serif-display text-sm font-bold text-[#0f2544] dark:text-white">
                    {getInitials(f.display_name)}
                  </div>
                )}
                <div className="space-y-0.5 text-xs">
                  <div className="font-bold text-sm text-[#0f2544] dark:text-white">
                    {f.display_name}
                  </div>
                  <div className="text-[#9b1c24] dark:text-[#ef9a9f] font-medium">
                    {f.designation}
                  </div>
                  <div className="text-[#4b5563] dark:text-[#9aa4b2]">{f.qualification}</div>
                </div>
              </div>
              <div className="text-xs text-[#6b7280] font-mono sm:text-right">{f.email}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Notices & Student Projects / Events */}
      <section className="grid gap-8 lg:grid-cols-2 border-t border-[#dfdcd5] dark:border-[#252e3d] pt-10">
        <div className="space-y-3">
          <h2 className="font-serif-display text-xl font-bold text-[#0f2544] dark:text-white">
            Department &amp; Institutional Notices
          </h2>
          <div className="divide-y divide-[#e5e2db] dark:divide-[#252e3d] border-y border-[#e5e2db] dark:border-[#252e3d]">
            {notices.map((n) => (
              <div key={n.id} className="py-3 space-y-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#6b7280]">
                  <span className="uppercase">{n.category}</span>
                  <span>{formatDate(n.created_at)}</span>
                </div>
                <div className="text-sm font-semibold text-[#0f2544] dark:text-white">
                  {n.title}
                </div>
                <p className="text-xs text-[#4b5563] dark:text-[#9aa4b2]">{n.content}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="font-serif-display text-xl font-bold text-[#0f2544] dark:text-white">
            Projects, Events &amp; Highlights
          </h2>
          <div className="divide-y divide-[#e5e2db] dark:divide-[#252e3d] border-y border-[#e5e2db] dark:border-[#252e3d]">
            {projects.map((p) => (
              <div key={p.id} className="py-3 space-y-1">
                <div className="text-sm font-semibold text-[#0f2544] dark:text-white">{p.title}</div>
                <p className="text-xs text-[#4b5563] dark:text-[#9aa4b2]">{p.summary}</p>
              </div>
            ))}
            {events.map((e) => (
              <div key={e.id} className="py-3 space-y-1">
                <div className="font-mono text-[10px] uppercase text-[#9b1c24] dark:text-[#ef9a9f]">
                  {e.event_date}
                </div>
                <div className="text-sm font-semibold text-[#0f2544] dark:text-white">{e.title}</div>
                <p className="text-xs text-[#4b5563] dark:text-[#9aa4b2]">{e.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
