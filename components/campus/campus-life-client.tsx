"use client";

import React, { useState } from "react";
import { Calendar, Image as ImageIcon, MapPin, PlayCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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

  const photoItems = galleries.filter((g) => g.media_type === "photo");
  const videoItems = galleries.filter((g) => g.media_type === "video");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-12">
      <div className="space-y-2">
        <Badge variant="gold">Events, Projects &amp; Galleries (Demo)</Badge>
        <h1 className="font-serif-display text-3xl font-bold text-[#0b1f3a] dark:text-white sm:text-4xl">
          Campus Life &amp; Student Activities
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
          Explore technical festivals, engineering workshops, seminars, sports, cultural activities,
          student innovation projects, and photo/video galleries.
        </p>
      </div>

      <DemoNoticeBanner compact />

      {/* Events Section */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif-display text-2xl font-bold text-[#0b1f3a] dark:text-white">
            College Events &amp; Workshops
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["all", "All Events"],
                ["technical_fest", "Tech Fest"],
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
                className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                  category === k
                    ? "bg-[#0b1f3a] text-[#e5be67] dark:bg-blue-600 dark:text-white"
                    : "border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {filteredEvents.map((ev) => {
            const dept = departments.find((d) => d.id === ev.department_id);
            return (
              <Card key={ev.id} className="overflow-hidden flex flex-col">
                <div className="h-44 bg-[#0b1f3a]">
                  { }
                  <img src={ev.image_url} alt={ev.title} className="h-full w-full object-cover" />
                </div>
                <CardContent className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="gold" className="capitalize">
                        {ev.category.replace("_", " ")}
                      </Badge>
                      {dept && <Badge variant="outline">{dept.short_name}</Badge>}
                    </div>
                    <h3 className="text-lg font-bold text-[#0b1f3a] dark:text-white">{ev.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {ev.description}
                    </p>
                    <div className="flex flex-wrap gap-4 text-xs text-slate-500 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#c89b3c]" />
                        {ev.event_date} ({ev.time_label})
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#c89b3c]" />
                        {ev.location}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                    <span className="text-[11px] text-slate-500">{ev.registration_info}</span>
                    {ev.registration_enabled && (
                      <Button size="sm" onClick={() => setRegEvent(ev)}>
                        Register (Demo)
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Student Projects */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-serif-display text-2xl font-bold text-[#0b1f3a] dark:text-white">
          <Sparkles className="h-5 w-5 text-[#c89b3c]" />
          Student Projects Showcase (Demo)
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {projects.map((p) => {
            const dept = departments.find((d) => d.id === p.department_id);
            return (
              <Card key={p.id} className="overflow-hidden">
                <div className="h-36 bg-[#0b1f3a]">
                  { }
                  <img src={p.image_url} alt={p.title} className="h-full w-full object-cover" />
                </div>
                <CardContent className="p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="navy">{dept?.short_name || "Engineering"}</Badge>
                    <span className="text-[11px] text-slate-500">{p.academic_year}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[#0b1f3a] dark:text-white">{p.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{p.summary}</p>
                  <p className="text-[11px] text-slate-500">{p.team_placeholder}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Photo & Video Galleries */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-serif-display text-2xl font-bold text-[#0b1f3a] dark:text-white">
          <ImageIcon className="h-5 w-5 text-[#c89b3c]" />
          Photo &amp; Video Gallery (Illustrative Placeholders)
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...photoItems, ...videoItems].map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setLightbox(g)}
              className="group overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1b2f] text-left hover:border-[#c89b3c] transition-all cursor-pointer"
            >
              <div className="relative h-40 bg-[#0b1f3a]">
                { }
                <img
                  src={g.thumbnail_url || g.url}
                  alt={g.title}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                />
                {g.media_type === "video" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                    <PlayCircle className="h-10 w-10 text-[#e5be67]" />
                  </div>
                )}
              </div>
              <div className="p-3.5 space-y-1">
                <Badge variant="outline" className="capitalize text-[10px]">
                  {g.media_type} • {g.category}
                </Badge>
                <div className="text-xs font-bold text-[#0b1f3a] dark:text-white line-clamp-1">
                  {g.title}
                </div>
                <p className="text-[11px] text-slate-500 line-clamp-2">{g.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Event Registration Modal */}
      <Dialog open={Boolean(regEvent)} onOpenChange={(o) => !o && setRegEvent(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Register Interest (Demo): {regEvent?.title}</DialogTitle>
            <DialogDescription>
              Enter your email to log a demonstration event registration.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRegister} className="space-y-3">
            <Input
              type="email"
              required
              placeholder="student@kasturicollege.demo"
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
            />
            <Button type="submit" className="w-full">
              Confirm Demo Registration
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
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-[#0b1f3a]">
              { }
              <img
                src={lightbox.url}
                alt={lightbox.title}
                className="max-h-[65vh] w-full object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
