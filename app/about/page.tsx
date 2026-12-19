import Link from "next/link";
import { ArrowRight, CheckCircle2, FileText } from "lucide-react";
import { ArchivalPhotoFrame } from "@/components/ui/archival-photo-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { getWebsiteSettings } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About Institution & Governance",
  description:
    "Institutional profile, heritage since 1991 under Terna Public Charitable Trust, affiliation with University of Mumbai, NAAC/NBA status, Principal's office, infrastructure, and policies of Terna Engineering College, Nerul, Navi Mumbai.",
};

export default function AboutPage() {
  const s = getWebsiteSettings();

  const sections = [
    ["#history", "01. Founding History"],
    ["#affiliation", "02. Affiliations & Accreditation"],
    ["#vision-mission", "03. Vision & Mission"],
    ["#principal", "04. Principal's Office"],
    ["#management", "05. Trust & Management"],
    ["#infrastructure", "06. Infrastructure"],
    ["#achievements", "07. Achievements & Chapters"],
    ["#policies", "08. Institutional Policies"],
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      {/* Masthead */}
      <header className="border-b border-[#dfdcd5] dark:border-[#252e3d] pb-7 space-y-3">
        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
          Terna Engineering College • Sector-22, Nerul, Navi Mumbai
        </div>
        <h1 className="font-serif-display text-3xl font-bold text-[#0f2544] dark:text-white sm:text-4xl">
          Institution Profile, Heritage &amp; Governance
        </h1>
        <p className="text-base text-[#374151] dark:text-[#cbd5e1] leading-relaxed max-w-[65ch]">
          {s.about_intro}
        </p>
      </header>

      <DemoNoticeBanner />

      <div className="grid gap-10 lg:grid-cols-12 items-start">
        {/* Left Sticky Prospectus Index */}
        <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-4">
          <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] p-5 space-y-3">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
              Institutional Index
            </div>
            <nav aria-label="About sections" className="divide-y divide-[#ece9e2] dark:divide-[#252e3d]">
              {sections.map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  className="block py-2 text-xs font-semibold text-[#141a24] dark:text-[#e2e8f0] hover:text-[#9b1c24] dark:hover:text-[#ef9a9f] transition-colors"
                >
                  {label}
                </a>
              ))}
            </nav>
          </div>

          <dl className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-[#faf9f6] dark:bg-[#141a23] divide-y divide-[#ece9e2] dark:divide-[#252e3d] text-xs">
            <div className="p-3.5">
              <dt className="font-mono text-[10px] uppercase text-[#6b7280]">DTE / AICTE Code</dt>
              <dd className="font-semibold text-[#0f2544] dark:text-white mt-0.5">03190 (Maharashtra)</dd>
            </div>
            <div className="p-3.5">
              <dt className="font-mono text-[10px] uppercase text-[#6b7280]">University Affiliation</dt>
              <dd className="font-semibold text-[#0f2544] dark:text-white mt-0.5">University of Mumbai • Autonomous</dd>
            </div>
            <div className="p-3.5">
              <dt className="font-mono text-[10px] uppercase text-[#6b7280]">Campus Address</dt>
              <dd className="text-[#374151] dark:text-[#cbd5e1] mt-0.5">{s.contact_address}</dd>
            </div>
          </dl>
        </aside>

        {/* Right Long-Form Editorial Copy */}
        <div className="lg:col-span-8 space-y-10 max-w-[65ch]">
          <section id="history" className="space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#9b1c24] dark:text-[#ef9a9f]">
              01 / Heritage
            </div>
            <h2 className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white">
              Institutional History (Est. 1991)
            </h2>
            <p className="text-sm leading-relaxed text-[#374151] dark:text-[#cbd5e1]">
              {s.about_history}
            </p>
          </section>

          <section
            id="affiliation"
            className="border-t border-[#dfdcd5] dark:border-[#252e3d] pt-8 space-y-4"
          >
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#9b1c24] dark:text-[#ef9a9f]">
              02 / Statutory Standing
            </div>
            <h2 className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white">
              Affiliations, Approvals &amp; Accreditation
            </h2>
            <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] divide-y divide-[#ece9e2] dark:divide-[#252e3d] text-sm">
              <div className="p-4">
                <div className="font-mono text-[10px] uppercase text-[#6b7280]">
                  University Affiliation &amp; Approvals
                </div>
                <div className="mt-1 font-medium text-[#0f2544] dark:text-white">
                  {s.affiliation_status}
                </div>
              </div>
              <div className="p-4">
                <div className="font-mono text-[10px] uppercase text-[#6b7280]">
                  Quality Assessment &amp; Accreditation
                </div>
                <div className="mt-1 font-medium text-[#0f2544] dark:text-white">
                  {s.accreditation_status}
                </div>
              </div>
            </div>
          </section>

          <section
            id="vision-mission"
            className="border-t border-[#dfdcd5] dark:border-[#252e3d] pt-8 space-y-5"
          >
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#9b1c24] dark:text-[#ef9a9f]">
              03 / Guiding Purpose
            </div>
            <h2 className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white">
              Vision &amp; Mission
            </h2>
            <blockquote className="border-l-2 border-[#9b1c24] pl-4 space-y-1">
              <div className="font-mono text-[10px] uppercase text-[#6b7280]">Vision</div>
              <p className="font-serif-display text-base text-[#0f2544] dark:text-white leading-relaxed">
                {s.vision}
              </p>
            </blockquote>
            <blockquote className="border-l-2 border-[#0f2544] dark:border-[#4c71a8] pl-4 space-y-1">
              <div className="font-mono text-[10px] uppercase text-[#6b7280]">Mission</div>
              <p className="text-sm text-[#374151] dark:text-[#cbd5e1] leading-relaxed">
                {s.mission}
              </p>
            </blockquote>
          </section>

          <section
            id="principal"
            className="border-t border-[#dfdcd5] dark:border-[#252e3d] pt-8 space-y-4"
          >
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#9b1c24] dark:text-[#ef9a9f]">
              04 / Academic Leadership
            </div>
            <div className="grid gap-6 sm:grid-cols-12 items-start">
              <div className="sm:col-span-5">
                <ArchivalPhotoFrame
                  src={s.principal_image_url}
                  alt={s.principal_name}
                  plateCode="PORTRAIT PLATE"
                  caption={s.principal_name}
                  aspectClass="aspect-[4/5]"
                  compact
                />
              </div>
              <div className="sm:col-span-7 space-y-3">
                <Badge variant="default">Principal&apos;s Office</Badge>
                <h2 className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white">
                  {s.principal_name}
                </h2>
                <p className="text-xs font-medium text-[#4b5563] dark:text-[#9aa4b2]">
                  {s.principal_designation}
                </p>
                <p className="text-sm text-[#374151] dark:text-[#cbd5e1] leading-relaxed">
                  {s.principal_message}
                </p>
              </div>
            </div>
          </section>

          <section
            id="management"
            className="border-t border-[#dfdcd5] dark:border-[#252e3d] pt-8 space-y-3"
          >
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#9b1c24] dark:text-[#ef9a9f]">
              05 / Governing Trust
            </div>
            <h2 className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white">
              Terna Public Charitable Trust &amp; Management
            </h2>
            <p className="text-sm text-[#374151] dark:text-[#cbd5e1] leading-relaxed">
              {s.management_overview}
            </p>
          </section>

          <section
            id="infrastructure"
            className="border-t border-[#dfdcd5] dark:border-[#252e3d] pt-8 space-y-3"
          >
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#9b1c24] dark:text-[#ef9a9f]">
              06 / Campus Facilities
            </div>
            <h2 className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white">
              Nerul Campus Infrastructure
            </h2>
            <p className="text-sm text-[#374151] dark:text-[#cbd5e1] leading-relaxed">
              {s.infrastructure_overview}
            </p>
            <Button asChild size="sm" variant="outline">
              <Link href="/facilities">
                View Facilities &amp; Central Library
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </section>

          <section
            id="achievements"
            className="border-t border-[#dfdcd5] dark:border-[#252e3d] pt-8 space-y-3"
          >
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#9b1c24] dark:text-[#ef9a9f]">
              07 / Recognition &amp; Societies
            </div>
            <h2 className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white">
              Achievements &amp; Professional Student Chapters
            </h2>
            <p className="text-sm text-[#374151] dark:text-[#cbd5e1] leading-relaxed">
              {s.achievements_overview}
            </p>
          </section>

          <section
            id="policies"
            className="border-t border-[#dfdcd5] dark:border-[#252e3d] pt-8 space-y-4"
          >
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#9b1c24] dark:text-[#ef9a9f]">
              <FileText className="h-3.5 w-3.5" />
              08 / Institutional Disclosures
            </div>
            <h2 className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white">
              College Policies &amp; Governance Frameworks
            </h2>
            <div className="divide-y divide-[#dfdcd5] dark:divide-[#252e3d] border-y border-[#dfdcd5] dark:border-[#252e3d]">
              {s.policies.map((pol) => (
                <div key={pol.title} className="py-4 space-y-1">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-[#0f2544] dark:text-white">
                    <CheckCircle2 className="h-4 w-4 text-[#9b1c24] dark:text-[#d94e56] shrink-0" />
                    {pol.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4b5563] dark:text-[#9aa4b2] leading-relaxed pl-6">
                    {pol.summary}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
