# FaithScroll — V1 Remediation Plan (proposal for owner approval)

Status: **proposal only. Nothing in this plan has been started.** No application code, migration, config or documentation was changed during the audit, and nothing was committed or pushed. Work begins only after the owner approves (all or part of) this plan.

Source findings: `FAITHSCROLL_FULL_PRODUCT_AUDIT.md` (PR-, AD-), `FAITHSCROLL_UI_UX_AUDIT.md` (UX-), `FAITHSCROLL_CONTENT_ACCURACY_AUDIT.md` (CT-), `FAITHSCROLL_ARCHITECTURE_SECURITY_AUDIT.md` (SEC-, ARC-). 70 findings: **3 P0, 11 P1, 44 P2, 12 P3**.

Effort key: **S** ≤ half a day · **M** about 1–2 days · **L** several days · **O** owner/third-party work (not engineering). "Verify" says how success is demonstrated without a device, and what remains `[DEVICE]`.

Standing restrictions I will keep honouring unless you lift them: no TestFlight, simulators/emulators, native builds/prebuilds, EAS, signing/release preparation, deployment, paid services, new features beyond the corrections below, V2 work.

---

## Wave 0 — Decisions I need from you before any work (no engineering)

| # | Decision | Why it blocks | Default I would take if you say "proceed" |
|---|---|---|---|
| D1 | Who will review the educational content and the 14 sample videos (a scholar and a pastor/priest), and by when? | CT-01 (P0) cannot be closed by code. | Engineering proceeds on tooling; content stays labelled "pending review" and the sample videos are flagged in the dashboard for human sign-off. |
| D2 | Do the 14 bundled third-party sample videos ship in V1 at all? | CT-01, CT-07, AD-03, AD-05, SEC-13. | Keep them behind a "sample content" flag that can be switched off by catalog tombstone, until reviewed. |
| D3 | Accept the scope of "moderator" vs "admin" (SEC-01/03) as I describe: moderators never see raw anonymous authors and cannot lift bans? | Defines the SQL fix. | Yes. |
| D4 | Are reports about *catalog posts* handled by unpublishing from the dashboard (PR-10)? | Defines whether a report ↔ tombstone link is needed. | Yes: show the post in the console with a "copy id / unpublish in dashboard" instruction; no new backend table. |
| D5 | Terms/privacy/support/contact/appeals: who writes them, what contact address, minimum age statement (PR-11)? | Legal surfaces need real text and URLs. | I build the in-app slots and links reading from configuration; you supply the text/URLs. |
| D6 | Embed privacy posture (SEC-13): switch YouTube to `youtube-nocookie.com`, add a first-use notice, optional per-provider opt-in? | Changes first-run UX and legal answers. | Nocookie + one-time notice; no per-provider toggle in V1. |
| D7 | Do you accept that sign-in tokens move to the OS secure store (adds the `expo-secure-store` dependency) (SEC-05)? | New dependency. | Yes; it is a small Expo-maintained module. |
| D8 | Manifest signing (SEC-06): accept an owner signing key (public key in the app, private key kept offline by you)? | Operational burden on the owner. | Yes, before the catalog host is activated; not needed while the catalog URL is unset. |
| D9 | May I run one staging pass against a throw-away Supabase project once you create it (SEC-07)? | Needs infrastructure the restrictions forbid today. | Deferred to the "activation" phase after you approve it separately. |

---

## Wave 1 — Pre-activation blockers (P0): database and content safety

These come first because SQL migrations are cheapest to change before anything is deployed. Because migrations 0001–0006 are *undeployed*, I would fix them as a new migration `0007_hardening.sql` rather than rewriting history (keeps the audit trail honest and avoids re-running tests against a moving baseline); you can instead ask me to fold the fixes into the earlier files since nothing is deployed.

