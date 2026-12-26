# Remediation checklist — evidence for all 70 audit findings

This is the closing record for `FAITHSCROLL_V1_REMEDIATION_PLAN.md`. The original audit reports and plan are preserved unchanged in the baseline commit. **No human content review, legal review, physical-device test or real-Supabase test has been performed, and none is claimed.**

Status key: **R** = Resolved (tested); **G** = Resolved in code; verification gate remains; **P** = Partially resolved; **O** = Open (deferred engineering); **D** = Decision / accepted; **H** = Needs human, legal, device or infrastructure action.

Evidence is in this repository. "Mocked" tests use fakes. `backend-tests/` run the real migrations on a real PostgreSQL engine (PGlite) through a hand-written PostgREST look-alike, so they prove our SQL and adapter agree but not real PostgREST, GoTrue or Supabase default grants.

## Summary (70 findings)

| Status | Count |
|---|---|
| Resolved (tested) | 39 |
| Resolved in code; verification gate remains | 5 |
| Partially resolved | 9 |
| Open (deferred engineering) | 0 |
| Decision / accepted | 7 |
| Needs human, legal, device or infrastructure action | 10 |

Total 70. P0: SEC-01 and SEC-02 are resolved and tested; **CT-01 stays open until human reviewers sign off.**

## Web and remaining-engineering update

After the web work and the final cross-platform pass, AD-08, UX-07, PR-13 and ARC-04 are resolved (with owner-approved `expo-file-system`, `expo-sharing`, `expo-network`). No finding is open as deferred engineering. The master reconciliation, separated into completed engineering, accepted limitations, human review, legal approval, infrastructure activation and physical-device verification, is in `docs/14-v1-completion-checklist.md` §8.

## Findings

