import { getCurrentUser } from "@/lib/auth/session";
import { isAdmin } from "@/lib/admin";
import { getOrderById, getOrderForUser } from "@/lib/billing/service";
import { invoiceFileName, renderInvoicePdf } from "@/lib/billing/invoice-pdf";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Rēķina lejupielāde PDF formātā (pircējam — savs, administratoram — jebkurš). */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return new Response("Nav atrasts", { status: 404 });
  const order = isAdmin(user) ? await getOrderById(id) : await getOrderForUser(id, user.id);
  if (!order || !order.invoiceNumber || !order.paidAt) return new Response("Nav atrasts", { status: 404 });
  const pdf = renderInvoicePdf(order);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${invoiceFileName(order.invoiceNumber)}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
