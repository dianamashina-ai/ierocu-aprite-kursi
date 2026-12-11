-- 01.12.2026. stājās spēkā Ieroču aprites likuma 16. panta 2. daļas jaunā redakcija.
-- Pārbaudītos skaidrojumus sēklošana nepārraksta, tāpēc brīdinājumu teksts atjaunots šeit (tas pats teksts ir content/explanations).
UPDATE "questions" SET "outdated_note" = '01.12.2026. stājās spēkā Ieroču aprites likuma grozījumi (16. panta otrā daļa). Ieroča glabāšanas, nēsāšanas un ieroču kolekcijas atļaujas tagad izsniedz uz nenoteiktu laiku, bet Eiropas šaujamieroču apliecību — uz pieciem gadiem. Jautājumos, atbildēs un Valsts policijas eksāmenā šīs izmaiņas tiks ieviestas no 2027. gada.' WHERE "id" = 63;
--> statement-breakpoint
UPDATE "questions" SET "outdated_note" = '01.12.2026. stājās spēkā Ieroču aprites likuma grozījumi (16. panta otrā daļa). Ieroča glabāšanas, nēsāšanas un ieroču kolekcijas atļaujas tagad izsniedz uz nenoteiktu laiku, bet Eiropas šaujamieroču apliecību — uz pieciem gadiem. Jautājumos, atbildēs un Valsts policijas eksāmenā šīs izmaiņas tiks ieviestas no 2027. gada.' WHERE "id" = 64;
--> statement-breakpoint
UPDATE "questions" SET "outdated_note" = '01.12.2026. stājās spēkā Ieroču aprites likuma grozījumi (16. panta otrā daļa). Ieroča glabāšanas, nēsāšanas un ieroču kolekcijas atļaujas tagad izsniedz uz nenoteiktu laiku, bet Eiropas šaujamieroču apliecību — uz pieciem gadiem. Jautājumos, atbildēs un Valsts policijas eksāmenā šīs izmaiņas tiks ieviestas no 2027. gada.' WHERE "id" = 65;
--> statement-breakpoint
UPDATE "questions" SET "outdated_note" = '01.12.2026. stājās spēkā Ieroču aprites likuma grozījumi (16. panta otrā daļa). Ieroča glabāšanas un nēsāšanas atļaujas tagad izsniedz uz nenoteiktu laiku, tāpēc to derīguma termiņš vairs nav jāpagarina. Jautājumos, atbildēs un Valsts policijas eksāmenā šīs izmaiņas tiks ieviestas no 2027. gada.' WHERE "id" = 142;
--> statement-breakpoint
UPDATE "questions" SET "explanation" = 'Eiropas šaujamieroču apliecību izsniedz uz pieciem gadiem. Tas nav mainījies arī pēc 01.12.2026., kad pārējās ieroču atļaujas sāka izsniegt uz nenoteiktu laiku.' WHERE "id" = 66 AND "explanation" LIKE '%sāks izsniegt%';
