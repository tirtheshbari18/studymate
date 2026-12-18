"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useAppContext } from "@/components/providers/app-providers";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import type { Branch, Course, EducationBoard, EducationLevel, Semester, University } from "@/types";

export default function RegisterPage() {
  const { setUser } = useAppContext();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [levelId, setLevelId] = useState("lvl-engineering");
  const [universityId, setUniversityId] = useState("uni-mumbai");
  const [boardId, setBoardId] = useState("");
  const [courseId, setCourseId] = useState("crs-be");
  const [branchId, setBranchId] = useState("br-fe");
  const [semesterId, setSemesterId] = useState("sem-1");
  const [language, setLanguage] = useState<"en" | "hi" | "mr">("en");
  const [submitting, setSubmitting] = useState(false);

  const [hierarchy, setHierarchy] = useState<{
    universities: University[];
    education_boards: EducationBoard[];
    education_levels: EducationLevel[];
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
          education_level_id: levelId || null,
          university_id: universityId || null,
          education_board_id: boardId || null,
          course_id: courseId || null,
          branch_id: branchId || null,
          semester_id: semesterId || null,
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
      window.location.assign(role === "teacher" ? "/teacher" : "/dashboard");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-10 sm:px-6">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-2xl font-extrabold text-[#0f2942] dark:text-white">
            Create Your Free ExamEase Account
          </CardTitle>
          <CardDescription>
            Save bookmarks, organize personal notes, track syllabus completion, or contribute as a
            teacher.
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
                  placeholder="e.g. Priya Deshmukh"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-role" className="text-xs font-semibold">
                  Account Type
                </label>
                <Select
                  id="reg-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as "student" | "teacher")}
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher / Educator</option>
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
                  placeholder="student@college.edu"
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
                <label className="text-xs font-semibold">Education Level</label>
                <Select value={levelId} onChange={(e) => setLevelId(e.target.value)}>
                  {(hierarchy?.education_levels || []).map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                  {!hierarchy && <option value="lvl-engineering">Engineering &amp; Undergraduate</option>}
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">University / Board</label>
                <Select
                  value={universityId || boardId}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val.startsWith("uni-")) {
                      setUniversityId(val);
                      setBoardId("");
                    } else {
                      setBoardId(val);
                      setUniversityId("");
                    }
                  }}
                >
                  {(hierarchy?.universities || []).map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                  {(hierarchy?.education_boards || []).map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                  {!hierarchy && <option value="uni-mumbai">Mumbai University (Demo)</option>}
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Course</label>
                <Select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                  {(hierarchy?.courses || []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                  {!hierarchy && <option value="crs-be">Bachelor of Engineering (B.E.)</option>}
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Branch / Stream</label>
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
                <label className="text-xs font-semibold">Semester / Term</label>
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
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              <UserPlus className="h-4 w-4" />
              {submitting ? "Creating account..." : "Create Free Account"}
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
