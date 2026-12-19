import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { ArchivalPhotoFrame } from "@/components/ui/archival-photo-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { getWebsiteSettings } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Campus Facilities & Central Library",
  description:
    "Explore the Central Library (est. 1991), e-Yantra Lab, IIT Remote Centre, Terna Incubation Centre, Apple Multimedia Lab, workshops, and campus infrastructure at Terna Engineering College, Nerul.",
};

export default function FacilitiesPage() {
  const s = getWebsiteSettings();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      <div className="border-b border-[#dfdcd5] dark:border-[#252e3d] pb-6 space-y-2">
        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
          Plot No. 12, Sector-22, Nerul (W), Navi Mumbai
        </div>
        <h1 className="font-serif-display text-3xl font-bold text-[#0f2544] dark:text-white sm:text-4xl">
          Campus Facilities &amp; Laboratories
        </h1>
        <p className="text-sm sm:text-base text-[#4b5563] dark:text-[#9aa4b2] max-w-3xl leading-relaxed">
          {s.infrastructure_overview}
        </p>
      </div>

      <DemoNoticeBanner compact />

      <div className="divide-y divide-[#dfdcd5] dark:divide-[#252e3d] border-y border-[#dfdcd5] dark:border-[#252e3d]">
        {s.facilities.map((fac, idx) => {
          const reverse = idx % 2 === 1;
          return (
            <section
              key={fac.id}
              className="py-10 grid gap-8 lg:grid-cols-12 lg:items-center"
            >
              <div className={`lg:col-span-6 ${reverse ? "lg:order-2" : ""}`}>
                <ArchivalPhotoFrame
                  src={fac.image_url}
                  alt={fac.name}
                  plateCode={`FACILITY PLATE 0${idx + 1}`}
                  caption={`${fac.name} — Terna Engineering College, Nerul`}
                  aspectClass="aspect-[16/10]"
                />
              </div>

              <div className={`lg:col-span-6 space-y-4 ${reverse ? "lg:order-1" : ""}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#9b1c24] dark:text-[#ef9a9f]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <Badge variant="navy">{fac.category}</Badge>
                  <span className="font-mono text-[11px] text-[#6b7280]">
                    {fac.capacity_placeholder}
                  </span>
                </div>

                <h2 className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white">
                  {fac.name}
                </h2>

                <p className="text-sm text-[#374151] dark:text-[#cbd5e1] leading-relaxed">
                  {fac.description}
                </p>

                <ul className="grid gap-2 sm:grid-cols-2 border-t border-[#ece9e2] dark:border-[#252e3d] pt-3">
                  {fac.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-center gap-2 text-xs font-medium text-[#141a24] dark:text-[#eceae4]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#9b1c24] dark:text-[#d94e56] shrink-0" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/departments">Explore Department Labs</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/campus-life">Campus Life &amp; Student Chapters</Link>
        </Button>
      </div>
    </div>
  );
}
