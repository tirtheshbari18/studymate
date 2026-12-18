"use client";

import React, { useMemo } from "react";
import katex from "katex";

export function MathFormula({
  latex,
  displayMode = true,
  className = "",
}: {
  latex: string;
  displayMode?: boolean;
  className?: string;
}) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return null;
    }
  }, [latex, displayMode]);

  if (!html) {
    return (
      <code className={`rounded bg-slate-100 dark:bg-slate-800 px-2 py-1 font-mono text-sm ${className}`}>
        {latex}
      </code>
    );
  }

  return (
    <div
      className={`overflow-x-auto py-1 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
