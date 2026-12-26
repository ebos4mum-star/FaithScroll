# FaithScroll — Full Product Audit (V1)

Baseline: branch `claude/beautiful-einstein-hetdn8`, commit `9df6696` ("Final audit, V1 checklist and docs for Phase 5…").
Scope: audit only. No application code, migration, config or doc under `src/`, `admin/`, `supabase/`, `scripts/`, `docs/`, `app.json` was changed. Nothing was committed or pushed. These five reports are the only new files (untracked).

Companion reports: `FAITHSCROLL_UI_UX_AUDIT.md`, `FAITHSCROLL_CONTENT_ACCURACY_AUDIT.md`, `FAITHSCROLL_ARCHITECTURE_SECURITY_AUDIT.md`, `FAITHSCROLL_V1_REMEDIATION_PLAN.md`.

## 0. How to read this audit

**Priorities**
| Level | Meaning |
|---|---|
| **P0** | Violates an explicit approved requirement or creates a safety/legal/abuse exposure. Fix **before any infrastructure is activated** (several are in SQL migrations that become hard to change once deployed). |
| **P1** | Must be fixed or consciously accepted by the owner before release. |
| **P2** | Should be fixed for a V1 of the intended quality. |
| **P3** | Polish, hygiene, or low-risk debt. |

**Evidence tags** (every finding carries one)
- `[RAN]` — I reproduced it by executing code against the real migrations (PGlite = real Postgres engine) or the real TypeScript. Probe scripts lived in the session scratchpad, not in the repo; the exact SQL is quoted in the findings so it can be re-run.
- `[READ]` — established by reading the code; not executed. Where behaviour is obvious from control flow I say so.
- `[DEVICE]` — cannot be established without a physical iOS/Android device (or visual inspection). I make a code-based prediction and mark it unverified.
- `[LEGAL]` / `[INFRA]` — depends on a legal/licensing decision or on infrastructure that does not exist yet.

**What the green checks mean.** `npx tsc --noEmit` is clean and `npx jest` passes 365 tests in 21 suites; the Postgres suite passes 25. Jest line coverage of `src/` + `App.tsx` is **75.3 %** (branches 61.3 %, functions 54.5 %). Coverage is lowest exactly where users meet the network and the account: `src/community/supabase.ts` **0 %** in Jest (it is exercised only by `backend-tests/` through a hand-written PostgREST look-alike, `backend-tests/shim.ts`), `src/screens/AccountScreen.tsx` **6.9 %**, `ProfileScreen.tsx` 40 %, `CommunityWall.tsx` 51 %, `FeedScreen.tsx` 53 %. The app has **never been run on a device or emulator** (`docs/05-known-limitations.md` §"Not verified"). Passing tests therefore establish internal consistency, not production readiness; several defects below pass every existing test.

## 1. Executive summary

| Area | P0 | P1 | P2 | P3 |
|---|---:|---:|---:|---:|
| Product / functionality (this report, PR-01…18) | 0 | 3 | 13 | 2 |
| Administrative dashboard (this report §6, AD-01…08) | 0 | 0 | 6 | 2 |
| Design & UX (UX report, UX-01…12) | 0 | 2 | 7 | 3 |
| Biblical content (Content report, CT-01…09) | 1 | 1 | 5 | 2 |
| Architecture & security (Arch/Sec report, SEC-01…14, ARC-01…09) | 2 | 5 | 13 | 3 |
| **Total (70 findings)** | **3** | **11** | **44** | **12** |

**Headline findings**
1. **P0 — moderators can read the real author of every anonymous prayer request directly from the table**, bypassing the "admin-only, audited reveal" built in Phase 5 (SEC-01, `[RAN]`).
2. **P0 — the `testimony` field of a prayer request is published to the public wall with no spam/scam scoring and no review** (SEC-02, `[RAN]`). A user can post phone numbers, links and giveaway text publicly.
3. **P0 — all educational text is AI-drafted and has had no theological or scholarly review, and the 14 bundled third-party videos were never watched** (CT-01). Several genuinely disputed archaeological interpretations are filed under "Historical evidence" and the Phase 5 validator cannot catch them (CT-02).
4. **P1 — editor-defined precise Scripture links are silently dropped for every entry that ships inside the app bundle** (PR-01, `[READ]`, obvious from the INSERT and SELECT column lists). Phase 5's headline relationship feature works only through the remote catalog, which does not exist yet.
5. **P1 — moderators can lift admin-imposed bans** (SEC-03, `[RAN]`); internal SECURITY DEFINER helpers (`is_moderator`, `is_blocked_between`, `assert_can_post`, `check_rate`) are callable by anonymous clients (SEC-04, `[RAN]`).
6. **P1 — in light mode every `Banner` is unreadable** (≈1.05 : 1 text contrast), and these banners carry the guest/privacy/"not live" messages (UX-01).
7. **P1 — no Android back-button handling, no keyboard avoidance in any bottom sheet, no in-app privacy policy / terms / support contact / crisis resources** (PR-06, UX-03, PR-11).

