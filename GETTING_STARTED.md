# Getting Started — Step by Step

A complete walkthrough from zero to a live website. No prior web development
experience required. Follow the phases in order. Each phase is self-contained,
so you can stop after any phase and continue later.

> **Time estimate:** ~2 hours total, spread over a couple of sessions.
> You will be editing your site in the **Sanity Studio** (a friendly visual
> editor), not in code. The code is only set up once.

---

## Phase 0 — Install the tools you need (one time, ~15 min)

You need three free programs installed on your computer.

### 0.1 Node.js (the engine that runs the site)

1. Go to <https://nodejs.org>.
2. Download the **LTS** (Long Term Support) version — the big green button on the left.
3. Run the installer. Click "Next" through all the defaults.
4. **Verify it worked:** open your Terminal (macOS: ⌘+Space → "Terminal";
   Windows: press the Windows key → "Command Prompt") and type:
   ```
   node --version
   ```
   You should see something like `v20.x.x`. If you do, Node is installed.

### 0.2 Git (used to download and save your code)

- **macOS:** in Terminal, type `git --version`. If it prompts you to install
  Xcode Command Line Tools, click Install and wait. Done.
- **Windows:** download from <https://git-scm.com> and install with all defaults.

### 0.3 A code editor (for the rare times you need to look at code)

Install **Visual Studio Code** (free) from <https://code.visualstudio.com>.
You will mostly **not** be editing code, but you need it for one or two small
configuration steps below.

### 0.4 A GitHub account (to store the code online)

If you don't already have one, sign up at <https://github.com>.

✅ **End of Phase 0.** You now have all the tools.

---

## Phase 1 — Run the site on your own computer (~10 min)

The goal: see the site running locally, with placeholder content, before
touching anything else. This proves your setup works.

### 1.1 Download (clone) the project

1. Open Terminal.
2. Move to a folder where you keep projects. For example:
   ```
   cd ~/Documents
   ```
3. Clone the repository:
   ```
   git clone https://github.com/TWimmelmann/PWW-web.git
   cd PWW-web
   ```
4. Switch to the development branch:
   ```
   git checkout claude/architecture-portfolio-site-RBEjU
   ```

### 1.2 Install the project's dependencies

Still in Terminal, in the project folder:

```
npm install
cd studio
npm install
cd ..
```

This downloads the libraries the site uses. The first install takes 1–3 minutes.
You can ignore "warning" messages — only "error" messages matter.

### 1.3 Run the site

```
npm run dev
```

You'll see a message like:
```
  astro  v4.x.x ready in 800 ms
  ┃ Local    http://localhost:4321/
```

Open <http://localhost:4321> in your browser. You should see the website with
**placeholder content** (sample projects, grey image placeholders, sample text).

Try clicking around: the language toggle (top right "EN") switches between
Danish and English, the projects link shows the grid, the contact form is
visible.

To stop the server: in Terminal, press `Ctrl+C`.

✅ **End of Phase 1.** The site runs on your computer.

---

## Phase 2 — Set up the CMS (Sanity) (~25 min)

The CMS is where you actually edit projects, photos, and text. Once set up,
you'll use a web browser editor — never the code — to manage content.

### 2.1 Create a free Sanity account and project

1. Go to <https://www.sanity.io> and click **Get started**.
2. Sign up (Google or GitHub login is fastest).
3. After signup you land in <https://www.sanity.io/manage>.
4. Click **Create new project**.
5. Project name: anything (e.g. "Studio Portfolio"). Dataset: leave as
   `production`. Click **Create project**.
6. Once created, you'll see a **Project ID** — a string like
   `abc1d2e3`. **Copy it; you'll paste it twice in a moment.**

### 2.2 Tell the website about your Sanity project

In your project folder (Terminal):

```
cp .env.example .env
cp studio/.env.example studio/.env
```

(On Windows Command Prompt, replace `cp` with `copy`.)

Now open both files in VS Code:

```
code .env studio/.env
```

In `.env`, fill in:
```
PUBLIC_SANITY_PROJECT_ID=abc1d2e3        ← paste your Project ID
PUBLIC_SANITY_DATASET=production
PUBLIC_SANITY_API_VERSION=2024-10-01
```

In `studio/.env`, fill in:
```
SANITY_STUDIO_PROJECT_ID=abc1d2e3        ← same Project ID
SANITY_STUDIO_DATASET=production
```

Save both files (`Cmd+S` / `Ctrl+S`).

### 2.3 Allow your Sanity project to talk to your local site

1. Go to <https://www.sanity.io/manage> and click your project.
2. Click the **API** tab.
3. Under **CORS origins**, click **Add CORS origin**.
4. Origin URL: `http://localhost:4321`
5. Allow credentials: **off** (default).
6. Click **Save**.

### 2.4 Open the Sanity Studio (your editor)

In Terminal, in the project folder:

```
npm run studio
```

This starts the editor at <http://localhost:3333>. Open it in a browser.
Log in with your Sanity account.

You should see a sidebar with three sections:
- **Site settings**
- **About**
- **Projects**

