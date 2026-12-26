# FaithScroll — Architecture, Performance, Backend and Security Audit

Baseline: commit `9df6696`. Audit only; no code, migration or config was changed and nothing was deployed.

**Method.** Read every migration (`supabase/migrations/0001…0006`), the community service contract and adapter (`src/community/*`), the SQLite layer (`src/db/*`), catalog sync (`src/catalog/*`), the media player (`src/media/*`), the dashboard server (`scripts/admin.mjs`, `admin/*`) and `app.json`. Where a database behaviour was in doubt I **ran the real migration files in PGlite** (a WebAssembly build of actual Postgres, the same harness the repo's tests use, `backend-tests/pg.ts`) as `anon`, as an authenticated user, as a moderator and as an admin, and quote the SQL below so you can reproduce it. Probe scripts were kept in the session scratchpad, not the repo.

**What this cannot show.** The harness has Supabase-*like* roles and an `auth.uid()` stub; it is not Supabase. PostgREST, GoTrue (email OTP), Supabase's default function grants and the ownership of `auth.users` were **not** exercised (SEC-07). Everything about devices, memory and battery is `[DEVICE]`.

Evidence tags: `[RAN]` executed, `[READ]` read from code, `[DEVICE]`, `[INFRA]`, `[LEGAL]`.

---

## Part A — Backend and security

### A.1 Confirmed strengths (so they are not "fixed" by accident)
- RLS is enabled on all 14 base tables (`0002_security.sql:221-234`); clients get column-level grants only (`:285-295`); `rate_events`, `user_restrictions`, `mod_actions` have no client policy.
- `prayer_wall` view hides `author_id/handle/display` when `anonymous` and filters hidden/removed/blocked (`0002:~300-309`) `[RAN: anon sees no author for an anonymous request]`.
- All `mod_*` RPCs are revoked from `public/anon` and granted to `authenticated`, and each begins with `assert_moderator()`/`assert_admin()` (`0003:121-125`, `0005:134-136`). Anonymous callers could not execute any `mod_*` function `[RAN: none in the anon-executable list]`.
- A trigger requires a reason (≥ 3 chars) for every `mod_actions` row except dismissals (`0005`), `mod_reveal_author` requires ≥ 10 chars and is admin-only and audited `[RAN]`; permanent bans and `ban_user` via `mod_resolve_report` are admin-only (`[RAN: moderator → "forbidden"]`).
- Authors cannot change `author_id`, `created_at`, `moderation_status` (`guard_update`), and cannot edit hidden/removed content.
- Rate limits, duplicate rejection, spam scoring (`content_risk`) and young-account review exist for *insert*; mirrored client-side by shared test vectors.
- Notifications are written only by triggers; actor is `null` for anything anonymous (`0002:~150-190`).
- `delete_my_account()` removes the person's shared rows, notifications, follows, likes, prayers, blocks and rate events, detaches filed reports, and deletes the auth user (`0002:347-363`).

### A.2 Findings

#### SEC-01 · P0 · A moderator can read the true author of every anonymous prayer request straight from the table `[RAN]`
`0002:257` `create policy req_own on prayer_requests for select to authenticated using (author_id = auth.uid() or public.is_moderator(auth.uid()))`, with `0002:290` `grant select … on public.prayer_requests to authenticated` (table-level, all columns). Phase 5 hid `target_author` for anonymous requests in `mod_queue`/`mod_pending`/`mod_hidden` and made `mod_reveal_author` admin-only with a mandatory, audited reason — but the table itself remains readable by any moderator through PostgREST (`GET /rest/v1/prayer_requests?select=author_id,anonymous`).
Reproduction (PGlite, real migrations):
```sql
-- as writer
insert into prayer_requests(author_id,category,body,anonymous) values (:writer,'Healing','Please pray for my family today',true);
-- as a user whose role is 'moderator' (not admin)
select author_id, anonymous from prayer_requests;
-- => [{"author_id":"<writer uuid>","anonymous":true}]
```
Impact: defeats the approved requirement "restricted access to anonymous request authors"; the audit log never records a reveal that happened this way. Fix direction: drop the `or is_moderator(...)` clause from `req_own` (moderators already act through definer RPCs), or move anonymous mapping to a column-restricted view; add a test that a moderator `select author_id` returns only own rows.

#### SEC-02 · P0 · Public `testimony` text bypasses spam/scam scoring and review `[RAN]`
`guard_update` (`0002:~83-95`) re-scores only `NEW.body`; `guard_content` (insert) also scores only `body`. `testimony` is writable by the author (`0002:290` column grant includes `testimony`, `status`) and is published by the `prayer_wall` view. Reproduction:
```sql
-- as the author of a visible request
update prayer_requests set status='answered',
  testimony='GIVEAWAY! WhatsApp +1 555 123 4567 click the link https://scam.example https://x.example bitcoin'
 where id = :rid returning moderation_status;      -- => 'visible'
-- as anon
select testimony, status from prayer_wall;          -- => the spam text, publicly visible
```
No rate limit applies to this path other than the 30/h edit limit (which also only fires on `body` changes). Same weakness for any field other than `body`. Fix direction: score `testimony` (and `category` is enum-like) in the guard; treat edits to published text with risk ≥ 2 as `pending_review`; apply the young-account rule to edits.

#### SEC-03 · P1 · Any moderator can lift an admin-imposed ban or mute `[RAN]`
`mod_lift_restrictions` (`0003:71-77`) is only `assert_moderator()` and deletes **all** of a user's restrictions; `0005` did not redefine it. Probe: admin `mod_restrict_user(:u,'banned',null,'…')` succeeded; moderator `mod_lift_restrictions(:u,'…')` succeeded; `user_restrictions` was empty afterwards. This silently undoes the Phase 5 role separation. Fix direction: only admins lift bans; moderators lift only restrictions they created.

#### SEC-04 · P1 · Internal SECURITY DEFINER helpers are executable by anonymous clients `[RAN]`
Postgres grants `EXECUTE` to `PUBLIC` on new functions unless revoked; the migrations revoke it for `notify`, `mod_*`, `is_admin`, `assert_admin`, `block_request_author(anon)` but not for the helpers. In the real migrations, `has_function_privilege('anon', …)` is **true** for: `is_moderator(uid)`, `is_blocked_between(a,b)`, `assert_can_post(uid)`, `check_rate(action,max,window)`, `delete_my_account()` (raises without a session), `content_risk`, and several trigger functions. Probes as `anon`:
```sql
select is_moderator(:moderator_uuid);        -- => true   (enumerate moderators/admins from public profile ids)
select is_blocked_between(:a,:b);            -- => false  (probe who has blocked whom)
select assert_can_post(:banned_uuid);        -- => ok / raises 'restricted' (probe who is muted/banned)
-- as any authenticated user:
select check_rate('junk', 100000, interval '1 year');   -- inserts a rate_events row each call (SEC-10)
```
Profiles (ids) are publicly selectable, so this enables mapping the moderation team and block/restriction relationships. Fix direction: `revoke execute … from public, anon, authenticated` on every helper not meant for clients; keep only the intended RPC list granted explicitly; add a test that enumerates `has_function_privilege('anon', …)` against an allow-list.

#### SEC-05 · P1 · The login session (refresh token) is stored in plaintext SQLite `[READ]`
`src/community/index.ts:31` hands `supabase-js` a storage adapter backed by `repo.setPref('sb.' + k, v)` (`src/community/context.tsx:41`), i.e. the `prefs` table of `faithscroll.db`. There is no `expo-secure-store`/Keychain/Keystore dependency. The token is readable from a device backup or a rooted/jailbroken device, and survives in the same file as the user's notes. (The library export excludes `prefs`: verified in `src/library/backup.ts`.) Fix direction: store the session in the OS secure store; clear on sign-out and account deletion.

#### SEC-06 · P1 · Catalog updates are integrity-checked but not authenticated `[READ]`
`src/catalog/sync.ts:58-123`: every item's SHA-256 is compared with the manifest, and the manifest has a `setHash` — but manifest and items come from the same origin, so whoever can write to the static host (or a bucket mis-permission, or a compromised CDN account) can publish arbitrary posts (arbitrary embed URLs through `parseMediaUrl`, arbitrary educational text that passes `validatePack`, creator profile links). There is no signature, no key pinning, no manifest expiry (a stale-but-valid manifest can be replayed or frozen), and `version`-only downgrade protection. Since the catalog is the editorial trust root and the app labels its text as heritage/evidence, this is a P1 once a host exists. Fix direction: sign the manifest with an owner key (public key compiled into the app), add `issuedAt/expiresAt`, keep the existing hash checks.

#### SEC-07 · P2 · Backend contracts are verified only against a look-alike `[INFRA]` `[READ]`
`backend-tests/shim.ts` re-implements the subset of PostgREST/`supabase-js` that `SupabaseCommunity` uses; `src/community/supabase.ts` is **0 % covered** in Jest and has never spoken to PostgREST/GoTrue. Unverified until a real project exists: how PostgREST maps `P0001` messages to `CommunityError` codes; `.rpc` return shapes for `returns table` functions; the `prayer_wall` view being treated as security-definer vs invoker (it must remain owner-executed to hide anonymity — Supabase's newer `security_invoker` default for views should be set explicitly); Supabase default grants on new functions (SEC-04 may be *wider* in reality); whether `delete from auth.users` inside `delete_my_account()` works with the function owner on Supabase; email-OTP rate limits and template. Fix direction: a one-time staging pass against a throw-away Supabase project with the same test suite pointed at it (needs the owner's go-ahead because it uses infrastructure).

#### SEC-08 · P2 · Ban evasion through account deletion; no denylist `[READ]`
`user_restrictions.user_id → auth.users on delete cascade` (`0001:19-27`) and `delete_my_account()` deletes the auth user, so a banned user can delete the account and sign up again with the same email. Reports about their content lose the author. Fix direction: keep a hashed-email denylist or a "deleted while restricted" tombstone retained for a limited period (disclosed in the privacy policy).

#### SEC-09 · P2 · Impersonation and unmoderated profile text `[RAN]`
Handles `^[a-z0-9_]{3,24}$` only; `update profiles set handle='faithscroll'` succeeded (no reserved list for `admin`, `moderator`, `faithscroll`, `support`, …). `display_name` and `bio` are public to `anon` (`profiles_read`) and are not scored by `content_risk`. There is no UI to report a user (PR-16). Fix direction: reserved-handle list and risk scoring on profile text; user-report button.

#### SEC-10 · P2 · `rate_events` grows without bound and can be inflated by clients `[READ]` `[RAN]`
Every guarded action inserts a row (`0002:34`) and nothing prunes `rate_events` (only `delete_my_account` removes a user's rows). `check_rate` is client-callable (SEC-04). Storage/cost grows linearly with use. Fix direction: scheduled prune of rows older than the longest window (1 day) and revoke client access to `check_rate`.

#### SEC-11 · P2 · Automated abuse detection is spam/scam-only `[READ]`
`content_risk` detects links, phone numbers, scam phrases, repetition and shouting (`0002:12-24`). It does not detect hate, harassment, sexual content, grooming, doxxing, or self-harm/crisis language, and no path surfaces crisis resources. The mitigations are user reports and manual review. For a prayer community — where distress, health and family details are expected — this needs an explicit moderation policy and staffing decision (also `[LEGAL]`).

#### SEC-12 · P2 · The feed leaks which posts a user is viewing to the community backend `[READ]`
`src/feed/FeedScreen.tsx:145-153`: when `community.status === 'ready'`, each page change calls `community.engagement(ids)` for the visible post and the next four (`post_engagement(ids)` RPC), **for guests as well as signed-in users**. The server (and any request log) therefore receives a stream of "this client is looking at posts X…Y", linkable to the account when signed in. This is narrower than viewing history (nothing is stored by the app's own tables) but it contradicts the plain-language promise "viewing history … stays on this device". It is also chatty (SEC/ARC-03). Fix direction: fetch counts in batches for the whole catalogue (or cache for N minutes) rather than per viewed window, and document it.

#### SEC-13 · P1 · Third-party embed privacy `[READ]` `[LEGAL]`
Every embed is a full third-party web page inside a WebView:
- YouTube: the player page is built by the app (`src/media/providers/youtube.ts`) but loads `https://www.youtube.com/iframe_api` (line 63), not `youtube-nocookie.com`; referrer is `https://faithscroll.app` (`src/media/common.ts:6`, a domain the owner may not control) with `strict-origin-when-cross-origin`.
- `EmbedPlayer.tsx:171` sets `thirdPartyCookiesEnabled`; no `incognito`/cache isolation; `domStorageEnabled`, `javaScriptEnabled`, `mediaPlaybackRequiresUserAction={false}`.
- Meta (Facebook/Instagram) and TikTok embeds load their own scripts and may profile the user; each load discloses IP address, user agent and cookies to those companies, even for a user who never creates an account.
- `app.json` declares `NSPrivacyTracking:false` and `NSPrivacyCollectedDataTypes: []`; there is no in-app notice or consent before the first embed loads (Onboarding only asks for interests, UX-11) and `docs/11` item 4 is stale (PR-12).
Fix direction: prefer `youtube-nocookie.com`; consider an interstitial "videos are played from X; they may collect data" with a per-provider opt-in; update the privacy manifest/labels once the account exists; counsel to decide ATT/age-rating answers. None of this is decided in code today.

#### SEC-14 · P2 · Edits and the young-account rule `[READ]`
`guard_update` allows edits of visible content; only risk ≥ 2 triggers `pending_review`; the "account < 1 hour old" extra scrutiny is applied only on insert. A patient attacker can post clean text, wait for it to be visible, then edit in low-risk-per-edit links (< 2 points) up to 30 edits/hour. Fix direction: any edit that changes link/number count re-enters review.

### A.3 Confirmation — private notes, reflections and viewing history never leave the device through application-controlled services `[READ]` `[RAN]`
1. **Enumerated every network sink.** `grep fetch|XMLHttpRequest|.rpc(|.from(` across `src/` and `App.tsx`: the only direct `fetch` is the catalog fetcher (`src/catalog/sync.ts:130`, GET of public JSON, no user data in the request). Every other network call is in `src/community/supabase.ts`: tables `blocks, comments, follows, notifications, post_likes, prayer_prayers, prayer_requests, prayer_responses, prayer_wall, profiles, reports` and RPCs `block_request_author, delete_my_account, mod_*, my_role, post_comments(_page), post_engagement, request_responses`. None of these tables/RPCs accepts notes, reflections, daily progress, saved prayers/posts, trivia answers or view history, and the schema has no such columns.
2. **Library backup** (`src/library/backup.ts`) is a local share-sheet export; it excludes history ("deliberately excluded") and `prefs` (so the auth token is not exported).
3. **Moderator/dashboard** code never touches app-side tables; the console talks only to `mod_*` RPCs.
4. **Caveats (not violations of the claim as worded, but the owner should know):** (a) SEC-12 leaks *which post IDs are on screen*, not history; (b) public likes, follows (creator keys mirrored from the local follow list, `FeedScreen.tsx` `toggleFollow`) and prayer-wall activity are intentionally shared once signed in; (c) the SQLite file holds notes, history **and** the session token together (SEC-05); (d) `Share.share` of a note or backup sends whatever the user chooses to the OS share target; (e) third-party embeds see device/IP data (SEC-13).

### A.4 Authentication, moderation workflow, reporting, blocking, deletion — status
| Area | Verdict |
|---|---|
| Email-code sign-in | Implemented (`AccountScreen`); depends on Supabase email delivery `[INFRA]`; no resend/cooldown UX (P3). |
| Roles | `user_roles` (moderator/admin) set manually in SQL; good separation except SEC-01/03/04. |
| Anonymous prayer requests | UI + view + notifications keep authors hidden from members; moderators can still read them (SEC-01); admin reveal is audited. |
| Reporting | Comments, requests, responses, posts supported; users not (PR-16); posts non-actionable (PR-10). |
| Blocking | Members and anonymous authors (without revealing, `0004`); blocked list shows "A blocked member" (acceptable). |
| Account deletion | Implemented; unverified on Supabase; ban evasion (SEC-08). |
| Rate limiting | Per-account in SQL and client; no IP-level or OTP-send-level limit under the app's control `[INFRA]`. |
| Abuse prevention | Spam only (SEC-11); testimony bypass (SEC-02). |

### A.5 Dashboard / local server security `[READ]`
`scripts/admin.mjs`: binds `127.0.0.1`, rejects any `Host` other than `127.0.0.1:<port>`/`localhost:<port>` (DNS-rebinding), per-run random token required for `/api/*` (embedded in the served HTML), JSON body limit 5 MB, atomic writes, backup rotation, security headers (`x-frame-options: DENY`, `frame-ancestors 'none'`, `nosniff`) added in Phase 5. Static `/moderation` page uses `textContent` for all rendering and a CSP limiting `connect-src` to `'self'` and `https://*.supabase.co`; it rejects non-`*.supabase.co` URLs and service-role keys; session in `sessionStorage`. Residual: the token is visible to any local process that can `GET /`; the moderation page is served over plain HTTP on loopback (acceptable); no CSRF concern because API calls need the header token and cross-origin reads are blocked. No P1+ issue found here.

---

## Part B — Architecture, performance and cost

### ARC-01 · P2 · SQLite storage and migrations `[READ]`
- Schema v4 via `PRAGMA user_version` with transactional v2–v4 steps (`src/db/schema.ts`); v1 is idempotent `IF NOT EXISTS`. User tables are never dropped; content tables are rebuilt in one transaction when `contentKey` changes (`repository.ts:36-67`). Good.
- No downgrade guard: if `user_version` > 4 (a newer build was installed, then an older one), `migrate()` silently continues on an unknown schema (P3).
- `db/open.ts:21,37` caches a rejected promise (PR-05).
- The upgrade path v3→v4 from a real previous install has never been run `[DEVICE]`.
- `contentKey` stringifies and hashes the entire bundled catalog on **every launch** (`schema.ts:13-19`), `loadPosts()` re-parses each pack JSON for every caller (Feed, Discover, Daily, Profile each call it on mount), and two sources (bundled rows + `catalog_items`) are merged in JS each time (`repository.ts:73-79`). Trivial at 14 posts; wasteful at hundreds (P3 — cache one in-memory catalog and invalidate on sync).
- `scriptureLinks` not persisted (PR-01).

### ARC-02 · P2 · Media lifecycle and memory `[READ]` `[DEVICE]`
- Strong: a single live WebView in the feed (`windowing.ts` preload 0), `windowSize=3`, `removeClippedSubviews`, per-media `key`, load timeout, explicit retry, play/pause driven by `active`.
- Weakness: **Home is never unmounted**; when another tab is selected it only gets `paused` (`App.tsx:93-96`, `FeedScreen` `active && !paused`). Its current WebView stays mounted, hidden with `display:none`. Daily Faith then mounts its own embed. Result: two WebView renderers alive at once (Home hidden + Daily visible), and a third if a Discover/Profile row opens a player. Each is a full browser process/renderer on Android. Needs device measurement; fix could unmount the hidden Home player while keeping its scroll index.
- `extraData={{…}}` (`FeedScreen.tsx:211`) creates a new object each render, so every visible `PostPage` re-renders on any state change (P3).
- Instagram/Facebook cannot be paused by the app; they are unmounted when scrolled away (documented).

### ARC-03 · P2 · Network behaviour and battery `[READ]`
| Traffic | When | Notes |
|---|---|---|
| Catalog manifest (+ changed items) | app start, ≤ once per 12 h, only if `EXPO_PUBLIC_CATALOG_URL` set | Small, hashed, silent failure; never refreshed while the app stays open (P3). |
| `post_engagement(ids)` RPC | **every page change** in the feed when the community backend is configured (guests too) | Overlapping windows are re-requested; no cache/debounce (SEC-12). |
| Comments / wall / notifications | on open, refresh, load-more | Paged (20); unread badge fetched on Profile view change. |
| Embeds | per post | The dominant data and battery cost; provider-controlled. |
| Local reminders | OS-scheduled | No remote push (disabled in `app.json`). |
No polling, realtime sockets or background fetch exist (good for battery); the only avoidable chattiness is the engagement RPC.

### ARC-04 · P2 · Offline behaviour `[READ]`
Works offline: all bundled and previously downloaded catalog content, notes, reflections, saved items, Daily Faith steps (text), trivia, Scripture-to-Experience, library export. Fails gracefully: embeds show a skeleton, then the "Open on <provider>" fallback after 20 s; catalog sync returns `offline` silently; community screens show an error + Try again. Gaps: no offline indicator or "airplane mode" explanation on the feed (users see skeletons until the timeout), and no queue for failed community writes (reasonable for V1).

### ARC-05 · P3 · Local recommendations `[READ]`
`src/reco/engine.ts` ranks on-device from interests, language, likes, saves, dismissals, follows, notes, and view counts/dwell; pure functions, unit-tested (76 % coverage). Re-ranking happens on every `prefsVersion` change and replaces `items` (see PR-03 for scroll side effects). No network involvement; viewing history never leaves the device. Complexity is proportional to catalogue size; fine through low thousands.

### ARC-06 · P3 · Dependencies
| Dependency | Needed? | Note |
|---|---|---|
| `react-native-webview` | yes | Core. |
| `expo-sqlite` | yes | Core local-first storage. |
| `expo-notifications` | yes, for local daily reminders | Plugin config has `enableRemoteNotifications:false`; ensure Android 13 `POST_NOTIFICATIONS` prompt is exercised on device. |
| `lucide-react-native` + `react-native-svg` | yes (icons) | Jest maps to deep icon imports; confirm tree-shaking in the production bundle `[DEVICE/bundle analysis]`. |
| `@supabase/supabase-js` | only when a backend is configured | Always bundled (present in the Hermes bytecode of the Android export, which is 3.1 MB) even though it is loaded with a dynamic `import()`; Metro does not code-split it. Accept, or gate by build profile. |
| `expo-splash-screen`, `expo-system-ui`, `expo-status-bar`, `safe-area-context` | yes | Standard. |
| Dev: `esbuild`, `@electric-sql/pglite` | yes for dashboard/tests | Not shipped. |
No analytics, ads, crash-reporting or AI SDK is present. A crash/error reporter is absent (not necessarily wanted, but see "diagnostics" below).

### ARC-07 · P2 · iOS / Android parity `[READ]` `[DEVICE]`
One `Platform.select` (serif font family). Known parity gaps: Android Back (PR-06); iOS keyboard vs `Modal` (UX-03); WebView gesture capture (worse on Android, `docs/05`); Instagram/Facebook behaviour differs by platform; notification channel/permission flows; Android adaptive icon files exist (`monochrome` included); `ios.supportsTablet:false`, `android.predictiveBackGestureEnabled:false`. Share size limits (PR-13). Nothing has run on either OS.

### ARC-08 · P2 · Unnecessary cost and architectural complexity
1. **Dual systems** (PR-08): local demo comments + sample prayer wall + private list + remote wall; bundled catalog + remote catalog. Each branch needs UI, tests and docs.
2. **Theme architecture**: a `Proxy`-based palette + `lazyStyles` + remounting the shell on scheme change is clever but surprising: components that capture `colors.x` at module scope silently go stale, and the remount discards state (UX-04). A context-based theme would be conventional.
3. **A hand-written PostgREST shim** (`backend-tests/shim.ts`) to keep tests offline is a maintenance liability that gives false confidence (SEC-07); the real-project staging pass would replace it.
4. **Local dashboard + moderator console + CLI scaffolder (`scripts/content.mjs`)**: three owner interfaces for content (CLI, dashboard, raw JSON) where one would do; the CLI scaffold writes `TODO` placeholders the validator rejects (intentional).
5. **Ongoing infra cost drivers once deployed** (not researched, by instruction): Supabase database + auth email volume (OTP per sign-in), egress for catalog hosting (small), moderator time. The unbounded `rate_events` table (SEC-10) and per-swipe RPC (ARC-03) are the avoidable parts.
6. **Developer-only artefacts in production** (ProbeScreen, `diagnostics`), P3.

### ARC-09 · P3 · Observability
`src/diagnostics` records player metrics in-memory (`onMetric={record}`); there is no persisted log, crash report or user-visible "send diagnostics". For a beta this means failures on devices will be invisible unless testers describe them; the owner should decide on a privacy-preserving approach before TestFlight (out of scope now).

---

## Part C — Third-party embed privacy risks (separately listed)
1. Disclosure of IP address, device characteristics, language and cookies to Google/YouTube, Meta, TikTok on every embed load, including for users who never sign in. `[READ]`
2. YouTube loads from `www.youtube.com` rather than `youtube-nocookie.com`, and `thirdPartyCookiesEnabled` is on (SEC-13). `[READ]`
3. Providers' scripts may do their own fingerprinting/profiling and set identifiers inside the WebView storage that persists across sessions (`domStorageEnabled`, no `incognito`). `[READ]`
4. Playback events (what was watched, when) are visible to the provider, not to FaithScroll — but the user may reasonably assume FaithScroll's "private by design" banner covers it; it does not. `[READ]`
5. Link-outs ("Open on <provider>", creator profile links) leave the app into the provider's own app/browser with that provider's tracking. `[READ]`
6. App Store privacy labels, ATT and age-rating answers must account for the above (`docs/11` lists the questions; none is answered). `[LEGAL]`
7. Embedded content can be changed or removed by the provider/creator at any time; unavailable embeds degrade to the fallback card. `[READ]`

## Part D — Test-evidence limits (why green ≠ ready)
- 365 Jest tests (21 suites) + 25 Postgres tests pass; none ran on a device; coverage of the account/network adapter is nil in Jest (§0 of the product audit).
- The two P0 and two of the P1 database defects above pass the existing backend tests because the tests assert intended behaviour (e.g. "moderator cannot ban", "queue hides anonymous author") rather than attack paths (direct table read, non-body field, helper-function call, ban lifting). Adding adversarial tests for each finding should accompany each fix.