**What is genuinely in good shape** (so the owner is not misled by the length of the defect list): the media-player state machine and single-WebView memory policy; SQLite migrations are transactional and user data is isolated from content reseeding; the catalog sync is atomic and integrity-checked; row-level security is enabled on every table with column-level grants; the Prayer Wall view hides anonymous authors from the public; notes/reflections/history are excluded from every network path and from the library backup (verified, §5 of the Arch/Sec report); **no Bible text, Bible database, Bible reader, Bible API, translation selector or Bible tab exists in the repository** (verified, Content report §10).

## 2. Product and functionality audit

Method: read every screen under `src/screens`, `src/feed`, `src/notes`, `src/scripture`, the shell `App.tsx`, followed each button's handler to its target, and cross-checked against `docs/`.

### 2.1 Navigation map (verified by reading `App.tsx`)
Five tabs: Home (FeedScreen, always mounted, `display:none` when inactive), Discover, Prayer, Daily Faith, Profile (all conditionally mounted). Profile hosts 12 menu entries: My Bible Notes, Saved posts, Saved prayers, Personal reflections, Daily Faith history, Viewing history, **Notifications**, **Community guidelines**, Community account, Support FaithScroll, Settings, Export & restore. Cross-tab jumps: `openPost` (→ Home + `jump`), `onExperience` (→ Discover + `experience`), `onOpenPrayerWall` (→ Prayer). There is no Bible tab. Every Profile menu entry resolves to an implemented view; I found **no placeholder screen and no button with an empty handler** (`grep "onPress={() => {}}"` returns nothing; `Support FaithScroll` is an intentional, labelled "not active" screen).

### 2.2 Findings

**PR-01 · P1 · Editor-defined `scriptureLinks` are lost for all bundled entries** `[READ]`
- `src/db/repository.ts:52` — `INSERT INTO posts (...)` lists 15 columns; none holds `scriptureLinks`. `src/db/repository.ts:89-104` (`loadBundledPosts`) rebuilds a `Post` from those columns plus the pack JSON; there is no `scriptureLinks` key. `src/db/schema.ts` `posts` table has no such column.
- Only `src/catalog/sync.ts:46` (`sanitizeLinks`) keeps the field, and only for items downloaded from the remote catalog (stored as JSON bodies in `catalog_items`).
- Owner entries in `content/entries.json` are compiled into the bundle (`src/data/posts.ts` imports it) → `repo.init(POSTS)` → SQLite → `repo.loadPosts()`. The links never come back. Discover, the feed and Daily Faith all use `repo.loadPosts()`, so the "direct vs thematic, multiple books/chapters/verses" relations authored in the dashboard are invisible unless the catalog is served remotely. `__tests__/scripture.test.ts` builds `Post` objects in memory and never goes through SQLite, which is why the suite passes.
- Impact: the Phase 5 relationship editor appears to work (it validates and saves) but has no effect in the shipped app until a remote catalog exists. Fix direction: persist `posts.links_json` (schema v5) or store whole `Post` bodies.

**PR-02 · P2 · Stale "Experience this Scripture" request replays, and tab switches discard state** `[READ]`
- `App.tsx:50` keeps `experience` forever; `App.tsx:97` mounts `<DiscoverScreen initial={experience}>` only while `tab === 'discover'`. `DiscoverScreen`'s effect runs on mount and calls `setPassage(parseRef(initial.reference))`. After the first Experience action, **every later visit to Discover re-opens the same passage**, discarding the user's own search.
- The same conditional mounting discards Discover search text, Prayer composer drafts (`CommunityWall` `body`, `LocalWall` `body`), Daily Faith progress UI state and any open Profile sub-screen whenever another tab is selected. A half-written prayer request is lost by tapping another tab. (Notes in `NoteEditor` are persisted on save only.)

