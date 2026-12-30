> **Superseded for audit items:** see `docs/15-remediation-checklist.md` for the current status of every audit finding.

# 14 · V1 completion checklist (master)

Legend: ✅ done and covered by automated tests in this repo · 🧪 works locally as a demonstration · 🔌 built and tested against a real Postgres engine but **not deployed** · 🌐 needs an external service, account or decision · ⚖️ unresolved commercial embedding permission · 📱 requires verification on a physical device.

No TestFlight, simulator/emulator, native build, EAS, signing, store preparation, provisioning, deployment or paid service was used in Phases 4–5. Automated checks: `npm test` (Jest, including the real-Postgres backend suite) and `npm run typecheck`.

## 1. Fully implemented (tested here)
- Local-first app: five tabs, Home feed with 8 actions (Like, Comment, Save, Share, Note, Heritage, Scripture, Prayer), My Bible Notes, saved posts/prayers, reflections, viewing history, Discover, Daily Faith, Bible trivia, library export/restore, light/dark appearance, onboarding.
- **Appearance switching no longer resets the feed**: tab, mute and current post live in a session store that survives the shell remount; the feed restores the same post. (Logic tested; scroll restoration on a device is item 6.)
- Faith Feed: related content (`relatedPosts`), **Not interested** (feeds the on-device recommender and hides the post; reset in Settings), **Follow creator** (on-device boost; mirrored to the account when signed in), report flow, comments sheet, safe external links. Embedded video/image/slideshow handling, provider controls, branding and attribution are unchanged.
- Catalog distribution: bundled catalog, versioned manifest, incremental SHA-256-verified atomic sync, tombstones, downgrade/minAppVersion protection, offline fallback, notes and saved references preserved.
- Content dashboard (`npm run admin`) and `npm run catalog:build`: URL detection, attribution, heritage/Scripture/prayer/reflection/trivia editing, draft→review→published→unpublished workflow with validation gates, preview, bulk import (drafts), versioned catalog generation. Smoke-tested end to end in a headless browser.
- Privacy/security: personal data stays on-device by design; input validation, https-only URL handling, client rate limiter, error mapping; the dashboard is localhost-only with token + host checks.
- Voluntary support architecture (inactive): provider interface, tiers, "Support FaithScroll" screen stating it is not active; tests assert no entitlements/paywalls/SDK/credentials.

### Phase 5 additions
- **Scripture-to-Experience** (✅): FaithScroll is a visual Bible-discovery app, **not a Bible reader**. It bundles **no Bible text, no complete Bible database, no Bible API, no translation selector and no Bible tab**. Scripture is *structural metadata only* (66 book names/aliases/chapter counts, a reference parser and an index over the catalog). Users search a book, chapter, verse, person or event (Discover) or tap "Experience this Scripture" in a post's Scripture panel and see related videos, pictures, heritage, historical explanations, prayers and reflections, grouped by chapter, with **direct** connections (the post's own references) clearly separated from **thematic** ones (with the reason shown), plus graceful empty states. Only per-post, owner-supplied quotations that are public-domain (WEB/KJV/ASV) or have recorded permission (≤1200 chars, verses/ranges only) are shown, with attribution. An optional external link ("Read the full chapter", external site) is the only route to a whole chapter.
- **My Bible Notes** now also accept notes on a passage (no post needed); automatic Scripture references, optional media reference, search, filter, export (Markdown/JSON) and restore all work for them; everything stays on the device.
- **Content dashboard**: multi-book/chapter/verse/range Scripture-to-media links (direct vs thematic, thematic needs a note), licensed-passage editor, five claim classes (biblical account, tradition, evidence, **disputed**, spiritual application). The validator requires disputed claims to be hedged and rejects certainty language in them, and rejects "disputed" wording inside evidence claims. Review/publish workflow unchanged.
- **Moderator console** (✅ code, 🔌 not deployed): `npm run admin` → `/moderation`. Report queue, pending review, hidden/removed, audit history, hide/restore/dismiss, warnings, mutes/suspensions (moderators ≤30 days), permanent bans and **author reveal for anonymous requests (admins only, reason ≥10 chars, audited)**; every action needs a reason; anonymous authors never appear in queues. Uses the existing Supabase contracts (migration 0005), anon key + email OTP only (service-role keys are rejected); never reads private notes, reflections or history, which never leave devices.
- **Community completion**: Prayer Wall and comment pagination ("Load more"; migration 0006 `post_comments_page`), loading/empty/error states with Refresh/Try again, in-app **Notifications inbox** (Profile → Notifications, read/unread, mark all read, unread badge, opens the request or post), **community guidelines** (Profile → Community guidelines; accepted once before posting/commenting), report and block flows, confirmed account deletion. No remote push, email service or realtime subscription was added.
- **Final audit** (see §7).

