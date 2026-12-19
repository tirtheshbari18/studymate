import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { WebsiteSettings } from "@/types";

export function Footer({ settings }: { settings: WebsiteSettings }) {
  return (
    <footer className="no-print border-t border-[#c89b3c]/30 bg-[#0b1f3a] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#16375b] border border-[#c89b3c]/60 text-[#e5be67] font-serif-display font-bold text-sm">
                {settings.short_code || "KCE"}
              </div>
              <span className="text-base font-extrabold text-white">
                {settings.college_name}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-300">{settings.tagline}</p>
            <div className="space-y-1.5 pt-1 text-xs text-slate-300">
              <p className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#e5be67] mt-0.5" />
                <span>{settings.contact_address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#e5be67]" />
                <span>{settings.contact_phone}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#e5be67]" />
                <span>{settings.contact_email}</span>
              </p>
            </div>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#e5be67]">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/about" className="hover:text-[#e5be67] transition-colors">
                  About College
                </Link>
              </li>
              <li>
                <Link href="/academics" className="hover:text-[#e5be67] transition-colors">
                  Academic Overview
                </Link>
              </li>
              <li>
                <Link href="/departments" className="hover:text-[#e5be67] transition-colors">
                  Departments
                </Link>
              </li>
              <li>
                <Link href="/admissions" className="hover:text-[#e5be67] transition-colors">
                  Admissions
                </Link>
              </li>
              <li>
                <Link href="/facilities" className="hover:text-[#e5be67] transition-colors">
                  Campus Facilities
                </Link>
              </li>
              <li>
                <Link href="/campus-life" className="hover:text-[#e5be67] transition-colors">
                  Campus Life &amp; Events
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#e5be67]">
              Important Pages &amp; Portals
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/student-corner" className="hover:text-[#e5be67] transition-colors">
                  Student Corner
                </Link>
              </li>
              <li>
                <Link href="/resources" className="hover:text-[#e5be67] transition-colors">
                  Study Resources &amp; Question Bank
                </Link>
              </li>
              <li>
                <Link href="/notices" className="hover:text-[#e5be67] transition-colors">
                  Notices &amp; Announcements
                </Link>
              </li>
              <li>
                <Link href="/faculty" className="hover:text-[#e5be67] transition-colors">
                  Faculty Directory
                </Link>
              </li>
              <li>
                <Link href="/dashboard" prefetch={false} className="hover:text-[#e5be67] transition-colors">
                  Student Portal
                </Link>
              </li>
              <li>
                <Link href="/faculty-portal" prefetch={false} className="hover:text-[#e5be67] transition-colors">
                  Faculty Portal
                </Link>
              </li>
              <li>
                <Link href="/admin" prefetch={false} className="hover:text-[#e5be67] transition-colors">
                  Administration Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#e5be67]">
              Connect &amp; Legal
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/contact" className="hover:text-[#e5be67] transition-colors">
                  Contact &amp; Feedback
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#e5be67] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#e5be67] transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              {settings.social_links.map((soc) => (
                <li key={soc.label}>
                  <a href={soc.url} className="hover:text-[#e5be67] transition-colors">
                    {soc.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-800 pt-6 text-xs sm:flex-row sm:items-center">
          <p className="text-slate-300">
            © {new Date().getFullYear()} {settings.college_name}. All rights reserved.
          </p>
          <p className="text-[#e5be67]/90 max-w-xl sm:text-right">
            {settings.footer_disclaimer}
          </p>
        </div>
      </div>
    </footer>
  );
}
