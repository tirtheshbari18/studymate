"use client";

import { jsPDF } from "jspdf";
import type { QuestionWithDetails } from "@/types";

async function svgUrlToPngDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();

    const imgUrl = URL.createObjectURL(blob);
    return await new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          const w = img.naturalWidth || 720;
          const h = img.naturalHeight || 340;
          canvas.width = w * 2;
          canvas.height = h * 2;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            URL.revokeObjectURL(imgUrl);
            resolve(null);
            return;
          }
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const png = canvas.toDataURL("image/png");
          URL.revokeObjectURL(imgUrl);
          resolve(png);
        } catch {
          URL.revokeObjectURL(imgUrl);
          resolve(null);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(imgUrl);
        resolve(null);
      };
      img.src = imgUrl;
    });
  } catch {
    return null;
  }
}

function cleanPdfText(input: string): string {
  return input
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, "($1)/($2)")
    .replace(/\\sum/g, "Sum")
    .replace(/\\int/g, "Integral")
    .replace(/\\partial/g, "d")
    .replace(/\\sin/g, "sin")
    .replace(/\\tan/g, "tan")
    .replace(/\\alpha/g, "alpha")
    .replace(/\\beta/g, "beta")
    .replace(/\\gamma/g, "gamma")
    .replace(/\\sigma/g, "sigma")
    .replace(/\\varepsilon/g, "epsilon")
    .replace(/\\mu/g, "mu")
    .replace(/\\Omega/g, "Ohm")
    .replace(/\\times/g, "x")
    .replace(/\\implies/g, "=>")
    .replace(/\\text\{([^}]+)\}/g, "$1")
    .replace(/[{}]/g, "")
    .replace(/\\/g, "")
    .replace(/[^\x20-\x7E\n]/g, " ");
}

