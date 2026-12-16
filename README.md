# Studio Peter Wedell — hjemmeside

En enkel portfolio-side for Studio Peter Wedell. Alt indhold (projekter, billeder,
tekster, kontaktoplysninger) ligger i **Sanity** og redigeres i Sanity Studio. Selve
siden skal ikke røres, når der kommer nye projekter.

## Sider

| Side | Indhold |
| --- | --- |
| `/` | Forsidebilleder i fuld skærm (de projekter, der er markeret *Featured*), kort intro og alle projekter i et grid |
| `/projekter/<navn>` | Stort forsidebillede, fakta og tekst, ca. 15 billeder og en **Se mere**-knap til resten, et indeks over alle billeder, fuldskærmsvisning (pile, tastatur og swipe) og links til forrige/næste projekt |
| `/om` | Portræt, tekst og kontaktoplysninger |

Gamle adresser (`/projects/...`, `/en/...`, `/about`, `/contact`) bliver sendt videre automatisk.

## Sådan opdateres indholdet (Sanity Studio)

| Det vil du | Gør sådan i Studio |
| --- | --- |
| Nyt projekt | *Project* → **Create** → titel, forsidebillede (*Cover image*) og billeder i *Gallery* → **Publish** |
| Rækkefølge | Feltet *Sort order* (lavest står først). Projekter uden tal kommer bagerst, i den rækkefølge de er oprettet |
| Forsidebilleder | Sæt flueben i *Featured on home page*. Liggende billeder fungerer bedst |
| Projekttekst | *Description* (vises under forsidebilledet). *Short description* vises under titlen |
| Fakta | *Year*, *Location*, *Area*, *Type* og *Photographer* vises kun, hvis de er udfyldt |
| Have-billeder | Sæt flueben i **Have / udendørs** på billedet i *Gallery*. Billeder af huset vises først, haven til sidst |
| Om-tekst og portræt | Dokumentet *About* |
| E-mail, telefon, adresse, Instagram | Dokumentet *Site settings* |

Ændringer kan ses på siden inden for ca. 5 minutter efter **Publish**. Der skal ikke deployes.

Titler må gerne skrives med STORE BOGSTAVER. Siden viser dem ensartet ("GALLIONSVEJ" → "Gallionsvej").
Projektets adresse dannes automatisk ud fra titlen.

Billeder af huset vises før billeder af haven. Er der mere end ca. 15 billeder, vises resten bag
**Se mere**. Billederne lægges automatisk i rækker, så de passer sammen.

## Teknik

- [Astro](https://astro.build) med én CSS-fil (`src/styles/global.css`). Ingen frameworks.
- Indhold hentes direkte fra Sanitys API (`src/lib/sanity.ts`). Projekt-id'et er indbygget,
  så siden virker uden `.env`.
- Hosting på [Vercel](https://vercel.com). Siderne caches i 5 minutter (ISR) og bliver derefter
  opdateret fra Sanity.
- Billeder leveres fra Sanitys billed-CDN i den rigtige størrelse til skærmen, med sløret forhåndsvisning.
- Skrifter: Libre Caslon Text (overskrifter og brødtekst) og Jost (små tekster), hostet med siden.
- `src/lib/garden.ts` markerer de eksisterende have-billeder. Nye markeres i Studio med *Have / udendørs*.
  Feltet kommer først i Studio, når Studio er deployet igen (GitHub Action kører ved merge til `main`).

```
src/
  lib/sanity.ts          henter og rydder op i indhold fra Sanity
  layouts/Base.astro     header, footer, <head>
  components/Picture.astro  responsivt billede
  pages/                 index (forside), om, projekter/[slug], 404
  styles/global.css      hele designet: farver og skrifter står øverst
studio/                  Sanity Studio (CMS'et)
image-upload/            script til masse-upload af billedmapper
```

### Kør lokalt

```bash
npm install
npm run dev        # http://localhost:4321
npm run studio     # Sanity Studio på http://localhost:3333
```

### Deploy på Vercel

1. Importer repoet i Vercel. Den finder selv Astro, og der skal ikke sættes miljøvariabler.
2. Sæt eventuelt `PUBLIC_SITE_URL` til domænet (fx `https://peterwedell.dk`), så delingslinks og
   canonical-links bliver rigtige.
3. Tilføj domænet under *Settings → Domains*.
