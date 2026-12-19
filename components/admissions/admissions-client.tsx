"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Download,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

  const [studentName, setStudentName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [courseInterest, setCourseInterest] = useState(
    courses[0]?.name || "B.E. Computer Engineering"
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
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#dfdcd5] dark:border-[#252e3d] pb-6">
        <div className="space-y-2 max-w-3xl">
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
            Terna Engineering College • DTE Code 03190 • Nerul, Navi Mumbai
          </div>
          <h1 className="font-serif-display text-3xl font-bold text-[#0f2544] dark:text-white sm:text-4xl">
            Admissions Information &amp; Enquiry Portal
          </h1>
          <p className="text-sm sm:text-base text-[#374151] dark:text-[#cbd5e1] leading-relaxed">
            {adm.overview}
          </p>
        </div>
        <Button asChild variant="outline">
          <a href="/api/pdf?type=admissions" download>
            <Download className="h-4 w-4" />
            Admissions Brochure PDF
          </a>
        </Button>
      </header>

      <DemoNoticeBanner />

      <div className="grid gap-10 lg:grid-cols-12 items-start">
        {/* Left Information Hierarchy */}
        <div className="lg:col-span-7 space-y-8">
          <section className="space-y-3">
            <h2 className="font-serif-display text-xl font-bold text-[#0f2544] dark:text-white">
              Degree Programs &amp; Academic Streams
            </h2>
            <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] divide-y divide-[#ece9e2] dark:divide-[#252e3d]">
              {courses.map((c) => (
                <div key={c.id} className="p-4 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#0f2544] dark:text-white">{c.name}</h3>
                    <Badge variant="navy" className="font-mono">{c.duration_years} Years</Badge>
                  </div>
                  <p className="text-xs text-[#374151] dark:text-[#cbd5e1]">{c.description}</p>
                  <p className="text-[11px] font-mono text-[#6b7280]">
                    {c.intake_placeholder} • {c.eligibility_summary}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-6 sm:grid-cols-2 border-y border-[#dfdcd5] dark:border-[#252e3d] py-6">
            <div className="space-y-2">
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#9b1c24] dark:text-[#ef9a9f]">
                CAP &amp; Entrance Eligibility
              </h2>
              <p className="text-xs sm:text-sm text-[#374151] dark:text-[#cbd5e1] leading-relaxed">
                {adm.eligibility}
              </p>
            </div>
            <div className="space-y-2">
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#0f2544] dark:text-[#cbd5e1]">
                Fee Regulation Policy
              </h2>
              <p className="text-xs sm:text-sm text-[#374151] dark:text-[#cbd5e1] leading-relaxed">
                {adm.fee_information}
              </p>
            </div>
          </section>

          <section className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-3">
              <h2 className="font-serif-display text-lg font-bold text-[#0f2544] dark:text-white">
                Admission Procedure
              </h2>
              <ol className="space-y-2.5 text-xs sm:text-sm text-[#374151] dark:text-[#cbd5e1]">
                {adm.procedure_steps.map((step) => (
                  <li key={step} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#9b1c24] dark:text-[#d94e56] shrink-0 mt-0.5" />
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="space-y-3">
              <h2 className="font-serif-display text-lg font-bold text-[#0f2544] dark:text-white">
                Required Documents Checklist
              </h2>
              <ul className="space-y-2 text-xs sm:text-sm text-[#374151] dark:text-[#cbd5e1] divide-y divide-[#ece9e2] dark:divide-[#252e3d]">
                {adm.required_documents.map((doc) => (
                  <li key={doc} className="pt-2 first:pt-0">
                    {doc}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif-display text-lg font-bold text-[#0f2544] dark:text-white">
              Admission Schedule &amp; Dates
            </h2>
            <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] divide-y divide-[#ece9e2] dark:divide-[#252e3d] text-xs">
              {adm.important_dates.map((item) => (
                <div key={item.event} className="p-3.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#0f2544] dark:text-white">
                    {item.event}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[#6b7280]">{item.date_placeholder}</span>
                    <Badge variant="default">{item.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif-display text-lg font-bold text-[#0f2544] dark:text-white">
              Frequently Asked Questions
            </h2>
            <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] divide-y divide-[#ece9e2] dark:divide-[#252e3d]">
              {adm.faqs.map((faq, idx) => (
                <div key={faq.question}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="flex w-full items-center justify-between p-4 text-left text-xs sm:text-sm font-semibold text-[#0f2544] dark:text-white cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        openFaq === idx ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <div className="px-4 pb-4 text-xs sm:text-sm text-[#4b5563] dark:text-[#9aa4b2] leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sticky Admissions Enquiry Form */}
        <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-28">
          <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] border-t-[3px] border-t-[#9b1c24] bg-white dark:bg-[#141a23] p-6 space-y-4">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#9b1c24] dark:text-[#ef9a9f] font-bold">
                Admissions Enquiry Form
              </div>
              <h2 className="font-serif-display text-xl font-bold text-[#0f2544] dark:text-white mt-0.5">
                Request Admissions Guidance
              </h2>
            </div>

            {submittedSuccess && (
              <div className="rounded-[4px] border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-800 p-3 text-xs text-emerald-900 dark:text-emerald-200">
                Enquiry saved! Authorized Terna Engineering College admissions staff can review it in the Administration Console.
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
                  placeholder="applicant@example.com"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="adm-phone" className="text-xs font-semibold">
                  Phone Number
                </label>
                <Input
                  id="adm-phone"
                  type="tel"
                  required
                  minLength={7}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="adm-course" className="text-xs font-semibold">
                  Program of Interest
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
                  <option value="B.E. Computer Engineering">B.E. Computer Engineering</option>
                  <option value="B.E. Information Technology">B.E. Information Technology</option>
                  <option value="B.E. Artificial Intelligence & Data Science">
                    B.E. Artificial Intelligence &amp; Data Science
                  </option>
                  <option value="B.E. Electronics & Telecommunication Engineering">
                    B.E. Electronics &amp; Telecommunication Engineering
                  </option>
                  <option value="B.E. Mechanical Engineering">B.E. Mechanical Engineering</option>
                  <option value="B.E. Civil Engineering">B.E. Civil Engineering</option>
                  <option value="B.E. Mechatronics Engineering">B.E. Mechatronics Engineering</option>
                </Select>
              </div>

              <div className="space-y-1">
                <label htmlFor="adm-msg" className="text-xs font-semibold">
                  Enquiry Message
                </label>
                <Textarea
                  id="adm-msg"
                  required
                  minLength={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask about MHT-CET / JEE CAP rounds, eligibility, or documents..."
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                <Send className="h-4 w-4" />
                {submitting ? "Submitting Enquiry..." : "Submit Admissions Enquiry"}
              </Button>
            </form>
          </div>

          <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-[#faf9f6] dark:bg-[#141a23] p-5 space-y-2.5 text-xs text-[#374151] dark:text-[#cbd5e1]">
            <h3 className="font-serif-display text-sm font-bold text-[#0f2544] dark:text-white">
              Admissions Office — Nerul Campus
            </h3>
            <p className="flex items-start gap-2">
              <MapPin className="h-3.5 w-3.5 text-[#9b1c24] shrink-0 mt-0.5" />
              <span>{settings.contact_address}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-[#9b1c24] shrink-0" />
              <span>{settings.admissions_email}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-[#9b1c24] shrink-0" />
              <span>{settings.contact_phone}</span>
            </p>
            <p className="text-[11px] font-mono text-[#6b7280]">{settings.office_hours}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
