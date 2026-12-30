# 00 · Status matrix — what is real, what is tested, what is not

Updated for the Phase 1 refinement. **Nothing has been run on a phone or emulator.** Four evidence levels are used throughout the docs:

| Level | Meaning |
|---|---|
| **Implemented** | Code exists and compiles (`tsc` strict, Hermes bundles for Android + iOS build). |
| **Verified (automated)** | A real automated check exercised the behaviour against real code: real SQL (`node:sqlite`), real provider endpoints, pure logic. |
| **Mocked** | A test exercises our code *around* a mocked WebView / Share / Linking / Alert. Proves our wiring, not the provider or OS. |
| **Needs device** | Cannot be established without a physical phone. See `docs/07-physical-device-testing-guide.md`. |

## Feature status

| Area | Implemented | Verified (automated) | Mocked | Needs device |
|---|:--:|:--:|:--:|:--:|
| Provider adapters (YouTube, TikTok, Instagram, Facebook): URL parsing, embed HTML, message mapping | ✅ | ✅ parsing, HTML contents, message mapping (pure functions) | | Rendering/playing in a real WebView |
| Embed lifecycle: autoplay-on-ready, pause on leave, mute sync, timeout, unavailable card, nav lock-down | ✅ | ✅ state machine | ✅ `EmbedPlayer` with mocked WebView | Everything the provider's JS actually does |
| Official oEmbed checks of sample URLs | ✅ (manual curl, results recorded in catalog) | ✅ YouTube ×11, TikTok ×4 (video), Facebook video ×4, Instagram ×1 — HTTP 200 on 2026-12-15 | | Playback (200 ≠ playable) |
| Reels-style page: media fills area above compact bar; 8 actions (Like, Comment, Save, Share, **Note**, Heritage, Scripture, Prayer) | ✅ | ✅ layout maths (media ≥ 68 % of page height on 4 phone sizes) | ✅ all 8 buttons present and wired | Real look and feel, touch targets, gestures, safe-area insets |
| Vertical paging, windowing (1 live player) | ✅ | ✅ windowing logic | | Paging feel, swipe-vs-WebView conflicts, memory |
| Local demo Like/Save (SQLite) | ✅ | ✅ persistence | | |
| Demo Comments (separate from notes) | ✅ | ✅ (SQL; v1→v2 migration test) | | |
| **My Bible Notes**: create/edit/delete, per-post sheet, note count badge | ✅ | ✅ SQL behaviour incl. reference snapshot, edit keeps references, dates | ✅ UI flows | Keyboard behaviour, sheet ergonomics |
| Notes: search, filter by Scripture / location / topic | ✅ | ✅ (incl. `%` `_` and SQL-injection strings) | ✅ screen | |
| Notes: go back to post; survive removed post/media | ✅ | ✅ (post removed from catalog + reseed → note intact) | ✅ screen shows "no longer in the app" | Scrolling to the right page in a real FlatList |
| Notes: export (JSON backup, readable Markdown) and restore | ✅ | ✅ round-trip, merge rules, hostile-input sanitising | ✅ restore UI | The OS share sheet / where the user saves the file |
| Educational depth: story, heritage, context, meaning, application, prayer, reflection; account/tradition/evidence labels | ✅ | ✅ structure, minimum depth, prayer-anchor linkage, no caption-like text | | **Theological review (human)** |
| SQLite on device (`expo-sqlite`) | ✅ | ✅ same SQL on `node:sqlite` | | `expo-sqlite` on a real device |

## Counts
- 199 automated tests in 8 suites (`npm test`), `npm run typecheck` clean, Android and iOS Hermes bundles compile.
- Tests that use a **mocked WebView**: `EmbedPlayer.test.tsx`, `ui.test.tsx`. Everything else is pure logic or real SQL.

## Not implemented (by instruction or because blocked)
Cloud sync, accounts, Supabase, paid APIs, AI calls, uploads, emulator setup, on-device telemetry, any scraping/downloading/re-hosting.

## Phase 2 additions
See `docs/08-phase-2-product.md` for the full table. Summary: schema v3 + stores, recommender, Discover index, Five Minutes with God, trivia, Prayer Wall (local demo), library export/restore are **implemented and verified by automated tests** (real SQL / pure logic); the five-tab shell and screens are **verified with mocked WebView**; layout feel, keyboard/safe-area behaviour, notification delivery and all embedded playback **need a physical device**. Test count: 226.

## Phase 3 additions
| Area | Implemented | Verified (automated) | Needs device |
|---|:--:|:--:|:--:|
| Light/dark/system appearance, palette contrast (WCAG AA by formula), no emoji in UI (test) | ✅ | ✅ | Look and feel on real screens, OLED/sunlight legibility |
| Lucide icon family via `react-native-svg`; `react-native-safe-area-context` | ✅ | ✅ renders in tests; Hermes bundles for iOS + Android | Rendering, insets on notch/Dynamic Island devices |
| Restyled Scripture / Heritage / Prayer / Note panels | ✅ | ✅ existing flows | Readability, Dynamic Type |
| Local-only notifications config (no `aps-environment`) | ✅ | ✅ `expo prebuild` output inspected | Permission prompt, delivery |
| Owner content workflow (`content/entries.json`, CLI, validator) | ✅ | ✅ 18 tests | Playback of each owner link |
| TestFlight config (privacy manifest, splash, EAS profiles) | ✅ | ✅ prebuild generated | Native build, signing, upload |
Test counts change often; run `npm test` (Jest, including the real-PostgreSQL suite) for current numbers. See docs/15-remediation-checklist.md.

## Phase 4 additions (see `docs/14-v1-completion-checklist.md` for the full master list)
| Area | Implemented | Verified (automated) | Needs device / external |
|---|:--:|:--:|:--:|
| Supabase-compatible schema, RLS, anti-abuse triggers, moderation RPCs (not deployed) | ✅ | ✅ real Postgres (PGlite) via `backend-tests/` | Deploy + email auth (owner) |
| Optional account, Prayer Wall (community + private list), responses, answered prayers, report/block | ✅ UI | ✅ UI tests with a fake service; SQL tests for rules | Live backend; keyboard/layout on device |
| Follow creator, not interested, related, report, public counts, remote comments | ✅ | ✅ | Device layout |
| Appearance switch keeps tab/mute/feed position | ✅ | ✅ session store; remount logic | Scroll restoration on device |
| Static catalog distribution + verified incremental sync (schema v4) | ✅ | ✅ 13 + admin round trip | Hosting + real network |
| Local content dashboard + catalog generator | ✅ | ✅ logic tests + headless-browser smoke test | — |
| Voluntary support (inactive architecture) | ✅ | ✅ no entitlements/SDK/credentials asserted | Payments decision (owner) |

## Phase 5 additions
| Area | Implemented | Verified (automated) | Needs device / external |
|---|:--:|:--:|:--:|
| Scripture-to-Experience (no Bible text/reader/API; optional external chapter link) | ✅ | ✅ parser/index/license tests + UI tests | Device layout |
| Passage notes in My Bible Notes | ✅ | ✅ | — |
| Dashboard Scripture links, licensed passages, 5 claim classes | ✅ | ✅ | — |
| Moderator console + migration 0005 | ✅ | ✅ real Postgres + logic tests | Deploy; live project (owner) |
| Pagination, notification inbox, guidelines gate, retry/refresh (migration 0006) | ✅ | ✅ | Live backend; keyboard on device |
| Final audit | ✅ | see docs/14 §7 | — |
