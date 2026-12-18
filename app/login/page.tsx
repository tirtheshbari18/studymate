"use client";

import React, { useState } from "react";
import Link from "next/link";
import { KeyRound, LogIn, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useAppContext } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const { setUser } = useAppContext();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Password reset modal state
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [resetStep, setResetStep] = useState<"request" | "confirm">("request");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Invalid credentials.");
        return;
      }
      setUser(data.user);
      toast.success(`Welcome back, ${data.user.full_name}!`);
      // Hard navigation ensures newly set HTTP-only cookie is read cleanly on protected server pages
      if (data.user.role === "admin") {
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/admin");
      } else if (data.user.role === "teacher") {
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/teacher");
      } else {
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/dashboard");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (demoEmail: string, demoPwd: string) => {
    setEmail(demoEmail);
    setPassword(demoPwd);
  };

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: resetEmail }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Could not create reset token.");
      return;
    }
    if (data.demoResetToken) {
      setResetToken(data.demoResetToken);
      toast.info("Demo reset token generated below for verification.");
    } else {
      toast.success(data.message);
    }
    setResetStep("confirm");
  };

  const handleResetConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/reset-password", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: resetToken, new_password: newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Invalid reset token.");
      return;
    }
    toast.success(data.message);
    setResetOpen(false);
    setResetStep("request");
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 items-center justify-center px-4 py-12 sm:px-6">
      <div className="grid w-full gap-6 md:grid-cols-5">
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle className="text-2xl font-extrabold text-[#0f2942] dark:text-white">
              Sign in to ExamEase
            </CardTitle>
            <CardDescription>
              Access your student dashboard, bookmarks, personal notes, or educator workspace.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="text-xs font-semibold">
                  Email Address
                </label>
                <Input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="login-password" className="text-xs font-semibold">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setResetOpen(true)}
                    className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <Input
                  id="login-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                <LogIn className="h-4 w-4" />
                {submitting ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            {process.env.NEXT_PUBLIC_ENABLE_GOOGLE_OAUTH === "true" && (
              <Button variant="outline" className="w-full" type="button">
                Continue with Google
              </Button>
            )}

            <p className="text-center text-xs text-slate-600 dark:text-slate-400">
              New to ExamEase?{" "}
              <Link href="/register" className="font-bold text-blue-600 hover:underline">
                Create a free account
              </Link>
            </p>
          </CardContent>
        </Card>

        {/* Demo Mode Quick Fill Panel */}
        <Card className="md:col-span-2 bg-slate-50/70 dark:bg-slate-900/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              <Badge variant="warning">Demo Mode</Badge>
            </div>
            <CardTitle className="text-base">Quick Demo Accounts</CardTitle>
            <CardDescription className="text-xs">
              Click any role below to fill demonstration credentials for evaluation.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <button
              type="button"
              onClick={() => fillDemoAccount("student@examease.demo", "Student@123")}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-left hover:border-blue-500 transition-colors cursor-pointer"
            >
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Student Demo Account
              </div>
              <div className="text-[11px] text-slate-500">student@examease.demo / Student@123</div>
            </button>

            <button
              type="button"
              onClick={() => fillDemoAccount("teacher@examease.demo", "Teacher@123")}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-left hover:border-blue-500 transition-colors cursor-pointer"
            >
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Teacher Reviewer Account
              </div>
              <div className="text-[11px] text-slate-500">teacher@examease.demo / Teacher@123</div>
            </button>

            <button
              type="button"
              onClick={() => fillDemoAccount("admin@examease.demo", "Admin@123")}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-left hover:border-blue-500 transition-colors cursor-pointer"
            >
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Admin Control Account
              </div>
              <div className="text-[11px] text-slate-500">admin@examease.demo / Admin@123</div>
            </button>
          </CardContent>
        </Card>
      </div>

      {/* Password Reset Dialog */}
      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-blue-600" />
              Reset Password
            </DialogTitle>
            <DialogDescription>
              Request a secure reset token and choose a new password.
            </DialogDescription>
          </DialogHeader>

          {resetStep === "request" ? (
            <form onSubmit={handleResetRequest} className="space-y-3">
              <Input
                type="email"
                required
                placeholder="Enter registered email..."
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
              />
              <Button type="submit" className="w-full">
                Request Reset Token
              </Button>
            </form>
          ) : (
            <form onSubmit={handleResetConfirm} className="space-y-3">
              <Input
                required
                placeholder="Reset token"
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
              />
              <Input
                type="password"
                required
                minLength={8}
                placeholder="New password (min 8 characters)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Button type="submit" className="w-full">
                Confirm Password Reset
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
