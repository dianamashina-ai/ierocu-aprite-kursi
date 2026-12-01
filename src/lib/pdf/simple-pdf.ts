/**
 * Neliels PDF ģenerators bez ārējām bibliotēkām: viena vai vairākas A4 lapas, teksts ar iegultu
 * TrueType fontu (Identity-H, tāpēc darbojas visi latviešu burti), līnijas un taisnstūri.
 * Pietiek rēķinam; sarežģītam izkārtojumam nav paredzēts.
 */
import { deflateSync } from "node:zlib";

// ── TrueType fonta nolasīšana (tikai tas, kas vajadzīgs: cmap 4, hmtx, metrika) ──
export class TtfFont {
  readonly unitsPerEm: number;
  readonly ascent: number;
  readonly descent: number;
  readonly bbox: [number, number, number, number];
  private readonly advances: number[];
  private readonly cmap = new Map<number, number>();
  readonly used = new Map<number, number>(); // gid → unicode (ToUnicode kartei)

  constructor(
    readonly name: string,
    readonly data: Buffer,
  ) {
    const tables = new Map<string, number>();
    const n = data.readUInt16BE(4);
    for (let i = 0; i < n; i++) {
      const o = 12 + i * 16;
      tables.set(data.toString("latin1", o, o + 4), data.readUInt32BE(o + 8));
    }
    const t = (tag: string) => {
      const off = tables.get(tag);
      if (off === undefined) throw new Error(`Fontā nav tabulas ${tag}`);
      return off;
    };
    const head = t("head");
    this.unitsPerEm = data.readUInt16BE(head + 18);
    this.bbox = [data.readInt16BE(head + 36), data.readInt16BE(head + 38), data.readInt16BE(head + 40), data.readInt16BE(head + 42)];
    const hhea = t("hhea");
    this.ascent = data.readInt16BE(hhea + 4);
    this.descent = data.readInt16BE(hhea + 6);
    const numH = data.readUInt16BE(hhea + 34);
    const numGlyphs = data.readUInt16BE(t("maxp") + 4);
    const hmtx = t("hmtx");
    this.advances = [];
    for (let g = 0; g < numGlyphs; g++) this.advances.push(data.readUInt16BE(hmtx + Math.min(g, numH - 1) * 4));

    const cmap = t("cmap");
    const count = data.readUInt16BE(cmap + 2);
    let sub = -1;
    for (let i = 0; i < count; i++) {
      const o = cmap + 4 + i * 8;
      const pid = data.readUInt16BE(o);
      const eid = data.readUInt16BE(o + 2);
      const off = cmap + data.readUInt32BE(o + 4);
      if (data.readUInt16BE(off) === 4 && (pid === 3 || pid === 0) && (sub === -1 || (pid === 3 && eid === 1))) sub = off;
    }
    if (sub === -1) throw new Error("Fontā nav cmap 4. formāta");
    const segX2 = data.readUInt16BE(sub + 6);
    const ends = sub + 14;
    const starts = ends + segX2 + 2;
    const deltas = starts + segX2;
    const ranges = deltas + segX2;
    for (let s = 0; s < segX2 / 2; s++) {
      const end = data.readUInt16BE(ends + s * 2);
      const start = data.readUInt16BE(starts + s * 2);
      const delta = data.readInt16BE(deltas + s * 2);
      const rangeOff = data.readUInt16BE(ranges + s * 2);
      for (let c = start; c <= end && c !== 0xffff; c++) {
        let g: number;
        if (rangeOff === 0) g = (c + delta) & 0xffff;
        else {
          const at = ranges + s * 2 + rangeOff + (c - start) * 2;
          g = data.readUInt16BE(at);
          if (g !== 0) g = (g + delta) & 0xffff;
        }
        if (g !== 0) this.cmap.set(c, g);
      }
    }
  }

