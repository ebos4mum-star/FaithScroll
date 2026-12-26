# 06 · Recommended architecture for Phase 2 (pending owner approval)

*Do not start until the owner has reviewed Phase 1 and the device test plan results.*

## Gate before building more
1. Run the device test plan (docs/01) and fill docs/04. Decide per provider: **ship / ship with tap-to-play / drop**.
2. Legal review of docs/02 (commercial use, privacy consent, store policies).
3. Editorial and theological review process for the catalog.

## Decisions the Phase 1 refinement leaves open
- **Provider tiers:** YouTube and TikTok (video) are the only providers with documented control APIs. Recommend Instagram/Facebook as *tap-to-play* or *open on provider*, and treat Reels/photo-slideshow support as unproven until the device guide (`07`) is completed.
- **Notes:** add file import/export (needs `expo-document-picker`/`expo-file-system`, a deliberate dependency decision), FTS5 search, and optional encrypted backup. Cloud sync remains out of scope until the owner approves a backend.

## Recommended direction
- **Keep React Native + Expo (development builds)**, `react-native-webview`, `expo-sqlite`. Move to a **development build** pipeline early; add `react-native-safe-area-context`, a vector icon set and `expo-router` only when navigation grows.
- **Provider priority:** YouTube first (best API, clear policy, verified), TikTok second (documented player + events). Treat Instagram/Facebook as **"open on provider" cards or tap-to-play** unless device tests prove acceptable.
- **Consider `youtube-nocookie.com`** + consent gate to reduce tracking surface.
- **Content as data, not code:** move `locations.ts`/`posts.ts` to versioned JSON bundles (schema in `docs`, validated by the existing catalog tests) shipped in-app and later fetched from **static hosting (CDN/R2/GitHub Pages)** — matching the "static content distribution only" constraint. Include `contentVersion`, per-item `verification.checkedOn`, and a **link-health job** (CI script hitting oEmbed weekly) that flags dead/disabled embeds so the app can retire them via a signed manifest.
- **SQLite:** keep the current tables; add FTS5 for search over heritage/Scripture, a `collections` table, and migrations via `PRAGMA user_version`. Sync of user data should be opt-in and delayed until a community phase.
- **Scripture:** license a translation (or use public-domain ones) and bundle it in SQLite for offline reading, linked from `ScriptureRef`.
- **Community (later):** only after a backend decision; if Supabase is approved, scope to auth + comments/prayer requests with moderation. Keep the "no simulated engagement" rule: counts only from real data.
- **Telemetry:** none by default. If added, privacy-first and opt-in, and never including user identifiers in third-party calls.
- **Quality gates:** add Detox/Maestro smoke tests on a physical-device farm or local device, a CI job for `tsc`, `jest`, and `expo export`, and a performance budget (peak mounted players = 1, PSS growth per pass ≈ 0).
- **Native option if WebView fails:** for YouTube, a native wrapper (e.g., a maintained library around the official Android/iOS player SDKs) can give better lifecycle control; evaluate only if WebView memory/gesture tests fail.

## Open questions for the owner
1. Is a paid/ad-supported model planned? (drives the commercial-terms review)
2. Which provider tiers are acceptable if IG/FB must be tap-to-play?
3. Target age group and regions?
4. Who provides theological review, and what is the creator takedown policy?
5. Which domain should be used as the YouTube `Referer` origin?
