import Link from "next/link";
import { Building2, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { getWebsiteSettings } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Facilities",
  description:
    "Explore libraries, computing & CAD laboratories, workshops, and seminar halls at Kasturi College of Engineering.",
};

export default function FacilitiesPage() {
  const s = getWebsiteSettings();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-2">
        <Badge variant="gold">Campus Infrastructure (Editable)</Badge>
        <h1 className="font-serif-display text-3xl font-bold text-[#0b1f3a] dark:text-white sm:text-4xl">
          Campus Facilities &amp; Laboratories
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
          {s.infrastructure_overview}
        </p>
      </div>

      <DemoNoticeBanner compact />

      <div className="grid gap-6 md:grid-cols-2">
        {s.facilities.map((fac) => (
          <Card key={fac.id} className="overflow-hidden">
            <div className="h-48 bg-[#0b1f3a]">
              { }
              <img src={fac.image_url} alt={fac.name} className="h-full w-full object-cover" />
            </div>
            <CardContent className="p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="navy">{fac.category}</Badge>
                <span className="text-xs font-semibold text-[#9a7222] dark:text-[#e5be67]">
                  {fac.capacity_placeholder}
                </span>
              </div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#0b1f3a] dark:text-white">
                <Building2 className="h-4 w-4 text-[#c89b3c] shrink-0" />
                {fac.name}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {fac.description}
              </p>
              <div className="space-y-1 pt-1">
                {fac.highlights.map((h) => (
                  <p key={h} className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-200">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    {h}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/departments">Explore Department Labs</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/campus-life">View Campus Life &amp; Gallery</Link>
        </Button>
      </div>
    </div>
  );
}
