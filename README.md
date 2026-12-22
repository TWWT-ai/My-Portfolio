# My Portfolio

My personal site — Temuulen Wang, Computer Science at the University of Manchester.

It's a home screen and five pages: who I am, what I've built, demos you can try, where I've worked, and how to reach me. This README describes how it's put together, mostly so I remember my own decisions in six months. It isn't a template and isn't meant to be reused, so there's no setup guide beyond the basics at the bottom.

---

## Built with

| | |
|---|---|
| **Next.js 16** | App Router, React Server Components, Turbopack |
| **React 19** | with the React Compiler enabled |
| **TypeScript** | strict |
| **Tailwind CSS v4** | via PostCSS — layout scaffolding only |
| **Plain CSS** | `globals.css` — everything visual, hand-written |
| **Prisma 7 + PostgreSQL** | Neon, over the `@prisma/adapter-pg` driver adapter |
| **Resend** | transactional email for the resume form |
| **Vercel** | hosting and deploys |

Fonts are Inter (UI) plus Geist and Geist Mono, all self-hosted through `next/font` — no render-blocking request to Google, no layout shift on load.

**Why so little Tailwind.** Tailwind handles the boring structural bits: flex, min-height, spacing on the shell. Everything with a personality — the spotlight, the card hover choreography, the theme swapping, the sprites — is hand-written in `globals.css`, because those are long multi-step animations and utility classes make them unreadable. The split is deliberate rather than accidental.

---

## The pages

**Home** — a headline, a *Try my gesture AI* button into the Lab, *Get my resume*, and links to the other pages as pieces of ice on water, with a pixel penguin that hops to the one you point at. The portrait has two stacked layers, and the top one is masked to a soft circle that follows the mouse, so the pixel-art avatar only shows where you point. The mask is a CSS gradient whose centre is two custom properties. On touch devices, and with reduced motion turned on, tapping the portrait swaps the two instead.

A short splash intro plays each time Home is loaded, and a click skips it.

**About** — one centred column of prose with 16px pixel characters drifting around it. The sprites are inline SVG rather than image files, so they can inherit colour and be animated individually without a sprite sheet.

**Projects** — cards with pixel pictures and topic filters. Pointing at a card repaints the *whole page* in that project's colour or image, by writing CSS custom properties (`--page-bg`, `--page-ink`, `--page-image`) onto `<html>`, so the fixed header and footer change along with it. A click opens the project's story page if it has one, and otherwise unfolds the card. Stories come first, then newest first.

**Project stories** (`/projects/<slug>`) — problem, my role, how it works, what broke, result. Text lives in `src/lib/stories.ts`. Parts only I can write have a `todo`: it shows in `npm run dev` and is left out of the deployed site.

**Lab** — two demos that run entirely in the browser. See below.

**Experience** — jobs, then a row of hackathons.

**Contact** — email, GitHub, LinkedIn, phone, and a lot of deliberate empty space. The local time is live and works out British Summer Time by itself from the IANA database rather than a hard-coded offset, so it doesn't quietly go an hour wrong every October.

Every page shares a fixed header with the same links plus a burger menu. Both read from one array in `src/lib/sections.ts`, so the menu and the home-page strip can't drift out of sync.

---

## Structure

```
src/
  app/
    layout.tsx           root shell — fonts, metadata, header + footer
    page.tsx             home (renders <Hero />)
    about/page.tsx
    projects/page.tsx
    projects/[slug]/     project stories
    lab/page.tsx
    experience/page.tsx
    contact/page.tsx
    globals.css          all the real styling
    api/resume/route.ts  the resume form endpoint
  components/
    hero.tsx             splash, spotlight, headline
    section_floes.tsx    the section links as ice, and the hopping penguin
    penguin_label.tsx    the animated inside of the two home page buttons
    nav_bar.tsx          fixed header + burger menu
    footer.tsx
    project_grid.tsx     filterable project cards
    pixel_art.tsx        the pictures on the cards
    gesture_demo.tsx     Lab: camera, overlay, results
    while_playground.tsx Lab: editor and stepper
    owner_note.tsx       reminders shown only in development
    pixel_sprites.tsx    floating inline SVG sprites
    local_time.tsx       live clock with DST handling
    resume_modal.tsx     the "Get my resume" dialog
  lib/
    sections.ts          the nav links
    projects.ts          project entries
    stories.ts           project story text
    experience.ts        jobs
    hackathons.ts
    while_lang.ts        lexer, parser and step recorder
    page_theme.ts        the page repaint
    timezone.ts          IANA offset + abbreviation lookup
    resume_request.ts    form validation, shared client + server
    prisma.ts            database client
prisma/schema.prisma     database schema
public/                  avatar, artwork, resume PDF
  models/                the gesture network (28 MB)
  lab/                   its worker and sample picture
  ort/                   ONNX runtime, copied on install, not in git
```

