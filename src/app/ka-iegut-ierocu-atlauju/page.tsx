import Link from "next/link";
import { LESSON_PRODUCT } from "@/config/pricing";
import { formatEuro } from "@/lib/format";
import { GuideCta, GuidePage, Src } from "@/components/guide/guide-page";

export const metadata = {
  title: { absolute: "Kā iegūt ieroču atļauju Latvijā — soli pa solim" },
  description:
    "Ceļš līdz pirmajam šaujamierocim: tiesības un vecums, veselības pārbaude, kvalifikācijas eksāmens, iegādāšanās atļauja, reģistrācija un glabāšanas atļauja.",
  alternates: { canonical: "/ka-iegut-ierocu-atlauju" },
};

const steps: { title: string; body: React.ReactNode }[] = [
  {
    title: "Pārbaudi, vai tev ir tiesības",
    body: (
      <>
        Vecuma un citas prasības ir atkarīgas no ieroča kategorijas un lietojuma: dažiem ieročiem — no 18 gadiem, citiem — no 21 gada<Src>Ieroču aprites likums, 14. pants</Src>.
        Likumā ir arī gadījumi, kad atļauju neizsniedz. Sīkāk — mūsu kursa 4. modulī.
      </>
    ),
  },
  {
    title: "Veselības pārbaude",
    body: (
      <>
        Pirms ieroča atļaujas saņemšanas jāiziet pirmreizējā veselības pārbaude<Src>27. pants</Src>.
      </>
    ),
  },
  {
    title: "Kvalifikācijas eksāmens",
    body: (
      <>
        Pirms pirmā šaujamieroča (izņemot medībām klasificētu) iegādes jānokārto Valsts policijas eksāmens: 40 jautājumi, 40 minūtes, ne vairāk kā 4 kļūdas
        <Src>28. pants; MK noteikumi Nr. 191</Src>.{" "}
        <Link href="/ierocu-atlaujas-eksamens" className="font-semibold text-accent-strong underline underline-offset-4">
          Kā notiek eksāmens
        </Link>
      </>
    ),
  },
  {
    title: "Ieroča iegādāšanās atļauja",
    body: (
      <>
        Valsts policija izsniedz iegādāšanās atļauju. Tā ir derīga <b>trīs mēnešus</b> no lēmuma dienas un dod tiesības iegādāties tieši atļaujā norādīto
        ieroci<Src>17. pants</Src>.
      </>
    ),
  },
  {
    title: "Iegāde, reģistrācija un glabāšanas atļauja",
    body: (
      <>
        Pēc iegādes ieroci reģistrē Valsts policijā un saņem <b>glabāšanas atļauju</b><Src>18. pants</Src>; pašaizsardzības ierocim var saņemt arī{" "}
        <b>nēsāšanas atļauju</b><Src>19. pants</Src>. Kopš 01.12.2026. glabāšanas, nēsāšanas un kolekcijas atļaujas izsniedz uz nenoteiktu laiku, pārskatot
        tās ne retāk kā reizi piecos gados<Src>16. panta 2. daļa</Src>.
      </>
    ),
  },
];

/** Informatīva lapa: ceļš līdz ieroča atļaujai (fakti — Ieroču aprites likums). */
export default function PermitGuidePage() {
  return (
    <GuidePage
      eyebrow="Ieroču atļauja"
      title="Kā iegūt ieroču atļauju: soli pa solim"
      lead="Ceļš līdz pirmajam šaujamierocim — piemēram, sportam vai pašaizsardzībai — parasti ir tāds. Precīzas prasības atkarīgas no ieroča kategorijas un lietojuma, un tās nosaka Ieroču aprites likums."
    >
      <ol className="space-y-8">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-5">
            <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-lg font-semibold text-white">
              {i + 1}
            </span>
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">{s.title}</h2>
              <p className="mt-2">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <GuideCta
        title="Sagatavojies eksāmenam"
        text="Kursā ir visa eksāmenam vajadzīgā teorija un visi 515 oficiālie jautājumi ar skaidrojumiem. 1. modulis — bez maksas."
        secondary={{ href: "/#cena", label: `Praktiskā nodarbība šautuvē — ${formatEuro(LESSON_PRODUCT.amountCents)}` }}
      />
    </GuidePage>
  );
}
