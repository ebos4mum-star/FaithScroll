# FaithScroll

*Watch the Bible come alive.* (temporary project name)

A local-first React Native (Expo, TypeScript) prototype that tests **official embedding** of YouTube, TikTok, Instagram and Facebook media in a vertical, Reels-style feed paired with biblical heritage, Scripture and prayer panels. No backend, no uploads, no AI calls, no scraping or downloading.

> **V1 scope is frozen at commit `c95a359`. For running on web, Android and iOS, deferred items and the device test checklist, start with `docs/27-v1-freeze-and-run-guide.md`.** The Run section and layout notes below are from the early prototype and are partly out of date.

> **Status: logic verified, playback NOT device-tested.** Start with `docs/00-status-matrix.md` (implemented / verified / mocked / needs-device) and `docs/07-physical-device-testing-guide.md`.

## Run
```bash
npm install
npm test            # unit, UI and real-Postgres backend tests
npm run typecheck
npx expo run:android   # or run:ios — development build recommended (WebView + SQLite)
```
In the app: **Feed** (15 posts: 10 YouTube, 2 Facebook, 3 TikTok), **Notes** (My Bible Notes), **Probe** (paste any public post URL), 🔇/🔊 mute, 📊 diagnostics. Every post has Like, Comment, Save, Share, **Note**, Heritage, Scripture, Prayer.

## Layout
- `src/media/` provider adapters (`providers/*`), `EmbedPlayer`, state machine, windowing
- `src/data/` ten biblical location packs (`locations.ts` + `depth.ts`) and sample posts (YouTube ×10, Facebook ×2, TikTok ×3) plus technical probe URLs
- `src/notes/` My Bible Notes: snapshot, backup/restore, editor, per-post sheet, notes screen
- `src/db/` SQLite schema, repository, expo-sqlite opener
- `src/feed/`, `src/screens/` UI
- `docs/` reports: compatibility, permissions, architecture, performance, limitations, Phase 2 plan

## Deliverables map
0 status → `docs/00` · 1 prototype → this repo · 2 provider architecture → `docs/03` · 3 catalog → `src/data` · 4 feed → `src/feed` · 5 panels → `src/feed/Sheets.tsx` · 6 compatibility → `docs/01` · 7 permissions → `docs/02` · 8 performance → `docs/04` · 9 limitations → `docs/05` · 10 Phase 2 → `docs/06` · device guide → `docs/07` · Phase 2 product → `docs/08` · TestFlight readiness → `docs/09` · Content workflow → `docs/10` · Brand assets & privacy → `docs/11` · Backend → `docs/12` · Dashboard & catalog → `docs/13` · **V1 checklist → `docs/14`**

## Scripture in FaithScroll
FaithScroll is a visual Bible-discovery app, not a Bible reader. It contains no Bible text database, Bible API, translation selector or Bible tab. Scripture references index the catalog so you can find related videos, pictures, heritage, history and prayers; each post may show an appropriately licensed passage, and an optional link opens the full chapter on an external site. See `docs/14-v1-completion-checklist.md`.