### Web application (✅ tested in Chromium, 🔌 not deployed)
- Same Expo codebase on iOS, Android and the web: sql.js/IndexedDB storage, consent-gated iframe embeds, responsive side-rail layout, browser history and deep links, PWA with offline shell, pre-rendered reviewed-only story pages, security headers file, share links, file backups, browser token storage. Details, test evidence and limits: `docs/17-platform-limitations.md`. Nothing is hosted; `npm run web:build` produces `dist-web/` for any static host.
- Dashboard now has structured editing fields (no delimiter text), rights evidence and a preview that uses the public story renderer.

## 2. Local demonstration only
- Sample Prayer Wall requests (fictional) exist **only** behind an explicit "Show sample requests (fictional)" button, are labelled "Sample · demonstration only", and never carry counts. With no backend configured the Community tab says it is not live. Never presented as real activity.
- Demo comments (labelled) when the community service is not configured.
- Likes by guests are private to the device.

## 3. Backend integrations — built, tested, **not deployed** 🔌
Accounts (optional email code), profiles, public likes, comments/replies, follows (users and creators), public + anonymously-displayed prayer requests, "I prayed for you", encouragement and Scripture responses, answered prayers/testimonies, edit/delete, notifications, reports, blocks (including blocking an anonymous author without revealing them), spam/scam scoring, rate limits, duplicate rejection, mutes/bans, moderation RPCs with audit log, anonymous-author reveal with audit, account deletion. Verified by 23 SQL/integration tests on real Postgres (PGlite) and the TypeScript guard/service tests. Details: `docs/12`.
Moderation is done in the local console (`/moderation`), not in the consumer app, by design. Email delivery, push notifications and realtime updates are **not** wired (in-app inbox is fetched on open/refresh). Migrations 0001–0006 are tested on a real Postgres engine but have not been applied to any hosted project.

## 4. External dependencies / owner decisions 🌐
- Create and configure the Supabase project, auth email sender, moderator rows, env vars (`docs/12`).
- Host `content/dist/` and set `EXPO_PUBLIC_CATALOG_URL` (`docs/13`).
- Privacy policy and store privacy labels must describe the optional account and shared content before release (`docs/11`).
- Payments: legal entity, tax, store agreements, and the IAP/Play Billing/hosted-checkout decision (`src/tipping/index.ts`). Nothing activated; no credentials exist.
- Moderator staffing/process and community guidelines text; crisis-resource wording for self-harm reports.
- Content: more posts/trivia via the dashboard; additional languages (only English ships).

## 5. Unresolved commercial embedding permissions ⚖️
Unchanged by this phase. Embedding is via each provider's official embed/player; commercial use, ads/tips alongside embedded media, and creator permission requirements are not resolved. The dashboard requires an owner confirmation per published entry but cannot establish rights. See `docs/02-embedding-permissions-and-restrictions.md`. **Tipping must not be switched on until this is reviewed.**

## 6. Needs physical-device verification 📱
Everything that touches a WebView or native module: playback of every provider, autoplay/mute/unmute, slideshow swiping, provider controls and branding, feed scroll position after an appearance change, safe-area/notch layout, light/dark contrast, keyboard behaviour in the Prayer Wall and comment composers, SQLite upgrade from an earlier install (schema v3→v4), background catalog sync on a real network, deep-link opening of creator/original URLs. Procedure: `docs/07-physical-device-testing-guide.md`.