Almost everything is a Server Component. The client parts are the ones that need the visitor: the hero, the menu, the page transition, the project cards, the two Lab demos and the clock.

**On the database.** There's a full Prisma schema — projects, tags, skills, experience, messages, page views — but the site doesn't read from it yet. The pages render from typed arrays in `src/lib/`, and the only thing touching Postgres is the resume endpoint, which saves a row per enquiry. That's on purpose: the pages used to query Prisma at build time, and a database timeout would fail the entire deploy, which is a silly way to lose a static page about myself. The schema is where this is going; the arrays are where it is.

---

## The Lab

**Gesture demo.** The network is my RGB-D gesture model, exported to ONNX and stored as 8-bit weights. It runs with `onnxruntime-web` in a Web Worker, so the page stays smooth, and no video leaves the device. Webcams have no depth sensor, so the depth channel is a fixed 0.35. On 375 unseen test pictures that names 68% correctly, against about 80% on the same pictures with real depth.

Using several CPU cores needs the two `Cross-Origin-*` headers in `next.config.ts`. Only `/lab?camera=on` sends them, so *Use my camera* reloads the page at that address first. Sending them on every page breaks Lighthouse (`NO_NAVSTART`). To ship a new model, give the file a new name, because browsers cache it for a year.

**While playground.** `while_lang.ts` is a TypeScript port of my Python interpreter for the While language.

---

## The resume form

Clicking *Get my resume* opens a dialog asking for name or company, position, email, and whether they'd like an interview. Submitting it does four things:

1. **Validates.** The same function runs in the browser for instant feedback and again on the server, because anyone can POST straight to the endpoint. It checks the email shape, rejects disposable inboxes and no-reply addresses, and filters spam and abuse on word boundaries — so *Scunthorpe* and *analysis* survive, which is the classic way these filters embarrass themselves. There's also a hidden honeypot field that bots fill in and people never see.
2. **Saves** the enquiry to the database.
3. **Emails me** the details, with reply-to set to them, so hitting reply in Gmail goes to the right place.
4. **Starts the PDF downloading** in the browser.

Step 4 is the one that matters. The download is the delivery path, not the email — it's immediate, it works for any address, and it doesn't depend on anything else staying up. Every other step is best-effort: a dead database or an email outage degrades what *I* get, never what the visitor gets. Once validation passes, they always end up with the file.

Emailing a copy to the requester is currently switched off. Resend's shared sender can only deliver to my own address until I verify a domain, so that send could never succeed and there's no point pretending otherwise. It re-enables itself once `RESUME_FROM` points at a verified domain — the code derives that rather than reading a flag I'd forget to flip.

There's also a `GET /api/resume` self-test that reports whether the API key is loaded, whether Resend accepts it, and what happens on a real send. It returns 404 in production.

---

## Running it

```bash
npm install
npm run dev
```

Environment variables live in `.env`, which is gitignored: `DATABASE_URL` and `RESEND_API_KEY`, plus optional `RESUME_TO`, `RESUME_FROM` and `RESUME_URL` — those three fall back to sensible defaults if left blank.

---

## Still to do

- Point the projects and experience pages at the database instead of the arrays
- Verify a domain so resume emails can reach people who aren't me
- Real content for a couple of the project entries
- Analytics — the `PageView` model exists but nothing writes to it yet

---

Built by Temuulen Wang. Not open for reuse, but happy to talk about any of it.