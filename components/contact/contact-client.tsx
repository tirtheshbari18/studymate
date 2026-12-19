"use client";

import React, { useState } from "react";
import { Mail, MapPin, MessageSquare, Phone, Send, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import type { Department, WebsiteSettings } from "@/types";

export function ContactClient({
  settings,
  departments,
}: {
  settings: WebsiteSettings;
  departments: Department[];
}) {
  const [tab, setTab] = useState<"contact" | "feedback">("contact");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sendingContact, setSendingContact] = useState(false);

  const [fbRole, setFbRole] = useState<"student" | "faculty" | "visitor">("student");
  const [fbName, setFbName] = useState("");
  const [fbEmail, setFbEmail] = useState("");
  const [fbDeptId, setFbDeptId] = useState("");
  const [fbCategory, setFbCategory] = useState("Academics & Curriculum");
  const [fbRating, setFbRating] = useState(5);
  const [fbMessage, setFbMessage] = useState("");
  const [sendingFb, setSendingFb] = useState(false);

  const handleContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingContact(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to send message.");
        return;
      }
      toast.success(data.message);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } finally {
      setSendingContact(false);
    }
  };

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingFb(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submitter_role: fbRole,
          name: fbName,
          email: fbEmail,
          department_id: fbDeptId || null,
          category: fbCategory,
          rating: fbRating,
          message: fbMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to submit feedback.");
        return;
      }
      toast.success(data.message);
      setFbName("");
      setFbEmail("");
      setFbMessage("");
    } finally {
      setSendingFb(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="border-b border-[#dfdcd5] dark:border-[#252e3d] pb-6 space-y-2">
        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
          Terna Engineering College • Nerul, Navi Mumbai
        </div>
        <h1 className="font-serif-display text-3xl font-bold text-[#0f2544] dark:text-white sm:text-4xl">
          Contact Us &amp; Institutional Feedback
        </h1>
        <p className="text-sm text-[#4b5563] dark:text-[#9aa4b2] max-w-3xl">
          Reach campus administrative offices in Nerul, Navi Mumbai, or submit structured academic feedback as a Student, Faculty member, or Visitor.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button
              variant={tab === "contact" ? "default" : "outline"}
              size="sm"
              onClick={() => setTab("contact")}
            >
              <MessageSquare className="h-4 w-4" />
              General Contact Form
            </Button>
            <Button
              variant={tab === "feedback" ? "default" : "outline"}
              size="sm"
              onClick={() => setTab("feedback")}
            >
              <Star className="h-4 w-4" />
              Student / Faculty / Visitor Feedback
            </Button>
          </div>

          {tab === "contact" ? (
            <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] p-6 space-y-4">
              <h2 className="font-serif-display text-lg font-bold text-[#0f2544] dark:text-white">
                Send an Administrative Query
              </h2>
              <form onSubmit={handleContact} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Full Name</label>
                    <Input
                      required
                      minLength={2}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Email Address</label>
                    <Input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Subject</label>
                  <Input
                    required
                    minLength={3}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g., Campus verification, student document, or admissions office query"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Message</label>
                  <Textarea
                    required
                    minLength={10}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your query or message..."
                  />
                </div>
                <Button type="submit" disabled={sendingContact}>
                  <Send className="h-4 w-4" />
                  {sendingContact ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </div>
          ) : (
            <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] p-6 space-y-4">
              <h2 className="font-serif-display text-lg font-bold text-[#0f2544] dark:text-white">
                Submit Role-Based Feedback
              </h2>
              <form onSubmit={handleFeedback} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Feedback Role</label>
                    <Select
                      value={fbRole}
                      onChange={(e) =>
                        setFbRole(e.target.value as "student" | "faculty" | "visitor")
                      }
                    >
                      <option value="student">Student</option>
                      <option value="faculty">Faculty</option>
                      <option value="visitor">Public Visitor</option>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Department (Optional)</label>
                    <Select value={fbDeptId} onChange={(e) => setFbDeptId(e.target.value)}>
                      <option value="">General / Campus-Wide</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Rating (1–5)</label>
                    <Select
                      value={String(fbRating)}
                      onChange={(e) => setFbRating(Number(e.target.value))}
                    >
                      {[5, 4, 3, 2, 1].map((r) => (
                        <option key={r} value={r}>
                          {r} / 5
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Your Name</label>
                    <Input
                      required
                      minLength={2}
                      value={fbName}
                      onChange={(e) => setFbName(e.target.value)}
                      placeholder="Full name"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Email</label>
                    <Input
                      required
                      type="email"
                      value={fbEmail}
                      onChange={(e) => setFbEmail(e.target.value)}
                      placeholder="student@ternaengg.demo"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Category</label>
                  <Select value={fbCategory} onChange={(e) => setFbCategory(e.target.value)}>
                    <option value="Academics & Curriculum">Academics &amp; Curriculum</option>
                    <option value="Study Resources & Question Bank">
                      Study Resources &amp; Question Bank
                    </option>
                    <option value="Campus Facilities">Campus Facilities</option>
                    <option value="Website & Portal Experience">Website &amp; Portal Experience</option>
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Feedback Message</label>
                  <Textarea
                    required
                    minLength={8}
                    value={fbMessage}
                    onChange={(e) => setFbMessage(e.target.value)}
                    placeholder="Share constructive feedback..."
                  />
                </div>
                <Button type="submit" disabled={sendingFb}>
                  <Send className="h-4 w-4" />
                  {sendingFb ? "Submitting..." : "Submit Feedback"}
                </Button>
              </form>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] p-6 space-y-4 text-xs text-[#374151] dark:text-[#cbd5e1]">
            <h2 className="font-serif-display text-lg font-bold text-[#0f2544] dark:text-white">
              {settings.college_name} — Campus Address
            </h2>
            <p className="flex items-start gap-2.5 leading-relaxed">
              <MapPin className="h-4 w-4 text-[#9b1c24] shrink-0 mt-0.5" />
              <span>{settings.contact_address}</span>
            </p>
            <p className="flex items-start gap-2.5">
              <Phone className="h-4 w-4 text-[#9b1c24] shrink-0 mt-0.5" />
              <span>{settings.contact_phone}</span>
            </p>
            <p className="flex items-start gap-2.5">
              <Mail className="h-4 w-4 text-[#9b1c24] shrink-0 mt-0.5" />
              <span>
                Principal Office: {settings.contact_email} • Admissions: {settings.admissions_email}
              </span>
            </p>
            <p className="text-[11px] font-mono text-[#6b7280]">{settings.office_hours}</p>

            <div className="border-t border-[#ece9e2] dark:border-[#252e3d] pt-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#6b7280] mb-2">
                Official Institutional Links
              </div>
              <div className="flex flex-wrap gap-2">
                {settings.social_links.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-[3px] border border-[#dfdcd5] dark:border-[#2a3342] px-3 py-1.5 text-xs font-medium hover:border-[#9b1c24]"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[4px] border border-dashed border-[#c9c3b8] dark:border-[#2a3342] bg-[#f7f5f0] dark:bg-[#141a23] p-6 space-y-2">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#9b1c24] dark:text-[#ef9a9f] font-bold">
              Location Coordinates
            </div>
            <div className="font-serif-display text-sm font-bold text-[#0f2544] dark:text-white">
              Opposite Nerul Railway Station (West), Sector-22
            </div>
            <p className="text-xs text-[#4b5563] dark:text-[#9aa4b2] leading-relaxed">
              {settings.map_placeholder_note}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
