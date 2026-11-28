# nutlog

`https://or4acle.github.io/nutlog/`

This is my log. Sessions, edges, streaks, porn, tags, and clips of me coming.

I built it out of lust. I like knowing the numbers and I like that you can see them. The tags aren't curated. The counters don't flatter me.

Everything here is mine and everything here is public on purpose. Nothing is blurred.

## How it works

nutlog is a static site — no server, no account, no analytics. It's built with Next.js 15 (static export) and deployed to GitHub Pages.

### Data layers

There are two data layers:

1. **Build-time snapshot** (`public/data/snapshot.json`): the public data anyone reads. Contains sessions, tags, media metadata, links, and more. Media entries carry paths under `/media/`, never blobs.
2. **IndexedDB (local)**: live writes on my devices only. Visitors never write. Local records carry blobs and `published: false`.

The repo merges by id: snapshot first, local overrides. If you log something on your device, it stays in your browser — it does not go to me.

### Publishing

Publishing is manual and explicit. In Settings, "publish snapshot" writes the local database to `public/data/snapshot.json` and copies pending media into `public/media/`, stamping `published: true`. A diff is shown first: records added, files and bytes to copy, and the three most explicit titles going out.

Prefers the File System Access API when available; falls back to downloading the JSON and a media zip.

**Warning**: publishing a snapshot means titles, notes, clips, and links are permanently public and in git history. The diff before publish names them.

### Backup

Backup is separate and complete: JSON export (schema-versioned), CSV per table, drag-and-drop import with dry run, dated filename. A persistent warning surfaces past 14 days without a backup. Optional AES-GCM passphrase encryption via WebCrypto.

**Storage risks**: Safari on iOS can evict IndexedDB under pressure. Firefox quotas are tighter than Chrome. Back up regularly. Light mode is the answer for a large library — it stores only a thumbnail and an external URL instead of the full file.

## Deploy

1. Push to `main`
2. GitHub Actions runs: install → lint → typecheck → test → build → upload-pages-artifact → deploy-pages
3. The site deploys to `https://or4acle.github.io/nutlog/`

The `.nojekyll` file in `public/` tells GitHub Pages to serve the static export as-is.

### Settings → Pages → GitHub Actions

In the repository, go to Settings → Pages. Under "Build and deployment", set Source to "GitHub Actions". The workflow handles the rest on every push to `main`.

## Tech stack

- Next.js 15 App Router, static export (`output: 'export'`)
- Tailwind v4 with hand-written CSS variables theme
- Dexie for IndexedDB (local layer only), versioned
- Recharts for 2D charts, Three.js for 3D calendar, D3-force for tag graph
- next-pwa with app-shell cache
- Vitest and Playwright for testing

## Features

Fifteen features, none mocked:

1. Quick log — two-click session logging with undo
2. Edging timer — Web Audio beeps, three profiles, resistance bar, PiP
3. Heatmap — 53×7, five levels, tag/intensity filters, PNG export
4. Streaks — day targets, auto-break, achievements
5. Porn diet — site/studio/category logging, month treemap, top ten
6. Journal — Markdown with preview, frontmatter, search, bulk export
7. Tag graph — D3-force, co-occurrence, clusters, threshold slider
8. Mood — daily logs, scatter plots, Pearson/Spearman, CSV import
9. Wrapped — nine canvas cards, zip download
10. Bar chart race — animated SVG, PNG frames
11. 3D calendar — Three.js cube per day, WebGL fallback
12. Kiosk — fullscreen, no chrome, live ticking
13. ASCII stats — text card with trophy, copy button
14. Gallery — import with dedupe, masonry grid, storage screen
15. Links — chronological list, favicons, loads counter, dead flag

## Design system

- Dark theme only
- One accent color: `#e8564f`
- Flat design, 2px card radius, 4px input/button radius
- CSS transitions only (120ms, ease-out)
- No component library — hand-rolled UI primitives
- English copy, sentence case, no exclamation marks except achievements

## License

MIT