**PR-03 · P2 · A stale `jumpTo` re-scrolls the feed whenever the item list changes** `[READ]`
- `src/feed/FeedScreen.tsx:117-124`: the effect's deps are `[jumpTo, items, size.h]` and `jumpTo` is never cleared by `App.tsx`. After "open post" from Saved/Notes/Discover, any later change of `items` (Not interested, catalog update bumping `prefsVersion`, settings change) scrolls back to the old target.

**PR-04 · P2 · Empty feed shows a spinner forever** `[READ]`
- `FeedScreen.tsx:193` renders the list only when `items.length > 0`; otherwise an `ActivityIndicator` with no text. Dismissing every post with "Not interested", or a catalog that tombstones everything, leaves a permanent spinner (no empty state, no "reset suggestions" action).

**PR-05 · P2 · A failed database open is cached forever, and failures are mostly silent** `[READ]`
- `src/db/open.ts:21` and `:37` cache the promise returned by `getRepository()` / `getStores()`. If it rejects once (corrupt DB, disk full, migration error) every later call returns the same rejected promise until the app is killed.
- 34 call sites use `.catch(() => {})` (`FeedScreen`, `DiscoverScreen`, `ProfileScreen`, `CommunityWall`, `AccountScreen`, `PrayerScreen`, `NotesScreen`, `DailyFaithScreen`, `EmbedPlayer`, …). Only the Feed has a fallback (bundled posts + a developer-facing red line, PR-14). Profile sub-screens (`useLoad` in `ProfileScreen.tsx`) show empty lists with no error and no retry.

**PR-06 · P1 · Android hardware/gesture Back is not handled** `[READ]` + `[DEVICE]`
- No `BackHandler` anywhere (`grep BackHandler src App.tsx` → none). Sub-views in Profile (`Sub` back arrow), the Scripture explorer inside Discover, and Prayer composers use in-screen state, so Android Back exits the app instead of going up one level. `Modal`s do set `onRequestClose` (checked: none missing), so only the non-modal navigation is affected. Needs device confirmation but is deterministic from React Native's default.

**PR-07 · P2 · The Prayer tab is effectively a demonstration until the backend exists** `[INFRA]`
- With no `EXPO_PUBLIC_SUPABASE_*` configured (`src/community/index.ts:8-13`), the tab shows a "not live" banner, a private list, and an opt-in "Show sample requests (fictional)" button (honest labelling, verified). The private list also offers a **"Show as Anonymous" switch** (`PrayerScreen.tsx`, `LocalWall`) that has no meaning for a device-only list, and a redundant "Mine" filter inside "My prayer list".

**PR-08 · P2 · Duplicate systems**
- Two comment systems: `CommentSheet` (local "demo" comments in `demo_comments`) and `RemoteCommentSheet`, chosen at runtime by `community.status` (`FeedScreen.tsx` bottom). Two prayer systems: `LocalPrayerWall`/`prayer_requests` (SQLite) and the community wall, bridged by "save remote request". Two content channels: bundled `content/entries.json` and the remote static catalog (see AD-04). Two notification surfaces were merged in Phase 5 (verified: `AccountScreen` no longer lists them). Each duplicate doubles test and support surface.

**PR-09 · P2 · Guest vs registered inconsistencies** `[READ]`
- Likes: for a guest with the community service on, the heart toggles locally but the public count does not change (`FeedScreen.tsx` `patchState`: engagement is only adjusted when `signedIn`), so the UI shows "liked" with an unchanged count. After signing in, earlier local likes are not reconciled with public likes.
- The community guidelines gate (`GuidelinesGate`) is a purely local flag (`pref community.guidelines`); the server cannot know it was shown (acceptable, but it is not "acceptance" in a legal sense).
- Signed in without a profile handle: posting is blocked with a banner pointing to Profile → Account; the composer buttons are hidden rather than explained inline.

**PR-10 · P2 · Reports about catalog posts cannot be acted on** `[RAN]`
- The feed's "Report" sends `target_type = 'post'` (`SocialSheets.tsx:39`). `mod_set_status` rejects `'post'` with `bad_target` (`0003_moderation.sql:54`). `mod_resolve_report(<post report>, 'hide', …)` returned **success with no effect** in my probe. The moderator console shows no post title/context (`target_body` is null for posts) and offers only dismiss. There is no path from a copyright/misinformation report about an embed to unpublishing it other than the owner editing the catalog manually.

