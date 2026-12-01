import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { SELLER } from "@/config/seller";
import { formatDate, formatEuro } from "@/lib/format";
import { buildPdf, PdfPage, TtfFont, wrap } from "@/lib/pdf/simple-pdf";
import type { getOrderById } from "@/lib/billing/service";

type Order = NonNullable<Awaited<ReturnType<typeof getOrderById>>>;

const FONT_DIR = path.join(process.cwd(), "src/assets/fonts");
const loadFonts = () => ({
  F1: new TtfFont("Inter-Regular", readFileSync(path.join(FONT_DIR, "Inter-Regular.invoice.ttf"))),
  F2: new TtfFont("Inter-SemiBold", readFileSync(path.join(FONT_DIR, "Inter-SemiBold.invoice.ttf"))),
});

const INK = "#222222";
const MUTED = "#666666";
const LINE = "#DDDDDD";

/** Faila nosaukums lejupielādei: rekins-<numurs>.pdf (tikai droši simboli). */
export const invoiceFileName = (invoiceNumber: string) => `rekins-${invoiceNumber.replace(/[^A-Za-z0-9._-]+/g, "-")}.pdf`;

const payMethod = (provider: string) =>
  provider === "montonio" ? "bankas maksājums" : provider === "stripe" ? "maksājumu karte" : provider === "manual" ? "skaidrā naudā vai manuāli" : "testa maksājums";

/** PVN rēķins PDF formātā — tas pats saturs, kas lapā /rekins/[id]. */
export function renderInvoicePdf(order: Order) {
  if (!order.invoiceNumber || !order.paidAt) throw new Error("Rēķinam nav numura vai apmaksas datuma");
  const fonts = loadFonts();
  const { F1: reg, F2: bold } = fonts;
  const p = new PdfPage();
  const L = 56;
  const R = PdfPage.W - 56;
  const W = R - L;
  const right = (x: number, y: number, s: string, f: TtfFont, size: number, color = INK, key = "F1") => p.text(x - f.width(s, size), y, s, f, size, color, key);

  // Galvene
  let y = 72;
  p.text(L, y, `PVN rēķins Nr. ${order.invoiceNumber}`, bold, 20, INK, "F2");
  y += 20;
  p.text(L, y, `Datums: ${formatDate(order.paidAt)}`, reg, 10.5, MUTED);
  if (order.status === "refunded" && order.refundedAt) {
    const label = `Atmaksāts ${formatDate(order.refundedAt)}`;
    const w = bold.width(label, 10) + 20;
    p.rect(R - w, 56, w, 22, "#FBE9E9");
    right(R - 10, 71, label, bold, 10, "#B42318", "F2");
  }
  y += 18;
  p.line(L, y, R, y, LINE);

  // Puses
  y += 28;
  const col2 = L + W / 2 + 10;
  p.text(L, y, "PIEGĀDĀTĀJS", bold, 8.5, MUTED, "F2");
  p.text(col2, y, "SAŅĒMĒJS", bold, 8.5, MUTED, "F2");
  y += 18;
  const leftLines: [string, boolean][] = [
    [SELLER.name, true],
    [`Reģ. Nr. ${SELLER.regNo}`, false],
    [`PVN Nr. ${SELLER.vatNo}`, false],
    [SELLER.address, false],
    [SELLER.email, false],
  ];
  const buyer = order.buyer as { name: string; email: string };
  const rightLines: [string, boolean][] = [
    [buyer.name, true],
    [buyer.email, false],
  ];
  const colW = W / 2 - 10;
  const drawCol = (x: number, lines: [string, boolean][]) => {
    let yy = y;
    for (const [s, isBold] of lines)
      for (const ln of wrap(s, isBold ? bold : reg, 10.5, colW)) {
        p.text(x, yy, ln, isBold ? bold : reg, 10.5, INK, isBold ? "F2" : "F1");
        yy += 15;
      }
    return yy;
  };
  y = Math.max(drawCol(L, leftLines), drawCol(col2, rightLines)) + 22;

  // Tabula
  const cQty = L + W * 0.58;
  const cPrice = L + W * 0.79;
  p.line(L, y, R, y, LINE);
  y += 16;
  p.text(L, y, "Nosaukums", bold, 9.5, MUTED, "F2");
  right(cQty, y, "Daudz.", bold, 9.5, MUTED, "F2");
  right(cPrice, y, "Cena bez PVN", bold, 9.5, MUTED, "F2");
  right(R, y, "Summa bez PVN", bold, 9.5, MUTED, "F2");
  y += 9;
  p.line(L, y, R, y, LINE);
  y += 18;
  const nameLines = wrap(order.product, reg, 10.5, cQty - L - 60);
  right(cQty, y, "1", reg, 10.5);
  right(cPrice, y, formatEuro(order.netCents), reg, 10.5);
  right(R, y, formatEuro(order.netCents), reg, 10.5);
  for (const ln of nameLines) {
    p.text(L, y, ln, reg, 10.5);
    y += 15;
  }
  y += 4;
  p.line(L, y, R, y, LINE);

  // Kopsummas
  y += 22;
  const tL = R - 210;
  const row = (label: string, value: string, strong = false) => {
    const f = strong ? bold : reg;
    const k = strong ? "F2" : "F1";
    const size = strong ? 12 : 10.5;
    p.text(tL, y, label, f, size, INK, k);
    right(R, y, value, f, size, INK, k);
  };
  row("Summa bez PVN", formatEuro(order.netCents));
  y += 17;
  row(`PVN ${order.vatRate} %`, formatEuro(order.vatCents));
  y += 10;
  p.line(tL, y, R, y, LINE);
  y += 18;
  row("Kopā apmaksai", formatEuro(order.amountCents), true);
  if (order.refundedCents > 0 && order.status !== "refunded") {
    y += 17;
    row("Atmaksāts", `−${formatEuro(order.refundedCents)}`);
  }

  // Kājene
  y += 44;
  p.line(L, y, R, y, LINE);
  y += 20;
  p.text(L, y, `Apmaksāts ${formatDate(order.paidAt)} tiešsaistē (${payMethod(order.provider)}).`, reg, 9.5, MUTED);
  y += 14;
  p.text(L, y, "Rēķins sagatavots elektroniski un ir derīgs bez paraksta.", reg, 9.5, MUTED);
  p.text(L, PdfPage.H - 40, `${SELLER.website} · ${SELLER.email}`, reg, 8.5, MUTED);

  return buildPdf([p], fonts, { title: `PVN rēķins Nr. ${order.invoiceNumber}`, author: SELLER.name });
}
