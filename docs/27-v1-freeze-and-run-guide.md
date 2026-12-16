# 27 · V1 scope freeze, and how to run FaithScroll on iOS, Android and web

**Frozen baseline: commit `c95a359`** (branch `claude/beautiful-einstein-hetdn8`). From here the work is functional testing and launch preparation. Only bug fixes found during testing are in scope. Tag the baseline when you are ready: `git tag v1-freeze c95a359`.

## 1 · What is frozen (no new features)
- **Five tabs:** Home (the Reels feed *is* Home), Discover, Prayer, Daily Faith, Profile.
- **Home design** (approved), video duration policy and staff curation features, per-provider media consent (managed in Profile → Settings → Video providers, web), and "Clear data" / "Delete all my data".
- **Content:** the existing sample/draft packs. Unreviewed content stays unpublished.

## 2 · Deliberately deferred (on hold, do not start)
| Item | State |
|---|---|
| Registration, PIN, account recovery, email authentication | On hold; public registration stays disabled |
| Private content repository, GitHub Actions publishing, Cloudflare Access | On hold; what exists is preserved (`.github/workflows/*`, `content-repo/`) |
| YouTube and Instagram playback proof | Deferred. YouTube needs `*.googlevideo.com` reachable; Instagram needs a real public Reel URL. TikTok and Facebook results are in `docs/26-playback-verification.md` |
| Supabase connection (tasks S1/S2), photo slideshow post type (F1) | Not started for V1 |
| Native builds, TestFlight, production deployment, paid services | Not started |

## 3 · Verified vs. not verified
- **Verified by automated tests:** logic, UI rendering in jest, backend rules (43 tests), web in Chromium (e2e), admin dashboard (3 checks). Firefox and WebKit were not available and are not claimed.
- **Built but NOT verified on a device:** everything on iOS and Android — playback, haptics, native "Delete all my data", file export/restore, notifications, safe areas, SQLite persistence. Record results in `docs/00-status-matrix.md`.

## 4 · Prerequisites
Node 20+, `npm install`. A machine with normal internet access (the build sandbox blocks Expo servers). Never commit secrets; Supabase keys and signing keys belong in GitHub Secrets or a local untracked env file, not in the repo (the repo is public until you make it private).

Checks before any run:
```bash
npm run typecheck
npm test
node --experimental-strip-types --test backend-tests/*.test.ts
npx expo-doctor
```

## 5 · Run on web
```bash
npm run web                 # dev server, opens in a browser
npm run web:build           # production static build into dist/ (app + crawlable story pages + service worker)
npm run test:web            # builds with dev samples and runs the Chromium e2e suite (needs Playwright's Chromium)
```
Test on desktop and a phone browser. Embeds ask consent per provider; videos load only after the viewer taps Play. Deploying `dist/` is a later step (see `.github/workflows/deploy-web.yml`, currently on hold).

## 6 · Run on Android (physical device)
A **development build** is required (not Expo Go) because of WebView and SQLite.
1. Phone: enable Developer options and USB debugging; connect by USB.
2. `npx expo run:android --device`  (needs Android Studio SDK), **or** `npx eas-cli build --profile development --platform android` for an installable build (needs an Expo account; ask the owner first).
3. `npm start`, open the installed development build, and scan the QR code.
4. Follow `docs/07-physical-device-testing-guide.md` for the test script.

## 7 · Run on iOS (physical device)
Needs a Mac with Xcode and an Apple developer account for device installs.
1. `npx expo run:ios --device` for a development build, **or** `npx eas-cli build --profile development --platform ios` (internal distribution; the device must be registered).
2. `npm start` and open the build.
3. Bundle id is `app.faithscroll.prototype` (change it before any store submission). TestFlight steps and the privacy manifest are in `docs/09-testflight-readiness.md`. **Do not start TestFlight yet.**

## 8 · Configuration (all optional for the V1 test run)
Public, non-secret values only, set as `EXPO_PUBLIC_*` environment variables at build time: `EXPO_PUBLIC_PREVIEW`, `EXPO_PUBLIC_CATALOG_URL`, `EXPO_PUBLIC_CATALOG_PUBLIC_KEYS`, `EXPO_PUBLIC_CATALOG_ALLOW_UNSIGNED`, `EXPO_PUBLIC_PRIVACY_URL`, `EXPO_PUBLIC_TERMS_URL`, `EXPO_PUBLIC_APPEALS_URL`, `EXPO_PUBLIC_SUPPORT_EMAIL`, and the Supabase URL and anon key (unused while authentication is on hold). Private signing keys and service keys must never be put in `EXPO_PUBLIC_*`.

## 9 · Functional test checklist (what to record on each device)
1. Cold start lands on Home, no intermediate screen; five tabs work.
2. Feed swipes one post at a time; only one player is live; mute works.
3. Consent prompt appears per provider, is remembered after relaunch, and can be revoked in Settings (web).
4. TikTok and Facebook play; note YouTube/Instagram results (deferred items).
5. Heritage, Scripture and Prayer panels open and close; reflections and saved prayers appear in Prayer and Profile.
6. Kill and reopen: feed position, notes and reflections persist.
7. Delete all data (native: Profile → Export & restore; web: Privacy → Clear data) removes history, position, notes, reflections, preferences and consent, and nothing returns on reopening.
8. Offline, dark mode, large text, Reduce Motion, VoiceOver/TalkBack.
9. Record device, OS version, result and any bug in `docs/00-status-matrix.md`.

## 10 · Making bug fixes during testing
Branch from the frozen baseline, keep fixes minimal, run section 4's checks, then `npm run test:web` for anything touching web.

## 11 · Production content isolation (added 2026-12-16)
- **Production builds contain no sample content.** `src/data/posts.ts` loads the sample videos, unreviewed teaching packs, sample trivia, probe URLs and the owner's draft records (`content/entries.json`) from `src/data/devContent.ts` only when `__DEV__` is true (Metro dev server, Jest) or the build sets `EXPO_PUBLIC_DEV_CONTENT=1`. The production bundler folds that condition away, so the module is not in the bundle. The feed fills only from the verified, signed catalog; with nothing published it shows "New stories are on their way".
- **Cannot be enabled by accident.** `scripts/build-web.mjs` sets the flag itself (only with `--include-dev`), ignores a stray value in the environment, and refuses `--include-dev`, `EXPO_PUBLIC_DEV_CONTENT` or `EXPO_PUBLIC_PREVIEW` when `CF_PAGES` or `GITHUB_ACTIONS` is set. Every non-dev build then runs `scripts/verify-production-bundle.mjs`, which scans all output files for sample titles, media URLs, ids and owner notes, key material, source maps, and `entries.json`; on failure the output is deleted and the build fails.
- **Pre-launch not indexable.** Default builds add a `noindex,nofollow` meta tag to every page, an `X-Robots-Tag: noindex, nofollow, noarchive` header for all paths, `Disallow: /` in `robots.txt`, and no sitemap. Build with `--launch` only when you decide to go public.
- Commands: `npm run web:build` (production), `npm run test:prod` (production build + bundle scan + Chromium check), `npm run test:web` (development build + full e2e).
- Still present in production and labelled in the app: the Prayer tab's fictional "Demonstration data" prayer requests. They are not videos or unreviewed teaching content; tell me if you want them removed from production too.
