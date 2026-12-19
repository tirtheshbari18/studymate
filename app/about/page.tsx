import Link from "next/link";
import {
  Award,
  Building2,
  CheckCircle2,
  FileText,
  Landmark,
  ShieldCheck,
  Target,
  UserCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { getWebsiteSettings } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About College",
  description:
    "Institutional overview, history placeholder, vision, mission, principal message placeholder, management, infrastructure, and policies of Kasturi College of Engineering.",
};

export default function AboutPage() {
  const s = getWebsiteSettings();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      <div className="space-y-3">
        <Badge variant="gold">About Kasturi College of Engineering</Badge>
        <h1 className="font-serif-display text-3xl font-bold text-[#0b1f3a] dark:text-white sm:text-4xl">
          Institution Overview &amp; Governance
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          {s.about_intro}
        </p>
      </div>

      <DemoNoticeBanner />

      {/* Quick Anchor Nav */}
      <div className="flex flex-wrap gap-2">
        {[
          ["#history", "History"],
          ["#vision-mission", "Vision & Mission"],
          ["#principal", "Principal's Message"],
          ["#management", "Management"],
          ["#infrastructure", "Infrastructure"],
          ["#achievements", "Achievements & Status"],
          ["#policies", "College Policies"],
        ].map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-[#0b1f3a] dark:text-slate-200 hover:border-[#c89b3c]"
          >
            {label}
          </a>
        ))}
      </div>

      {/* History & Affiliation Status */}
      <section id="history" className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardContent className="p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#0b1f3a] dark:text-[#e5be67]">
              <Landmark className="h-5 w-5" />
              <h2 className="text-lg font-bold">College History (Editable Placeholder)</h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {s.about_history}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#0b1f3a] dark:text-[#e5be67]">
              <ShieldCheck className="h-5 w-5" />
              <h2 className="text-lg font-bold">Affiliation &amp; Accreditation Status</h2>
            </div>
            <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <p>
                <strong>University Affiliation:</strong> {s.affiliation_status}
              </p>
              <p>
                <strong>Accreditation / Recognition:</strong> {s.accreditation_status}
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Vision & Mission */}
      <section id="vision-mission" className="grid gap-6 md:grid-cols-2">
        <Card className="border-t-4 border-t-[#0b1f3a]">
          <CardContent className="p-6 space-y-2.5">
            <Target className="h-6 w-6 text-[#c89b3c]" />
            <h2 className="text-xl font-bold text-[#0b1f3a] dark:text-white">Vision</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{s.vision}</p>
          </CardContent>
        </Card>
        <Card className="border-t-4 border-t-[#c89b3c]">
          <CardContent className="p-6 space-y-2.5">
            <Award className="h-6 w-6 text-[#0b1f3a] dark:text-[#e5be67]" />
            <h2 className="text-xl font-bold text-[#0b1f3a] dark:text-white">Mission</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{s.mission}</p>
          </CardContent>
        </Card>
      </section>

      {/* Principal's Message */}
      <section id="principal">
        <Card className="overflow-hidden">
          <CardContent className="p-6 sm:p-8 grid gap-6 md:grid-cols-4 items-center">
            <div className="flex flex-col items-center text-center space-y-2">
              { }
              <img
                src={s.principal_image_url || "/images/faculty-placeholder.svg"}
                alt={s.principal_name}
                className="h-36 w-36 rounded-2xl object-cover border border-[#c89b3c]/50"
              />
              <div className="text-xs font-bold text-[#0b1f3a] dark:text-white">
                {s.principal_name}
              </div>
              <div className="text-[11px] text-slate-500">{s.principal_designation}</div>
            </div>
            <div className="md:col-span-3 space-y-3">
              <Badge variant="warning">Principal&apos;s Message (Editable Placeholder)</Badge>
              <h2 className="font-serif-display text-2xl font-bold text-[#0b1f3a] dark:text-white">
                Message from the Principal&apos;s Desk
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {s.principal_message}
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Management & Infrastructure */}
      <section id="management" className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardContent className="p-6 space-y-2.5">
            <div className="flex items-center gap-2 text-[#0b1f3a] dark:text-[#e5be67]">
              <UserCheck className="h-5 w-5" />
              <h2 className="text-lg font-bold">Management &amp; Governing Council</h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {s.management_overview}
            </p>
          </CardContent>
        </Card>

        <Card id="infrastructure">
          <CardContent className="p-6 space-y-2.5">
            <div className="flex items-center gap-2 text-[#0b1f3a] dark:text-[#e5be67]">
              <Building2 className="h-5 w-5" />
              <h2 className="text-lg font-bold">Campus Infrastructure</h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {s.infrastructure_overview}
            </p>
            <Button asChild size="sm" variant="outline">
              <Link href="/facilities">Explore Campus Facilities</Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Achievements */}
      <section id="achievements">
        <Card>
          <CardContent className="p-6 space-y-2.5">
            <h2 className="text-lg font-bold text-[#0b1f3a] dark:text-white">
              Achievements &amp; Recognition
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {s.achievements_overview}
            </p>
          </CardContent>
        </Card>
      </section>

      {/* College Policies */}
      <section id="policies" className="space-y-4">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-[#c89b3c]" />
          <h2 className="font-serif-display text-2xl font-bold text-[#0b1f3a] dark:text-white">
            Institutional Policies
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {s.policies.map((pol) => (
            <Card key={pol.title}>
              <CardContent className="p-5 space-y-1.5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#0b1f3a] dark:text-white">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  {pol.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {pol.summary}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button asChild>
            <Link href="/academics">Explore Academics</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/contact">Contact Administration</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
