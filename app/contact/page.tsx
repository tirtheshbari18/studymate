"use client";

import React, { useState } from "react";
import { Mail, MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to send message.");
      } else {
        toast.success(data.message);
        setName("");
        setEmail("");
        setSubject("");
        setMessage("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
          Contact &amp; Educator Inquiries
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Have a syllabus suggestion, teacher collaboration inquiry, or platform feedback? Send us
          a message below.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MessageSquare className="h-5 w-5 text-blue-600" />
              Send a Message
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Full Name</label>
                  <Input
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Email Address</label>
                  <Input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.edu"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Subject</label>
                <Input
                  required
                  minLength={3}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Suggest a Mumbai University subject"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Message</label>
                <Textarea
                  required
                  minLength={10}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your feedback or question..."
                />
              </div>
              <Button type="submit" disabled={submitting}>
                <Send className="h-4 w-4" />
                {submitting ? "Sending..." : "Send Message"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-4">
            <Mail className="h-6 w-6 text-blue-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                ExamEase Nirman Lab Team
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                All inquiries submitted here are recorded securely in the admin console audit stream.
              </p>
            </div>
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 text-xs space-y-1 text-slate-600 dark:text-slate-400">
              <p>
                <strong>Demo Support:</strong> support@examease.demo
              </p>
              <p>
                <strong>Educator Onboarding:</strong> teachers@examease.demo
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