### 2.5 Fill in Site settings (do this first)

1. Click **Site settings** in the sidebar.
2. Fill in studio name, email, phone, address, Instagram URL.
3. Click **Publish** (bottom of the screen).

### 2.6 Fill in About

1. Click **About**.
2. Title (DA + EN), bio (DA + EN), portrait photo.
3. Click **Publish**.

### 2.7 See your real content on the site

Open a **new** Terminal tab/window (⌘+T on Mac, Ctrl+Shift+T on Windows),
go to the project folder, and run the site:

```
cd ~/Documents/PWW-web
npm run dev
```

Open <http://localhost:4321>. The studio name and About text now match what you
typed in Sanity. (You may need to refresh.)

✅ **End of Phase 2.** The CMS is live and connected.

---

## Phase 3 — Add your first real project (~15 min)

Practice the workflow you'll use forever after. Pick one of your finished
projects with photos ready to upload.

1. In the Sanity Studio (<http://localhost:3333>), click **Projects** →
   **Create**.
2. **Title** — fill both Danish and English (e.g. "Villa Strandvejen" /
   "Villa Strandvejen").
3. **Slug** — click **Generate**. This creates the URL (e.g.
   `/projects/villa-strandvejen`). Don't change it after publishing.
4. **Short description** — one line in DA and EN (used on the project grid).
5. **Description** — the long story; use the rich text editor for paragraphs,
   headings, links.
6. Switch to the **Media** tab at the top of the form.
7. **Cover image** — drag in your hero photo (the one shown on the home and
   grid pages). Add alt text.
8. **Gallery** — drag in 30–50 photos. They appear as thumbnails. Drag to
   reorder. Click each to add an alt text and optional caption.
9. **Plans** — drag in floor plans (these get a different layout: light
   background, contained image, not cropped).
10. Switch to the **Metadata** tab.
11. Fill in year, location, type (Residential / Interior / Renovation), area
    (e.g. "240 m²"), photographer.
12. **Status:** Published.
13. **Featured:** check this if you want the project on the home page.
14. **Sort order:** lower = earlier. Use 1, 2, 3… for the order you want.
15. Click **Publish** (bottom of the screen).

Refresh <http://localhost:4321> — your project is on the home page (if
featured) and on the `/projects` page. Click in to see the full page.

> **Tip on photos:** upload them at the resolution you have. Sanity
> automatically resizes and serves the right size for each device. You don't
> need to optimize images first.

✅ **End of Phase 3.** You've added a real project. The same flow works for
all 30.

---

## Phase 4 — Put the site online (~25 min)

So far the site only runs on your computer. Now we publish it. We'll use
**Vercel** — free, fast, hooked up to GitHub.

### 4.1 Push the code to your GitHub

The code is already on GitHub at `github.com/TWimmelmann/PWW-web`, on the
branch `claude/architecture-portfolio-site-RBEjU`. We need that branch to
become the main branch so Vercel can use it.

In Terminal, in the project folder:

```
git checkout main
git merge claude/architecture-portfolio-site-RBEjU
git push origin main
```

### 4.2 Connect Vercel to your GitHub

1. Go to <https://vercel.com> and click **Sign Up** with **GitHub**.
2. Authorize Vercel to read your repositories.
3. After signup you land on the dashboard.

### 4.3 Import the project

1. Click **Add New… → Project**.
2. Find `PWW-web` in the list and click **Import**.
3. **Framework Preset:** Astro (auto-detected).
4. **Root Directory:** leave as `.` (the default).
5. Expand **Environment Variables** and add **the same lines** that are in
   your local `.env` file:
   ```
   PUBLIC_SANITY_PROJECT_ID = abc1d2e3
   PUBLIC_SANITY_DATASET = production
   PUBLIC_SANITY_API_VERSION = 2024-10-01
   PUBLIC_SITE_URL = https://your-project.vercel.app
   ```
   (Leave `RESEND_API_KEY` etc. empty for now; Phase 5 covers email.)
6. Click **Deploy**.

Wait ~2 minutes. When it finishes, click **Visit**. Your site is live at
`https://<something>.vercel.app`. Bookmark this URL — that's your placeholder
URL until you connect your domain.

### 4.4 Allow the live site to talk to Sanity

Same as Phase 2.3, but for the live URL.

1. Go to <https://www.sanity.io/manage> → your project → **API**.
2. **Add CORS origin** → enter your Vercel URL (e.g.
   `https://your-project.vercel.app`). Save.

### 4.5 Auto-rebuild when you publish in the CMS

You want: when you publish a project in Sanity, the live site updates by itself.

1. In Vercel: go to your project → **Settings → Git → Deploy Hooks**.
2. Hook name: `sanity-publish`. Branch: `main`. Click **Create Hook**.
3. Copy the URL it shows you.
4. Go to <https://www.sanity.io/manage> → your project → **API → Webhooks**
   → **Create webhook**.
