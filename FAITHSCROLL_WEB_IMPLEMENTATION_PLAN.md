# FaithScroll — Web Implementation Plan

> **Status: implemented (not deployed).** The assessment below led to the implementation recorded in `docs/17-platform-limitations.md`, which lists what was built, how it was tested and what remains. Deviations from this plan: storage uses `sql.js` + IndexedDB (no COOP/COEP headers needed); story pages are pre-rendered by `scripts/build-web.mjs`; the moderator console stays local-only rather than hosted on a separate origin.

(Original assessment follows.)

Status: **assessment and plan. No web code has been written, no hosting created, nothing deployed.** This document is the gate required before any web implementation begins.

Evidence level: statements about this repository were read from the code. Statements about Expo Web, browsers and third-party embed behaviour come from general platform knowledge and are marked **[SPIKE]** where they must be confirmed by a small experiment before commitment. This environment has no browser-based verification of the app and no physical devices.

The content dashboard (`npm run admin`, `admin/`) is a **local owner tool and is not the public web app.** It must never be hosted publicly (it has no user accounts, only a per-run local token).

---

## 1. Recommendation in one paragraph

Build the web app from **the same Expo / React Native codebase using `react-native-web`**, as a static single-page app deployed to inexpensive static hosting, after a **two-week spike** that proves the four risky pieces: (1) the SQLite/storage layer on the web, (2) browser-native embeds, (3) the signed-catalog verifier in a browser, (4) shareable story pages for search/social previews. Keep the data model, catalog format, scripture index, recommender, validators and the Supabase community layer **shared and unchanged**; replace only the four platform adapters (storage, secure token store, embed renderer, share/links). Do not fork the product. Ship web **read-only/discovery first** (watch, discover, scripture-to-experience, daily faith, notes local to the browser), then community features after the Supabase staging pass (audit SEC-07) is done.

## 2. What can be reused unchanged (platform-neutral TypeScript)

| Area | Files | Why it ports |
|---|---|---|
| Domain types, claim classes, scripture index | `src/types.ts`, `src/scripture/*`, `src/content/*` | Pure TypeScript; no native APIs. |
| Catalog format, hashing, **signature verification**, sync algorithm | `src/catalog/*` | `sha256` is hand-rolled; `@noble/curves` is pure JS and runs in browsers. `sync.ts` only needs a `fetchText`. |
| Recommender, view tracker, daily journey, trivia, reminders logic | `src/reco/*`, `src/state/*` (logic parts) | On-device pure functions. Reminders (local notifications) have no web equivalent: hide the setting. |
| Community layer | `src/community/*` (guard, types, `supabase.ts`) | `@supabase/supabase-js` is browser-native. The adapter is already behind a `CommunityService` interface. |
| Moderator console | `admin/moderation.*`, `src/admin/moderation.ts` | Already a browser page that talks to Supabase. It could later be hosted behind its own sign-in, but **should stay a separate deployment from the public app** (see §10). |
| UI kit and screens | `src/ui/*`, `src/screens/*`, `src/feed/*` | React Native components render through `react-native-web`. Most use only `View/Text/Pressable/FlatList/Modal/TextInput`. |

Estimated share of `src/` reusable as-is: roughly 75–85% by lines (not measured; to be counted in the spike).

## 3. What must be replaced behind an interface (platform adapters)