  private gid(cp: number) {
    return this.cmap.get(cp) ?? this.cmap.get(0x3f) ?? 0; // nezināms simbols → «?»
  }

  /** Teksta platums punktos. */
  width(text: string, size: number) {
    let w = 0;
    for (const ch of text) w += this.advances[this.gid(ch.codePointAt(0)!)] ?? 0;
    return (w / this.unitsPerEm) * size;
  }

  /** Teksts kā glifu numuru heksadecimālā virkne PDF satura plūsmai. */
  encode(text: string) {
    let hex = "";
    for (const ch of text) {
      const cp = ch.codePointAt(0)!;
      const g = this.gid(cp);
      if (!this.used.has(g)) this.used.set(g, cp);
      hex += g.toString(16).padStart(4, "0");
    }
    return `<${hex}>`;
  }

  scaled(v: number) {
    return Math.round((v * 1000) / this.unitsPerEm);
  }

  widthsArray() {
    const gids = [...this.used.keys()].sort((a, b) => a - b);
    return `[${gids.map((g) => `${g} [${this.scaled(this.advances[g] ?? 0)}]`).join(" ")}]`;
  }

  toUnicodeCMap() {
    const entries = [...this.used.entries()].sort((a, b) => a[0] - b[0]);
    const hex4 = (n: number) => n.toString(16).padStart(4, "0");
    const utf16 = (cp: number) => {
      if (cp < 0x10000) return hex4(cp);
      const v = cp - 0x10000;
      return hex4(0xd800 + (v >> 10)) + hex4(0xdc00 + (v & 0x3ff));
    };
    const chunks: string[] = [];
    for (let i = 0; i < entries.length; i += 100) {
      const part = entries.slice(i, i + 100);
      chunks.push(`${part.length} beginbfchar\n${part.map(([g, cp]) => `<${hex4(g)}> <${utf16(cp)}>`).join("\n")}\nendbfchar`);
    }
    return [
      "/CIDInit /ProcSet findresource begin",
      "12 dict begin",
      "begincmap",
      "/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def",
      "/CMapName /Adobe-Identity-UCS def",
      "/CMapType 2 def",
      "1 begincodespacerange",
      "<0000> <FFFF>",
      "endcodespacerange",
      ...chunks,
      "endcmap",
      "CMapName currentdict /CMap defineresource pop",
      "end",
      "end",
    ].join("\n");
  }
}

