# Oksana — AI Creative Portfolio

Astro + CloudCannon + Netlify rebuild of the approved portfolio design.
**Visual design is unchanged** — this is a technical conversion only. The CSS
in `src/styles/global.css` is copied byte-for-byte from the approved static
HTML (only one small addition at the bottom, for the new category pages —
see below).

## What changed vs. the single HTML file

- The one HTML file is now an Astro project: reusable components +
  content collections that CloudCannon can edit visually.
- Six new pages exist — one per category (`/work/<category>/`) — so
  "Explore by Category" now links somewhere real instead of `#`.
  These new pages reuse the exact same colors, type, and card/plate
  system as the rest of the site; nothing on the existing sections
  changed.
- Two homepage headings ("Selected Work", "Explore by Category") and
  the final CTA heading ("Have a project in mind?") are now stored as
  CMS text with an embedded line break, instead of a hard-coded `<br>`,
  so they stay editable without breaking the two-line title styling.

## File structure

```
src/
  content/                 ← EVERYTHING EDITABLE LIVES HERE
    projects/*.md           6 example projects (placeholders)
    homepage/homepage.yml    hero text, section headings, services list, CTA
    about/about.yml          About section text + portrait image
    settings/settings.yml    name, title, Instagram/email/Upwork, SEO, footer year
    config.ts                the schema — defines which fields exist (code)

  components/*.astro        page sections (design/markup — not content)
  layouts/BaseLayout.astro  <head>, fonts, global script (design — not content)
  styles/global.css         all CSS, unchanged from the approved design
  pages/
    index.astro              homepage — assembles the sections
    work/[category].astro    generates the 6 category pages automatically
  lib/categories.ts          the fixed list of 6 categories (slug + label)

public/uploads/             where CloudCannon-uploaded images/video land
cloudcannon.config.yml      CMS field labels, dropdowns, image pickers
netlify.toml                build command + publish folder for Netlify
astro.config.mjs, package.json, tsconfig.json
```

## Which files you'll actually edit (via CloudCannon — never directly)

| What you want to change | CloudCannon section | File |
|---|---|---|
| Add/edit/hide a portfolio project | **Projects** | `src/content/projects/*.md` |
| Which projects show in Selected Work, and their order | **Projects** → Show in Selected Work + Display Order | same |
| Hero subtitle, section headings, services list, CTA text | **Homepage** | `src/content/homepage/homepage.yml` |
| Hero showreel video/poster/on-off | **Homepage** | same |
| About text + portrait photo | **About** | `src/content/about/about.yml` |
| Instagram / Email / Upwork links | **Site Settings** | `src/content/settings/settings.yml` |
| SEO title/description, social share image, footer year | **Site Settings** | same |

Note: **Contact section links and Site Settings links are the same
field** — I made Site Settings the single source of truth for Instagram/
Email/Upwork so you only ever update it in one place, and the Contact
section and footer both read from it automatically. You won't see a
separate "Contact" entry in CloudCannon for this reason — go to Site
Settings.

## How Selected Work and category pages work

- Selected Work is a **fixed 6-slot layout** (the asymmetric grid you
  approved). It's filled by whichever projects have **Show in Selected
  Work** switched on, in **Display Order**, up to 6. It looks best with
  exactly 6 — fewer than 6 will leave the later slots empty rather than
  reflowing the grid (reflowing would change the approved composition).
- Every project also automatically appears on its category page
  (`/work/<category>/`) as long as **Published** is on — you never
  edit a category page directly.
- Turning **Published** off hides a project everywhere without
  deleting it.
- **Filter tabs.** The AI Video page has tabs (All · Interior & Real
  Estate · Animation · Commercial & Product) and the Fashion page has
  tabs (All · Photo Campaigns · Video). Pick one in the project's
  **Subcategory** dropdown in CloudCannon. Leaving it empty is
  safe: the project just shows under "All". A tab only appears once at
  least one project uses it. Tab names live in `src/lib/categories.ts`.
  A filtered view can be shared as a link, e.g. `/work/ai-video/#interior`.
- **New projects** start from `.cloudcannon/schemas/project.md`, so every
  field (Subcategory, Videos, Before / After Sliders…) is there from the
  start. Keep that file in sync when adding a new field.

## Video & motion features

All of these are edited in the CMS (`/admin`, or CloudCannon) — no code.