## 7. Final audit (Phase 5)
Searched the codebase for TODO/placeholder text, dead buttons, bundled-data shortcuts, raw `Linking.openURL` use, Bible-API/translation code, duplicated systems and privacy leaks.
- Fixed: Notifications previously lived inline in Account (duplicate); now one inbox. Wall/comments loaded only the first page. Posting had no guidelines step. Dashboard moderation page used an ignored `frame-ancestors` meta (now `X-Frame-Options`/CSP headers). Moderator role overreach (bans/reveals) split to admins; reasons enforced by a trigger. Cana's debated site was shown as established evidence; now `disputed`.
- Verified: external links go through `safeExternalUrl` or fixed provider hosts; the only Bible-related outbound link is the optional chapter link; bundled `POSTS` are only first-paint/offline fallbacks and are replaced by `repo.loadPosts()`; `scripts/content.mjs` TODO strings are intentional scaffold markers that the validator rejects.
- Not changeable here: anything needing credentials, hosting or a device (sections 3, 4, 6). **Release preparation and V2 were not started.**

## 8. Final reconciliation (all 70 audit findings; detail per ID in `docs/15`)

No human review, legal approval, physical-device test, real-Supabase test or deployment has been performed, and none is claimed.

### 8.1 Completed engineering (tested here)
38 findings resolved with tests: AD-01, AD-03, AD-05, AD-06, AD-07, **AD-08** (release history and rollback as a new higher signed release), ARC-01..03, **ARC-04** (offline indicator on every platform), CT-02, CT-06, CT-10, PR-01..05, PR-07, PR-10, PR-12, **PR-13** (native file export/restore), PR-14..16, SEC-01..04, SEC-08..10, SEC-12, SEC-14, UX-01, UX-02, **UX-07** (spacing/radius/type tokens), UX-11, UX-12. Also done in the final pass: web security review (docs/18), tab-only web sessions with opt-in persistence, strict per-path CSP, embed sandbox host, service-worker privacy rules, shared-browser wipe, working confirm dialogs on web, parity and publishing-workflow tests, accessibility/responsive browser tests.

### 8.2 Accepted platform limitations / decisions
AD-04, ARC-05, ARC-06, ARC-08, ARC-09, PR-08, PR-09; browser limits in docs/18 §2 (no httpOnly/keychain, unencrypted IndexedDB, storage eviction); no browser push; Firefox/WebKit not installed here so skipped; partial items kept as-is by decision: AD-02, SEC-11, UX-04 (sub-screen state across palette change), UX-06 (screen-reader pass outstanding), UX-09, CT-03, CT-04, CT-05, CT-08.

### 8.3 Human content review (owner arranges)
CT-01 (P0, named reviewer sign-offs for every published entry), CT-09 (pastoral review of prayers/reflections), CT-03/04/05/08 follow-ups, PR-18 (content volume).

### 8.4 Legal approval
PR-11 (privacy, terms, safety text; `LEGAL_APPROVED`), CT-07 (rights, licences, referrer domain), commercial embedding permissions (§5), age rule, crisis resources, store privacy labels.

### 8.5 Infrastructure activation
SEC-07 (real Supabase project and migrations 0001-0007), signing key custody and `EXPO_PUBLIC_CATALOG_PUBLIC_KEYS`, hosting `dist-web/` with `_headers`, domain/HTTPS, catalog hosting, auth email sender, moderator staffing. Nothing is deployed.

### 8.6 Physical-device verification
PR-06 (Android Back), SEC-05/06/13 gates, UX-03 (keyboards), UX-05, UX-08, UX-10, ARC-07, share sheet/file picker (PR-13), airplane mode (ARC-04), provider playback on every provider (**never verified**, native or browser), iOS privacy-manifest review of the new native modules, Safari/Firefox/real phone browsers.

### 8.7 Design refresh
Identity, publication components, Discover collections, Prayer Wall cards, Five Minutes with God and Profile were redesigned (`docs/19`). Verified: type-check, 492 Jest tests, 16 Chromium browser tests, 67 screenshots. **Not verified:** native rendering, provider playback, Firefox/WebKit; no photographs exist in the catalog (original tonal cover art is used).

## Not started (V2, by instruction)
Native media uploads, AI features, creator accounts/monetisation, subscriptions, direct messaging.


## 8.8 Frontend completion pass
Notes, comments, account, notifications, legal/about/guidelines/support restyled on the shared BottomSheet and Publication components; authorized cover-image support (no photographs shipped); dashboard publishing checklist; journey crawl (docs/20). Verified: type-check, 496 Jest tests, 43 backend tests, 16 Chromium browser tests, dashboard e2e, sandboxed-preview harness, Android JS export. **Not verified:** native rendering, real iPhone Safari, provider playback, Firefox/WebKit.