5. Name: `Vercel rebuild`. URL: paste the Vercel hook URL. Dataset:
   `production`. Trigger on: Create, Update, Delete. HTTP method: POST.
   Click **Save**.

From now on, hitting **Publish** in the CMS triggers a rebuild and the live
site updates within about 30 seconds.

### 4.6 Deploy the Sanity Studio so you can edit from anywhere

Right now your Studio only runs when your laptop is on. Deploy it once, free,
and you'll get a URL like `your-name.sanity.studio`.

In Terminal:

```
cd studio
npx sanity deploy
```

Pick a hostname when prompted (e.g. your studio's name). After ~1 minute it
gives you a URL — bookmark it. From now on, you edit content there, in any
browser, on any device.

✅ **End of Phase 4.** The site is on the internet, the CMS is on the
internet, and they talk to each other. You can stop here for the day.

---

## Phase 5 — Make the contact form send emails (~10 min)

Right now the form pretends to send. We'll wire it up via **Resend**.

### 5.1 Sign up for Resend

1. Go to <https://resend.com>. Sign up (GitHub login is fastest).
2. Skip team setup if asked.

### 5.2 Verify your domain

(If you don't have a domain yet, skip to 5.3 — you can use Resend's test
sender for now.)

1. In Resend → **Domains → Add Domain**.
2. Enter your domain (e.g. `yourstudio.dk`).
3. Resend shows DNS records to add (TXT and MX records). Copy them.
4. Log into your domain registrar (the place you bought the domain) and add
   the DNS records exactly as shown.
5. Back in Resend, click **Verify**. May take 5–30 minutes for DNS to update.

### 5.3 Create an API key

1. Resend → **API Keys → Create API Key**.
2. Name: `pww-web`. Permission: Sending access. Domain: yours (or "All
   domains").
3. Copy the key (starts with `re_`). **You only see it once.**

### 5.4 Add the key to Vercel

1. Vercel → your project → **Settings → Environment Variables**.
2. Add three variables:
   ```
   RESEND_API_KEY = re_xxx          (the key you just copied)
   CONTACT_TO_EMAIL = your@email.dk  (where messages should arrive)
   CONTACT_FROM_EMAIL = noreply@yourstudio.dk   (must be on your verified domain)
   ```
3. Click **Save** for each.
4. Trigger a redeploy: Vercel → Deployments → top-right menu on the latest
   deployment → **Redeploy**.

### 5.5 Test the form

Open your live site → Contact → fill out the form → submit. Check your inbox.
Done.

✅ **End of Phase 5.** Contact form delivers email.

---

## Phase 6 — Connect your domain (~15 min)

When you're ready to replace the `vercel.app` placeholder URL with your own
domain.

1. Vercel → your project → **Settings → Domains → Add**.
2. Enter your domain (e.g. `yourstudio.dk`). Click **Add**.
3. Vercel shows DNS records to add at your registrar. Usually two:
   - An A record `@ → 76.76.21.21`
   - A CNAME record `www → cname.vercel-dns.com`
4. Log into your registrar, add those records.
5. Wait 10–60 minutes for DNS to propagate. Vercel will show ✓ when it's live.
6. Update the `PUBLIC_SITE_URL` env var in Vercel to match your domain
   (e.g. `https://yourstudio.dk`) and redeploy once.
7. Add the new URL to Sanity's CORS origins (Phase 2.3 again).

✅ **End of Phase 6.** Your portfolio is live on your own domain.

---

## Day-to-day after launch

**To add or update content:**
1. Open `your-name.sanity.studio` in a browser.
2. Edit. Click Publish. Done. The site updates within a minute.

**To preview an unpublished change:**
- Set the project's **Status** to *Draft* — it disappears from the live site
  but is still saved.

**Backups:**
Sanity stores all your content in their cloud and keeps full version history.
You can roll back any field to any point in time via the Studio.

**Adding a 31st project later:**
Same as Phase 3, step by step. No code changes ever.

---

## Common issues and fixes

**"Command not found: npm"**
Node didn't install correctly. Reinstall from <https://nodejs.org> and reopen Terminal.

**"npm install" shows lots of red errors**
Delete the `node_modules` folder and the file `package-lock.json`, then run
`npm install` again.

**My new project isn't showing on the site**
Check: did you click **Publish** (not just save)? Is the **Status** set to
*Published*? Is the cover image filled in?

**The home page is empty even though I have projects**
Featured projects only. Tick **Featured on home page** for at least one
project.

**Images are slow to load on first visit**
Normal — Sanity is generating optimized sizes the first time each image is
requested. Subsequent visits are fast.

**I broke something / want to start over**
You can't break the live site by editing in the Studio. Worst case: change
**Status** back to *Draft* and the project disappears. The code is in
GitHub — anything you've pushed is recoverable.

---

## Where to ask for help

- **Sanity:** <https://www.sanity.io/help>
- **Vercel:** <https://vercel.com/help>
- **Astro:** <https://docs.astro.build>
- **Resend:** <https://resend.com/docs>

For changes to the design or layout, you'll need a developer (or me) — those
live in the code. Content changes never do.
