# Studio Portfolio

A bilingual (Danish / English) portfolio website for an architecture and interior studio,
designed so projects, photos, plans, and copy can be edited in a CMS without touching code.

- **Frontend:** [Astro](https://astro.build) + [Tailwind CSS](https://tailwindcss.com)
- **Content:** [Sanity](https://sanity.io) headless CMS (with a local sample-data fallback)
- **Hosting:** [Vercel](https://vercel.com) (recommended) — Netlify or Cloudflare Pages also work
- **Email:** Contact form delivered via [Resend](https://resend.com)
- **Languages:** Danish (default, `/`) and English (`/en/...`), toggle in the top right

## Project layout

```
.
├── src/                     Astro site
│   ├── components/          Shared UI pieces
│   │   └── pages/           Page bodies (used by both DA and EN routes)
│   ├── i18n/                Translations and helpers
│   ├── layouts/             Page shell
│   ├── lib/                 Sanity client, image helper, sample fallback
│   ├── pages/               Routes (DA = /, EN = /en)
│   │   └── api/contact.ts   Contact form endpoint
│   └── styles/global.css
├── studio/                  Sanity Studio (the CMS editor)
│   ├── schemas/             Document shapes (project, about, settings)
│   └── sanity.config.ts
├── astro.config.mjs
├── tailwind.config.mjs
└── package.json
```

## Quick start

```bash
# 1. Install dependencies
npm install
cd studio && npm install && cd ..

# 2. Run the site (uses sample placeholder content until Sanity is wired up)
npm run dev          # http://localhost:4321

# 3. Run the CMS (after configuring — see below)
npm run studio       # http://localhost:3333
```

The site runs immediately with sample placeholder content so you can see the layout
before any real content exists.

## Setting up Sanity (the CMS)

1. Create a free account at [sanity.io](https://sanity.io) and a new project.
2. Note your **Project ID** and dataset name (default: `production`).
3. Copy `.env.example` to `.env` in the repo root and fill in:
   ```
   PUBLIC_SANITY_PROJECT_ID=your-project-id
   PUBLIC_SANITY_DATASET=production
   ```
4. Copy `studio/.env.example` to `studio/.env` with the same values prefixed `SANITY_STUDIO_`.
5. Start the studio: `npm run studio`. Log in with your Sanity account.
6. Create the singletons first: open **Site settings**, fill in name/email/etc., then **About**.
7. Add projects via the **Projects** list. For each project:
   - Title (DA + EN), slug
   - Cover image, gallery, floor plans (drag images in, reorder, add captions)
   - Year, location, type, area, photographer
   - Set status to **Published** when ready
   - Tick **Featured** to surface on the home page
8. Deploy the studio so you (and others) can edit from anywhere:
   ```bash
   cd studio && npx sanity deploy
   ```
   You'll get a `your-name.sanity.studio` URL — bookmark it; that's your editor.

The site auto-uses Sanity content the moment `PUBLIC_SANITY_PROJECT_ID` is set.
Until then it falls back to placeholders in `src/lib/sampleContent.ts`.

## Editing day-to-day

1. Open `your-name.sanity.studio` in your browser.
2. Edit text, drag in new images, reorder galleries, change cover photos.
3. Click **Publish**. Your live site rebuilds automatically (configure the
   webhook in Vercel — see Deploying below).

No code changes, no developer required.

## Contact form

The form posts to `/api/contact`. To deliver email, sign up for
[Resend](https://resend.com) (generous free tier, takes ~5 minutes), then add to `.env`:

```
RESEND_API_KEY=re_xxx
CONTACT_TO_EMAIL=hello@yourdomain.dk
CONTACT_FROM_EMAIL=noreply@yourdomain.dk
```

You'll need to verify your domain in Resend so `CONTACT_FROM_EMAIL` can send.

If `RESEND_API_KEY` is missing, the form still works but submissions are logged
to the server console instead of emailed — useful for local development.

The form has a hidden honeypot field (`company`) for basic spam filtering.

## Deploying to Vercel (recommended)

1. Push this repo to GitHub.
2. Import the repo in [vercel.com/new](https://vercel.com/new). Vercel detects
   Astro automatically.
3. Add the env vars from `.env` to the Vercel project settings.
4. Deploy. You get a `your-project.vercel.app` URL immediately — perfect as a
   placeholder until you point your domain at it.
5. **Auto-rebuild on content changes:** in Vercel → Settings → Git → Deploy
   Hooks, create a hook (e.g. "sanity-publish"). Copy the URL. In Sanity →
   manage.sanity.io → API → Webhooks, add it as a webhook on the
   `production` dataset for `create / update / delete`. Now publishing in the
   CMS triggers a live rebuild within ~30 seconds.
6. When you're ready, add your custom domain in Vercel → Domains.

### Alternatives

- **Netlify**: same flow, set the build command to `npm run build` and the
  publish directory to `dist`. Pairs especially well with Decap CMS if you
  ever want a free, repo-based CMS instead of Sanity.
- **Cloudflare Pages**: cheapest globally, similar setup.

## Adding a new project (manual checklist)

In the Sanity studio:

1. Click **Projects → Create**.
2. Enter Danish + English title.
3. Generate the slug (button next to the slug field).
4. Upload **Cover image** (the one shown on the home and grid pages).
5. Drag images into **Gallery** — reorder by dragging, add captions if needed.
6. Drag floor plans into **Plans**.
7. Fill in year, location, type, area, photographer.
8. Set **Status** to *Published*.
9. (Optional) Tick **Featured** and set **Sort order** (lower = earlier).
10. Click **Publish**.

The site updates within a minute.

## Translations

UI strings live in `src/i18n/ui.ts`. Project content has DA and EN fields side
by side in the CMS. If only one language is filled in, the other falls back
gracefully so nothing appears blank.

## Brand defaults

The starting design uses:

- **Paper background** `#F5F3EE` (warm off-white)
- **Ink** `#1A1A1A` (charcoal text)
- **Inter Variable** for UI / body, **Fraunces Variable** for headlines
- Generous whitespace, hairline dividers, restrained palette

Adjust in `tailwind.config.mjs` and `src/styles/global.css` once the brand is
finalized.

## Scripts

| Command           | What it does                          |
| ----------------- | -------------------------------------- |
| `npm run dev`     | Start the site at http://localhost:4321 |
| `npm run build`   | Build the production site              |
| `npm run preview` | Preview the production build locally   |
| `npm run studio`  | Start the Sanity Studio at :3333       |
