# FaithScroll — Phase 1 technical prototype

*Watch the Bible come alive.* (temporary project name)

A local-first React Native (Expo, TypeScript) prototype that tests **official embedding** of YouTube, TikTok, Instagram and Facebook media in a vertical, Reels-style feed paired with biblical heritage, Scripture and prayer panels. No backend, no uploads, no AI calls, no scraping or downloading.

> **Status: logic verified, playback NOT device-tested.** See `docs/05-known-limitations.md`.

## Run
```bash
npm install
npm test            # 127 tests
npm run typecheck
npx expo run:android   # or run:ios — development build recommended (WebView + SQLite)
```
In the app: header **🔇/🔊** mute, **Probe** screen to paste any public post URL, **📊** live player diagnostics.

## Layout
- `src/media/` provider adapters (`providers/*`), `EmbedPlayer`, state machine, windowing
- `src/data/` ten biblical location packs + sample posts (YouTube ×10, TikTok ×3) and unverified probe URLs
- `src/db/` SQLite schema, repository, expo-sqlite opener
- `src/feed/`, `src/screens/` UI
- `docs/` reports: compatibility, permissions, architecture, performance, limitations, Phase 2 plan

## Deliverables map
1 prototype → this repo · 2 provider architecture → `docs/03` · 3 catalog → `src/data` · 4 feed → `src/feed` · 5 panels → `src/feed/Sheets.tsx` · 6 compatibility → `docs/01` · 7 permissions → `docs/02` · 8 performance → `docs/04` · 9 limitations → `docs/05` · 10 Phase 2 → `docs/06`
