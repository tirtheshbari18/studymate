import { jsPDF } from "jspdf";
import type { QuestionWithDetails } from "@/types";

export interface WorkbookPdfMetadata {
  title: string;
  subtitle: string;
  institutionName: string;
  subjectName: string;
  semesterOrStandard: string;
  chapterName?: string;
  items: QuestionWithDetails[];
}

export interface DocumentPdfPayload {
  title: string;
  subtitle: string;
  category: string;
  sections: Array<{ heading: string; lines: string[] }>;
}

function cleanMathText(input: string): string {
  return input
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, "($1)/($2)")
    .replace(/\\sum/g, "Sum")
    .replace(/\\int/g, "Integral")
    .replace(/\\partial/g, "d")
    .replace(/\\sin/g, "sin")
    .replace(/\\cos/g, "cos")
    .replace(/\\tan/g, "tan")
    .replace(/\\alpha/g, "alpha")
    .replace(/\\beta/g, "beta")
    .replace(/\\gamma/g, "gamma")
    .replace(/\\sigma/g, "sigma")
    .replace(/\\varepsilon/g, "epsilon")
    .replace(/\\mu/g, "mu")
    .replace(/\\Omega/g, "Ohm")
    .replace(/\\times/g, "x")
    .replace(/\\propto/g, "~")
    .replace(/\\implies/g, "=>")
    .replace(/\\quad/g, "  ")
    .replace(/\\text\{([^}]+)\}/g, "$1")
    .replace(/\\left|\\right/g, "")
    .replace(/[{}]/g, "")
    .replace(/\\/g, "")
    .replace(/[^\x20-\x7E\n]/g, " ");
}

export function generateInstitutionalDocumentPdfBuffer(payload: DocumentPdfPayload): ArrayBuffer {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 18;
  const usableWidth = pageWidth - margin * 2;
  const dateStr = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  doc.setFillColor(15, 37, 68);
  doc.rect(0, 0, pageWidth, 42, "F");
  doc.setFillColor(155, 28, 36);
  doc.rect(0, 40, pageWidth, 2.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15.5);
  doc.text("TERNA ENGINEERING COLLEGE, NERUL, NAVI MUMBAI", margin, 18);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(242, 208, 210);
  doc.text(`${cleanMathText(payload.category).toUpperCase()}  |  Generated ${dateStr}`, margin, 29);

  let curY = 56;
  doc.setTextColor(15, 37, 68);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  const titleLines = doc.splitTextToSize(cleanMathText(payload.title), usableWidth);
  doc.text(titleLines, margin, curY);
  curY += titleLines.length * 7 + 4;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  const subLines = doc.splitTextToSize(cleanMathText(payload.subtitle), usableWidth);
  doc.text(subLines, margin, curY);
  curY += subLines.length * 5 + 8;

  for (const sec of payload.sections) {
    if (curY > pageHeight - 36) {
      doc.addPage();
      curY = 24;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11.5);
    doc.setTextColor(11, 31, 58);
    doc.text(cleanMathText(sec.heading), margin, curY);
    curY += 6;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    for (const ln of sec.lines) {
      const wrapped = doc.splitTextToSize(cleanMathText(ln), usableWidth - 4);
      for (const w of wrapped) {
        if (curY > pageHeight - 22) {
          doc.addPage();
          curY = 24;
        }
        doc.text(w, margin + 2, curY);
        curY += 5;
      }
      curY += 1.5;
    }
    curY += 5;
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 14, pageWidth - margin, pageHeight - 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("Terna Engineering College, Nerul • Institutional Document (Configurable)", margin, pageHeight - 9);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 9, { align: "right" });
  }

  return doc.output("arraybuffer");
}