type Rgb = [number, number, number];
const hexToRgb = (hex: string): Rgb => {
  const v = parseInt(hex.replace("#", ""), 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
};
const num = (n: number) => (Math.round(n * 100) / 100).toString();

/** Lapa A4, koordinātes punktos no augšējā kreisā stūra (y uz leju). */
export class PdfPage {
  static readonly W = 595.28;
  static readonly H = 841.89;
  readonly ops: string[] = [];

  text(x: number, y: number, text: string, font: TtfFont, size: number, color = "#222222", fontKey = "F1") {
    const [r, g, b] = hexToRgb(color);
    this.ops.push(`BT /${fontKey} ${num(size)} Tf ${num(r)} ${num(g)} ${num(b)} rg ${num(x)} ${num(PdfPage.H - y)} Td ${font.encode(text)} Tj ET`);
  }

  line(x1: number, y1: number, x2: number, y2: number, color = "#E3E3E3", width = 0.75) {
    const [r, g, b] = hexToRgb(color);
    this.ops.push(`${num(r)} ${num(g)} ${num(b)} RG ${num(width)} w ${num(x1)} ${num(PdfPage.H - y1)} m ${num(x2)} ${num(PdfPage.H - y2)} l S`);
  }

  rect(x: number, y: number, w: number, h: number, color: string) {
    const [r, g, b] = hexToRgb(color);
    this.ops.push(`${num(r)} ${num(g)} ${num(b)} rg ${num(x)} ${num(PdfPage.H - y - h)} ${num(w)} ${num(h)} re f`);
  }
}

/** Saliek PDF failu. `fonts` — atslēga (F1, F2…) → fonts, ko lapas izmanto. */
export function buildPdf(pages: PdfPage[], fonts: Record<string, TtfFont>, info: { title: string; author: string }) {
  const objs: (string | Buffer)[] = [];
  const add = (o: string | Buffer) => objs.push(o) && objs.length; // objekta numurs
  const stream = (dict: string, data: Buffer) => Buffer.concat([Buffer.from(`<< ${dict} /Length ${data.length} >>\nstream\n`, "latin1"), data, Buffer.from("\nendstream", "latin1")]);
  const pdfString = (s: string) => {
    // UTF-16BE ar BOM — derīgs jebkuram tekstam dokumenta īpašībās
    const b = Buffer.from("﻿" + s, "utf16le").swap16();
    return `<${b.toString("hex")}>`;
  };

  const catalog = add("");
  const pagesObj = add("");
  // saturs vispirms — lai fonti zinātu, kuri glifi izmantoti
  const contentIds = pages.map((p) => add(stream("/Filter /FlateDecode", deflateSync(Buffer.from(p.ops.join("\n"), "latin1")))));

  const fontRefs: string[] = [];
  for (const [key, f] of Object.entries(fonts)) {
    const file = add(stream(`/Filter /FlateDecode /Length1 ${f.data.length}`, deflateSync(f.data)));
    const desc = add(
      `<< /Type /FontDescriptor /FontName /${f.name} /Flags 32 /FontBBox [${f.bbox.map((v) => f.scaled(v)).join(" ")}] /ItalicAngle 0 /Ascent ${f.scaled(f.ascent)} /Descent ${f.scaled(f.descent)} /CapHeight ${f.scaled(f.ascent * 0.73)} /StemV 80 /FontFile2 ${file} 0 R >>`,
    );
    const cid = add(
      `<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${f.name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${desc} 0 R /W ${f.widthsArray()} /CIDToGIDMap /Identity >>`,
    );
    const toUni = add(stream("/Filter /FlateDecode", deflateSync(Buffer.from(f.toUnicodeCMap(), "latin1"))));
    const type0 = add(`<< /Type /Font /Subtype /Type0 /BaseFont /${f.name} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] /ToUnicode ${toUni} 0 R >>`);
    fontRefs.push(`/${key} ${type0} 0 R`);
  }

  const pageIds = contentIds.map((c) =>
    add(`<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 ${PdfPage.W} ${PdfPage.H}] /Resources << /Font << ${fontRefs.join(" ")} >> >> /Contents ${c} 0 R >>`),
  );
  objs[pagesObj - 1] = `<< /Type /Pages /Kids [${pageIds.map((p) => `${p} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;
  objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesObj} 0 R >>`;
  const infoObj = add(`<< /Title ${pdfString(info.title)} /Author ${pdfString(info.author)} /Producer (ierocuatlauja.lv) >>`);

  const parts: Buffer[] = [Buffer.from("%PDF-1.7\n%\xe2\xe3\xcf\xd3\n", "latin1")];
  let offset = parts[0].length;
  const offsets: number[] = [];
  objs.forEach((o, i) => {
    offsets.push(offset);
    const body = typeof o === "string" ? Buffer.from(o, "latin1") : o;
    const chunk = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n`, "latin1"), body, Buffer.from("\nendobj\n", "latin1")]);
    parts.push(chunk);
    offset += chunk.length;
  });
  const xref = [`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`, ...offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`)].join("");
  parts.push(Buffer.from(`${xref}trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${infoObj} 0 R >>\nstartxref\n${offset}\n%%EOF\n`, "latin1"));
  return Buffer.concat(parts);
}

/** Sadala tekstu rindās, kas ietilpst platumā. */
export function wrap(text: string, font: TtfFont, size: number, maxWidth: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (cur && font.width(next, size) > maxWidth) {
      lines.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [""];
}
