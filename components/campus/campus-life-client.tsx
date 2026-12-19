"use client";

import React, { useState } from "react";
import { Calendar, MapPin } from "lucide-react";
import { toast } from "sonner";
import { ArchivalPhotoFrame } from "@/components/ui/archival-photo-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import type { CollegeEvent, Department, EventCategory, GalleryItem, StudentProject } from "@/types";

export function CampusLifeClient({
  events,
  galleries,
  projects,
  departments,
}: {
  events: CollegeEvent[];
  galleries: GalleryItem[];
  projects: StudentProject[];
  departments: Department[];
}) {
  const [category, setCategory] = useState<"all" | EventCategory>("all");
  const [regEvent, setRegEvent] = useState<CollegeEvent | null>(null);
  const [regEmail, setRegEmail] = useState("");
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  const filteredEvents =
    category === "all" ? events : events.filter((e) => e.category === category);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regEvent) return;
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "register", event_id: regEvent.id, email: regEmail }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Registration failed.");
      return;
    }
    toast.success(data.message);
    setRegEvent(null);
    setRegEmail("");
  };

  const chapters = [
    { name: "IEI Student Chapter", focus: "Institution of Engineers (India) campus seminar series and engineering project exhibitions." },
    { name: "IEEE & EXTC Forum", focus: "Embedded systems, communication theory workshops, and e-Yantra robotics initiatives." },
    { name: "CSI & ACM Student Chapters", focus: "Coding competitions, technical symposiums, and software engineering talks." },
    { name: "Terna Incubation Centre (TIC)", focus: "Mentorship and prototype incubation connecting engineering teams with industry challenges." },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-12">
      <div className="border-b border-[#dfdcd5] dark:border-[#252e3d] pb-6 space-y-2">
        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
          Terna Engineering College • Student Societies &amp; Campus Activity
        </div>
        <h1 className="font-serif-display text-3xl font-bold text-[#0f2544] dark:text-white sm:text-4xl">
          Campus Life &amp; Student Activities
        </h1>
        <p className="text-sm sm:text-base text-[#4b5563] dark:text-[#9aa4b2] max-w-3xl leading-relaxed">
          Professional student chapters (IEI, IEEE, CSI, ACM), e-Yantra and Terna Incubation Centre workshops, sports/cultural events, student projects, and neutral campus photography placeholders.
        </p>
      </div>

      <DemoNoticeBanner compact />

      {/* Student Technical Chapters Strip */}
      <section className="space-y-4">
        <h2 className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white">
          Student Chapters &amp; Innovation Bodies
        </h2>
        <div className="grid gap-px bg-[#dfdcd5] dark:bg-[#252e3d] border border-[#dfdcd5] dark:border-[#252e3d] rounded-[4px] overflow-hidden sm:grid-cols-2 lg:grid-cols-4">
          {chapters.map((ch) => (
            <div key={ch.name} className="bg-white dark:bg-[#141a23] p-5 space-y-1.5">
              <h3 className="text-sm font-bold text-[#0f2544] dark:text-white">{ch.name}</h3>
              <p className="text-xs text-[#4b5563] dark:text-[#9aa4b2] leading-relaxed">{ch.focus}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Chronological Events Ledger */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
              Upcoming &amp; Configurable Calendar
            </div>
            <h2 className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white">
              College Events, Workshops &amp; Seminars
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["all", "All Events"],
                ["technical_fest", "Symposium"],
                ["workshop", "Workshops"],
                ["seminar", "Seminars"],
                ["sports", "Sports"],
                ["cultural", "Cultural"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setCategory(k)}
                className={`rounded-[3px] px-2.5 py-1 text-xs font-semibold cursor-pointer border ${
                  category === k
                    ? "border-[#0f2544] bg-[#0f2544] text-white"
                    : "border-[#dfdcd5] dark:border-[#2a3342] bg-white dark:bg-[#141a23] text-[#374151] dark:text-[#cbd5e1]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] divide-y divide-[#ece9e2] dark:divide-[#252e3d]">
          {filteredEvents.map((ev) => {
            const dept = departments.find((d) => d.id === ev.department_id);
            return (
              <div key={ev.id} className="grid gap-4 p-5 md:grid-cols-12 md:items-center">
                <div className="md:col-span-3 space-y-1">
                  <div className="font-mono text-xs font-bold text-[#9b1c24] dark:text-[#ef9a9f]">
                    {ev.event_date}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="default" className="uppercase text-[10px]">
                      {ev.category.replace("_", " ")}
                    </Badge>
                    {dept && (
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {dept.short_name}
                      </Badge>
                    )}
                  </div>
                  <div className="text-[11px] text-[#6b7280] flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> {ev.time_label}
                  </div>
                </div>

                <div className="md:col-span-6 space-y-1">
                  <h3 className="font-serif-display text-lg font-bold text-[#0f2544] dark:text-white">
                    {ev.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#374151] dark:text-[#cbd5e1] leading-relaxed">
                    {ev.description}
                  </p>
                  <p className="text-[11px] text-[#6b7280] flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-[#9b1c24]" /> {ev.location}
                  </p>
                </div>

                <div className="md:col-span-3 flex flex-col sm:items-end gap-2">
                  <span className="text-[11px] text-[#6b7280] sm:text-right">
                    {ev.registration_info}
                  </span>
                  {ev.registration_enabled && (
                    <Button size="sm" variant="outline" onClick={() => setRegEvent(ev)}>
                      Register Interest
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Student Projects Showcase */}
      <section className="space-y-4">
        <h2 className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white">
          Student Projects Archive
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {projects.map((p, idx) => {
            const dept = departments.find((d) => d.id === p.department_id);
            return (
              <div
                key={p.id}
                className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] p-5 space-y-3"
              >
                <div className="flex items-center justify-between font-mono text-[10px] text-[#6b7280]">
                  <Badge variant="navy" className="text-[10px]">
                    {dept?.short_name || "ENG"}
                  </Badge>
                  <span>PROJECT 0{idx + 1} • {p.academic_year}</span>
                </div>
                <h3 className="font-serif-display text-base font-bold text-[#0f2544] dark:text-white">
                  {p.title}
                </h3>
                <p className="text-xs text-[#374151] dark:text-[#cbd5e1] leading-relaxed">
                  {p.summary}
                </p>
                <div className="border-t border-[#ece9e2] dark:border-[#252e3d] pt-2 text-[11px] text-[#6b7280]">
                  {p.team_placeholder}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Neutral Campus Photography Gallery Plates */}
      <section className="space-y-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
            Campus Photographic Plates
          </div>
          <h2 className="font-serif-display text-2xl font-bold text-[#0f2544] dark:text-white">
            Photo &amp; Media Gallery Slots
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {galleries.map((g, idx) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setLightbox(g)}
              className="text-left group cursor-pointer focus:outline-none"
            >
              <ArchivalPhotoFrame
                src={g.thumbnail_url || g.url}
                alt={g.title}
                plateCode={`GALLERY 0${idx + 1} • ${g.media_type.toUpperCase()}`}
                caption={g.caption}
                aspectClass="aspect-[4/3]"
                compact
              />
            </button>
          ))}
        </div>
      </section>

      {/* Event Registration Modal */}
      <Dialog open={Boolean(regEvent)} onOpenChange={(o) => !o && setRegEvent(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Event Registration: {regEvent?.title}</DialogTitle>
            <DialogDescription>
              Enter your email to record a demonstration event registration.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRegister} className="space-y-3">
            <Input
              type="email"
              required
              placeholder="student@ternaengg.demo"
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
            />
            <Button type="submit" className="w-full">
              Confirm Registration
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Lightbox Modal */}
      <Dialog open={Boolean(lightbox)} onOpenChange={(o) => !o && setLightbox(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{lightbox?.title}</DialogTitle>
            <DialogDescription>{lightbox?.caption}</DialogDescription>
          </DialogHeader>
          {lightbox && (
            <ArchivalPhotoFrame
              src={lightbox.url}
              alt={lightbox.title}
              plateCode={lightbox.category.toUpperCase()}
              aspectClass="aspect-[16/10]"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