| ID | Pri | Work | Effort | Verify |
|---|---|---|---|---|
| SEC-01 | P0 | Remove `or is_moderator(auth.uid())` from policy `req_own`; give moderators only the existing definer RPCs (they already return everything they need). Add the same check for `comments`/`prayer_responses` author columns if visible. | S | New adversarial test: moderator `select author_id from prayer_requests` returns only their own rows; existing console tests still pass. |
| SEC-02 | P0 | Score **all** public text (`body`, `testimony`, profile `display_name`/`bio`) in insert and update guards; any edit that adds links/phone numbers or crosses risk ≥ 2 re-enters `pending_review`; apply the young-account rule on edits; rate-limit `answer`/`testimony` updates. | M | Tests: spam testimony is rejected/held; clean edits stay visible; the existing risk-vector JSON gets testimony vectors. |
| CT-01 | P0 | Engineering part only: (a) add `reviewedBy`/`reviewedOn` and a per-claim `source` field to packs and show "Reviewed" vs "Pending review" in the dashboard and a small, honest label in the heritage panel; (b) block `ready` status for a pack without a reviewer in the dashboard if you want that rule. The review itself is **O**. | M + O | Validator and dashboard tests; owner records reviewer for each of the 10 packs and 20 trivia questions. |

Exit criterion: all three P0s closed or consciously accepted in writing.

## Wave 2 — Release blockers (P1)

| ID | Pri | Work | Effort | Verify |
|---|---|---|---|---|
| SEC-03 | P1 | `mod_lift_restrictions`: admins lift bans; moderators lift only restrictions they created; reason required. | S | Test: moderator cannot lift an admin ban. |
| SEC-04 | P1 | `revoke execute … from public, anon, authenticated` on `is_moderator`, `is_blocked_between`, `assert_can_post`, `check_rate`, `content_risk` (keep trigger functions non-callable), re-grant only the explicit client RPC list; set `security_invoker` explicitly on views. | S | Allow-list test: `has_function_privilege('anon', …)` is true only for the documented RPCs. |
| PR-01 | P1 | Persist `scriptureLinks` (schema v5: `posts.links_json` or whole-Post JSON), load them in `loadBundledPosts`, add a SQLite round-trip test that goes through `Repository.init` → `loadPosts` with an owner entry containing links, and a Discover/Explorer test fed from the repository. | M | New test fails on today's code (prove) and passes after; v4→v5 migration test. |
| CT-02 | P1 | Reclassify the Capernaum (2), Jericho (1), Gethsemane/Bethlehem plausibility and the Jerusalem Caiaphas/Siloam claims as `disputed` with proper hedging (wording suggestions for your reviewer, not final theology); widen `HEDGE_STRONG` (`debate`, `disagree`, `no (scholarly )?consensus`, `interpretation`, `identification`, `plausible`, `probably`, `may belong`); run `validatePack` over every bundled `LOCATIONS` entry in a test. | S–M | Unit tests with the exact current sentences; catalog test updated (≥ 1 evidence claim per pack still holds). |
| SEC-05 | P1 | Move the Supabase session storage to `expo-secure-store` (adapter already isolated at `src/community/index.ts:31`); migrate/clear any existing `sb.*` prefs on first run; clear on sign-out/deletion. | S–M | Unit test with a fake secure store; confirm `prefs` no longer contains `sb.*`; `[DEVICE]`: keychain/keystore behaviour. |
| SEC-06 | P1 | Ed25519-signed manifest (`signature`, `issuedAt`, `expiresAt`), public key constant in the app, verification before any item is trusted; `catalog:build` signs with a key file you keep outside the repo. Verification code uses a small audited pure-JS lib or WebCrypto if available on Hermes (to be confirmed in a spike). | M–L | Tests: tampered item/manifest/expired manifest rejected; unsigned accepted only when no key is configured (dev). Activates only with D8. |
| SEC-13 / D6 | P1 | YouTube via `youtube-nocookie.com`; one-time embed notice in onboarding and Profile → Privacy; keep `thirdPartyCookiesEnabled` only if a provider breaks without it (check per provider on device); update `docs/11`, privacy manifest text and the checklist. | M | Adapter tests for host; UI test for the notice; `[DEVICE]` playback regression per provider. |
| PR-11 | P1 | In-app slots (Profile → About & legal) for Privacy Policy, Terms, Support contact, minimum age, appeals contact, crisis resources; links read from config; show crisis resources when a prayer request category/report is `self_harm` and on the guidelines. Text/URLs from D5. | M + O | UI tests; owner supplies text. |
| PR-06 | P1 | Add `BackHandler` handling: unwind Profile sub-view → menu, Scripture explorer → search, composers → closed, then tab → Home before exiting. | S | Unit tests with a mocked `BackHandler`; `[DEVICE]` confirmation. |
| UX-01 | P1 | Introduce `bannerBg` palette tokens (dark/light) and a contrast test that renders each component pair (Banner title/body) in both schemes; extend `design.test.ts` to claim colours and `textFaint` thresholds. | S | Test fails today (1.05 : 1), passes after. |
| UX-03 | P1 | Wrap Modal sheets with composers in `KeyboardAvoidingView` (iOS `padding`), inline composers use `keyboardShouldPersistTaps` + scroll-into-view. | S–M | Render tests assert wrapper; `[DEVICE]` typing check on both OSes. |

