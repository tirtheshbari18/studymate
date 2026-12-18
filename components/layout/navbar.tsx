"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Bell,
  BookOpenCheck,
  GraduationCap,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  UserCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/components/providers/app-providers";
import type { LanguageCode, NotificationItem } from "@/types";

export function Navbar() {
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

  const navLinks = [
    { href: "/", label: strings.nav.home },
    { href: "/browse", label: strings.nav.browse },
    { href: "/subjects", label: strings.nav.subjects },
    { href: "/tools", label: strings.nav.tools },
    { href: "/#how-it-works", label: strings.nav.howItWorks },
    { href: "/about", label: strings.nav.about },
    { href: "/contact", label: strings.nav.contact },
  ];

  return (
    <header className="no-print sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-[#070d18]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0f2942] to-blue-600 text-white shadow-sm">
            <BookOpenCheck className="h-5 w-5" />
          </div>
          <div className="leading-none">
            <span className="text-lg font-extrabold tracking-tight text-[#0f2942] dark:text-white">
              Exam<span className="text-blue-600 dark:text-blue-400">Ease</span>
            </span>
            <span className="hidden sm:block text-[10px] font-medium text-slate-500 dark:text-slate-400">
              Workbook Platform
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : !link.href.includes("#") && pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/search"
            aria-label="Search workbooks"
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
              {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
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
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f1b2d] shadow-xl">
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
                  Dashboard
                </Link>
              </Button>
              {(user.role === "teacher" || user.role === "admin") && (
                <Button asChild size="sm" variant="outline">
                  <Link href="/teacher">
                    <UserCheck className="h-3.5 w-3.5" />
                    Teacher
                  </Link>
                </Button>
              )}
              {user.role === "admin" && (
                <Button asChild size="sm" variant="accent">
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
            <div className="hidden sm:flex items-center gap-2">
              <Button asChild size="sm" variant="ghost">
                <Link href="/login">{strings.nav.login}</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">{strings.nav.register}</Link>
              </Button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label="Toggle mobile menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070d18] px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-slate-100 dark:border-slate-800 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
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
                  <GraduationCap className="h-4 w-4" /> Dashboard
                </Link>
              </Button>
              {(user.role === "teacher" || user.role === "admin") && (
                <Button asChild size="sm" variant="outline" className="flex-1">
                  <Link href="/teacher" onClick={() => setMobileOpen(false)}>
                    Teacher
                  </Link>
                </Button>
              )}
              {user.role === "admin" && (
                <Button asChild size="sm" variant="accent" className="flex-1">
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
