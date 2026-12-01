import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildPdf, PdfPage, TtfFont, wrap } from "@/lib/pdf/simple-pdf";

const font = new TtfFont("Inter-Regular", readFileSync(path.join(process.cwd(), "src/assets/fonts/Inter-Regular.invoice.ttf")));

describe("vienkāršs PDF", () => {
  it("fontā ir visi latviešu burti un eiro zīme", () => {
    const hex = font.encode("āčēģīķļņšūž ĀČĒĢĪĶĻŅŠŪŽ €„”");
    expect(hex).not.toMatch(/<(?:[0-9a-f]{4})*0000/); // nav .notdef glifa
    expect(font.width("Rēķins", 12)).toBeGreaterThan(20);
  });

  it("saliek derīgu PDF ar pareizām xref nobīdēm", () => {
    const p = new PdfPage();
    p.text(56, 72, "PVN rēķins Nr. IE-2026-00001", font, 20);
    p.line(56, 90, 539, 90);
    const pdf = buildPdf([p], { F1: font }, { title: "Rēķins", author: "SIA" });
    const s = pdf.toString("latin1");
    expect(s.startsWith("%PDF-1.7")).toBe(true);
    expect(s.trimEnd().endsWith("%%EOF")).toBe(true);
    const start = Number(/startxref\n(\d+)/.exec(s)![1]);
    expect(s.slice(start, start + 4)).toBe("xref");
    const offsets = [...s.slice(start).matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => Number(m[1]));
    offsets.forEach((o, i) => expect(s.slice(o, o + `${i + 1} 0 obj`.length)).toBe(`${i + 1} 0 obj`));
  });

  it("aplauž garu tekstu", () => {
    expect(wrap("Mācību kurss + praktiskā nodarbība šautuvē (komplekts)", font, 10.5, 150).length).toBeGreaterThan(1);
  });
});
