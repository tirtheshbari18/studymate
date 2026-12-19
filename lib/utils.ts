import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function formatDate(isoString?: string | null): string {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function getAnswerTemplateForMarks(marks: number): {
  templateType: "2-mark" | "4-mark" | "5-mark" | "8-mark" | "10-mark" | "custom";
  recommendedLength: string;
  guidance: string[];
} {
  if (marks <= 2) {
    return {
      templateType: "2-mark",
      recommendedLength: "40–70 words (4–6 lines)",
      guidance: [
        "Direct, accurate definition",
        "Two important bullet points",
        "Concise formula or unit notation",
      ],
    };
  }
  if (marks === 4) {
    return {
      templateType: "4-mark",
      recommendedLength: "120–170 words (~3/4 page)",
      guidance: [
        "Clear definition & statement",
        "Four structured explanation points",
        "Formula, neat sketch, or short comparison table",
      ],
    };
  }
  if (marks === 5) {
    return {
      templateType: "5-mark",
      recommendedLength: "150–250 words (~1 page)",
      guidance: [
        "Brief introduction & clear definition",
        "Main explanation in numbered points",
        "Labeled diagram or worked example",
        "1–2 line summary conclusion",
      ],
    };
  }
  if (marks === 8) {
    return {
      templateType: "8-mark",
      recommendedLength: "260–380 words (1.5–2 pages)",
      guidance: [
        "Formal definition & context",
        "Structured subsections with headings",
        "Step-by-step derivation or algorithm",
        "Diagram or tabular comparison + conclusion",
      ],
    };
  }
  if (marks >= 10) {
    return {
      templateType: "10-mark",
      recommendedLength: "350–550 words (2–3 pages)",
      guidance: [
        "Introduction & formal definition",
        "Structured headings and subheadings",
        "Step-by-step derivation or working",
        "Relevant labeled diagram",
        "Worked example, applications & conclusion",
      ],
    };
  }
  return {
    templateType: "custom",
    recommendedLength: "180–300 words",
    guidance: [
      "Clear definition & core concept",
      "Structured points scaled to marks",
      "Supporting diagram or formula",
    ],
  };
}

export function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "KC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
