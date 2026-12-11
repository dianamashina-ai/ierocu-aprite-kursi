import Link from "next/link";
import { COURSE_PRODUCT } from "@/config/pricing";
import { formatEuro } from "@/lib/format";
import { GH2, GList, GuideCta, GuidePage, Src } from "@/components/guide/guide-page";

export const metadata = {
  title: { absolute: "Ieroču atļaujas eksāmens — kā notiek un kā sagatavoties" },
  description:
    "Valsts policijas kvalifikācijas pārbaudījums ieroča atļaujai: 40 jautājumi, 40 minūtes, ne vairāk kā 4 kļūdas. Kā pieteikties, cik maksā un kā sagatavoties.",
  alternates: { canonical: "/ierocu-atlaujas-eksamens" },
};

/** Informatīva lapa par eksāmenu (fakti — MK noteikumi Nr. 191 un Ieroču aprites likuma 28. pants). */
export default function ExamGuidePage() {
  return (
    <GuidePage
      eyebrow="Ieroču atļaujas eksāmens"
      title="Kā notiek ieroču atļaujas eksāmens un kā sagatavoties"
      lead="Pirms pirmā šaujamieroča iegādes jākārto Valsts policijas kvalifikācijas pārbaudījums par ieroču aprites kārtību un prasmēm rīkoties ar ieroci. Medībām klasificētam ierocim šis pārbaudījums nav vajadzīgs."
    >
      <p>
        Pārbaudījums jākārto pirms šaujamieroča (izņemot medībām klasificētu) pirmreizējas iegādes, kā arī tad, ja ieroča atļauja anulēta par aprites
        noteikumu pārkāpumiem<Src>Ieroču aprites likums, 28. pants</Src>.
      </p>

      <GH2>Kā notiek eksāmens</GH2>
      <GList>
        <li>
          <b>40 jautājumi, 40 minūtes.</b> Eksāmenu kārto datorā, izvēloties atbildi no piedāvātajiem variantiem<Src>MK noteikumi Nr. 191, 18. punkts</Src>.
        </li>
        <li>
          <b>Drīkst kļūdīties ne vairāk kā 4 reizes.</b> Neatbildēts jautājums skaitās kā kļūda<Src>19. punkts</Src>.
        </li>
        <li>
          <b>Rezultātu redzi uzreiz</b> datora ekrānā<Src>20. punkts</Src>.
        </li>
        <li>
          Eksāmens notiek <b>valsts valodā</b>, patstāvīgi: nedrīkst izmantot likumus, pierakstus, telefonu vai citus palīglīdzekļus<Src>8. un 16. punkts</Src>.
        </li>
      </GList>

      <GH2>Kā pieteikties</GH2>
      <GList ordered>
        <li>
          Iesniedz Valsts policijā <b>pieteikumu</b> pārbaudījuma kārtošanai<Src>4. punkts</Src>.
        </li>
        <li>
          Policija <b>piecu darbdienu laikā</b> paziņo eksāmena laiku<Src>6. punkts</Src>.
        </li>
        <li>
          Pirms eksāmena samaksā <b>valsts nodevu — 65 €</b><Src>23.1. punkts</Src> un ņem līdzi personu apliecinošu dokumentu<Src>9. punkts</Src>.
        </li>
      </GList>
      <p>
        Ja eksāmens neizdodas, to var kārtot atkārtoti — katru reizi iesniedzot pieteikumu un samaksājot nodevu<Src>22. punkts</Src>. Ja nokārto, Valsts policija
        piecu darbdienu laikā reģistrē to Licenču un sertifikātu reģistrā<Src>21. punkts</Src>.
      </p>

      <GH2>Ko jautā eksāmenā</GH2>
      <p>Jautājumi ir no 10 tēmām<Src>3. punkts</Src>:</p>
      <GList>
        <li>ieroču un munīcijas klasifikācija;</li>
        <li>aprites aizliegumi;</li>
        <li>ieroču atļaujas;</li>
        <li>aprites nosacījumi fiziskajām personām — iegāde, glabāšana, nēsāšana, pārvadāšana;</li>
        <li>ievešana, izvešana un iegāde citās valstīs;</li>
        <li>šaujamieroču izmantošana un pielietošana;</li>
        <li>aprites kontrole;</li>
        <li>ieroča uzbūve, darbības principi un kļūmes šaujot;</li>
        <li>atbildība par pārkāpumiem un atbildību izslēdzošie apstākļi;</li>
        <li>drošības prasības, rīkojoties ar ieroci.</li>
      </GList>
      <p>Valsts policija ir publicējusi visus 515 oficiālos jautājumus ar pareizajām atbildēm.</p>

      <GH2>Kā sagatavoties</GH2>
      <p>
        Jautājumus var mēģināt iekalt no saraksta, bet daudzi no tiem ir līdzīgi un atšķiras tikai ar vienu vārdu. Vieglāk ir saprast likumu — tad pareizo
        atbildi atpazīsti pats.
      </p>
      <GList>
        <li>
          <b>9 moduļi un 37 īsas tēmas</b> latviešu valodā — teorija pēc likuma teksta;
        </li>
        <li>
          <b>visi 515 oficiālie jautājumi</b> ar skaidrojumiem un atsaucēm uz likumu;
        </li>
        <li>
          <b>treniņš ar kļūdu labošanu</b> un <b>eksāmena simulācija</b>: 40 jautājumi, 40 minūtes, kā īstajā eksāmenā.
        </li>
      </GList>
      <p>
        Ceļu līdz atļaujai soli pa solim skaties lapā <Link href="/ka-iegut-ierocu-atlauju" className="font-semibold text-accent-strong underline underline-offset-4">Kā iegūt ieroču atļauju</Link>.
      </p>

      <GuideCta
        title="Sāc gatavoties jau šodien"
        text={`1. modulis ir bez maksas, maksājumu karte nav vajadzīga. Pilns kurss — ${formatEuro(COURSE_PRODUCT.amountCents)}, vienreizējs maksājums.`}
        secondary={{ href: "/iegadaties", label: "Iegādāties pilnu kursu" }}
      />
    </GuidePage>
  );
}
