"use client";

import { Download, Printer } from "lucide-react";

/** Rēķina darbības: lejupielādēt PDF (galvenā) un drukāt (sekundārā). */
export function PrintButton({ pdfHref }: { pdfHref: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <a href={pdfHref} download className="btn-primary gap-2">
        <Download aria-hidden="true" className="size-4" /> Lejupielādēt PDF
      </a>
      <button type="button" onClick={() => window.print()} className="btn-secondary gap-2">
        <Printer aria-hidden="true" className="size-4" /> Drukāt
      </button>
    </div>
  );
}
