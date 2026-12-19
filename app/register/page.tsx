"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useAppContext } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import type { Branch, Course, Department, Semester } from "@/types";

export default function RegisterPage() {
  const { setUser } = useAppContext();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"student" | "faculty">("student");
  const [departmentId, setDepartmentId] = useState("dept-comp");
  const [courseId, setCourseId] = useState("crs-be");
  const [branchId, setBranchId] = useState("br-fe");
  const [semesterId, setSemesterId] = useState("sem-1");
  const [rollNumber, setRollNumber] = useState("");
  const [language, setLanguage] = useState<"en" | "hi" | "mr">("en");
  const [submitting, setSubmitting] = useState(false);

  const [hierarchy, setHierarchy] = useState<{
    departments: Department[];
    courses: Course[];
    branches: Branch[];
    semesters: Semester[];
  } | null>(null);

  useEffect(() => {
    fetch("/api/catalog")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.hierarchy) setHierarchy(data.hierarchy);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
          role,
          department_id: departmentId || null,
          course_id: courseId || null,
          branch_id: branchId || null,
          semester_id: semesterId || null,
          roll_number: rollNumber || null,
          preferred_language: language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Registration failed.");
        return;
      }
      setUser(data.user);
      toast.success("Account created successfully!");
      window.location.assign(role === "faculty" ? "/faculty-portal" : "/dashboard");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-10 sm:px-6">
      <Card className="w-full border-t-4 border-t-[#0f2544]">
        <CardHeader>
          <Badge variant="default" className="w-fit font-mono">Terna Engineering College • Nerul</Badge>
          <CardTitle className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white pt-1">
            Create Portal Account — Terna Engineering College
          </CardTitle>
          <CardDescription>
            Register for Student Portal access (bookmarks, notes, downloads, timetable) or Faculty
            Portal access.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="reg-name" className="text-xs font-semibold">
                  Full Name
                </label>
                <Input
                  id="reg-name"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-role" className="text-xs font-semibold">
                  Account Role
                </label>
                <Select
                  id="reg-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as "student" | "faculty")}
                >
                  <option value="student">Student</option>
                  <option value="faculty">Faculty Member</option>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="reg-email" className="text-xs font-semibold">
                  Email Address
                </label>
                <Input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@ternaengg.demo"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-password" className="text-xs font-semibold">
                  Password (min 8 characters)
                </label>
                <Input
                  id="reg-password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Department</label>
                <Select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
                  {(hierarchy?.departments || []).map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                  {!hierarchy && <option value="dept-comp">Computer Engineering (Demo)</option>}
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Course</label>
                <Select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                  {(hierarchy?.courses || []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                  {!hierarchy && <option value="crs-be">B.E. / B.Tech (Demo)</option>}
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Branch</label>
                <Select value={branchId} onChange={(e) => setBranchId(e.target.value)}>
                  {(hierarchy?.branches || []).map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                  {!hierarchy && <option value="br-fe">First Year Engineering</option>}
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Semester</label>
                <Select value={semesterId} onChange={(e) => setSemesterId(e.target.value)}>
                  {(hierarchy?.semesters || []).map((sem) => (
                    <option key={sem.id} value={sem.id}>
                      {sem.name}
                    </option>
                  ))}
                  {!hierarchy && <option value="sem-1">Semester 1</option>}
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Roll / ID (Optional)</label>
                <Input
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  placeholder="e.g. KCE-2026-101"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Preferred Language</label>
              <Select
                value={language}
                onChange={(e) => setLanguage(e.target.value as "en" | "hi" | "mr")}
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="mr">मराठी (Marathi)</option>
              </Select>
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              <UserPlus className="h-4 w-4" />
              {submitting ? "Creating account..." : "Create Portal Account"}
            </Button>

            <p className="text-center text-xs text-slate-600 dark:text-slate-400">
              Already registered?{" "}
              <Link href="/login" className="font-bold text-blue-600 hover:underline">
                Sign in here
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
