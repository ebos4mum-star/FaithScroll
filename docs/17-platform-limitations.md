# 17 · Web application: what exists, what was tested, what is not verified

One Expo codebase builds iOS, Android and the web. **Nothing is deployed.** No native build, simulator, signing, store or paid service was used. This page separates what is implemented, how it was checked, and what still needs a person, a device or live infrastructure.

## 1. Compatibility assessment (result)

| Area | Finding | Resolution |
|---|---|---|
| Storage | `expo-sqlite` does not bundle for the web here (worker import). | `src/db/driver.web.ts`: SQLite compiled to WebAssembly (`sql.js`), snapshot saved to this browser's IndexedDB (debounced + on page hide). Same `SqlDb` interface, so every repository and store is unchanged. `sql-wasm.wasm` is served from `public/`; no special HTTP headers needed. |
| Embeds | `react-native-webview` has no web implementation. | `src/media/EmbedPlayer.web.tsx`: sandboxed iframe reusing the same provider adapters, with a click-to-load consent card per provider (remembered locally, resettable in Privacy). |
| Notifications | `expo-notifications` local reminders cannot run in a browser without a push server. | Reminder card replaced by a note on web. In-app community notifications are unaffected. |
| Auth tokens | No keychain in a browser. | `webKeyValueStore` (localStorage, memory fallback). Trade-off below. |
| Share / backup | Share sheet and clipboard differ. | `src/web/share.ts` (Web Share API, else copy link); `src/web/download.ts` (file download). |
| Everything else | Pure TypeScript (catalog, signature verification with `@noble/curves`, recommender, Scripture index, trivia, validation). | Unchanged; signed-catalog verification is identical on web. |

## 2. Implemented

- Responsive shell: phone layout (< 900 px) with the bottom bar; wider screens get a side rail and a centred reel column (vertical snap scrolling kept), wider content panels for Discover/Profile.
- Browser history: tabs, posts and Scripture experiences have URLs (`/`, `/discover`, `/prayer`, `/daily`, `/profile`, `/post/<id>`, `/story/<id>`, `/scripture/<ref>`); Back/Forward and direct links work. An open in-app panel is closed before the page leaves.
- Feature parity on the web: Faith Feed (like, comment, save, share, note, heritage, scripture, prayer panels), embedded videos/photos/slideshows, Scripture-to-Experience, heritage and educational explanations, prayers, My Bible Notes, Discover, Five Minutes with God, trivia, Prayer Wall, accounts/profiles, likes/comments/follows, saved content, on-device recommendations, community notifications, light/dark appearance. Private data (notes, reflections, history, recommendation preferences) stays in each browser; nothing is synced.
- PWA: manifest, icons, service worker that precaches the app shell and serves cached signed-catalog files when offline; offline banner.
- Pre-rendered story pages (`/story/<id>/`) with unique title, description, Open Graph tags, canonical URL and crawlable story text; `sitemap.xml`, `robots.txt`. **Only posts with human review sign-offs are public and indexable**; with `--include-dev` samples are generated but `noindex` and labelled "Pending expert review". Withdrawn posts are excluded.
- `_headers` file (CSP, nosniff, referrer policy, permissions policy, HSTS, cache rules) for any static host.
- Build: `npm run web:build [-- --include-dev --origin https://your.domain --out dist-web]`. Browser tests: `npm run test:web`.
- Content dashboard: structured editors (no delimiter text), rights-evidence field, preview using the public story renderer. Still local-only (127.0.0.1) and never part of the web build. The moderator console remains a separate, protected local tool.
- Not included, by design: the entire Bible, a Bible reader, a Bible API, translation selector, native media uploads.

## 3. How it was verified