- **Showreel on the homepage.** *Homepage → Hero Showreel → Showreel Clips.*
  Each clip = a project + start second + length + "vertical focus" (which
  part of a vertical video stays visible on wide screens: 0 top, 50 middle,
  100 bottom). Clips play one after another with a "Now playing" link to the
  project, progress bars and a sound button. Leave the list empty to loop
  the single *Video* instead.
- **Live video cards.** Any project with a video plays a short silent loop
  in its card (Selected Work and category pages) — only while the card is
  on screen. *Video Preview Start (seconds)* on a project sets where that
  loop begins. Clicking a video card opens a full-screen player with sound
  and an "Open project" link (Ctrl/Cmd-click still opens the project page).
- **Category previews.** Hovering (or tapping on a phone) an "Explore by
  Category" row shows up to four pieces from that category — videos first,
  then Selected Work projects. Nothing to set up.
- **How it's made** (project pages). Gallery images captioned with
  "Original…" or "…Reference…" are shown as *Original reference → AI result*.
  Extra in-between steps go in *How It's Made — Steps*; *Made With (tools)*
  adds tool tags under the description.
- **Next project** at the bottom of every project page — automatic.
- **How I Work** section on the homepage: *Homepage → How I Work*. Timing
  per step and a note under the steps (e.g. prices) are optional.
- **Custom cursor** (mouse only): Play / View / Open labels over cards.

How video links are handled: Cloudinary links get light versions on the fly
(6-second silent loops for cards, trimmed clips for the showreel, still
frames as posters), and every Cloudinary video is delivered as MP4/H.264 so
it plays in every browser. Uploaded videos can get a light card loop by
adding a file with the same name to `public/uploads/previews/`; otherwise
the full file is used. Visitors with "reduce motion" or data saver turned on
see still images instead of autoplaying video.

Link previews (Telegram, Instagram, etc.) use *Site Settings → Social
Sharing Image* (`/uploads/social/share.jpg`); project pages use their cover.

## Images & video before you upload real content

Each placeholder project points at an image path that doesn't exist yet
(e.g. `/uploads/projects/placeholder-01-cover.jpg`). Until you upload a
real image through CloudCannon, the card gracefully falls back to the
same grain-textured placeholder plate used in the original design — it
won't show a broken image icon.

For video: each project has a `sourceType` of `upload` or `external`.
Use `external` for a YouTube/Vimeo/Cloudinary-hosted link (recommended
for large files — better performance, no repo bloat), or `upload` to
host the file directly through CloudCannon.

## Performance choices made

- Portfolio images use `loading="lazy"` (everything except the hero).
- The hero showreel is the only media that isn't lazy-loaded.
- Videos use a poster image and aren't auto-embedded from external
  platforms unless you enable them — no iframes loading in the background.

## What still needs to be connected manually

I can't create accounts or connect services on your behalf — here's
exactly what's left, in order:

1. **GitHub** — create a new repository and push this project to it
   (`git init`, `git remote add origin ...`, `git push`).
2. **Netlify** — create a Netlify site from that GitHub repo. Build
   command and publish directory are already set via `netlify.toml`
   (`npm run build` → `dist`), so Netlify should detect them
   automatically; just confirm on the site setup screen.
3. **CloudCannon** — connect the same GitHub repo as a new CloudCannon
   site. CloudCannon should auto-detect `cloudcannon.config.yml`. Open
   the CloudCannon dashboard afterward and confirm the four sections
   (Projects, Homepage, About, Site Settings) look right — CMS config
   syntax occasionally needs a small tweak once it's running against a
   real CloudCannon account, since I built this offline against the
   documented schema and couldn't test it live.
4. **Custom domain** (optional) — point your domain at Netlify once
   you're happy with the Netlify-generated preview URL.
5. **Real content** — replace the six placeholder projects with your
   actual work, and swap in the About portrait, hero showreel, and
   contact links, all through CloudCannon.

## About the preview

I don't have the ability to run `npm install` / a live Astro dev server
in this environment (no network access here). Because the visual
design is byte-identical to the approved static HTML, that HTML file
is still an accurate visual preview of the homepage — the six new
category pages use the same design system but weren't part of that
file, so their exact appearance will be visible once this project is
running (locally with `npm install && npm run dev`, or on Netlify's
first deploy).