**PR-11 · P1 · Missing legal/safety surfaces required for a UGC app** `[LEGAL]`
- No in-app link to a **privacy policy**, **terms**, **support/contact address** or **age statement** (`grep` for privacy policy/terms/contact/mailto in `src/` finds only the guidelines text). Guidelines promise "Moderation and appeals" (`src/community/guidelines.ts`) but there is no appeal channel in the app or console. Self-harm reports exist as a category, but neither the app nor the server surfaces crisis resources to the author of such a request (the guidelines tell users to contact emergency services; nothing is shown to someone who posts distress). Apple guideline 1.2 expects terms, a filter, reporting, blocking and published contact information.

**PR-12 · P2 · Documentation that no longer matches the implementation** `[READ]`
- `docs/11-brand-assets-and-privacy.md` item 4: "The Prayer Wall is labelled local demonstration data and is not visible to anyone else" — false once the backend is on. Same file, heading: "current files are Expo template placeholders" (icons were redone in Phase 3 — needs visual confirmation).
- `app.json` privacy manifest: `"NSPrivacyCollectedDataTypes": []` — will be wrong when the optional account (email) and user content exist.
- `docs/05-known-limitations.md`: "Likes/saves/comments are single-device demo state" and "emoji used as icons" are stale. `docs/08-phase-2-product.md`: "No backend … no Supabase" (historical, but reads as current). `docs/00-status-matrix.md` header "Test count: 250 (12 suites)" vs 365/21.
- `src/data/locations.ts:4-5` claims scripture is "references plus an original summary, not quotations of any translation", but some verbatim phrases are present (Content report CT-04).

**PR-13 · P2 · Backup/restore is text-only** `[DEVICE]`
- `ProfileScreen.tsx:220` and `NotesScreen.tsx:62` export via `Share.share({message: json})`; restore is paste-in. A large library may exceed Android intent size limits (`TransactionTooLargeException`) or be truncated by the receiving app. Documented limitation, but it is the only data-portability path.

**PR-14 · P3 · Developer artefacts in production UI**
- Settings embeds the playback `ProbeScreen` (`ProfileScreen.tsx:181`, menu text "…developer tools"); `FeedScreen.tsx:252` renders "SQLite unavailable (…); using in-memory catalog." to end users.

**PR-15 · P3 · Sharing and deep links**
- `FeedScreen.tsx:187` shares only the creator's URL; there is no `scheme` in `app.json` and no inbound link handling, so nothing can link back into FaithScroll.

**PR-16 · P2 · Users cannot be reported** — the server accepts `target_type='user'` (`0001_schema.sql:126`) but no UI offers it (`grep "type: 'user'"` in screens → none). Display names and bios (public, unmoderated — SEC-09) therefore have no reporting path.

**PR-17 · P2 · Test coverage is weakest where trust is highest** — see §0. Specifically untested in Jest: `SupabaseCommunity` adapter, `AccountScreen` (sign-in, profile save, delete account), Profile sub-screens, most of `FeedScreen` (jump/restore/engagement effects), `PostPage` actions. UI tests use fakes; none uses a real SQLite file on a device.

**PR-18 · P2 · Catalog volume makes several flagship features mostly empty** — 14 posts, 10 packs, 20 trivia questions, scripture references touching only **12 books** (2 Kings, Acts, Hebrews, Isaiah, John, Joshua, Luke, Mark, Matthew, Micah, Psalm, Revelation). Searching almost any other book/chapter in Scripture-to-Experience yields the (well-written) empty state. `content/entries.json` is empty (`"entries": []`). This is an owner-content dependency, not a code defect, but it determines what a reviewer or user will see.

### 2.3 Missing loading / empty / error states (consolidated)
| Surface | Loading | Empty | Error / retry |
|---|---|---|---|
| Feed | spinner (no text) | **none (PR-04)** | dev text only (PR-14) |
| Discover | n/a (bundled posts) | yes | silent (PR-05) |
| Scripture explorer | n/a | yes | n/a |
| Prayer wall (community) | yes | yes | yes + retry + refresh |
| Comments (remote) | yes | yes | yes + retry + load more |
| Notifications inbox | yes | yes | yes + retry |
| Profile sub-screens (Saved, History, Reflections…) | partial | yes | **none** |
| Account | n/a | yes | inline errors |
| Catalog sync | silent | n/a | silent by design |