export function generateWorkbookPdfBuffer(meta: WorkbookPdfMetadata): ArrayBuffer {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 18;
  const usableWidth = pageWidth - margin * 2;
  const generatedDate = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  // --- COVER PAGE ---
  doc.setFillColor(15, 37, 68);
  doc.rect(0, 0, pageWidth, 68, "F");
  doc.setFillColor(155, 28, 36);
  doc.rect(0, 65, pageWidth, 3, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.text("TERNA ENGINEERING COLLEGE, NERUL", margin, 26);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Autonomous Institution • Affiliated to University of Mumbai • DTE 03190", margin, 36);

  doc.setFillColor(155, 28, 36);
  doc.roundedRect(margin, 46, 78, 9, 2, 2, "F");
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(255, 255, 255);
  doc.text("STRUCTURED REVISION WORKBOOK", margin + 4, 52);

  doc.setTextColor(15, 37, 68);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  const titleLines = doc.splitTextToSize(cleanMathText(meta.title), usableWidth);
  doc.text(titleLines, margin, 90);

  let y = 90 + titleLines.length * 8 + 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(71, 85, 105);
  const subLines = doc.splitTextToSize(cleanMathText(meta.subtitle), usableWidth);
  doc.text(subLines, margin, y);
  y += subLines.length * 6 + 10;

  // Metadata Box
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, usableWidth, 56, 3, 3, "FD");
  doc.setFontSize(10);
  doc.setTextColor(11, 31, 58);

  const infoRows: Array<[string, string]> = [
    ["Institution:", cleanMathText(meta.institutionName)],
    ["Subject:", cleanMathText(meta.subjectName)],
    ["Semester:", cleanMathText(meta.semesterOrStandard)],
    ["Chapter / Scope:", cleanMathText(meta.chapterName || "Selected Questions")],
    ["Questions Included:", `${meta.items.length}`],
    ["Generated On:", generatedDate],
  ];

  let infoY = y + 9;
  for (const [label, val] of infoRows) {
    doc.setFont("helvetica", "bold");
    doc.text(label, margin + 6, infoY);
    doc.setFont("helvetica", "normal");
    doc.text(val.slice(0, 68), margin + 48, infoY);
    infoY += 8;
  }

  y += 68;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(11, 31, 58);
  doc.text("Workbook Contents", margin, y);
  y += 7;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  meta.items.slice(0, 10).forEach((item, idx) => {
    if (y > pageHeight - 45) return;
    const line = `${idx + 1}. [${item.question.question_number}] (${item.question.marks} Marks) ${cleanMathText(
      item.question.title
    )}`;
    const wrapped = doc.splitTextToSize(line, usableWidth);
    doc.text(wrapped[0], margin, y);
    y += 5.5;
  });

  doc.setFillColor(254, 243, 199);
  doc.roundedRect(margin, pageHeight - 46, usableWidth, 22, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(146, 64, 14);
  doc.text("Demonstration Notice:", margin + 4, pageHeight - 38);
  doc.setFont("helvetica", "normal");
  doc.text(
    "Generated by Terna Engineering College portal. Sample answers illustrate study structure and are not official university examination directives.",
    margin + 4,
    pageHeight - 32,
    { maxWidth: usableWidth - 8 }
  );

  // --- CONTENT PAGES ---
  doc.addPage();
  let curY = 26;

  const ensureSpace = (neededMm: number) => {
    if (curY + neededMm > pageHeight - 24) {
      doc.addPage();
      curY = 26;
    }
  };

  const writeParagraph = (
    text: string,
    opts?: { bold?: boolean; fontSize?: number; color?: [number, number, number]; indent?: number }
  ) => {
    const cleaned = cleanMathText(text);
    if (!cleaned.trim()) return;
    const fontSize = opts?.fontSize ?? 10;
    const indent = opts?.indent ?? 0;
    doc.setFont("helvetica", opts?.bold ? "bold" : "normal");
    doc.setFontSize(fontSize);
    const [r, g, b] = opts?.color ?? [30, 41, 59];
    doc.setTextColor(r, g, b);
    const lines = doc.splitTextToSize(cleaned, usableWidth - indent);
    const lineHeight = fontSize * 0.44 + 1.2;
    for (const line of lines) {
      ensureSpace(lineHeight + 2);
      doc.text(line, margin + indent, curY);
      curY += lineHeight;
    }
    curY += 1.5;
  };

  meta.items.forEach((entry, index) => {
    if (index > 0) {
      ensureSpace(34);
      doc.setDrawColor(203, 213, 225);
      doc.line(margin, curY, pageWidth - margin, curY);
      curY += 7;
    }

    const { question, answer, subject, chapter, diagrams } = entry;

    ensureSpace(22);
    doc.setFillColor(239, 246, 255);
    doc.setDrawColor(147, 197, 253);
    doc.roundedRect(margin, curY, usableWidth, 12, 2, 2, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(11, 31, 58);
    const statusLabel = question.is_faculty_reviewed
      ? "Faculty Reviewed (Demo Workflow)"
      : "Demo Sample (Not Official)";
    doc.text(
      `${question.question_number}  |  ${question.marks} Marks  |  ${question.difficulty.toUpperCase()}  |  ${statusLabel}`,
      margin + 4,
      curY + 7.5
    );
    curY += 16;

    writeParagraph(`${index + 1}. ${question.title}`, {
      bold: true,
      fontSize: 12,
      color: [11, 31, 58],
    });
    writeParagraph(
      `Subject: ${subject.title} (${subject.code})  •  Chapter: ${chapter.title}  •  Suggested Length: ${question.estimated_length}`,
      { fontSize: 8.5, color: [100, 116, 139] }
    );
    writeParagraph(`Question: ${question.question_text}`, {
      fontSize: 10,
      color: [15, 23, 42],
    });

    if (answer.keywords.length > 0) {
      writeParagraph(`Keywords: ${answer.keywords.join(", ")}`, {
        bold: true,
        fontSize: 9,
        color: [29, 78, 216],
      });
    }

    if (answer.introduction) {
      writeParagraph("Introduction:", { bold: true, fontSize: 10, color: [11, 31, 58] });
      writeParagraph(answer.introduction, { indent: 3 });
    }

    if (answer.definition) {
      writeParagraph("Definition:", { bold: true, fontSize: 10, color: [11, 31, 58] });
      writeParagraph(answer.definition, { indent: 3 });
    }

    for (const sec of answer.sections) {
      writeParagraph(sec.heading, { bold: true, fontSize: 10, color: [11, 31, 58] });
      writeParagraph(sec.content, { indent: 3 });
      if (sec.points) {
        for (const pt of sec.points) {
          writeParagraph(`- ${pt}`, { indent: 6 });
        }
      }
    }

    if (answer.steps.length > 0) {
      writeParagraph("Step-by-Step Solution:", { bold: true, fontSize: 10, color: [11, 31, 58] });
      answer.steps.forEach((step, idx) => {
        writeParagraph(`Step ${idx + 1}: ${step}`, { indent: 5 });
      });
    }

    if (answer.formulas.length > 0) {
      writeParagraph("Formulas:", { bold: true, fontSize: 10, color: [11, 31, 58] });
      for (const f of answer.formulas) {
        writeParagraph(`${f.title}: ${f.latex}`, { bold: true, indent: 4, color: [30, 58, 138] });
      }
    }

    if (diagrams.length > 0) {
      for (const d of diagrams) {
        ensureSpace(20);
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(148, 163, 184);
        doc.roundedRect(margin + 3, curY, usableWidth - 6, 16, 2, 2, "FD");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(11, 31, 58);
        doc.text(`Diagram Reference: ${cleanMathText(d.title)}`, margin + 7, curY + 6.5);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.2);
        doc.setTextColor(71, 85, 105);
        doc.text(
          `Labels: ${d.labels.slice(0, 4).join(", ")} (View interactive diagram on Terna Engineering College portal)`,
          margin + 7,
          curY + 12.2
        );
        curY += 19;
      }
    }

    if (answer.code_blocks.length > 0) {
      for (const block of answer.code_blocks) {
        writeParagraph(`Code (${block.language.toUpperCase()}): ${block.title}`, {
          bold: true,
          fontSize: 9.5,
        });
        for (const codeLine of block.code.split("\n")) {
          ensureSpace(5);
          doc.setFont("courier", "normal");
          doc.setFontSize(8.5);
          doc.setTextColor(30, 41, 59);
          doc.text(codeLine.slice(0, 92), margin + 4, curY);
          curY += 4.2;
        }
        curY += 2;
      }
    }

    if (answer.examples.length > 0) {
      writeParagraph("Examples:", { bold: true, fontSize: 10, color: [11, 31, 58] });
      for (const ex of answer.examples) writeParagraph(`- ${ex}`, { indent: 4 });
    }

    if (answer.conclusion) {
      writeParagraph("Conclusion:", { bold: true, fontSize: 10, color: [11, 31, 58] });
      writeParagraph(answer.conclusion, { indent: 3 });
    }

    if (answer.exam_tip) {
      writeParagraph(`Exam-Writing Tip: ${answer.exam_tip}`, {
        bold: true,
        fontSize: 9.5,
        color: [21, 128, 61],
      });
    }
  });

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
      doc.text(cleanMathText(meta.subjectName).slice(0, 48), pageWidth - margin, 12, {
        align: "right",
      });
    }

    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 14, pageWidth - margin, pageHeight - 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      "Terna Engineering College, Nerul • Study Material Workbook (Demo Content)",
      margin,
      pageHeight - 9
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 9, {
      align: "right",
    });
  }

  return doc.output("arraybuffer");
}