export async function downloadVisualWorkbookPdf(opts: {
  title: string;
  subtitle: string;
  items: QuestionWithDetails[];
  filename?: string;
}) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 18;
  const usableWidth = pageWidth - margin * 2;
  const first = opts.items[0];
  const dateStr = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  // Cover page
  doc.setFillColor(15, 37, 68);
  doc.rect(0, 0, pageWidth, 64, "F");
  doc.setFillColor(155, 28, 36);
  doc.rect(0, 61, pageWidth, 3, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.text("TERNA ENGINEERING COLLEGE, NERUL, NAVI MUMBAI", margin, 26);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Autonomous Institution • Affiliated to University of Mumbai • DTE Code 03190", margin, 36);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(245, 200, 202);
  doc.text("STRUCTURED STUDY MATERIAL (DEMONSTRATION SAMPLE)", margin, 48);

  doc.setTextColor(15, 37, 68);
  doc.setFontSize(18);
  const titleLines = doc.splitTextToSize(cleanPdfText(opts.title), usableWidth);
  doc.text(titleLines, margin, 86);

  let y = 86 + titleLines.length * 8 + 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(71, 85, 105);
  doc.text(doc.splitTextToSize(cleanPdfText(opts.subtitle), usableWidth), margin, y);
  y += 18;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, usableWidth, 48, 3, 3, "FD");
  doc.setFontSize(10);
  doc.setTextColor(11, 31, 58);
  const metaPairs = [
    ["Institution:", "Terna Engineering College, Nerul, Navi Mumbai"],
    ["Department:", first?.department?.name || "Engineering Department"],
    ["Subject:", first ? `${first.subject.title} (${first.subject.code})` : "Multiple Subjects"],
    ["Semester:", first?.semester?.name || "All Semesters"],
    ["Questions Included:", `${opts.items.length}  |  Generated: ${dateStr}`],
  ];
  let my = y + 9;
  for (const [k, v] of metaPairs) {
    doc.setFont("helvetica", "bold");
    doc.text(k, margin + 5, my);
    doc.setFont("helvetica", "normal");
    doc.text(cleanPdfText(v), margin + 45, my);
    my += 8;
  }

  doc.setFillColor(254, 243, 199);
  doc.roundedRect(margin, pageHeight - 44, usableWidth, 20, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(146, 64, 14);
  doc.text("Demonstration Notice", margin + 4, pageHeight - 36);
  doc.setFont("helvetica", "normal");
  doc.text(
    "Terna Engineering College study resource workbook. Sample answers illustrate structure and are not official university examination solutions.",
    margin + 4,
    pageHeight - 30,
    { maxWidth: usableWidth - 8 }
  );

  doc.addPage();
  let curY = 25;

  const ensureSpace = (needed: number) => {
    if (curY + needed > pageHeight - 24) {
      doc.addPage();
      curY = 25;
    }
  };

  const writeText = (
    text: string,
    optsText?: { bold?: boolean; size?: number; color?: [number, number, number]; indent?: number }
  ) => {
    const cleaned = cleanPdfText(text);
    if (!cleaned.trim()) return;
    const size = optsText?.size ?? 10;
    const indent = optsText?.indent ?? 0;
    doc.setFont("helvetica", optsText?.bold ? "bold" : "normal");
    doc.setFontSize(size);
    const [r, g, b] = optsText?.color ?? [30, 41, 59];
    doc.setTextColor(r, g, b);
    const lines = doc.splitTextToSize(cleaned, usableWidth - indent);
    const lh = size * 0.44 + 1.1;
    for (const line of lines) {
      ensureSpace(lh + 2);
      doc.text(line, margin + indent, curY);
      curY += lh;
    }
    curY += 1.5;
  };

  for (let i = 0; i < opts.items.length; i++) {
    const entry = opts.items[i];
    if (i > 0) {
      ensureSpace(32);
      doc.setDrawColor(203, 213, 225);
      doc.line(margin, curY, pageWidth - margin, curY);
      curY += 7;
    }

    const { question, answer, subject, chapter, diagrams } = entry;
    ensureSpace(20);
    doc.setFillColor(239, 246, 255);
    doc.setDrawColor(147, 197, 253);
    doc.roundedRect(margin, curY, usableWidth, 11, 2, 2, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(11, 31, 58);
    const reviewLabel = question.is_faculty_reviewed ? "Faculty Reviewed (Demo)" : "Demo Sample (Not Official)";
    doc.text(
      `${question.question_number}  |  ${question.marks} Marks  |  ${question.difficulty.toUpperCase()}  |  ${reviewLabel}`,
      margin + 4,
      curY + 7
    );
    curY += 15;

    writeText(`${i + 1}. ${question.title}`, { bold: true, size: 12, color: [11, 31, 58] });
    writeText(`${subject.title} • ${chapter.title} • Est. Length: ${question.estimated_length}`, {
      size: 8.5,
      color: [100, 116, 139],
    });
    writeText(`Question: ${question.question_text}`);

    if (answer.keywords.length > 0) {
      writeText(`Keywords: ${answer.keywords.join(", ")}`, {
        bold: true,
        size: 9,
        color: [29, 78, 216],
      });
    }
    if (answer.introduction) {
      writeText("Introduction:", { bold: true, color: [11, 31, 58] });
      writeText(answer.introduction, { indent: 3 });
    }
    if (answer.definition) {
      writeText("Definition:", { bold: true, color: [11, 31, 58] });
      writeText(answer.definition, { indent: 3 });
    }
    for (const sec of answer.sections) {
      writeText(sec.heading, { bold: true, color: [11, 31, 58] });
      writeText(sec.content, { indent: 3 });
      for (const pt of sec.points || []) writeText(`- ${pt}`, { indent: 6 });
    }
    if (answer.steps.length > 0) {
      writeText("Step-by-Step Working:", { bold: true, color: [11, 31, 58] });
      answer.steps.forEach((s, idx) => writeText(`Step ${idx + 1}: ${s}`, { indent: 5 }));
    }
    if (answer.formulas.length > 0) {
      writeText("Formulas:", { bold: true, color: [11, 31, 58] });
      for (const f of answer.formulas) {
        writeText(`${f.title}: ${f.latex}`, { bold: true, indent: 4, color: [30, 58, 138] });
      }
    }

    for (const d of diagrams) {
      const png = await svgUrlToPngDataUrl(d.image_url);
      if (png) {
        ensureSpace(78);
        doc.setDrawColor(203, 213, 225);
        doc.roundedRect(margin + 4, curY, usableWidth - 8, 68, 2, 2, "D");
        doc.addImage(png, "PNG", margin + 10, curY + 3, usableWidth - 20, 55);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(51, 65, 85);
        doc.text(cleanPdfText(d.title), pageWidth / 2, curY + 64, { align: "center" });
        curY += 73;
      }
    }

    for (const block of answer.code_blocks) {
      writeText(`Code (${block.language.toUpperCase()}): ${block.title}`, { bold: true, size: 9.5 });
      for (const line of block.code.split("\n")) {
        ensureSpace(5);
        doc.setFont("courier", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(30, 41, 59);
        doc.text(line.slice(0, 92), margin + 4, curY);
        curY += 4.2;
      }
      curY += 2;
    }

    if (answer.examples.length > 0) {
      writeText("Examples:", { bold: true, color: [11, 31, 58] });
      for (const ex of answer.examples) writeText(`- ${ex}`, { indent: 4 });
    }
    if (answer.conclusion) {
      writeText("Conclusion:", { bold: true, color: [11, 31, 58] });
      writeText(answer.conclusion, { indent: 3 });
    }
    if (answer.exam_tip) {
      writeText(`Exam-Writing Tip: ${answer.exam_tip}`, {
        bold: true,
        size: 9.5,
        color: [21, 128, 61],
      });
    }
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    if (p > 1) {
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, 15, pageWidth - margin, 15);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(15, 37, 68);
      doc.text("Terna Engineering College, Nerul", margin, 12);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 116, 139);
      doc.text(cleanPdfText(opts.title).slice(0, 52), pageWidth - margin, 12, { align: "right" });
    }
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 14, pageWidth - margin, pageHeight - 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("Terna Engineering College, Nerul • Study Resource Workbook (Demo)", margin, pageHeight - 9);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 9, { align: "right" });
  }

  const safeName =
    (opts.filename || opts.title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "terna-engineering-workbook";
  doc.save(`${safeName}.pdf`);
}