## 3. Features that exist in documentation but not (fully) in implementation
- In-app moderation: `docs/14` §3 correctly says moderation is in the local console, not in the consumer app. Consistent.
- "Related historical explanations … for passages with no direct post": implemented as thematic derivation only through shared person/miracle/event; there is no editorial content for chapters with no post (by design, no Bible data).
- Push/email/realtime notifications: correctly documented as absent.
- Tipping: architecture only; `Support FaithScroll` honestly says not active.
- Everything else in `docs/14-v1-completion-checklist.md` §1 exists in code. The checklist's "✅ done and covered by automated tests" label is accurate for logic but overstated for items whose only automated evidence is a fake (see §7).

## 4. Dependency and scope hygiene (summary; detail in Arch/Sec report)
`expo-notifications` (local reminders only; remote disabled in `app.json`), `lucide-react-native` + `react-native-svg` (icons), `react-native-webview`, `expo-sqlite`, `@supabase/supabase-js` (always in the bundle, 4 string hits in the Hermes bytecode, even when no backend is configured). No analytics, ads or AI SDK present. The Android Hermes bundle is 3.1 MB.

## 5. Not audited because it cannot be (restriction-bound)
Real playback on any provider, scroll feel, gesture conflicts, memory/battery, SQLite upgrade from a real previous install, notifications permission flow, VoiceOver/TalkBack, Dynamic Type/large fonts, keyboard behaviour, safe areas/notch, store review behaviour. All listed under `[DEVICE]` in the findings and in the remediation plan's verification matrix.

## 6. Administrative dashboard audit (content publishing and moderation)

Reviewed: `scripts/admin.mjs`, `admin/api.ts`, `admin/app.ts`, `admin/moderation.ts`, `src/admin/logic.ts`, `src/content/validate.ts`, `src/catalog/build.ts`.

**What works (verified by reading and by the existing tests):** paste a URL → platform detection and a draft; bulk import (URL list / CSV / JSON) creates drafts only; draft → review → ready → unpublished state machine with validation gates; "ready" requires `ownerConfirmedEmbedRights`; Scripture links are parsed with `parseRef` and shown with validity colouring; five claim classes with hedging rules; `catalog:build` writes `content/dist/` with the manifest last (atomic); tombstones are permanent; entries file is backed up before each save (20 kept); server binds 127.0.0.1, checks `Host`, and requires a per-run token for `/api/*`.

**Can the owner efficiently do each job?**
| Job | Verdict |
|---|---|
| Add a video or picture | Yes: paste link, platform auto-detected, creator/title fields. Instagram/Facebook/TikTok previews need the real player (not shown in the dashboard). |
| Associate Scripture references | Yes, as text lines `"Mark 1:21-28 \| paraphrase"` and `"Psalms 48 \| thematic \| why"`; validity is shown. But see PR-01 (bundled path drops them) and AD-02. |
| Write educational content | Possible but laborious (AD-01). |
| Review entries | Yes (state machine + checks list). No reviewer identity, comments or sign-off record (single-owner assumption). |
| Publish catalogs | Generates files; **upload and the build-time `EXPO_PUBLIC_CATALOG_URL` are manual** (AD-08). |
| Moderate community activity | Console works for text reports; **no context for post reports, no user search, pull-only** (AD-06, PR-10). |

**AD-01 · P2 · Authoring is delimiter-encoded text.** `admin/app.ts:114-122`: claims as `"basis: text"` per line, trivia as `id | question | A ; B ; C ; D | n | explanation | ref`, Scripture as `ref | summary`, passages as `ref | translation | text`. A new location pack requires ~20 hand-formatted fields (story ≥ ~100 words, heritage, historical context, spiritual meaning, application, topics, characters, miracles, events, prayer anchors, prayer, reflection questions). Errors are caught by the checks list, but this is the slowest part of the workflow and the most error-prone for a non-technical owner.

**AD-02 · P2 · The preview is not the app.** The dashboard preview prints `[basis] text` lines and (YouTube only) an iframe; it does not render the app's own Scripture panel, the Scripture-to-Experience connections (direct vs thematic), the disputed-claim styling, or empty states, so the owner cannot see what users will see before publishing.

**AD-03 · P2 · The 14 bundled sample posts cannot be withdrawn through the dashboard.** `src/content/validate.ts:110` rejects an owner entry whose id equals a bundled post id ("duplicate id"), and `src/admin/logic.ts:147-150` only creates tombstones for owner entries or items from the previous release. If a creator asks for removal of any bundled sample, only an app update can remove it.