Exit criterion: all P1s closed or accepted; D2/D1 recorded.

## Wave 3 — V1 quality (P2)

Grouped so each commit is reviewable.

**3a · Navigation/state correctness** (PR-02, PR-03, PR-04, UX-04): clear `experience` and `jump` once consumed (`nonce` consumed in effect, then `onConsumed()`); keep tabs mounted (or lift drafts into the session store) so drafts and Discover state survive; feed empty state with "Reset suggestions" and "Browse Discover"; avoid the scheme-change full remount losing sub-screen state (store sub-view in `session`). Effort M. Verify: unit/UI tests reproducing each stale-replay case; today's code fails them.

**3b · Reliability and error states** (PR-05, ARC-01): don't cache rejected promises in `db/open.ts` (reset on failure, allow retry); replace the 34 silent catches with a small `useLoad` that exposes error + retry in Profile sub-screens; guard `user_version` > supported (refuse with a clear message). Effort M.

**3c · Moderation & community completeness** (PR-10, PR-16, SEC-08, SEC-09, SEC-10, SEC-11, SEC-14, AD-06): show post title/link and an "unpublish via dashboard" hint for post reports and let moderators close them; user-report button on comment/response author rows; reserved-handle list; profile text scoring; denylist/tombstone design for banned deletions (needs D3/legal); prune job (`pg_cron` or documented manual `delete`) and revoke `check_rate`; edit re-review (done in Wave 1); console additions: user lookup by handle, CSV export of audit. Effort L. Verify: adversarial SQL tests for each.

**3d · Content tooling** (AD-01…AD-05, AD-08, CT-03, CT-04, CT-06, CT-08): structured form fields for claims/trivia/scripture instead of delimiter text; "Preview in app" mode that renders the real heritage + Scripture-to-Experience components from the entry (including empty states); allow tombstoning bundled sample posts (separate `withdraw` list in entries file); one publishing path (decide bundled vs remote, document, and have the dashboard say which applies); rights record per entry (permission source, date, contact, notes) and a takedown log; add `source` to evidence claims; fix or attribute verbatim quotations (CT-04); single-chapter-book handling and a per-book verse-count *sanity table* (numbers only, no text) in the reference validator (CT-06); write more trivia and posts (owner content). Effort L.

