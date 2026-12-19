"use client";

import React from "react";
import { Download, ExternalLink, FileText, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function PdfViewerModal({
  open,
  onOpenChange,
  title,
  url,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  url: string;
}) {
  const inlineUrl = url.includes("/api/pdf")
    ? `${url}${url.includes("?") ? "&" : "?"}inline=1`
    : url;

  const trackDownload = () => {
    fetch("/api/downloads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, resource_kind: "pdf" }),
    }).catch(() => {});
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[#0b1f3a] dark:text-white">
            <FileText className="h-5 w-5 text-[#c89b3c]" />
            <span className="truncate">{title}</span>
          </DialogTitle>
          <DialogDescription>
            Terna Engineering College, Nerul — Document Preview &amp; Download
          </DialogDescription>
        </DialogHeader>

        <div className="h-[62vh] w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900">
          {url ? (
            <iframe title={title} src={inlineUrl} className="h-full w-full" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              No document preview URL provided.
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const win = window.open(inlineUrl, "_blank");
              win?.addEventListener("load", () => win.print());
            }}
          >
            <Printer className="h-4 w-4" />
            Print
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href={inlineUrl} target="_blank" rel="noreferrer">
              <ExternalLink className="h-4 w-4" />
              Open Full Tab
            </a>
          </Button>
          <Button asChild size="sm" onClick={trackDownload}>
            <a href={url} download>
              <Download className="h-4 w-4" />
              Download PDF
            </a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
