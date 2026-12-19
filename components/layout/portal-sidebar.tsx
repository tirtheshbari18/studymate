"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FlaskConical,
  LayoutDashboard,
  Search,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useAppContext } from "@/components/providers/app-providers";

export function PortalShell({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}) {
  const pathname = usePathname();
  const { user } = useAppContext();
  const [collapsed, setCollapsed] = useState(false);

  const links = [
    { href: "/academics", label: "Academics", icon: Building2 },
    { href: "/resources", label: "Study Resources", icon: Compass },
    { href: "/subjects", label: "Subjects", icon: BookOpen },
    { href: "/search", label: "Global Search", icon: Search },
    { href: "/tools", label: "Study Tools", icon: FlaskConical },
    { href: "/notices", label: "Notices", icon: Bell },
    { href: "/dashboard", label: "Student Portal", icon: LayoutDashboard },
  ];

  if (user && (user.role === "faculty" || user.role === "admin")) {
    links.push({ href: "/faculty-portal", label: "Faculty Portal", icon: UserCheck });
  }
  if (user && user.role === "admin") {
    links.push({ href: "/admin", label: "Admin Console", icon: ShieldCheck });
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-7 sm:px-6">
      <aside
        className={`no-print hidden md:flex flex-col shrink-0 transition-all duration-150 ${
          collapsed ? "w-16" : "w-60"
        }`}
      >
        <div className="sticky top-28 rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] p-2">
          <div className="mb-2 flex items-center justify-between border-b border-[#ece9e2] dark:border-[#252e3d] px-2 py-1.5">
            {!collapsed && (
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#4b5563] dark:text-[#9aa4b2]">
                Academic Directory
              </span>
            )}
            <button
              type="button"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed((c) => !c)}
              className="rounded-[3px] p-1 text-[#4b5563] hover:bg-[#f2efe9] dark:hover:bg-[#1d2533] cursor-pointer"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          </div>
          <nav aria-label="Portal Navigation" className="space-y-0.5">
            {links.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={false}
                  title={collapsed ? item.label : undefined}
                  className={`flex items-center gap-3 rounded-[4px] px-3 py-2 text-xs font-semibold transition-colors border-l-2 ${
                    active
                      ? "border-[#9b1c24] bg-[#f7f4ee] text-[#0f2544] dark:border-[#d94e56] dark:bg-[#1b222e] dark:text-white"
                      : "border-transparent text-[#374151] dark:text-[#cbd5e1] hover:bg-[#faf9f6] dark:hover:bg-[#1b222e]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      <main className="min-w-0 flex-1 space-y-6">
        {(title || subtitle) && (
          <div className="border-b border-[#dfdcd5] dark:border-[#252e3d] pb-4 space-y-1">
            {title && (
              <h1 className="font-serif-display text-2xl font-bold tracking-tight text-[#0f2544] dark:text-white sm:text-3xl">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-sm text-[#4b5563] dark:text-[#9aa4b2] max-w-3xl">{subtitle}</p>
            )}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
