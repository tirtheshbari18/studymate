"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Bell,
  ChevronDown,
  GraduationCap,
  Languages,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  Phone,
  Search,
  ShieldCheck,
  Sun,
  UserCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAppContext } from "@/components/providers/app-providers";
import { Button } from "@/components/ui/button";
import type { Department, LanguageCode, NotificationItem, WebsiteSettings } from "@/types";

export function Navbar({
  settings,
  departments,
}: {
  settings: WebsiteSettings;
  departments: Department[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { user, setUser, language, setLanguage, strings } = useAppContext();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetch("/api/notifications", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) {
          setNotifications(data.notifications || []);
          setUnreadCount(data.unreadCount || 0);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, pathname]);

  const handleMarkAllRead = async () => {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    if (res.ok) {
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setNotifications([]);
    setUnreadCount(0);
    setMobileOpen(false);
    toast.success("Signed out successfully.");
    router.push("/");
    router.refresh();
  };

  const dropdownGroups = [
    {
      key: "about",
      label: strings.nav.about,
      href: "/about",
      items: [
        { label: "Institution Profile", href: "/about" },
        { label: "History & Trust (Est. 1991)", href: "/about#history" },
        { label: "Vision & Mission", href: "/about#vision-mission" },
        { label: "Principal's Office", href: "/about#principal" },
        { label: "Management & Affiliations", href: "/about#management" },
        { label: "Policies & Disclosures", href: "/about#policies" },
      ],
    },
    {
      key: "academics",
      label: strings.nav.academics,
      href: "/academics",
      items: [
        { label: "Academic Overview", href: "/academics" },
        { label: "Courses & Programs", href: "/academics/courses" },
        { label: "Academic Calendar", href: "/academics/calendar" },
        { label: "Academic Regulations", href: "/academics/regulations" },
        { label: "Syllabus Structure", href: "/academics/syllabus" },
        { label: "Examination Information", href: "/academics/examinations" },
        { label: "Results & Circulars", href: "/academics/results" },
        { label: "Faculty Directory", href: "/faculty" },
      ],
    },
    {
      key: "departments",
      label: strings.nav.departments,
      href: "/departments",
      items: [
        { label: "All Engineering Departments", href: "/departments" },
        ...departments.slice(0, 8).map((d) => ({
          label: d.name,
          href: `/departments/${d.slug}`,
        })),
      ],
    },
    {
      key: "studentCorner",
      label: strings.nav.studentCorner,
      href: "/student-corner",
      items: [
        { label: "Student Corner Hub", href: "/student-corner" },
        { label: "Student Dashboard", href: "/dashboard" },
        { label: "Study Resources & Question Bank", href: "/resources" },
        { label: "Revision & Practice Tools", href: "/tools" },
        { label: "Faculty Portal", href: "/faculty-portal" },
      ],
    },
  ];

  const directLinks = [
    { href: "/", label: strings.nav.home },
    { href: "/admissions", label: strings.nav.admissions },
    { href: "/facilities", label: strings.nav.facilities },
    { href: "/campus-life", label: strings.nav.campusLife },
    { href: "/resources", label: strings.nav.resources },
    { href: "/notices", label: strings.nav.notices },
    { href: "/contact", label: strings.nav.contact },
  ];

  return (
    <header className="no-print sticky top-0 z-40 w-full border-b border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#0d1117]">
      {/* Institutional Affiliation Bar */}
      <div className="bg-[#0f2544] text-[#dce4f0] border-b-2 border-[#9b1c24]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] sm:px-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white">
              Terna Public Charitable Trust • DTE Code: 03190 • Nerul, Navi Mumbai
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 text-[#cbd5e1]">
              <Mail className="h-3 w-3 text-[#d98a8e]" />
              {settings.admissions_email}
            </span>
            <span className="hidden lg:inline-flex items-center gap-1.5 text-[#cbd5e1]">
              <Phone className="h-3 w-3 text-[#d98a8e]" />
              022-61115444
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-medium">
            <Link href="/notices" className="hover:text-white underline-offset-4 hover:underline">
              Circulars
            </Link>
            <span className="text-slate-600">/</span>
            <Link href="/faculty" className="hover:text-white underline-offset-4 hover:underline">
              Faculty Directory
            </Link>
            <span className="text-slate-600 hidden sm:inline">/</span>
            <Link
              href="/faculty-portal"
              prefetch={false}
              className="hidden sm:inline hover:text-white underline-offset-4 hover:underline"
            >
              Faculty Portal
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3 shrink-0 min-w-0 group">
          {/* Custom SVG Crest / Uploaded Logo */}
          <img
            src={settings.logo_url || "/images/tec-crest.svg"}
            alt={`${settings.college_name} Emblem`}
            className="h-10 w-10 rounded-[4px] object-contain border border-[#dfdcd5] dark:border-[#2a3342] bg-white p-0.5 shrink-0"
          />
          <div className="leading-tight min-w-0">
            <span className="block truncate font-serif-display text-sm sm:text-base font-bold tracking-tight text-[#0f2544] dark:text-white">
              {settings.college_name}
            </span>
            <span className="hidden sm:block text-[10px] font-medium tracking-wide text-[#4b5563] dark:text-[#9aa4b2]">
              Nerul, Navi Mumbai • Autonomous Institution
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-1"
          onMouseLeave={() => setOpenMenu(null)}
        >
          <Link
            href="/"
            className={`px-2.5 py-2 text-xs font-semibold transition-colors border-b-2 ${
              pathname === "/"
                ? "border-[#9b1c24] text-[#0f2544] dark:border-[#d94e56] dark:text-white"
                : "border-transparent text-[#374151] dark:text-[#cbd5e1] hover:text-[#0f2544] dark:hover:text-white"
            }`}
          >
            {strings.nav.home}
          </Link>

          {dropdownGroups.slice(0, 3).map((group) => {
            const active = pathname === group.href || pathname.startsWith(`${group.href}/`);
            return (
              <div
                key={group.key}
                className="relative"
                onMouseEnter={() => setOpenMenu(group.key)}
              >
                <button
                  type="button"
                  aria-expanded={openMenu === group.key}
                  onClick={() => setOpenMenu((cur) => (cur === group.key ? null : group.key))}
                  className={`inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold transition-colors border-b-2 cursor-pointer ${
                    active
                      ? "border-[#9b1c24] text-[#0f2544] dark:border-[#d94e56] dark:text-white"
                      : "border-transparent text-[#374151] dark:text-[#cbd5e1] hover:text-[#0f2544] dark:hover:text-white"
                  }`}
                >
                  {group.label}
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                </button>

                {openMenu === group.key && (
                  <div className="absolute left-0 top-full z-50 pt-1 w-64">
                    <div className="rounded-[4px] border border-[#d6d2c9] dark:border-[#2a3342] bg-white dark:bg-[#141a23] py-1.5 shadow-md">
                      {group.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpenMenu(null)}
                          className="block px-3.5 py-2 text-xs font-medium text-[#1f2937] dark:text-[#e2e8f0] hover:bg-[#f2efe9] dark:hover:bg-[#1d2533] hover:text-[#9b1c24] dark:hover:text-[#ef9a9f]"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {directLinks.slice(1, 5).map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-2.5 py-2 text-xs font-semibold transition-colors border-b-2 ${
                  active
                    ? "border-[#9b1c24] text-[#0f2544] dark:border-[#d94e56] dark:text-white"
                    : "border-transparent text-[#374151] dark:text-[#cbd5e1] hover:text-[#0f2544] dark:hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div
            className="relative"
            onMouseEnter={() => setOpenMenu("studentCorner")}
          >
            <button
              type="button"
              aria-expanded={openMenu === "studentCorner"}
              onClick={() => setOpenMenu((cur) => (cur === "studentCorner" ? null : "studentCorner"))}
              className={`inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold transition-colors border-b-2 cursor-pointer ${
                pathname.startsWith("/student-corner") || pathname.startsWith("/dashboard")
                  ? "border-[#9b1c24] text-[#0f2544] dark:border-[#d94e56] dark:text-white"
                  : "border-transparent text-[#374151] dark:text-[#cbd5e1] hover:text-[#0f2544] dark:hover:text-white"
              }`}
            >
              {strings.nav.studentCorner}
              <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </button>
            {openMenu === "studentCorner" && (
              <div className="absolute right-0 top-full z-50 pt-1 w-64">
                <div className="rounded-[4px] border border-[#d6d2c9] dark:border-[#2a3342] bg-white dark:bg-[#141a23] py-1.5 shadow-md">
                  {dropdownGroups[3].items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={false}
                      onClick={() => setOpenMenu(null)}
                      className="block px-3.5 py-2 text-xs font-medium text-[#1f2937] dark:text-[#e2e8f0] hover:bg-[#f2efe9] dark:hover:bg-[#1d2533] hover:text-[#9b1c24] dark:hover:text-[#ef9a9f]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/notices"
            className={`px-2.5 py-2 text-xs font-semibold transition-colors border-b-2 ${
              pathname.startsWith("/notices")
                ? "border-[#9b1c24] text-[#0f2544] dark:border-[#d94e56] dark:text-white"
                : "border-transparent text-[#374151] dark:text-[#cbd5e1] hover:text-[#0f2544] dark:hover:text-white"
            }`}
          >
            {strings.nav.notices}
          </Link>

          <Link
            href="/contact"
            className={`px-2.5 py-2 text-xs font-semibold transition-colors border-b-2 ${
              pathname.startsWith("/contact")
                ? "border-[#9b1c24] text-[#0f2544] dark:border-[#d94e56] dark:text-white"
                : "border-transparent text-[#374151] dark:text-[#cbd5e1] hover:text-[#0f2544] dark:hover:text-white"
            }`}
          >
            {strings.nav.contact}
          </Link>
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            href="/search"
            aria-label="Global Search"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#dfdcd5] dark:border-[#2a3342] text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f2efe9] dark:hover:bg-[#1d2533]"
          >
            <Search className="h-4 w-4" />
          </Link>

          <div className="hidden sm:flex items-center rounded-[4px] border border-[#dfdcd5] dark:border-[#2a3342] bg-[#faf9f6] dark:bg-[#141a23] px-1.5 h-9">
            <Languages className="h-3.5 w-3.5 text-[#6b7280] mr-1" />
            <select
              aria-label="Select interface language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="bg-transparent text-xs font-semibold text-[#141a24] dark:text-[#eceae4] focus:outline-none cursor-pointer"
            >
              <option value="en">EN</option>
              <option value="hi">HI</option>
              <option value="mr">MR</option>
            </select>
          </div>

          {mounted && (
            <button
              type="button"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#dfdcd5] dark:border-[#2a3342] text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f2efe9] dark:hover:bg-[#1d2533] cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-[#d9a65a]" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          )}

          {user && (
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#dfdcd5] dark:border-[#2a3342] text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f2efe9] dark:hover:bg-[#1d2533] cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-[3px] bg-[#9b1c24] px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-[4px] border border-[#d6d2c9] dark:border-[#2a3342] bg-white dark:bg-[#141a23] shadow-md">
                  <div className="flex items-center justify-between border-b border-[#e5e2db] dark:border-[#252e3d] px-4 py-2.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#4b5563] dark:text-[#cbd5e1]">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-xs font-semibold text-[#9b1c24] dark:text-[#ef9a9f] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#ece9e2] dark:divide-[#252e3d]">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-[#6b7280]">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <Link
                          key={n.id}
                          href={n.link_url || "/dashboard"}
                          onClick={() => setNotifOpen(false)}
                          className={`block px-4 py-3 text-xs hover:bg-[#faf9f6] dark:hover:bg-[#1b222e] ${
                            !n.is_read ? "bg-[#fdf2f2]/60 dark:bg-[#2c1418]/40" : ""
                          }`}
                        >
                          <div className="font-semibold text-[#141a24] dark:text-white">
                            {n.title}
                          </div>
                          <div className="mt-0.5 text-[#4b5563] dark:text-[#9aa4b2] line-clamp-2">
                            {n.message}
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {user ? (
            <div className="hidden md:flex items-center gap-1.5">
              <Button asChild size="sm" variant="outline">
                <Link href="/dashboard">
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Portal
                </Link>
              </Button>
              {(user.role === "faculty" || user.role === "admin") && (
                <Button asChild size="sm" variant="outline">
                  <Link href="/faculty-portal">
                    <UserCheck className="h-3.5 w-3.5" />
                    Faculty
                  </Link>
                </Button>
              )}
              {user.role === "admin" && (
                <Button asChild size="sm" variant="crimson">
                  <Link href="/admin">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Admin
                  </Link>
                </Button>
              )}
              <Button
                size="icon"
                variant="ghost"
                aria-label="Logout"
                onClick={handleLogout}
                title="Logout"
                className="h-9 w-9"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5">
              <Button asChild size="sm" variant="default">
                <Link href="/login">{strings.nav.login}</Link>
              </Button>
            </div>
          )}

          <button
            type="button"
            aria-label="Toggle mobile menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex xl:hidden h-10 w-10 items-center justify-center rounded-[4px] border border-[#dfdcd5] dark:border-[#2a3342] text-[#141a24] dark:text-white"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer — Touch-Friendly Android Navigation */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-[#dfdcd5] dark:border-[#252e3d] bg-[#faf9f6] dark:bg-[#0d1117] px-4 py-4 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-2">
            {[
              { href: "/", label: strings.nav.home },
              { href: "/about", label: strings.nav.about },
              { href: "/academics", label: strings.nav.academics },
              { href: "/departments", label: strings.nav.departments },
              { href: "/admissions", label: strings.nav.admissions },
              { href: "/facilities", label: strings.nav.facilities },
              { href: "/campus-life", label: strings.nav.campusLife },
              { href: "/student-corner", label: strings.nav.studentCorner },
              { href: "/resources", label: strings.nav.resources },
              { href: "/notices", label: strings.nav.notices },
              { href: "/faculty", label: "Faculty Directory" },
              { href: "/contact", label: strings.nav.contact },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-[4px] border border-[#e3dfd6] dark:border-[#252e3d] bg-white dark:bg-[#141a23] px-3 text-xs font-semibold text-[#141a24] dark:text-[#eceae4] hover:border-[#9b1c24]"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#dfdcd5] dark:border-[#252e3d]">
            <span className="text-xs font-medium text-[#4b5563]">Interface Language</span>
            <select
              aria-label="Mobile language selector"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="min-h-10 rounded-[4px] border border-[#d6d2c9] dark:border-[#2a3342] bg-white dark:bg-[#141a23] px-3 py-1 text-xs font-semibold"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="mr">मराठी</option>
            </select>
          </div>

          {user ? (
            <div className="flex flex-wrap gap-2 pt-3 border-t border-[#dfdcd5] dark:border-[#252e3d]">
              <Button asChild size="lg" variant="outline" className="flex-1 min-h-11">
                <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                  <GraduationCap className="h-4 w-4" /> Student Portal
                </Link>
              </Button>
              {(user.role === "faculty" || user.role === "admin") && (
                <Button asChild size="lg" variant="outline" className="flex-1 min-h-11">
                  <Link href="/faculty-portal" onClick={() => setMobileOpen(false)}>
                    Faculty Portal
                  </Link>
                </Button>
              )}
              {user.role === "admin" && (
                <Button asChild size="lg" variant="crimson" className="flex-1 min-h-11">
                  <Link href="/admin" onClick={() => setMobileOpen(false)}>
                    Admin
                  </Link>
                </Button>
              )}
              <Button size="lg" variant="destructive" onClick={handleLogout} className="w-full min-h-11">
                Logout ({user.full_name.split(" ")[0]})
              </Button>
            </div>
          ) : (
            <div className="flex gap-2 pt-2">
              <Button asChild size="lg" variant="outline" className="flex-1 min-h-11">
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  Login
                </Link>
              </Button>
              <Button asChild size="lg" className="flex-1 min-h-11">
                <Link href="/register" onClick={() => setMobileOpen(false)}>
                  Register
                </Link>
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
