"use client";

import React, { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  Download,
  FileCheck2,
  GraduationCap,
  Mail,
  Phone,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import type { Course, WebsiteSettings } from "@/types";

export function AdmissionsClient({
  settings,
  courses,
}: {
  settings: WebsiteSettings;
  courses: Course[];
}) {
  const adm = settings.admissions_config;
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Enquiry Form State
  const [studentName, setStudentName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [courseInterest, setCourseInterest] = useState(
    courses[0]?.name || "B.E. / B.Tech — Computer Engineering (Demo)"
  );
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const handleEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/admissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_name: studentName,
          email,
          phone,
          course_interest: courseInterest,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Please verify your enquiry details.");
        return;
      }
      toast.success(data.message);
      setSubmittedSuccess(true);
      setStudentName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-10">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <Badge variant="gold">Admissions • Kasturi College of Engineering</Badge>
          <h1 className="font-serif-display text-3xl font-bold text-[#0b1f3a] dark:text-white sm:text-4xl">
            Admissions Information &amp; Enquiry Portal
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {adm.overview}
          </p>
        </div>
        <Button asChild>
          <a href="/api/pdf?type=admissions" download>
            <Download className="h-4 w-4" />
            Download Admissions Guide PDF
          </a>
        </Button>
      </div>

      <DemoNoticeBanner />

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Left Info Sections */}
        <div className="lg:col-span-7 space-y-6">
          {/* Available Courses */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <GraduationCap className="h-5 w-5 text-[#c89b3c]" />
                Available Courses (Configurable)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {courses.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#0b1f3a] dark:text-white">{c.name}</h3>
                    <Badge variant="navy">{c.duration_years} Years</Badge>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{c.description}</p>
                  <p className="text-[11px] text-slate-500">
                    <strong>Intake:</strong> {c.intake_placeholder} •{" "}
                    <strong>Eligibility:</strong> {c.eligibility_summary}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Eligibility & Fee Information */}
          <div className="grid gap-5 sm:grid-cols-2">
            <Card>
              <CardContent className="p-5 space-y-2">
                <h2 className="text-sm font-bold text-[#0b1f3a] dark:text-white">
                  Eligibility Criteria (Editable)
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {adm.eligibility}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 space-y-2">
                <h2 className="text-sm font-bold text-[#0b1f3a] dark:text-white">
                  Fee Information (Placeholder)
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {adm.fee_information}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Procedure & Required Documents */}
          <div className="grid gap-5 sm:grid-cols-2">
            <Card>
              <CardContent className="p-5 space-y-3">
                <h2 className="flex items-center gap-2 text-sm font-bold text-[#0b1f3a] dark:text-white">
                  <FileCheck2 className="h-4 w-4 text-[#c89b3c]" />
                  Admission Procedure
                </h2>
                <ol className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  {adm.procedure_steps.map((step) => (
                    <li key={step} className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5 space-y-3">
                <h2 className="text-sm font-bold text-[#0b1f3a] dark:text-white">
                  Required Documents Checklist
                </h2>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  {adm.required_documents.map((doc) => (
                    <li key={doc} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#c89b3c] shrink-0" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Important Dates */}
          <Card>
            <CardContent className="p-5 space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#0b1f3a] dark:text-white">
                <Calendar className="h-4 w-4 text-[#c89b3c]" />
                Important Dates (Configurable Placeholders)
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {adm.important_dates.map((item) => (
                  <div key={item.event} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {item.event}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500">{item.date_placeholder}</span>
                      <Badge variant="warning">{item.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* FAQs */}
          <Card>
            <CardContent className="p-5 space-y-3">
              <h2 className="text-base font-bold text-[#0b1f3a] dark:text-white">
                Admissions FAQs
              </h2>
              <div className="space-y-2">
                {adm.faqs.map((faq, idx) => (
                  <div
                    key={faq.question}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                      className="flex w-full items-center justify-between p-3.5 text-left text-xs font-bold text-[#0b1f3a] dark:text-white cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${openFaq === idx ? "rotate-180" : ""}`}
                      />
                    </button>
                    {openFaq === idx && (
                      <div className="px-3.5 pb-3.5 text-xs text-slate-600 dark:text-slate-300">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Sticky Enquiry Form & Admissions Contact */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-28">
          <Card className="border-t-4 border-t-[#c89b3c] shadow-md">
            <CardHeader>
              <Badge variant="gold" className="w-fit">Online Admissions Enquiry</Badge>
              <CardTitle className="text-xl text-[#0b1f3a] dark:text-white">
                Submit Admissions Enquiry
              </CardTitle>
            </CardHeader>
            <CardContent>
              {submittedSuccess && (
                <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-800 p-3 text-xs text-emerald-800 dark:text-emerald-200">
                  Enquiry saved! Authorized Kasturi College of Engineering admissions staff can
                  review it in the Administration Dashboard.
                </div>
              )}

              <form onSubmit={handleEnquiry} className="space-y-3.5">
                <div className="space-y-1">
                  <label htmlFor="adm-name" className="text-xs font-semibold">
                    Student Name
                  </label>
                  <Input
                    id="adm-name"
                    required
                    minLength={2}
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Enter student full name"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="adm-email" className="text-xs font-semibold">
                    Email Address
                  </label>
                  <Input
                    id="adm-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="adm-phone" className="text-xs font-semibold">
                    Phone Number
                  </label>
                  <Input
                    id="adm-phone"
                    required
                    minLength={7}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="adm-course" className="text-xs font-semibold">
                    Course / Program of Interest
                  </label>
                  <Select
                    id="adm-course"
                    value={courseInterest}
                    onChange={(e) => setCourseInterest(e.target.value)}
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                    <option value="B.E. / B.Tech — Computer Engineering (Demo)">
                      B.E. / B.Tech — Computer Engineering (Demo)
                    </option>
                    <option value="B.E. / B.Tech — Mechanical Engineering (Demo)">
                      B.E. / B.Tech — Mechanical Engineering (Demo)
                    </option>
                    <option value="B.E. / B.Tech — Civil Engineering (Demo)">
                      B.E. / B.Tech — Civil Engineering (Demo)
                    </option>
                  </Select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="adm-msg" className="text-xs font-semibold">
                    Message / Query
                  </label>
                  <Textarea
                    id="adm-msg"
                    required
                    minLength={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ask about eligibility, counselling schedule, or campus visit..."
                  />
                </div>

                <Button type="submit" className="w-full" disabled={submitting}>
                  <Send className="h-4 w-4" />
                  {submitting ? "Submitting Enquiry..." : "Submit Admissions Enquiry"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <h3 className="text-sm font-bold text-[#0b1f3a] dark:text-white">
                Admissions Helpdesk (Placeholders)
              </h3>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#c89b3c]" />
                {settings.admissions_email}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#c89b3c]" />
                {settings.contact_phone}
              </p>
              <p className="text-[11px] text-slate-500">{settings.office_hours}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
