---
name: nyt-projekt
description: Tilføj et nyt projekt (eller flere billeder til et eksisterende) på Studio Peter Wedells hjemmeside. Brug når brugeren uploader projektbilleder, skriver "nyt projekt", "tilføj projekt", "læg billeder op", "ret rækkefølgen på billederne" eller sender et projektnavn/adresse sammen med fotos.
---

# Nyt projekt på studio-peter-wedell.vercel.app

Siden henter projekter fra Sanity (projekt `w5arpvh7`, dataset `production`). Et nyt projekt = billeder uploadet som Sanity-assets + et `project`-dokument. Vercel-siden opdaterer selv inden for ca. 1 min (ISR), når dokumentet er publiceret. Der skal ikke deployes kode.

Brugeren skriver dansk og er ikke udvikler: svar kort på dansk, uden kode og tekniske detaljer.

## Forudsætninger

- **Skriveadgang:** sessionen skal køre i cloud-miljøet **PWW-web**. Det har en gemt Sanity-nøgle (Editor) til `w5arpvh7.api.sanity.io`, som proxyen sætter på automatisk. Bed aldrig brugeren om at indsætte nøglen i chatten. Tjek med `python3 scripts/projekt.py check`. Får du 401, så brug `request_credential` (host `w5arpvh7.api.sanity.io`, bearer) og bed brugeren lave en ny Editor-nøgle på sanity.io/manage → API → Tokens.
- Alt herunder køres med `S=.claude/skills/nyt-projekt/scripts/projekt.py` (relativt til repo-roden). Læg arbejdsfiler i scratchpad, ikke i repoet.

## Fremgangsmåde

1. **Find billederne.** Uploads fra første besked ligger typisk i `/tmp/claude-0/*/<session>/images/`. Billeder sendt midt i en tur ligger under `~/.claude/projects/*/tool-results/image-*.jpg`; stierne står i systembeskeden. Brug `find / -path '*images*' -newer <noget> -name '*.jpg' 2>/dev/null` hvis du er i tvivl.
2. **Saml og fjern dubletter:** `python3 $S collect <arbejdsmappe> <mappe-eller-filer...>`. Det skriver `manifest.tsv`. "MULIG DUBLET" skal du selv se på (fx samme motiv i et andet udsnit) og sætte til `skip`.
3. **Kig på hvert billede** og ret `manifest.tsv`, én række pr. billede, i visningsrækkefølge:
   - `cover`: præcis ét. Vælg et liggende billede af hele huset.
   - `house`: huset ude og inde. Kør facader først, så interiør (stue → køkken/spis → gang → bad), så detaljer.
   - `garden`: have, terrasse, krukker, pergola, plæne i fokus. Siden viser dem altid efter husbillederne.
   - `skip`: dubletter eller dårlige billeder.
4. **Oversigtsark:** `python3 $S sheet manifest.tsv raekkefoelge.jpg` og send det til brugeren med SendUserFile. Brugeren kan svare med numre ("lad 01 være forside", "flyt 00 mellem 18 og 19", "fjern 7"). Ret manifestet efter svaret. Numrene på arket svarer til rækkerne uden `skip`.
5. **Upload:** `python3 $S upload manifest.tsv`. Det kan genoptages, og rækker med asset-id springes over.
6. **Spørg efter oplysninger**, hvis de mangler: navn (siden bruger vejnavn som titel, fx "Carl Lendorfs Vej"), sted/adresse, år, evt. areal, fotograf og et par stikord. Gæt ikke på fakta. Skriv selv en kort, rolig beskrivelse ud fra billederne (1–2 sætninger på dansk + engelsk) og sig, at den kan rettes.
7. **Opret som kladde:**
   ```
   python3 $S create manifest.tsv --title "Vejnavn" --year 2024 --location "Vejnavn 9, By" \
     --short-da "…" --short-en "…" [--area "180 m²"] [--photographer "…"] [--type residential|interior|renovation]
   ```
   Det oprettes som `drafts.<slug>`. Brug `--dry-run` først, hvis du er i tvivl. Brug kun `--publish`, hvis brugeren beder om at lægge det direkte ud.
8. **Fortæl brugeren:** åbn Sanity Studio → Project → <navn> → tjek → **Publish**. Så er det på siden inden for ca. 1–2 min. Tjek selv bagefter med curl mod https://studio-peter-wedell.vercel.app/projekter/<slug> (genindlæs efter et minut, hvis den ikke er der endnu).

## Ret et eksisterende projekt

- `python3 $S fetch <slug> <mappe>` henter projektets billeder (thumbnails) og et manifest med de eksisterende asset-id'er.
- Ret rækkefølge og kind, tilføj evt. nye rækker (nye billeder uden asset-id → kør `upload`), og kør så `python3 $S create manifest.tsv --update <_id>`. Det skriver forside og galleri til en kladde. Brugeren publicerer i Studio.

## Mange billeder (mere end ca. 20)

Bedst: et WeTransfer-link (se nedenfor). Ellers: chatten tager omkring 20 billeder pr. besked. Det er fint at sende flere beskeder i træk. Saml så alle med `collect` (giv alle kilder på én gang), så fjernes dubletter på tværs. Ved rigtig mange billeder kan brugeren i stedet trække dem direkte ind i projektets **Gallery** i Sanity Studio (opret projektet med titel først) og sige til. Så bruger du `fetch` + `--update` til at sortere, vælge forside og markere have.

## WeTransfer-link

Det er den nemmeste vej med mange billeder. Miljøet tillader `we.tl`, `wetransfer.com` og `download.wetransfer.com`.
1. `curl -sS -o /dev/null -w "%{redirect_url}" https://we.tl/t-XXXX` giver `https://wetransfer.com/downloads/<transfer_id>/<security_hash>?...`.
2. `curl -sS -X POST https://wetransfer.com/api/v4/transfers/<transfer_id>/download -H "Content-Type: application/json" -H "x-requested-with: XMLHttpRequest" -d '{"security_hash":"<hash>","intent":"entire_transfer"}'` svarer med `direct_link`, og den henter du med curl (zip).
3. Pak ud med `python3 -I` og zipfile i en ny, tom mappe. Tjek, at ingen stier starter med `/` eller `..`. Kør derefter `collect` på mapperne. Mappenavne som INDOOR/OUTDOOR hjælper med sorteringen.
4. Er der mange billeder, så læg et udvalg af de bedste ude og inde blandt de første ~15, da kun de vises før "Se mere". Sæt næsten ens billeder og billeder med fotoudstyr (stativ o.l.) til `skip`.

## Godt at vide

- Galleriet vises med ca. 15 billeder og en "Se mere"-knap til resten. Det sker automatisk.
- Billederne bør være mindst ca. 1600 px på den lange led. Sanity-CDN laver selv de mindre størrelser.
- Felterne er defineret i `studio/schemas/project.ts`, og siden læser dem i `src/lib/sanity.ts`.
