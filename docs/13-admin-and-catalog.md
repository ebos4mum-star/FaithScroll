# 13 · Content dashboard and static catalog distribution

## Dashboard (local web app, no hosting)
```bash
npm run admin          # http://127.0.0.1:4173 — local only
npm run catalog:build  # same generator without the UI → content/dist/
```
It edits `content/entries.json` (backups in `content/.backup/`, last 20 kept). The server binds to `127.0.0.1`, rejects other Host headers, and requires a per-run token on every API call; the UI writes user data with `textContent` and a strict CSP. Nothing is uploaded.

What it does
- **Paste a URL** → provider and format detected with the same parsers the player uses (YouTube video/short, TikTok video/photo slideshow, Instagram reel/post/carousel, Facebook video/post). Non-https and unsupported links are refused.
- **Editor** for title, creator attribution + profile link, embed-rights confirmation, existing or new location pack: heritage and historical claims (with account/tradition/evidence basis), detailed story, Scripture references with paraphrases, heritage-connected prayer and prayer anchors, reflection questions, categories, topics, language, and optional Bible trivia.
- **Workflow** `draft → review → published → unpublished` (published is stored as `ready`). Review and publish run the full validation; publishing is refused until every check passes. Unpublish withdraws it.
- **Preview**: platform badge, attribution, heritage/Scripture/prayer as people see them, and the official YouTube embed. TikTok/Instagram/Facebook players need their own scripts, so those are verified on a device, not in the dashboard.
- **Bulk import**: one link per line, CSV (`url,title,creator,profileUrl,pack`) or JSON array → **drafts only**; duplicates and bad links are reported and skipped.
- **Generate catalog** → versioned static files in `content/dist/` (see below). Fail-closed: any validation error blocks it.
Reused infrastructure: `src/content/validate.ts` (same rules the tests enforce), `src/catalog/build.ts`, `src/admin/logic.ts` (pure, covered by `__tests__/admin.test.ts`, including a round trip through the app's real sync).

Trivia authored here must have exactly 4 distinct options and an explanation of 20+ characters, because the app rejects anything else.

## Static catalog
```
manifest.json                         version, minAppVersion, items[{kind,id,hash,path}], removed[], setHash
items/post/<id>.<hash12>.json         immutable, content-addressed
items/trivia/<id>.<hash12>.json
```
- **Bundled initial catalog** ships inside the app and works offline. Downloaded items are layered on top; a tombstone in `removed` hides an item everywhere, including bundled copies.
- **Incremental, verified, atomic** (`src/catalog/sync.ts`): https-only base URL (`EXPO_PUBLIC_CATALOG_URL`), manifest shape and `setHash` check, `minAppVersion` gate, no version downgrade, only changed items fetched, each item's SHA-256 verified, strict re-validation of every remote post/trivia (media re-parsed locally, URLs must be safe https), all-or-nothing SQLite apply. Any failure or offline state keeps what the device already has. Checks are throttled to once per 12 hours and fail silently.
- **Version tracking**: `catalog.version`, `catalog.set_hash`, `catalog.checked_at` in prefs. Schema v4 adds `catalog_items`.
- **Removed/unavailable** content disappears from Home, Discover and Daily Faith; **personal notes and saved references keep their own snapshots** (notes embed a post snapshot), so nothing a person wrote is lost when an item is withdrawn.
- Offline educational text is always available because heritage/Scripture/prayer text is part of each item stored locally.

Publishing a release = upload `content/dist/` to any static host (object storage/CDN) and set `EXPO_PUBLIC_CATALOG_URL` at build time. **Not done**: no hosting was chosen or deployed.

## Scripture relations, claim classes and passages (Phase 5)
- FaithScroll ships **no Bible text**. Each entry may list `scriptureLinks` (book/chapter/verse or range, `direct` or `thematic`; thematic needs a ≥15-char note) so one post can relate to several books, chapters or ranges.
- Optional per-post licensed quotation: translation must be WEB, KJV or ASV (or have recorded permission), ≤1200 chars, verse/range only.
- Claim bases: `account` (what Scripture says), `tradition`, `evidence`, `disputed`, `application`. Disputed claims must be hedged and cannot use certainty words; evidence claims cannot read as disputed.
- Workflow (draft → review → published → unpublished) and validation gates are unchanged.

## Moderator console
`npm run admin`, then open `/moderation` on the printed localhost address. Enter your Supabase project URL and **anon** key (service-role keys are refused), sign in with an email code, and work the report queue, pending review, hidden/removed items and the audit history. Not deployed or run against a live project here.

## Provider rights
Embedding third-party media still depends on each provider's terms and on permission from the creator where required. The dashboard makes the owner tick a confirmation for every published entry; it cannot grant or verify rights. See `docs/02`.
