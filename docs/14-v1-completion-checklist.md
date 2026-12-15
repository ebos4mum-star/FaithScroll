# 14 · V1 completion checklist (master)

Legend: ✅ done and covered by automated tests in this repo · 🧪 works locally as a demonstration · 🔌 built and tested against a real Postgres engine but **not deployed** · 🌐 needs an external service, account or decision · ⚖️ unresolved commercial embedding permission · 📱 requires verification on a physical device.

No TestFlight, simulator/emulator, native build, EAS, signing, store preparation, provisioning, deployment or paid service was used in Phase 4. Automated checks: `npm test` (Jest, including the real-Postgres backend suite) and `npm run typecheck`.

## 1. Fully implemented (tested here)
- Local-first app: five tabs, Home feed with 8 actions (Like, Comment, Save, Share, Note, Heritage, Scripture, Prayer), My Bible Notes, saved posts/prayers, reflections, viewing history, Discover, Daily Faith, Bible trivia, library export/restore, light/dark appearance, onboarding.
- **Appearance switching no longer resets the feed**: tab, mute and current post live in a session store that survives the shell remount; the feed restores the same post. (Logic tested; scroll restoration on a device is item 6.)
- Faith Feed: related content (`relatedPosts`), **Not interested** (feeds the on-device recommender and hides the post; reset in Settings), **Follow creator** (on-device boost; mirrored to the account when signed in), report flow, comments sheet, safe external links. Embedded video/image/slideshow handling, provider controls, branding and attribution are unchanged.
- Catalog distribution: bundled catalog, versioned manifest, incremental SHA-256-verified atomic sync, tombstones, downgrade/minAppVersion protection, offline fallback, notes and saved references preserved.
- Content dashboard (`npm run admin`) and `npm run catalog:build`: URL detection, attribution, heritage/Scripture/prayer/reflection/trivia editing, draft→review→published→unpublished workflow with validation gates, preview, bulk import (drafts), versioned catalog generation. Smoke-tested end to end in a headless browser.
- Privacy/security: personal data stays on-device by design; input validation, https-only URL handling, client rate limiter, error mapping; the dashboard is localhost-only with token + host checks.
- Voluntary support architecture (inactive): provider interface, tiers, "Support FaithScroll" screen stating it is not active; tests assert no entitlements/paywalls/SDK/credentials.

## 2. Local demonstration only
- Sample Prayer Wall requests (fictional) exist **only** behind an explicit "Show sample requests (fictional)" button, are labelled "Sample · demonstration only", and never carry counts. With no backend configured the Community tab says it is not live. Never presented as real activity.
- Demo comments (labelled) when the community service is not configured.
- Likes by guests are private to the device.

## 3. Backend integrations — built, tested, **not deployed** 🔌
Accounts (optional email code), profiles, public likes, comments/replies, follows (users and creators), public + anonymously-displayed prayer requests, "I prayed for you", encouragement and Scripture responses, answered prayers/testimonies, edit/delete, notifications, reports, blocks (including blocking an anonymous author without revealing them), spam/scam scoring, rate limits, duplicate rejection, mutes/bans, moderation RPCs with audit log, anonymous-author reveal with audit, account deletion. Verified by 23 SQL/integration tests on real Postgres (PGlite) and the TypeScript guard/service tests. Details: `docs/12`.
Gaps to be honest about: **no moderator screen in the app** (RPCs + `ModerationService` only); prayer-wall pagination uses the service's `limit/before` but the screen loads the first page only; email delivery, push notifications and realtime updates are not wired (notifications are fetched when you open Account).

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

## Not started (V2, by instruction)
Native media uploads, AI features, creator accounts/monetisation, subscriptions, direct messaging.