| ID | Pri | Status | What was done | Evidence | Remaining gate |
|---|---|---|---|---|---|
| SEC-01 | P0 | R | Migration 0007 removes moderator clauses from `req_own`, `comments_read`, `resp_read`; console reads only via audited definer RPCs. | `backend-tests/hardening.test.ts` SEC-01 (real Postgres/PGlite): moderator and admin base-table reads return only their own rows; queue hides the anonymous author. | Confirm on a real Supabase project (SEC-07). |
| SEC-02 | P0 | R | `guard_content`/`guard_update` score `body` AND `testimony` (insert and edit); `guard_profile` scores display name and bio. | `hardening.test.ts` SEC-02: spam testimony rejected on insert and update; suspicious testimony held and not on the wall; clean text passes. | Same as above. |
| SEC-03 | P1 | R | `mod_lift_restrictions`: admins lift anything; moderators only mutes they created. | `hardening.test.ts` SEC-03: moderator cannot lift an admin ban. | — |
| SEC-04 | P1 | R | Helper functions revoked from public/anon/authenticated; default privileges revoked; explicit allow-list. | `hardening.test.ts` SEC-04: allow-list of anon-executable functions asserted exactly; block-probe returns false for third parties. | Supabase default grants on a real project (SEC-07). |
| SEC-05 | P1 | G | Tokens moved to `expo-secure-store` (chunked); legacy `sb.*` prefs migrated and deleted; memory fallback never persists in clear. | `__tests__/secureStore.test.ts` (fake backend, mocked): chunking, overwrite/remove, corruption, migration. | Physical device: Keychain/Keystore behaviour. |
| SEC-06 | P1 | G | Ed25519-signed manifest, key id, `expiresAt`, rollback and same-version-conflict rejection, fail closed with no configured key; owner signing tooling and `docs/16`. | `__tests__/catalog.signature.test.ts` (real Ed25519 sign and verify), `admin.test.ts` signed `generate`. | Owner generates and holds the key offline (D8); hosting. |
| SEC-07 | P2 | H | Not closable here: needs a throw-away Supabase project and owner approval (D9). Real-Postgres tests were added and are clearly separated from mocks. | Test headers state shim vs real-engine scope. | Staging pass against real Supabase/PostgREST/GoTrue. |
| SEC-08 | P2 | R | `restriction_tombstones`: sha256(lower(email)) kept 1 year for active restrictions; re-registered email inherits ban. | `hardening.test.ts` SEC-08. | Counsel: disclose retention (already in draft privacy text). |
| SEC-09 | P2 | R | Reserved-handle list, profile text scoring, "Report person" on comment authors, user reports resolvable by mute/ban only. | `hardening.test.ts` profile tests; `community.test.ts` user-report test; `account.ui.test.tsx` reserved-handle message. | — |
| SEC-10 | P2 | R | `check_rate` opportunistic prune (2%, rows > 2 days); client cannot call it. | `hardening.test.ts` SEC-10. | Optional scheduled prune on a real project. |
| SEC-11 | P2 | P | Spam/scam scoring now covers testimony and profile text; harassment and self-harm rely on reports, holds and moderators (by design, no classifier). | Covered by SEC-02 tests. | Owner decision on any automated harassment detection. |
| SEC-12 | P2 | R | Engagement counts cached 5 minutes per post; no repeated per-swipe requests. Residual disclosed in the draft privacy text. | FeedScreen change; code review. | Nearby post ids are still sent when the community service is on. |
| SEC-13 | P1 | G | YouTube via `youtube-nocookie.com`, third-party cookies off, incognito WebView; embeds can no longer open the browser; HTTPS-only navigation; onboarding disclosure; privacy manifest data types. | `EmbedPlayer.test.tsx`, `providers.test.ts`, `legal.test.tsx`. | Device: confirm every provider still plays. Legal: consent model. |
| SEC-14 | P2 | R | Young-account rule and spam scoring apply on edits. | `hardening.test.ts` SEC-14. | — |
| PR-01 | P1 | R | Schema v5 `posts.links_json`; `CONTENT_VERSION` bump forces reseed; `loadBundledPosts` restores links. | `repository.test.ts` round-trip (the old code dropped links); v4-to-v5 reseed test. | — |
| PR-02 | P2 | R | Experience request cleared once consumed; Discover, Prayer, Profile stay mounted after first visit. | `shell.test.tsx` retained-search test. | — |
| PR-03 | P2 | R | `jumpTo` consumed after use. | FeedScreen `onJumpConsumed`; code review. | Device feel. |
| PR-04 | P2 | R | Empty-feed state with "Reset my suggestions". | FeedScreen; type-checked. | Add a render test. |
| PR-05 | P2 | R | `db/open` no longer caches rejection; Feed shows a message with retry; every Profile list (`useLoad`) now shows "Couldn't load this list" with Try again instead of an empty list. | `shell.test.tsx` PR-05 (failed read, then retry); `repository.test.ts` downgrade. | — |
| PR-06 | P1 | G | `BackHandler` with a screen back-stack; Home is the exit point. | `shell.test.tsx` Back test (mocked BackHandler). | Device: Android hardware/gesture Back. |
| PR-07 | P2 | R | Anonymity switch removed from the private list. | `PrayerScreen` change. | Redundant "Mine" filter left. |
| PR-08 | P2 | D | Two comment/prayer systems kept: local when no backend, remote when configured. Intentional offline fallback. | This file. | Revisit after backend activation. |
| PR-09 | P2 | D | Decision: a guest's likes are private and never published; guideline acceptance is a local reminder, not legal acceptance (terms text is draft). | `docs/05`. | Counsel on acceptance wording. |
| PR-10 | P2 | R | Post reports become holds via `mod_hold_post`; apps hide held posts; console lists and releases holds; audited. | `hardening.test.ts` PR-10; `community.test.ts` hold workflow through the adapter (real Postgres); `secureStore.test.ts` holds unit tests. | Dashboard `withdraw` for permanent removal. |
| PR-11 | P1 | H | Privacy, Terms, Help & safety (crisis resources), Contact & appeals screens; configuration for URLs and email; draft banner until a human sets `LEGAL_APPROVED`. | `legal.test.tsx`. | Owner and counsel must supply and approve all text, the age rule, contacts and the crisis list. |
| PR-12 | P2 | R | Stale statements corrected in docs/00, 02, 05, 08, 11, 12 and the privacy manifest. | Diff. | Visual icon check (UX-08). |
| PR-13 | P2 | R | Web: backups and note exports download as files. Native: `expo-file-system` writes the export to the app cache and `expo-sharing` opens the share sheet; restore uses a user-chosen file (`File.pickFileAsync`, 10 MB cap). Falls back to text share with a size warning. | `__tests__/nativeFiles.test.ts` (mocked native modules, labelled as such); web e2e opens the export screen. | Physical-device pass of share sheet and file picker (docs/14 §6). |
| PR-14 | P3 | R | Developer tools only in dev builds or after tapping the version five times; developer error text replaced. | Code review. | — |
| PR-15 | P3 | R | Shareable links implemented for the web: `/post/<id>`, `/story/<id>` (pre-rendered, crawlable), `/scripture/<ref>`; Share uses the Web Share API or copies the link. | `webShare.test.ts`, `webRoutes.test.ts`, `webSite.test.ts`; `e2e/web.e2e.mjs` story-page tests. | Needs a real domain (EXPO_PUBLIC / SITE_ORIGIN) and hosting; not deployed. |
| PR-16 | P2 | R | "Report person" button on comment authors. | `community.test.ts` user-report test (server side); code review (UI). | Add a UI test. |
| PR-17 | P2 | P | Added tests: web storage on real sql.js, web routes/site/share, structured dashboard forms, load-error retry, offline hook, token storage; Playwright browser suite (9 tests) and dashboard UI test. FeedScreen effects and PostPage actions still thin on native. | `npm test` (460), `npm run test:web`, `node e2e/admin.e2e.mjs`. | More native UI tests. |
| PR-18 | P2 | H | Owner content growth; not an engineering item. | — | Catalog volume. |
| AD-01 | P2 | R | Dashboard now uses structured fields: claim rows with a type selector, passage rows with live reference validation and optional licensed quotation (translation/licence pickers), connection rows (direct/thematic with required reason), trivia cards with radio-selected correct answer, date pickers for sign-offs, list/chip editors. No delimiter text remains. | `__tests__/adminForm.test.ts`; `e2e/admin.e2e.mjs` drives the real dashboard in Chromium. | — |
| AD-02 | P2 | P | Dashboard preview renders the same story text as the public site (`storyBody`, shared code) inside a script-less sandboxed frame, plus the provider player for YouTube. The native React components themselves are not embedded. | `webSite.test.ts`; `e2e/admin.e2e.mjs` (preview frame). | Visual check on devices for native screens. |
| AD-03 | P2 | R | `withdraw` list in the entries file creates tombstones for bundled sample posts. | `admin.test.ts` AD-03. | — |
| AD-04 | P2 | D | Two channels kept: bundled content and the signed remote catalog; the production catalog requires full review sign-offs. | `docs/16`; `content.test.ts` CT-01. | — |
| AD-05 | P2 | R | `mediaReview.evidence` (free text: where permission or embed terms were checked) is stored with the entry and shown in the dashboard. Not required to publish; counsel can make it required. | `adminForm.test.ts`. | Counsel to decide whether it must be mandatory or an attachment is needed. |
| AD-06 | P2 | R | Console shows post titles, hold/release and the held list; user reports are actionable. | `moderation.test.ts`, `community.test.ts`. | — |
| AD-07 | P3 | R | Revision token; stale saves refused. | `admin.test.ts` AD-07. | — |
| AD-08 | P3 | R | Every written release also saves `content/releases/v<N>.json`. The dashboard "Release history" previews a restore (republished/added/removed) and publishes it as a NEW signed release with a HIGHER version; CLI `npm run catalog:rollback`. Client rollback protection is untouched. | `__tests__/publishing.test.ts` (client at v3 accepts signed v4; replayed older v2 rejected; unsigned refused and entries restored); `e2e/admin.e2e.mjs` (real browser, temp folder, throw-away key). | Owner holds the real signing key (docs/16). |
| UX-01 | P1 | R | `bannerBg` palette token; composed contrast tests in both schemes. | `design.test.ts`. | Visual check on a device. |
| UX-02 | P2 | R | `textFaint` and claim colours meet 4.5:1 on bg, surface and surfaceHi in both schemes. | `design.test.ts`. | `goldDim` borders remain decorative. |
| UX-03 | P1 | G | `SheetFrame` (KeyboardAvoidingView) wraps every bottom-sheet modal. | Type-checked; existing sheet tests pass. | Device: typing on iOS and Android. |
| UX-04 | P2 | P | Tabs retain state; session store keeps tab, mute and feed position across an appearance remount. Sub-screen state (e.g. an open Profile list) is still reset by a palette change. | `shell.test.tsx`. | Decision: accept, or lift theme state above the shell. |
| UX-05 | P2 | H | Device-only behaviour (one WebView, gesture capture, fullscreen). | `docs/07` guide. | Physical-device pass. |
| UX-06 | P2 | P | 44 pt targets; text now scales with system/browser settings up to 1.6x (`maxFontSizeMultiplier`); browser text zoom works. Browser e2e checks page language, named controls, keyboard activation and 200% text. No screen-reader pass yet. | `design.test.ts`; web e2e accessibility test. | VoiceOver/TalkBack and browser screen-reader pass. |
| UX-07 | P3 | R | `space`, `radius` and `type` tokens in `src/theme.ts`; all screens use them; text scales to 1.6x. | `__tests__/design.test.ts` (scales increase; scan finds no raw on-scale literals); visual spot-check at phone and wide sizes. | Device check of large-text layouts (docs/14 §6). |
| UX-08 | P2 | H | Visual judgement of icon/splash and name, domain and bundle id. | — | Owner and device. |
| UX-09 | P3 | R | Shared `Skeleton`, `StateCard` and media-stage cards give loading, empty, error and offline states one pattern across screens (docs/19). | `shell.test.tsx`, `ui.test.tsx`, browser screenshots in `design-review/` (web only). | Device pass. |
| UX-10 | P2 | H | Large text and long content on devices. | — | Device pass. |
| UX-11 | P2 | R | Onboarding states that videos come from third parties. | Code review; `shell.test.tsx` onboarding. | Legal wording. |
| UX-12 | P3 | R | Same as PR-07. | — | — |
| CT-01 | P0 | H | Engineering gate complete: software cannot mark anything reviewed; `ready` entries need named reviewer sign-offs for biblical, historical and theological accuracy and for the media (watched, attribution, embedding rights); the app labels teaching text "Pending expert review". **No human review has occurred and none is claimed.** | `content.test.ts` CT-01 (all bundled posts unreviewed; `ready` blocked without sign-offs). | Qualified human reviewers must review every pack, trivia question and video, and record sign-offs. |
| CT-02 | P1 | R | Capernaum, Jericho, Gethsemane, Bethlehem, Jerusalem (Caiaphas) and Cana claims reclassified and hedged; validator widened; all bundled packs run through `validatePack`. | `content.test.ts` CT-02. | Reviewer to confirm wording. |
| CT-03 | P2 | P | Luke 22:43-44 manuscript note, Galilee "confirm" softened, Jerusalem hedge. Bethlehem sequence and a harmonised-retelling note not changed. | `content.test.ts`. | Reviewer. |
| CT-04 | P2 | P | Verbatim quotes paraphrased; header corrected. The short phrase "not my will, but yours" remains in a prayer and a reflection. | Code review. | Reviewer / licence check. |
| CT-05 | P3 | P | fee-1, bea-1, gal-1 and jor-2 reworded. Volume (20 questions) unchanged. | — | Owner content. |
| CT-06 | P3 | R | One-chapter books handled; "Jude 1:50" and "Obadiah 22" rejected; per-chapter verse counts intentionally not stored. | `scripture.test.ts`. | — |
| CT-07 | P2 | H | Rights, licensing and the placeholder referer domain are legal and owner items; the review gate now records embedding-rights confirmation. | — | Counsel and owner. |
| CT-08 | P2 | P | Bundled and remote posts index identically (PR-01). Coverage still limited by catalog size. | `repository.test.ts`. | Owner content. |
| CT-09 | P2 | H | Prayers and reflections need pastoral review. | — | Reviewer. |
| ARC-01 | P2 | R | Rejected opens are retried; schema downgrade refused. | `repository.test.ts`. | — |
| ARC-02 | P2 | R | Home player is unmounted while Daily Faith (the other WebView) is open. | FeedScreen `suspended`; code review. | Device memory check. |
| ARC-03 | P2 | R | Engagement caching; catalog sync already throttled to 12 hours. | — | — |
| ARC-04 | P2 | R | Offline indicator on every platform: web uses online/offline events; native uses `expo-network` (OS connectivity state only, no probe requests). PWA shell works offline. | `shell.test.tsx` ARC-04 (mocked expo-network); web e2e offline reload. | Device check of airplane-mode behaviour (docs/14 §6). |
| ARC-05 | P3 | D | Accepted for V1. | — | — |
| ARC-06 | P3 | D | Two dependencies added (`expo-secure-store`, `@noble/curves`); the Android JS bundle exports cleanly (Hermes, 3.3 MB). | Android JS export run (no native build). | — |
| ARC-07 | P2 | H | iOS/Android parity needs devices. | — | Device pass. |
| ARC-08 | P2 | D | See PR-08 and AD-04. | — | — |
| ARC-09 | P3 | D | No telemetry added; owner decides whether to add privacy-preserving diagnostics. | — | — |
| CT-10 | — | R | Confirmation (the 71st audit item, not one of the 70 findings): still true that there is no Bible text, database, reader, API or translation selector. New dependencies are `expo-secure-store` and `@noble/curves` only. | `scripture.test.ts`; `package.json`. | — |
