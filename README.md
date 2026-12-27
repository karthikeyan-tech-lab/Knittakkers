# Knit Takkars 🧶

Our little textile media company — Karthi with Muse.

This is the code of the **Knit Takkars promotional website** (live at https://knittakkers-theta.vercel.app/) and the Muse Space dashboard: the home for our
daily knitted-fabric Instagram series, [@knit_takkars](https://www.instagram.com/knit_takkars/).

## What the dashboard shows

- Followers, following and post count, with progress to our first target: **100 followers**
- Latest posts and all our posts, each linking to Instagram
- Tomorrow's draft list — add post ideas, move them from Idea → Draft ready → Approved → Posted
- Our post formula and content mix

## Our post formula

- 💚 Simple English. Big, clear content letters. Headline normal size.
- 📰 Current and trending news first. Human stories that touch the heart.
- ✍️ Headline + one paragraph, 3–4 lines. Important words in green.
- 🔍 Double-check every news claim. Source at the bottom, always.
- 🚫 No brand name, no ticks, no extra decoration. Content only.
- 😊 Every post must make someone smile, learn, wonder or feel good.

Daily draft around 7 pm IST. Karthi approves first, then only we post.

## Code layout

- `client/src/App.tsx` — the dashboard page (React + Tailwind, mint `#E8FFEF`, navy `#10233C`, green `#079B72`, Roboto)
- `client/src/theme.css` — colours and fonts
- `server/src/actions.ts` — server actions: dashboard data, Instagram refresh, draft ideas
- `server/src/schema.ts` — database tables (snapshot, posts, ideas)
- `drizzle/` — database migrations
- `space.json` — Space name and settings
- `client/src/data.ts` — the dashboard snapshot shown on the standalone site
- `vite.config.ts` / `vercel.json` — standalone build and Vercel deploy settings

## Run / deploy

This repo now builds as a standalone Vite site (no Muse runtime needed):

```bash
bun install
bun run dev     # local
bun run build   # production build into dist/
```

Vercel: import this repo — `vercel.json` already sets the install/build
commands and `dist` output. Every push to `main` redeploys.

## Notes

- The live, refreshable dashboard is our Muse Space: it re-reads
  Instagram through Muse and stores numbers in its own database (not
  committed here). This standalone site shows the latest snapshot in
  `client/src/data.ts` and saves draft ideas in the visitor's browser.
- `server/` and `drizzle/` are the Space's server actions and migrations,
  kept here as the record of how the live dashboard works. They are not
  part of the Vercel build.
- The post images (`logo.webp`, `kpr.jpg`, `trending.jpg`) live in the
  Space and are not in this repo yet — the site uses a 🧶 mark instead.

Started 26 Dec 2026. Small loops, big dreams. 🧶