| Concern | Native today | Web approach | Notes |
|---|---|---|---|
| Local database | `expo-sqlite` (`src/db/open.ts`) behind `SqlDb` (`src/db/types.ts`) | **Option A (preferred if the spike passes):** `expo-sqlite` web build (SQLite compiled to WASM, persisted in the browser's origin-private file system). **Option B:** implement `SqlDb` over IndexedDB, or run `sql.js`/`wa-sqlite` ourselves and persist snapshots. | The repository, library, notes and catalog stores are written against `SqlDb` and plain SQL, which is exactly why this swap is feasible. **[SPIKE]** Web SQLite persistence typically needs cross-origin isolation headers (COOP/COEP) in some configurations; static hosts differ in whether you can set them. If headers are a problem, choose Option B (IndexedDB) and keep the SQL layer for tests only. |
| Secure token storage | `expo-secure-store` | The browser has no secure enclave. `supabase-js` keeps its session in `localStorage` by default. Accept that, and compensate with a strict **Content-Security-Policy**, no third-party scripts except the embed providers on dedicated pages, and short session lifetime. `platformKeyValueStore()` already falls back to memory when the native module is missing, so web works without code changes; persistent sign-in on web is a deliberate later choice. | Never put tokens in URLs. |
| Embeds | `react-native-webview` (`src/media/EmbedPlayer.tsx`) | Each provider adapter already produces HTML. On web, render **provider iframes/official embed scripts directly** (YouTube: `youtube-nocookie.com/embed/<id>`; others via their official embed markup). Keep the `PlayerEvent` state machine; feed it from `postMessage` where the provider supports it. | `react-native-webview` has no web implementation. Browsers also enforce autoplay rules (muted autoplay only) similar to mobile. **[SPIKE]** confirm each provider's embed works on a third-party origin and what it requires (Meta/TikTok embed scripts load third-party JS and set cookies). |
| Share / deep links | `Share.share` (URL) | `navigator.share` with fallback to copy-link; real URLs for every story (see §7). | This also resolves audit PR-15. |
| Local reminders | `expo-notifications` | Not offered on web (could use web push later; out of scope). | Hide the control. |
| Backups | `Share.share(json)` | Download a `.json` file / paste box. | Browser can do file download natively, which is better than native today (audit PR-13). |
| Android Back, keyboard avoidance | `BackHandler`, `KeyboardAvoidingView` | Not needed; use browser history for tab and sub-screen state so the browser Back button works. | `src/state/back.ts` is already an abstraction; on web bind it to `history`. |

## 4. Layout: responsive, not a stretched phone

The feed is a full-height vertical pager. On desktop that is wrong. Recommended breakpoints (use `useWindowDimensions`, already used in the app):

- **< 700 px (phone browser):** same layout as the native app, bottom tab bar.
- **700–1100 px (tablet / small laptop):** centred 480 px "reel" column with a left rail for tabs and a right panel hosting the Heritage / Scripture / Prayer sheets (today these are bottom modals).
- **> 1100 px (desktop):** three columns — navigation rail, feed, detail panel; Discover and the Scripture explorer become a two-pane master/detail.

Modals become panels, keyboard handling is native, hover/focus states and visible focus rings are added (audit UX-06 applies equally on web), and `prefers-color-scheme` / `prefers-reduced-motion` are honoured (the theme already supports system appearance).

## 5. Data, accounts and catalogs (one backend for all clients)

- **Accounts and community:** the same Supabase project, tables, RLS and RPCs (`supabase/migrations/0001…0007`). Web uses the same `SupabaseCommunity` adapter. Email one-time code sign-in works in a browser. Important differences: the project's allowed redirect/site URLs and CORS must include the web origin; the anon key is public by design (RLS is the protection, which is why the real-Postgres adversarial tests matter).
- **Catalogs:** the same static, **signed** catalog files and the same verifier. The web app should read the catalog from the same host; bundled sample content is not shipped to the web unless desired. Rollback and expiry rules apply identically.
- **Local-first data:** notes, reflections, history and saved items stay in the browser on that device only. State this plainly in the web privacy text: clearing site data deletes them, and they do **not** sync between phone and browser (cross-device sync is an explicit non-goal for V1; it would require end-to-end encrypted sync and is a V2 conversation).
- **Moderation holds:** `catalog_held()` is already callable by anonymous clients, so web honours holds exactly as mobile does.

## 6. Hosting, cost and operations

| Piece | Option | Expected cost |
|---|---|---|
| Static web app (`expo export --platform web`) | Cloudflare Pages, Netlify, Vercel or GitHub Pages | Free tiers are normally sufficient at small scale; paid tiers only when traffic or build minutes outgrow them. |
| Signed catalog files | Same static host (different path or subdomain) | Free tier. |
| Community backend | The Supabase project already planned | Free tier first; paid plan likely needed for production (backups, no pausing). |
| Domain / TLS | One domain, automatic TLS | Domain registration only. |

No cost in this plan is committed. Hosting any of it is a separate owner decision. Headers needed (set at the host): `Content-Security-Policy`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Content-Type-Options`, `Permissions-Policy`, HSTS, and `frame-ancestors 'none'` for the app itself. The embed providers require a visible origin/referrer, so do not use `no-referrer`.

## 7. Shareable story links, SEO and social previews

The app is a client-rendered SPA by default, which gives poor link previews. Recommended: generate **static, pre-rendered "story pages"** at build time from the catalog and the location packs, e.g. `/story/capernaum`, each with a title, a short original description, structured data, Open Graph / Twitter card tags, creator attribution, and a "Open in FaithScroll" button that loads the SPA at the same route.

- Content rules apply on the public web: pages must carry the same **"pending expert review"** label until a pack's review sign-offs exist (`src/content/review.ts`), must never contain Bible text beyond the licensed `passage` fields, and must credit creators with a link to the original.
- Pages for posts that are **held or withdrawn** (catalog holds, tombstones) must disappear on the next build, and the SPA must check holds at runtime too.
- Share text: title, URL of the story page (not the raw provider URL), and attribution.
- Route scheme proposal: `/story/<packId>`, `/post/<postId>`, `/scripture/<book>/<chapter>[/<verse>]` (the last renders the structural Scripture-to-Experience result: connected posts and an external chapter link, **no Bible text**).

## 8. PWA

Installable web app manifest (name, icons, theme colours already exist for native), a service worker that precaches the app shell and the last signed catalog, runtime-caches nothing from providers, and shows the offline state clearly (audit ARC-04). Update flow: new service worker waits, user taps "Update". Service-worker caching of the catalog must not defeat rollback/expiry checks: verification runs on every load against the cached manifest. Push notifications and background sync are out of scope.

## 9. Privacy and compliance specific to the web

- Browser embeds from YouTube, TikTok, Instagram and Facebook can set cookies and load tracking scripts. In the EU/UK this normally requires **consent before loading** them. Plan a **click-to-load** placeholder per embed (no provider request until the visitor clicks) on web, which also satisfies the privacy posture already chosen for mobile. YouTube uses the privacy-enhanced domain.
- No analytics, no ads, no third-party fonts or scripts on the app origin.
- The legal text in `src/legal/content.ts` is **draft** and needs owner/counsel approval; the public site needs real URLs for Privacy, Terms and contact before launch.
- Terms about creator removal requests apply to the web pages as well.

## 10. Security considerations unique to the web

1. **XSS is the main new risk** because tokens live in browser storage. Strict CSP (no inline scripts except hashed ones), no `dangerouslySetInnerHTML`, all community text rendered as text (already true in React Native), link sanitiser `safeExternalUrl` kept.
2. **Do not host the moderator console on the public app origin.** Keep it a separate origin with its own sign-in, and consider restricting it by network or an extra factor.
3. **Never host the content dashboard.** It is a local owner tool.
4. Signing keys never leave the owner's machine; the web build only embeds the public key.
5. CORS and Supabase redirect URLs must list only the web origin(s).
6. Rate limiting and abuse controls already live in the database (migration 0006/0007), which is the right place for them.

## 11. Phased plan

| Phase | Scope | Exit criteria | Rough effort |
|---|---|---|---|
| **W0 – Spike (recommended first)** | Expo Web build of the current app; swap `SqlDb`; render one YouTube nocookie embed and one TikTok/Instagram embed; run the signature verifier; one pre-rendered story page; measure bundle size. | Written findings per [SPIKE] item above; go / no-go. | ~1–2 weeks |
| **W1 – Read-only web** | Responsive layout, Discover, Scripture-to-Experience, Daily Faith, Heritage/Scripture/Prayer panels, local notes, signed catalog, click-to-load embeds, static story pages, PWA shell, draft legal pages. | Lighthouse-style checks, keyboard and screen-reader pass, no console errors, privacy review. | ~3–5 weeks |
| **W2 – Community on web** | Sign-in, Prayer Wall, comments, reports, blocks, account deletion; staging pass against a real Supabase project (D9). | Real-service integration tests; security headers verified; moderation hold path verified end to end. | ~2–3 weeks |
| **W3 – Growth** | Web push, sharing refinements, SEO tuning, optional cross-device sync (separate decision). | Owner decision. | — |

Effort figures are order-of-magnitude estimates for one engineer, not commitments.

## 12. Risks and open questions

| Risk / question | Impact | Mitigation |
|---|---|---|
| Web SQLite persistence and cross-origin-isolation requirements **[SPIKE]** | Could force an IndexedDB adapter | `SqlDb` seam already exists; budget for Option B. |
| Provider terms for web embedding may differ from mobile (`docs/02`) | Rights/licensing | Same human rights review (`mediaReview.embeddingRightsConfirmed`) applies; no new content ships to web without it. |
| Embed behaviour in iframes (autoplay, sizing, event messages) **[SPIKE]** | UX parity | Spike per provider; fall back to "Open on <provider>". |
| Maintaining one codebase vs diverging layouts | Cost | Keep platform adapters thin, platform-specific files (`*.web.tsx`) only where layouts differ. |
| Legal: cookie consent, UGC liability, age rules | Launch blocker | Counsel review; owner decisions D5/D6. |
| SEO value of pre-rendered pages depends on content quantity (audit PR-18: only 10 packs today) | Low initial traffic | Treat story pages as the sharing mechanism first, SEO second. |

## 13. Decisions needed from the owner before implementation

1. Approve the **W0 spike** (time-boxed, no hosting, no cost).
2. Public domain and who controls it (also needed for the YouTube origin value and privacy-policy URLs).
3. Web launch scope: read-only first (recommended) or with community.
4. Consent model for embeds on web (click-to-load recommended).
5. Whether the web app ships any **bundled sample videos** at all (see D2 / audit CT-01) or only the signed, reviewed catalog.
6. Hosting vendor preference and budget ceiling.

## 14. What this plan deliberately does not do

It does not implement anything, create accounts or hosts, change the native app, alter the admin dashboard, add a Bible reader or Bible text (the no-full-Bible rule applies identically on web), or start release preparation or V2.
