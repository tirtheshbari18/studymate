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
        { label: "About College", href: "/about" },
        { label: "History & Heritage", href: "/about#history" },
        { label: "Vision & Mission", href: "/about#vision-mission" },
        { label: "Principal's Message", href: "/about#principal" },
        { label: "Management & Governance", href: "/about#management" },
        { label: "Infrastructure & Policies", href: "/about#policies" },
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
        { label: "Syllabus", href: "/academics/syllabus" },
        { label: "Examination Information", href: "/academics/examinations" },
        { label: "Results & Notifications", href: "/academics/results" },
        { label: "Faculty Directory", href: "/faculty" },
      ],
    },
    {
      key: "departments",
      label: strings.nav.departments,
      href: "/departments",
      items: [
        { label: "All Departments", href: "/departments" },
        ...departments.slice(0, 7).map((d) => ({
          label: d.name.replace(" (Demo Example)", ""),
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
    <header className="no-print sticky top-0 z-40 w-full border-b border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-[#060f1d]/95 backdrop-blur-md">
      {/* Institutional Top Utility Strip */}
      <div className="bg-[#0b1f3a] text-slate-200 border-b border-[#c89b3c]/30">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] sm:px-6">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-[#e5be67] font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e5be67]" />
              Demo Portal • Editable Institutional Placeholders
            </span>
            <span className="hidden md:inline-flex items-center gap-1 text-slate-300">
              <Mail className="h-3 w-3 text-[#c89b3c]" />
              {settings.contact_email}
            </span>
            <span className="hidden lg:inline-flex items-center gap-1 text-slate-300">
              <Phone className="h-3 w-3 text-[#c89b3c]" />
              {settings.contact_phone}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link href="/notices" className="hover:text-[#e5be67] transition-colors">
              Notices
            </Link>
            <span className="text-slate-600">|</span>
            <Link href="/faculty" className="hover:text-[#e5be67] transition-colors">
              Faculty Directory
            </Link>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <Link
              href="/faculty-portal"
              prefetch={false}
              className="hidden sm:inline hover:text-[#e5be67] transition-colors"
            >
              Faculty Portal
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        {/* College Emblem & Name */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 min-w-0">
          {settings.logo_url ? (
             
            <img
              src={settings.logo_url}
              alt={`${settings.college_name} Logo`}
              className="h-10 w-10 rounded-xl object-contain border border-[#c89b3c]/50 bg-white p-0.5"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0b1f3a] to-[#173d6e] text-[#e5be67] border border-[#c89b3c]/60 shadow-sm">
              <span className="font-serif-display text-sm font-bold tracking-wider">
                {settings.short_code || "KCE"}
              </span>
            </div>
          )}
          <div className="leading-tight min-w-0">
            <span className="block truncate text-sm sm:text-base font-extrabold tracking-tight text-[#0b1f3a] dark:text-white">
              {settings.college_name}
            </span>
            <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-wider text-[#9a7222] dark:text-[#e5be67]">
              Engineering &amp; Technology Portal
            </span>
          </div>
        </Link>

        {/* Desktop Links + Dropdowns */}
        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-0.5"
          onMouseLeave={() => setOpenMenu(null)}
        >
          <Link
            href="/"
            className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors ${
              pathname === "/"
                ? "bg-[#0b1f3a]/8 text-[#0b1f3a] dark:bg-blue-950/60 dark:text-[#e5be67]"
                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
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
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0b1f3a]/8 text-[#0b1f3a] dark:bg-blue-950/60 dark:text-[#e5be67]"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {group.label}
                  <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                </button>

                {openMenu === group.key && (
                  <div className="absolute left-0 top-full z-50 pt-1 w-60">
                    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1b2f] p-1.5 shadow-xl">
                      {group.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpenMenu(null)}
                          className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#0b1f3a] dark:hover:text-[#e5be67]"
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
                className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#0b1f3a]/8 text-[#0b1f3a] dark:bg-blue-950/60 dark:text-[#e5be67]"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          {/* Student Corner Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu("studentCorner")}
          >
            <button
              type="button"
              aria-expanded={openMenu === "studentCorner"}
              onClick={() => setOpenMenu((cur) => (cur === "studentCorner" ? null : "studentCorner"))}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                pathname.startsWith("/student-corner") || pathname.startsWith("/dashboard")
                  ? "bg-[#0b1f3a]/8 text-[#0b1f3a] dark:bg-blue-950/60 dark:text-[#e5be67]"
                  : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {strings.nav.studentCorner}
              <ChevronDown className="h-3.5 w-3.5 opacity-70" />
            </button>
            {openMenu === "studentCorner" && (
              <div className="absolute right-0 top-full z-50 pt-1 w-64">
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1b2f] p-1.5 shadow-xl">
                  {dropdownGroups[3].items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={false}
                      onClick={() => setOpenMenu(null)}
                      className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#0b1f3a] dark:hover:text-[#e5be67]"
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
            className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors ${
              pathname.startsWith("/notices")
                ? "bg-[#0b1f3a]/8 text-[#0b1f3a] dark:bg-blue-950/60 dark:text-[#e5be67]"
                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            {strings.nav.notices}
          </Link>

          <Link
            href="/contact"
            className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors ${
              pathname.startsWith("/contact")
                ? "bg-[#0b1f3a]/8 text-[#0b1f3a] dark:bg-blue-950/60 dark:text-[#e5be67]"
                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            {strings.nav.contact}
          </Link>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            href="/search"
            aria-label="Global Search"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Search className="h-4 w-4" />
          </Link>

          {/* Language Switcher */}
          <div className="hidden sm:flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-1.5 py-1">
            <Languages className="h-3.5 w-3.5 text-slate-500 mr-1" />
            <select
              aria-label="Select interface language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="en">EN</option>
              <option value="hi">HI</option>
              <option value="mr">MR</option>
            </select>
          </div>

          {/* Theme Toggle */}
          {mounted && (
            <button
              type="button"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-[#e5be67]" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          )}

          {/* Notifications Bell */}
          {user && (
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#c89b3c] px-1 text-[10px] font-bold text-[#0b1f3a]">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1b2f] shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-4 py-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-500">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <Link
                          key={n.id}
                          href={n.link_url || "/dashboard"}
                          onClick={() => setNotifOpen(false)}
                          className={`block px-4 py-3 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                            !n.is_read ? "bg-blue-50/50 dark:bg-blue-950/20" : ""
                          }`}
                        >
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            {n.title}
                          </div>
                          <div className="mt-0.5 text-slate-600 dark:text-slate-400 line-clamp-2">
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

          {/* Account / Auth Buttons */}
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
                <Button asChild size="sm" variant="gold">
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

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label="Toggle mobile menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex xl:hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#060f1d] px-4 py-4 space-y-3 max-h-[82vh] overflow-y-auto">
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
                className="rounded-lg border border-slate-100 dark:border-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs font-medium text-slate-500">Language</span>
            <select
              aria-label="Mobile language selector"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 text-xs font-semibold"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="mr">मराठी</option>
            </select>
          </div>

          {user ? (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button asChild size="sm" variant="outline" className="flex-1">
                <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                  <GraduationCap className="h-4 w-4" /> Student Portal
                </Link>
              </Button>
              {(user.role === "faculty" || user.role === "admin") && (
                <Button asChild size="sm" variant="outline" className="flex-1">
                  <Link href="/faculty-portal" onClick={() => setMobileOpen(false)}>
                    Faculty Portal
                  </Link>
                </Button>
              )}
              {user.role === "admin" && (
                <Button asChild size="sm" variant="gold" className="flex-1">
                  <Link href="/admin" onClick={() => setMobileOpen(false)}>
                    Admin
                  </Link>
                </Button>
              )}
              <Button size="sm" variant="destructive" onClick={handleLogout} className="w-full">
                Logout ({user.full_name.split(" ")[0]})
              </Button>
            </div>
          ) : (
            <div className="flex gap-2 pt-2">
              <Button asChild size="sm" variant="outline" className="flex-1">
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  Login
                </Link>
              </Button>
              <Button asChild size="sm" className="flex-1">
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
