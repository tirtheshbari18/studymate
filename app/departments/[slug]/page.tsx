import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  Cpu,
  Download,
  FlaskConical,
  GraduationCap,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { getDepartmentBySlug } from "@/lib/database/queries";
import { formatDate } from "@/lib/utils";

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
    title: data.department.name,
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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-10">
      {/* Header Banner */}
      <div className="overflow-hidden rounded-2xl border border-[#c89b3c]/40 bg-[#0b1f3a] text-white grid md:grid-cols-3">
        <div className="md:col-span-2 p-6 sm:p-8 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="gold">{department.short_name}</Badge>
            <Badge variant="outline" className="border-white/30 text-slate-200">
              Configurable Demo Example
            </Badge>
          </div>
          <h1 className="font-serif-display text-2xl sm:text-4xl font-bold">{department.name}</h1>
          <p className="text-sm text-slate-200 leading-relaxed">{department.overview}</p>
          <p className="text-xs text-[#e5be67]">
            <strong>Head of Department:</strong> {department.hod_placeholder}
          </p>
        </div>
        <div className="h-48 md:h-auto bg-[#071529]">
          { }
          <img
            src={department.image_url}
            alt={department.name}
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <DemoNoticeBanner compact />

      {/* Vision, Mission & Programs */}
      <div className="grid gap-5 md:grid-cols-3">
        <Card>
          <CardContent className="p-5 space-y-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#9a7222] dark:text-[#e5be67]">
              Department Vision
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {department.vision}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 space-y-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#9a7222] dark:text-[#e5be67]">
              Department Mission
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {department.mission}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 space-y-2">
            <h2 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-[#9a7222] dark:text-[#e5be67]">
              <GraduationCap className="h-4 w-4" />
              Programs Offered
            </h2>
            <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200">
              {department.programs.map((prog) => (
                <li key={prog}>• {prog}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Laboratories & Facilities */}
      <section className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardContent className="p-6 space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#0b1f3a] dark:text-white">
              <FlaskConical className="h-5 w-5 text-[#c89b3c]" />
              Laboratories
            </h2>
            {department.laboratories.length === 0 ? (
              <p className="text-xs text-slate-500">
                No laboratories added yet. Configure laboratories via Admin Dashboard.
              </p>
            ) : (
              <div className="space-y-2.5">
                {department.laboratories.map((lab) => (
                  <div
                    key={lab.name}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1"
                  >
                    <div className="font-bold text-[#0b1f3a] dark:text-white">{lab.name}</div>
                    <p className="text-slate-600 dark:text-slate-300">{lab.description}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-2">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#0b1f3a] dark:text-white">
                <Cpu className="h-5 w-5 text-[#c89b3c]" />
                Facilities
              </h2>
              <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                {department.facilities.length > 0 ? (
                  department.facilities.map((f) => <li key={f}>• {f}</li>)
                ) : (
                  <li>• Editable department facilities placeholder.</li>
                )}
              </ul>
            </div>
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#0b1f3a] dark:text-white">
                <Award className="h-4 w-4 text-[#c89b3c]" />
                Achievements (Editable Placeholders)
              </h2>
              <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                {department.achievements.map((a) => (
                  <li key={a}>• {a}</li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Syllabus & Subjects */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-serif-display text-2xl font-bold text-[#0b1f3a] dark:text-white">
          <BookOpen className="h-5 w-5 text-[#c89b3c]" />
          Syllabus, Subjects &amp; Study Resources
        </h2>
        {subjects.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-slate-500">
              No subjects assigned directly to this demo department yet. Explore{" "}
              <Link href="/academics/syllabus" className="text-blue-600 underline">
                all subjects
              </Link>{" "}
              or assign subjects via Admin Dashboard.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {subjects.map((sub) => (
              <Card key={sub.id}>
                <CardContent className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Badge variant="navy">{sub.code}</Badge>
                    <span className="text-xs text-slate-500">{sub.total_marks} Marks</span>
                  </div>
                  <h3 className="text-base font-bold text-[#0b1f3a] dark:text-white">
                    {sub.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{sub.overview}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button asChild size="sm">
                      <Link href={`/subjects/${sub.slug}`}>Open Subject &amp; Q-Bank</Link>
                    </Button>
                    <Button asChild size="sm" variant="outline">
                      <a href={`/api/pdf?type=subject&id=${sub.id}`} download>
                        <Download className="h-3.5 w-3.5" />
                        PDF
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {materials.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {materials.map((m) => (
              <Card key={m.id}>
                <CardContent className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <Badge variant="default">{m.file_format}</Badge>
                    <div className="mt-1 text-sm font-bold text-[#0b1f3a] dark:text-white">
                      {m.title}
                    </div>
                  </div>
                  <Button asChild size="sm" variant="outline">
                    <a href={m.file_url} download>
                      Download
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Faculty Members */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-serif-display text-2xl font-bold text-[#0b1f3a] dark:text-white">
            <Users className="h-5 w-5 text-[#c89b3c]" />
            Department Faculty (Editable Placeholders)
          </h2>
          <Button asChild size="sm" variant="outline">
            <Link href="/faculty">Full Faculty Directory</Link>
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {faculty.map((f) => (
            <Card key={f.id}>
              <CardContent className="p-5 flex items-start gap-3">
                { }
                <img
                  src={f.photo_url}
                  alt={f.display_name}
                  className="h-14 w-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                />
                <div className="space-y-1 text-xs">
                  <div className="font-bold text-sm text-[#0b1f3a] dark:text-white">
                    {f.display_name}
                  </div>
                  <div className="text-[#9a7222] dark:text-[#e5be67] font-medium">
                    {f.designation}
                  </div>
                  <div className="text-slate-500">{f.qualification}</div>
                  <div className="text-slate-500">{f.email}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Student Projects, Events & Department Notices */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent className="p-6 space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#0b1f3a] dark:text-white">
              <Bell className="h-5 w-5 text-[#c89b3c]" />
              Department &amp; General Notices
            </h2>
            {notices.map((n) => (
              <div
                key={n.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-1"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <Badge variant="default" className="capitalize">
                    {n.category}
                  </Badge>
                  <span className="text-slate-500">{formatDate(n.created_at)}</span>
                </div>
                <div className="text-sm font-bold text-[#0b1f3a] dark:text-white">{n.title}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{n.content}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#0b1f3a] dark:text-white">
              <Calendar className="h-5 w-5 text-[#c89b3c]" />
              Projects &amp; Events (Demo)
            </h2>
            {projects.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-1"
              >
                <Badge variant="gold">Student Project</Badge>
                <div className="text-sm font-bold text-[#0b1f3a] dark:text-white">{p.title}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{p.summary}</p>
              </div>
            ))}
            {events.map((e) => (
              <div
                key={e.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-1"
              >
                <Badge variant="navy">Department Event • {e.event_date}</Badge>
                <div className="text-sm font-bold text-[#0b1f3a] dark:text-white">{e.title}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{e.description}</p>
              </div>
            ))}
            {projects.length === 0 && events.length === 0 && (
              <p className="text-xs text-slate-500">
                No department-specific projects or events added yet. Check Campus Life for all events.
              </p>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
