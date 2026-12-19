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
    links.push({ href: "/admin", label: "Admin Dashboard", icon: ShieldCheck });
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6">
      {/* Collapsible Desktop Sidebar */}
      <aside
        className={`no-print hidden md:flex flex-col shrink-0 transition-all duration-200 ${
          collapsed ? "w-16" : "w-60"
        }`}
      >
        <div className="sticky top-28 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b2f] p-2.5 shadow-sm">
          <div className="mb-2 flex items-center justify-between px-2 py-1">
            {!collapsed && (
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                College Portal
              </span>
            )}
            <button
              type="button"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed((c) => !c)}
              className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          </div>
          <nav aria-label="Portal Navigation" className="space-y-1">
            {links.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={false}
                  title={collapsed ? item.label : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#0b1f3a] text-white dark:bg-blue-600"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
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

      {/* Main Content */}
      <main className="min-w-0 flex-1 space-y-6">
        {(title || subtitle) && (
          <div className="space-y-1">
            {title && (
              <h1 className="font-serif-display text-2xl font-bold tracking-tight text-[#0b1f3a] dark:text-white sm:text-3xl">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
            )}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
