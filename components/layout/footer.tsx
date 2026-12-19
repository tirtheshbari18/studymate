import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { WebsiteSettings } from "@/types";

export function Footer({ settings }: { settings: WebsiteSettings }) {
  return (
    <footer className="no-print border-t-2 border-[#9b1c24] bg-[#0f2544] text-[#d5deeb]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <img
                src={settings.logo_url || "/images/tec-crest.svg"}
                alt={`${settings.college_name} Emblem`}
                className="h-9 w-9 rounded-[4px] bg-white p-0.5 object-contain shrink-0"
              />
              <div>
                <div className="font-serif-display text-base font-bold text-white leading-tight">
                  {settings.college_name}
                </div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#e2a3a7]">
                  Nerul, Navi Mumbai • Est. 1991
                </div>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#cbd5e1]">
              {settings.affiliation_status}
            </p>
            <div className="space-y-2 pt-1 text-xs text-[#e2e8f0]">
              <p className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#d94e56] mt-0.5" />
                <span>{settings.contact_address}</span>
              </p>
              <p className="flex items-start gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#d94e56] mt-0.5" />
                <span>{settings.contact_phone}</span>
              </p>
              <p className="flex items-start gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#d94e56] mt-0.5" />
                <span>
                  {settings.admissions_email} • {settings.contact_email}
                </span>
              </p>
            </div>
          </div>

          <div>
            <h4 className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#e2a3a7]">
              Institution &amp; Academics
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Terna Engineering College
                </Link>
              </li>
              <li>
                <Link href="/academics" className="hover:text-white transition-colors">
                  Academic Overview &amp; Courses
                </Link>
              </li>
              <li>
                <Link href="/departments" className="hover:text-white transition-colors">
                  Engineering Departments
                </Link>
              </li>
              <li>
                <Link href="/admissions" className="hover:text-white transition-colors">
                  Admissions &amp; DTE Code 03190
                </Link>
              </li>
              <li>
                <Link href="/facilities" className="hover:text-white transition-colors">
                  Central Library &amp; Facilities
                </Link>
              </li>
              <li>
                <Link href="/campus-life" className="hover:text-white transition-colors">
                  Campus Life &amp; Chapters
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#e2a3a7]">
              Academic Portals &amp; Resources
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/student-corner" className="hover:text-white transition-colors">
                  Student Corner
                </Link>
              </li>
              <li>
                <Link href="/resources" className="hover:text-white transition-colors">
                  Study Resources &amp; Question Bank
                </Link>
              </li>
              <li>
                <Link href="/notices" className="hover:text-white transition-colors">
                  Notices &amp; Circulars
                </Link>
              </li>
              <li>
                <Link href="/faculty" className="hover:text-white transition-colors">
                  Faculty Directory
                </Link>
              </li>
              <li>
                <Link href="/dashboard" prefetch={false} className="hover:text-white transition-colors">
                  Student Portal Login
                </Link>
              </li>
              <li>
                <Link href="/faculty-portal" prefetch={false} className="hover:text-white transition-colors">
                  Faculty Portal
                </Link>
              </li>
              <li>
                <Link href="/admin" prefetch={false} className="hover:text-white transition-colors">
                  Administration Console
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#e2a3a7]">
              Contact &amp; Governance
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Office &amp; Feedback
                </Link>
              </li>
              <li>
                <Link href="/academics/regulations" className="hover:text-white transition-colors">
                  Ordinances &amp; Regulations
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms of Use
                </Link>
              </li>
              {settings.social_links.map((soc) => (
                <li key={soc.label}>
                  <a
                    href={soc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    {soc.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 text-xs sm:flex-row sm:items-center">
          <p className="text-[#e2e8f0]">
            © {new Date().getFullYear()} {settings.college_name}, Nerul, Navi Mumbai.
          </p>
          <p className="text-[#cbd5e1] max-w-2xl sm:text-right">{settings.footer_disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