**AD-04 · P2 · Two publishing channels with different capabilities.** `ready` entries ship inside the binary (via `src/data/posts.ts`) **and** can be served from the catalog. The bundled path drops `scriptureLinks` (PR-01) and cannot be changed without an app update; the catalog path can. The dashboard does not tell the owner which one a given entry will use.

**AD-05 · P2 · Rights capture is a single checkbox.** `ownerConfirmedEmbedRights` (`validate.ts:119`) is a boolean. There is no field for who gave permission, when, how to contact them, licence/terms version, or a takedown log. For a catalogue of third-party embeds this is the minimum legal record, and it is currently not recorded anywhere.

**AD-06 · P2 · Moderator console gaps.** Post reports show no title or link (PR-10); no lookup of a user by handle; the moderator must re-enter project URL + anon key per browser session (kept in `sessionStorage`); there is no notification that new reports exist (pull-only, acceptable for V1 but the owner must remember to look); no bulk actions; no export of the audit history. The role model itself is good (reasons required, admin-only bans/reveal) but see SEC-01/SEC-03 for holes underneath it.

**AD-07 · P3 · Last-write-wins.** `PUT /api/entries` replaces the whole file (`admin/api.ts` `saveFile`); two open tabs overwrite each other. Mitigated by the 20 timestamped backups.

**AD-08 · P3 · Publishing/rollback ergonomics.** There is no diff view between releases beyond the summary line, no one-click "unpublish all since X", and the catalog host is a build-time constant, so changing hosts requires a new app build.

## 7. V1 scope reconciliation

Legend: **VER** implemented and automatically verified · **UNV** implemented but unverified (no meaningful automated evidence, or only fake-backed evidence) · **PART** partially implemented · **MISS** missing · **INFRA** depends on external infrastructure · **DEV** depends on physical-device testing · **LEGAL** depends on legal/licensing review. Several rows carry two labels; the first is the dominant one.

