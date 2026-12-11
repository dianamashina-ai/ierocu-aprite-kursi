import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { hasFullAccess } from "@/lib/billing/access";
import { COURSE_PRODUCT } from "@/config/pricing";
import { formatEuro } from "@/lib/format";

/** Informatīva lapa meklētājiem un skolēniem: virsraksts, ievads, sadaļas un aicinājums sākt. */
export function GuidePage({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead: string; children: React.ReactNode }) {
  return (
    <div className="page-white">
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <p className="text-sm font-semibold text-accent-strong">{eyebrow}</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">{lead}</p>
        <div className="legal mt-10 space-y-4 leading-relaxed">{children}</div>
        <p className="mt-12 border-t border-line pt-6 text-sm text-muted">
          Šī ir mācību platforma, nevis oficiālais eksāmens, un tā nav saistīta ar Valsts policiju. Galīgo lēmumu par ieroča atļauju pieņem Valsts
          policija.
        </p>
      </article>
    </div>
  );
}

export function GH2({ children }: { children: React.ReactNode }) {
  return <h2 className="pt-6 text-2xl font-semibold tracking-tight">{children}</h2>;
}

export function GList({ children, ordered = false }: { children: React.ReactNode; ordered?: boolean }) {
  return ordered ? (
    <ol className="list-decimal space-y-2 pl-6 marker:font-semibold marker:text-accent-strong">{children}</ol>
  ) : (
    <ul className="list-disc space-y-2 pl-6 marker:text-muted">{children}</ul>
  );
}

export function Src({ children }: { children: React.ReactNode }) {
  return <span className="text-muted"> ({children})</span>;
}

/**
 * Aicinājums lapas beigās, atkarībā no lietotāja: viesim — sākt bez maksas; pieslēgtam bez kursa —
 * turpināt 1. moduli vai iegādāties; ar pilnu piekļuvi — turpināt mācības un izmēģinājuma eksāmens.
 */
export async function GuideCta({ title, text, secondary }: { title: string; text: string; secondary: { href: string; label: string } }) {
  const user = await getCurrentUser();
  const full = user ? await hasFullAccess(user.id) : false;
  const view = !user
    ? { title, text, primary: { href: "/registreties", label: "Sākt bez maksas" }, secondary }
    : full
      ? {
          title: "Turpini mācības",
          text: "Tev ir pilna piekļuve: visas tēmas, 515 jautājumi ar skaidrojumiem un izmēģinājuma eksāmens.",
          primary: { href: "/", label: "Turpināt mācības" },
          secondary: { href: "/eksamens", label: "Izmēģinājuma eksāmens" },
        }
      : {
          title: "Turpini gatavoties",
          text: `1. modulis tev jau ir pieejams. Pilnajā kursā — visi 9 moduļi un izmēģinājuma eksāmens, vienreizējs maksājums ${formatEuro(COURSE_PRODUCT.amountCents)}.`,
          primary: { href: "/", label: "Turpināt mācības" },
          secondary: { href: "/iegadaties", label: "Iegādāties pilnu kursu" },
        };
  return (
    <section className="mt-8 rounded-2xl bg-ink p-6 text-white sm:p-8">
      <h2 className="text-2xl font-semibold tracking-tight">{view.title}</h2>
      <p className="mt-2 text-white/75">{view.text}</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link href={view.primary.href} className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-5 font-semibold text-ink transition-colors hover:bg-white/90">
          {view.primary.label} <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
        <Link href={view.secondary.href} className="inline-flex min-h-11 items-center font-semibold text-white/90 hover:text-white hover:underline">
          {view.secondary.label}
        </Link>
      </div>
    </section>
  );
}