| Check | Kind | Result at this commit |
|---|---|---|
| `npx tsc --noEmit` | compile | clean |
| `npx jest` | automated: unit/UI (mocked native modules, real sql.js and real Node SQLite where stated) | 492 tests, 35 suites pass |
| Backend `node --test` | real PostgreSQL engine (PGlite) behind a hand-written PostgREST look-alike | 43 pass |
| `npm run test:web` (Playwright, Chromium) | **real browser** against the exported static site: onboarding and IndexedDB persistence, tab URLs and Back/Forward, direct URLs, wide layout, every main area, consent-gated embeds (no provider request before consent), story pages with JavaScript disabled, offline reload through the service worker | 16 of 16 pass in Chromium (adds CSP, embed isolation, SW privacy, clear-data wipe, accessibility/keyboard, responsive sizes); Firefox and WebKit skipped, not installed |
| `node e2e/admin.e2e.mjs` | real browser against the local dashboard (never saves) | pass |
| Android JS export (`expo export --platform android`) | bundles for Hermes; no native build | OK |
| Web export (`expo export --platform web`) | bundles | OK |

## 4. Not verified / platform-specific limits

- **Provider playback is unverified.** The consent card, iframe sandbox and bridge are tested; actual YouTube/TikTok/Instagram/Facebook playback in a browser was not (the sandbox has no access to those hosts for playback). Expect: YouTube works muted-autoplay after consent; browsers may block autoplay with sound (we never bypass this, the viewer taps); TikTok/Instagram/Facebook embeds may show their own login or cookie prompts and give no state events.
- Placeholder referrer domain (`APP_ORIGIN`) is replaced by the page's own origin on the web, but YouTube error 153 behaviour on a real domain is untested.
- **Session tokens in a browser** are readable by script running on this origin. Default is tab-only storage with idle expiry; persistence is opt-in. See `docs/18-web-security-and-native-dependencies.md`. A browser has no equivalent of the iOS Keychain.
- Private data lives in this browser profile only. Clearing site data erases it; export a backup. Private/incognito windows lose it on close. Different browsers or devices do not share notes (by design).
- IndexedDB snapshots are written on a short debounce and on page hide; a browser crash within that window can lose the last few seconds of edits.
- Scheduled daily reminders: native only. Browser push needs a push service and is not built.
- Service-worker offline use covers the app shell, bundled content, and catalog files fetched earlier. Videos, Prayer Wall and live community data need a connection.
- Pre-rendered story pages reflect the content at build time; republish the site after a catalog release. The sandbox stays free of a public domain, so canonical URLs use `https://faithscroll.app` unless `--origin`/`SITE_ORIGIN` is set.
- Only Chromium was run. The e2e suite loops over Chromium, Firefox and WebKit but Firefox and WebKit are **not installed here**, so they print `SKIP` and are not claimed as tested (`E2E_BROWSERS` selects browsers). Tablets and real phone browsers were not run; iOS Safari PWA install and storage eviction need a device.
- The web app talks to the same Supabase backend and signed catalog, which are **not deployed** here; community features on the web have only been exercised against the fake backend and the real-Postgres adapter tests.

## 5. Needs a person, lawyer, device, credentials or infrastructure

- Human expert reviews and sign-offs (CT-01, CT-09), media rights confirmations, counsel for all legal text and age rule, crisis resources list.
- Domain, hosting, HTTPS, deploying `dist-web/`, deploying a Supabase project and applying migrations 0001-0007, catalog signing key custody and public key configuration (`EXPO_PUBLIC_CATALOG_PUBLIC_KEYS`), `EXPO_PUBLIC_*` values.
- A separate origin for any browser moderator console (the current console is local-only; hosting it publicly is not recommended without a new access design).
- Physical-device test passes (docs/07), screen-reader passes, cross-browser passes.
- Native file export and network detection are now implemented with owner-approved dependencies (docs/18); they are tested with mocked native modules and still need a device pass.
- AD-08 and UX-07 are done. Remaining engineering decision: UX-04 (sub-screen state across a palette change).

## 6. Visual design

The frontend was redesigned (docs/19-design-system.md). Screenshots in `design-review/` are Chromium web captures only; native visual verification has not been done.