| # | Requirement (source phase) | Status | Notes / finding refs |
|---|---|---|---|
| 1 | Unified embed player for YouTube, TikTok, Instagram, Facebook (P1) | **UNV + DEV + LEGAL** | State machine and adapters unit-tested (`providers.test.ts`, `playerState.test.ts`, `EmbedPlayer.test.tsx`); never rendered on a device; commercial permission unresolved (`docs/02`); `faithscroll.app` Referer origin is a placeholder (`src/media/common.ts:6`). |
| 2 | Reels-style vertical feed, one active player, pause when off-screen (P1) | **UNV + DEV** | Windowing/paging code present; behaviour unproven; PR-03/PR-04. |
| 3 | Media area maximised, actions below video (P1 refinement) | **VER (layout logic) + DEV** | `layout.test.ts`; immersion limited by provider rules (UX-05). |
| 4 | 10 location packs with depth (P1/P2) | **VER (structure) + LEGAL(review)** | Word-count/anchor tests only; accuracy unreviewed (CT-01). |
| 5 | Note action + My Bible Notes with automatic Scripture refs, search, filter, export, restore (P1/P5) | **VER + DEV** | `notes.test.ts`, `repository.test.ts`; text-only backup (PR-13). |
| 6 | Five-tab shell (P2) | **VER (render) + PART** | State loss across tabs (PR-02); no Android back (PR-06). |
| 7 | Personalisation, Not interested, Follow creator, Related (P2/P4) | **VER (engine) + DEV** | `phase2.test.ts`; follow mirrored to account only with backend (INFRA). |
| 8 | Discover by place/person/Scripture/theme (P2/P5) | **VER** | Works on bundled data; thin coverage (PR-18). |
| 9 | Daily Faith "Five Minutes with God" + local reminders (P2/P3) | **VER (logic) + DEV** | Reminders require permission flow on device. |
| 10 | Bible trivia (P2) | **VER + LEGAL(review)** | 20 questions; accuracy mostly sound, see CT-05. |
| 11 | Light/dark appearance without losing place (P3/P4) | **UNV + DEV** | Position restore unit-tested; Banner unreadable in light mode (UX-01); full remount on scheme change. |
| 12 | Content workflow (CLI + local dashboard) (P3/P4) | **VER (logic) / PART (efficiency)** | AD-01…AD-08. |
| 13 | Static catalog distribution with verified incremental sync (P4) | **VER (logic) + INFRA** | Integrity yes, authenticity no (SEC-06); no host exists. |
| 14 | Optional account (email code), profiles (P4) | **UNV + INFRA** | `SupabaseCommunity` 0 % in Jest; shim-only backend tests (SEC-07). |
| 15 | Prayer Wall: community + anonymous + private list, responses, answered prayers, report/block (P4/P5) | **PART + INFRA** | Anonymous-author leak to moderators (SEC-01); testimony bypass (SEC-02); duplicate systems (PR-08). |
| 16 | Comments/replies with pagination (P4/P5) | **VER (fake) + INFRA** | Paging tested against shim; migration 0006 tested on PGlite. |
| 17 | Notification inbox, read/unread, in-app only (P5) | **VER (fake) + INFRA** | No push/email/realtime by instruction. |
| 18 | Community guidelines before first post (P5) | **VER** | Client flag only (PR-09). |
| 19 | Reporting and blocking incl. anonymous authors (P4/P5) | **PART** | Posts/users not actionable (PR-10, PR-16). |
| 20 | Account deletion (P4/P5) | **UNV + INFRA** | `delete from auth.users` untested on real Supabase; ban evasion (SEC-08). |
| 21 | Moderation: roles, reasons, audit, warnings, suspensions, bans, removal/restoration (P5) | **PART + INFRA** | SEC-01, SEC-02, SEC-03, SEC-04. |
| 22 | Moderator dashboard UI (P5) | **UNV + INFRA** | Playwright smoke of sign-in page only; never run against a live project. |
| 23 | Scripture-to-Experience via catalog + reference index, no Bible text (P5 + correction) | **VER (logic) + PART** | PR-01 (bundled links dropped), PR-02 (stale replay), PR-18 (thin). Constraint "no Bible/reader/API/translation selector/tab" **verified met** (Content report §10). |
| 24 | Licensed per-post passage quotation + attribution (P5) | **VER (validator) + LEGAL** | Public-domain allow-list; no passages are actually authored yet. |
| 25 | Passage notes (P5) | **VER** | `snapshotFromPassage…`, notes UI test. |
| 26 | Dashboard: multi-ref Scripture links; five claim classes; never present disputed as fact (P5) | **PART** | Validator regex gap (CT-02); bundled drops links (PR-01). |
| 27 | Tipping architecture, inactive (P4) | **VER** | No SDK/entitlement/credentials asserted by tests. |
| 28 | Privacy/security: personal data on device; validation; safe links (P4) | **PART** | Strong on notes/history; SEC-04…SEC-13. |
| 29 | Third-party embed privacy disclosure (P3/P4 docs) | **PART + LEGAL** | Documented in `docs/11`; no in-app disclosure; manifest empty (SEC-13). |
| 30 | Master V1 checklist (P4/P5) | **PART** | Accurate in outline; several ✅ rest on fakes (§0); stale sibling docs (PR-12). |
| 31 | No TestFlight / simulators / native builds / deployment / paid services (restriction) | **VER (complied)** | Only an Android JS bundle export was run (Phases 4–5), no native build. |
| 32 | Terms, privacy policy link, support contact, age statement, crisis resources (implicit for UGC) | **MISS + LEGAL** | PR-11. |
| 33 | Accessibility (labels/roles, contrast, touch targets, large text) | **PART + DEV** | 85 a11y props; no screen-reader/large-text verification; UX-02/UX-06. |
| 34 | iOS and Android parity | **UNV + DEV** | One `Platform` use (font); Android back, keyboard, WebView gesture differences unaddressed. |

## 8. What I would tell the owner in one paragraph
The product is broad and unusually well-tested at the logic level, honest about what is fake, and respectful of the "no Bible inside the app" correction. It is **not** ready to have infrastructure switched on: two P0 database defects (anonymous-author exposure to moderators, unscored `testimony` text) should be fixed in the migrations first because they are cheapest to change before deployment; the educational content and the bundled third-party videos need a human review; the Phase 5 Scripture-link feature has a persistence gap that makes it inert for bundled entries; and light-mode banners, Android Back, keyboard handling and the missing legal/support surfaces need attention before any reviewer sees the app. Remediation order and effort are in `FAITHSCROLL_V1_REMEDIATION_PLAN.md`; nothing has been changed pending your approval.