**3e · Product polish** (PR-07, PR-08, PR-09, PR-12, PR-13, PR-17, PR-18, UX-02, UX-05, UX-06, UX-08, UX-10, UX-11, SEC-12, ARC-02, ARC-03, ARC-04, ARC-07, ARC-08): remove the anonymity switch from the private list; reconcile guest-like counts; correct stale docs (`docs/00, 05, 08, 11, 14`, privacy manifest note) in the same change as the behaviour they describe; file-based backup (`expo-file-system` + `expo-sharing`) only if you approve the dependencies, otherwise keep text with a size warning; raise `textFaint` to AA and test claim colours; unmount hidden Home player when another tab shows an embed; engagement counts fetched once per session/cached 5 min; "offline" hint on the feed; Dynamic Type/`maxFontSizeMultiplier` policy; add coverage for `SupabaseCommunity`, `AccountScreen`, Profile sub-screens, Feed jump/restore effects; SEC-07 staging pass when D9 is granted. Effort L.

## Wave 4 — Polish (P3)
PR-14 (hide Probe/dev text unless a hidden flag is set), PR-15 (URL scheme + share text with attribution, only if you want it — otherwise drop), UX-07 (spacing/type tokens), UX-09, UX-12, AD-07 (optimistic-concurrency token on `PUT /api/entries`), CT-05 (trivia wording), ARC-05/06/09 (memoise catalog, bundle analysis, optional diagnostics decision). Effort M total; can be deferred past V1 at your discretion.

---

## Verification matrix — what code and tests can and cannot prove

| Area | Provable in this environment | Requires physical device | Requires infrastructure | Requires humans / legal |
|---|---|---|---|---|
| SQL hardening (SEC-01–04, 08–11, 14) | Yes, PGlite adversarial tests | – | Final confirmation on real Supabase (D9) | Policy decisions D3 |
| Token storage (SEC-05) | Fake-store unit tests | Keychain/Keystore behaviour | – | – |
| Catalog signing (SEC-06) | Yes | – | Hosting + key custody | D8 |
| Scripture persistence (PR-01), stale state (PR-02/03/04) | Yes (SQLite via the repo's test harness + Jest) | Feel of navigation | – | – |
| Light-mode banners, contrast | Yes (computed) | Visual check | – | – |
| Android Back, keyboard handling | Mocked-handler tests | **Yes** | – | – |
| Playback, scroll, memory, battery | No | **Yes** | – | – |
| Content accuracy | Validator rules only | – | – | **Scholar/pastor review**, rights/licensing |
| Privacy labels, terms, policies | Slots and links only | – | – | **Counsel + owner text** |

## Suggested order and checkpoints
1. You answer Wave 0 (even "use defaults").
2. Wave 1 → report → you review → Wave 2 → report → Wave 3 (a–e as separate reports) → Wave 4 optional.
3. After each wave: `npx tsc --noEmit`, `npx jest`, the Postgres suite, and one Android JS-bundle export (no native build) — then a short "what changed / what is still unverified" note and a commit **only when you tell me to commit** (this audit itself is uncommitted).
4. Activation of any infrastructure remains a separate decision after Wave 2, with D9.

## What I will not do without your explicit approval
Commit or push; create a pull request; touch infrastructure; add dependencies other than those named (`expo-secure-store`; optionally `expo-file-system`/`expo-sharing`, and a small signature library after a spike); change the product scope; start release preparation or V2. I will also not change the educational text itself — I will propose wording for your reviewer, but theological content is yours to approve.

## Open risks that remain even after every item above
- Third-party embed rights and platform-policy changes (`docs/02`) can invalidate the catalogue at any time; tipping must stay off until reviewed.
- Nothing in this plan can establish that playback, gestures, memory, battery or accessibility are acceptable on real phones; that requires the device-testing phase you have deferred.
- A prayer community needs people: moderation staffing, response times, crisis handling and appeals are operational commitments, not code.

---

## Remediation status (added after implementation)
The implementation record, with evidence for every finding and the remaining human, legal, device and infrastructure gates, is in `docs/15-remediation-checklist.md`. The web assessment requested after remediation is `FAITHSCROLL_WEB_IMPLEMENTATION_PLAN.md`. The text above is the original plan, unchanged.
