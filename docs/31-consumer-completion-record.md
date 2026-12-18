# 31 · Consumer Completion phase — running record

Purpose: so a future Claude session can resume this work without re-deriving status or asking for the
spec again. Update this file as each phase below is advanced. Read `docs/00-status-matrix.md` first —
this file only tracks the Consumer Completion phases on top of it.

Scope and restrictions for this effort are fixed: no new features, no membership/billing/paywalls/ads,
no mandatory registration, no TestFlight, no repeated community audits, no unauthorized content
publication. Membership is last. See the original brief in conversation history if a restriction here
is unclear — this file records *status*, not the brief itself.

## Phase 1 — Video providers

**YouTube Shorts scaling bug: fixed and verified.** `src/media/providers/youtube.ts` — the cover-scale
math used the outer 640×360 box's width instead of the real pillarboxed-strip width, under-covering the
viewport on wider-aspect devices. Fixed to scale against the real strip width (+8% safety margin).
Verified: `tsc`, full Jest suite, math checked against 5 device sizes, and a real screenshot on the
booted iOS simulator (`FaithScroll-iPhone`) showing full-bleed, uncropped playback. Commit `cb1ba8d`.

**Home header labels: done and verified.** Discover/Timeline/Saved/Settings captions under each icon,
confirmed on the same simulator. Commit `92b14a9`.

**TikTok: adapter correct; verified live on device, blocked by the provider, not a code bug.** Opened a
real TikTok sample post (`tt-galilee`, Sea of Galilee) on the booted simulator via Discover search. The
embed's own honest fallback fired: "Couldn't load this post / TikTok's player loaded but never confirmed
playback... TikTok rate-limited or blocked this request" with working Try again / Open on TikTok actions.
This is the app's documented unavailable-card behavior working as designed (see `docs/00-status-matrix.md`
§ Embed lifecycle). The block itself is TikTok rate-limiting this network/IP, matching
`docs/26-playback-verification.md`'s prior finding from a datacentre IP — not something to fix in code.
Re-test from a residential/mobile network or a different time window if proof of real playback is still
wanted; do not spend more engineering time on this without new information.

**Facebook: adapter complete and reel-parsing unit-tested, but *zero* real sample content currently
reaches the feed.** Root cause, confirmed by reading the code (not guessed):
- `src/media/classification.ts` `isVerticalEligible()` requires `format === 'reel'` for Facebook (and
  Instagram) — correct, intentional, matches the vertical-only-video policy (commit `b74f662`).
- `src/media/providers/facebook.ts` `parse()` only sets `format: 'reel'` for a `/reel/...` URL path;
  `/videos/...` and `/watch?v=...` URLs get `format: 'video'` (16:9) instead.
- All three Facebook sample URLs in `src/data/devLocations.ts` (`dev-sea-of-galilee-fb`,
  `dev-galilee-storm-fb`, `dev-galilee-shore-fb`) are `/videos/...` URLs, not `/reel/...` — so
  `isVerticalEligible` correctly filters all three out of `POSTS`, and none of them ever reach Discover,
  the feed, or a device. (`dev-galilee-shore-fb` is separately marked `unsuitable` already, for a
  different reason — its player never rendered in the earlier Chromium probe.)
- The Facebook Reel URL shape and the adapter's handling of it already have a passing unit test
  (`__tests__/providers.test.ts:17`, `'https://www.facebook.com/reel/1234567890123'` → `format: 'reel'`).
  So the code path is ready; what's missing is real public Facebook Reel URLs of biblical-location
  footage to put in `devLocations.ts`/the real catalog.

**Instagram: same situation, one level earlier.** `src/data/devLocations.ts` and `devContent.ts` have no
Instagram entries in `POSTS` at all — only a non-biblical Meta test-post URL recorded in `PROBES` for the
oEmbed compatibility record. Adapter + reel-parsing are unit-tested
(`__tests__/providers.test.ts:12,14,61`); no real content exists to exercise it.

**What this means for "complete the outstanding Facebook/TikTok/Instagram work":** the software is done;
what's missing on Facebook and Instagram is *content* — real public Reel URLs of biblical-location
footage, which per the project's own rules (no unauthorized downloading/rehosting, no fabricated
sources) has to come from the owner, the same as every other sample URL in `devLocations.ts` was sourced.
This is a genuine external blocker, not a code gap. If/when the owner supplies real Facebook/Instagram
Reel URLs, add them to `devLocations.ts` the same way the existing YouTube/TikTok entries are added, and
re-run the same on-device Discover-search verification used above for TikTok.

No further engineering time was spent chasing this (per "do not waste excessive time on inherent
provider limitations").

---

## Phase 2 — Walk Through the Bible

Counted first, per instruction. Before any new work: 3 of 12 journeys had real stops (35 total events:
11 footsteps-of-jesus, 10 miracles-of-jesus, 14 parables-of-jesus); the other 9 were empty placeholders
(`stops: []`, `published: false`). `src/pilgrimage/curriculum.ts` already had an honest, pre-existing
per-journey gap analysis explaining exactly why (mostly: "no approved location/footage exists yet to
reuse" — e.g. Egypt/Sinai, Ur/Haran, Asia Minor/Greece/Rome, most named women, most of David's narrative
have no catalog location at all).

**Completed this session: `parables-of-jesus` is now 30/30 (was 14/30).** Added the remaining 16
canonical parables as `TEXT_ONLY_EVENTS` in `src/pilgrimage/events.ts` (original one-line summary +
reflection question each, `reviewStatus: 'draft'` like every existing event, explicit `EVENT_SEQUENCE`
numbers 39-54 so the "no two jesus-era events collide at UNSEQUENCED" test still holds), added the
matching 16 stops to the `parables-of-jesus` journey in `src/pilgrimage/journeys.ts`, and updated its
`curriculum.ts` gap note. This is the one journey whose remaining lessons were genuinely location-less
text content (no new footage/sources needed) — the same pattern the first 14 already used. Verified:
`tsc`, full Jest suite (755/755), and the curriculum summary confirms `parables-of-jesus: 30/30`.

**Totals across all 12 journeys: 51/699 reusable lessons** (up from 35/699). The remaining 648 need real
new approved locations, footage or distinct canonical sub-events that do not exist in the catalog yet
(Old Testament geography, Asia Minor/Greece/Rome, most Old-Testament women, most of David's narrative,
29 more Gospel-era locations for footsteps-of-jesus, 20 more miracle locations) — per `curriculum.ts`'s
own gap column. **Do not fabricate these**: per the project's existing rule ("editorial planning
targets, not authorization to fabricate hundreds of finished lessons"), filling them requires either (a)
real public location/Reel footage sourced the same way every existing `devLocations.ts` entry was, or
(b) for narrative events with no real-world setting (some of David's story, some women's stories), the
same location-less `TEXT_ONLY_EVENTS` treatment just used for parables — a plausible next increment if a
future session wants to continue this exact pattern for `kingdom-of-david` (21 target) or
`women-of-the-bible` (30 target), both of which `curriculum.ts` already flags as partly location-less.

---

## Phase 3 — For Your Heart

**All 210 cards confirmed already written; none rewritten.** `src/heart/draftCards.ts` has exactly 210
drafts across the 42 topics in `src/heart/topics.ts`. `__tests__/heart.test.ts` (288 lines, pre-existing)
already exercises essentially the entire functional checklist and all of it passes: featured topics (6,
customizable), All Topics, natural-language search, topic continuation (`recordOpened`), saved
encouragement + daily encouragement, Scripture-reference resolution against the bundled WEB dataset,
private prayers/reflections, shareable Scripture image cards, reminders (Five Minutes and Encouragement
scheduled and cancelled independently, `migrateLegacyReminders` for legacy ids), the unified streak
(shared with Five Minutes with God / Walk Through the Bible, no double-counting a day), and
backup/restore sanitization (`cleanHeartState`/`mergeHeart`). Zero `.skip`/disabled tests anywhere in
`__tests__/`.

**Consolidated editorial review package: generated and delivered to the user, not committed.** Grouped all
210 cards by topic (id, Scripture ref, encouragement text, context, prayer, reflection) via
`scripts/export-heart-drafts.mjs`. Automated + manual flagging pass found: 0 duplicate encouragement-text
groups; 1 card (`anxiety-peace-in-the-storm`) missing both prayer and reflection (every other card has
both — worth a reviewer's attention, not necessarily a defect); 5 cards touching verses commonly misused
by prosperity-gospel teaching, each of which already self-guards against that misreading in its own text
— flagged for reviewer confirmation only. Per `docs/28-private-content-and-signed-catalog.md` (real
editorial review records belong in the private `FaithScroll-content` repo, not here), this package was
**not committed to the public repo** — it was sent directly to the user as a file. No reviewer approval
was fabricated; the publication gate (`isCardApproved`, dual sign-off) is untouched.

---

## Phase 5 — Biblical Passport / streaks / achievements

Audited `__tests__/pilgrimageProgress.test.ts` (9 tests, pre-existing): unique per-location Passport
stamps with dedup, shared-canonical-lesson completion counting toward every journey that lists it,
journey completion using stop identity (not just a location count), progress-only-grows + earliest-date-
kept on restore/merge, `cleanPilgrimageState` rejecting corrupt backup data, achievements derived purely
from durable progress, text-only lessons completing without a Passport stamp, and a full
`savePilgrimage`/`loadPilgrimage` repository round-trip. All already covered and passing.

**Found and fixed a real gap: `longestStreak` (`src/daily/streak.ts`) had zero test coverage**, unlike its
sibling `dayStreak` (which the "unified local-day streak" requirement already had 7 cases for). This is
the function behind the "longest streak" achievement requirement. Added 4 cases to
`__tests__/bible.test.ts`: independence from an unfinished/shorter recent run, no inflation from
duplicate or out-of-order day rows (exactly what a backup merge could produce), a missed day not bridging
the gap around it, and a month boundary. Confirmed separately that `longestStreak` is derived live from
the same durable day records `pilgrimageProgress.test.ts` already round-trips through backup/restore, so
there is no separate persistence path to verify. `tsc` clean; full suite 62/62, 756/756.

---

## Phase 6 — Optional PIN protection: REMOVED (superseding product decision)

**Product decision, later in this same effort: remove the custom PIN/recovery-key system entirely.**
FaithScroll is a Bible and spiritual-discovery app; the PIN/recovery-key/biometric experience below was
judged unnecessary complexity for that product. Everything under "Built and verified, now removed" below
describes work that existed and was verified during this session, then was deliberately taken back out —
kept here as history, not as current status. **Phase 6 is now closed as "removed by product decision," not
"complete."**

What was removed: PIN creation/confirmation, the PIN unlock screen, recovery keys and the recovery
screen, Change PIN, Disable PIN, Automatic locking, Lock Now, the one-time "set up a PIN" invitation
(`src/security/privacyInvite.ts` and its `PrivacyInviteSheet`), and the app-switcher privacy cover added
below (no longer needed once there is nothing to gate). The entire `src/security/` module and
`src/screens/SecurityScreen.tsx` were deleted; `__tests__/pin.test.ts` and `__tests__/securitySettings.test.ts`
were deleted with them; the now-unused `@noble/hashes` and `expo-local-authentication` dependencies and
the `NSFaceIDUsageDescription` Info.plist entry were removed.

**No encryption keys or credentials for existing records were ever at risk, by design.** `pin.ts`'s own
doc comment was explicit about this even while the feature existed: *"This gates the app's UI... it does
not re-encrypt the on-disk SQLite database row-by-row."* The PIN was a UI gate only — a keychain-stored
PBKDF2 hash of the PIN plus a separate recovery-key hash, both under keys like `faithscroll.pin.v1`. No
private record (prayers, reflections, notes, bookmarks, highlights, journey progress, achievements) was
ever encrypted by or dependent on that keychain entry; all of it lives in the same plain on-device SQLite
`library`/`prefs` tables it always has, completely untouched by this removal. An existing user who had PIN
protection on simply stops seeing an unlock screen — the stale keychain entries and the now-inert
`security.pinEnabled` preference flag are harmless leftovers (nothing reads them anymore) and were left in
place rather than actively wiped, exactly so nothing resembling a credential or key is deleted. No
replacement authentication or locking system was introduced. Community anonymous session storage
(`src/community/secureStore.ts`, which also uses the platform keychain for a different purpose — the
Supabase auth session, not a PIN) and Export & restore backup/restore and the "data"
(privacy/deletion) screen are entirely separate code paths and were not touched.

Interface copy updated to match: the Settings menu's "Privacy & Security" row and its "Your device" group
membership are gone; `AccountScreen`'s privacy note no longer references "Your device PIN" (now just
mentions the Export & restore backup). `tsc` clean; full suite now 60/60 suites, 735/735 tests (down from
62/756 before removal, matching the two deleted PIN-specific test files).

---

### History: what Phase 6 built and verified, before the removal decision above

**Found and fixed a genuine gap: nothing hid app content from the OS app-switcher snapshot.**
`src/security/useAppLock.ts` only decides whether the PIN-unlock screen reappears once the app returns to
the foreground past the configured auto-lock threshold — it does nothing about the instant the OS takes
its task-switcher snapshot while the app is still backgrounding. `grep -rln "AppState" src/**/*.tsx`
before this change showed only `useAppLock.ts`, `FeedScreen.tsx`, `ReelProbe.tsx`, none of which cover
this. Added `src/security/PrivacyCover.tsx` — a simple `AppState`-driven full-screen cover (the
FAITHSCROLL wordmark on the app's background color) that renders the instant `AppState` leaves `'active'`
and only while PIN protection is actually on (`lockState === 'unlocked'` in `App.tsx`); with PIN
protection off there's nothing this screenshot could expose that isn't already left unlocked by choice.
Wired into `App.tsx` right after the `<StatusBar/>` line. `tsc` clean; full regression suite unaffected
(755/755 elsewhere). Commit `74c29af`.

**Live-device verification on the booted iOS simulator:** enabled PIN protection end-to-end (create PIN,
confirm PIN, recovery-key screen showing a real generated key, "saved it" checkbox, biometric-unavailable
screen — correctly honest about the simulator having no enrolled biometrics — "your private space is
protected" confirmation). Backgrounded the app to the Home Screen (`AppState` leaving `'active'`) and
reopened it: the PIN-unlock screen reappeared immediately, confirming the pre-existing auto-lock-on-return
behavior still works with `PrivacyCover` added (no regression). Confirmed Change PIN, Automatic locking
(Immediately/1m/5m/15m), Lock Now, and Disable PIN Protection are all present and reachable in
`SecurityScreen`. Confirmed the "Forgot PIN?" recovery flow is reachable and asks for the recovery key +
new PIN + confirm, with the expected warning that a forgotten PIN can't be retrieved remotely. Did not
finish typing a replacement PIN into that recovery form — the computer-use automation tool itself refuses
to type into any password-styled field as a hard safety rule, with no exception for a developer's own test
PIN on a simulator; this is a tooling limit on verification, not an app defect, and the person can finish
that one step by hand on the simulator if they want it confirmed end-to-end.

**Found and fixed a real UI defect from this same session's testing:** tapping "Disable PIN Protection"
appends an inline confirm-PIN form (`DisableConfirm` in `src/screens/SecurityScreen.tsx`) at the bottom of
the page, below the fold, and the page did not auto-scroll to reveal it — so a tap aimed at the new PIN
field could land on the bottom tab bar underneath instead (reproduced live: tapping where the field should
be opened the Bible tab). Fixed by giving `Page` (`src/ui/kit.tsx`) an optional forwarded ref and having
`SecurityScreen` scroll to the end of the page when `disabling` becomes true. `tsc` clean; full suite
755/755 passed in both parallel and `--runInBand` modes.

---

## Phase 4, 7, 8 — Bible experience, backup/restore/offline, notifications

Audited via `__tests__` coverage rather than fresh live verification (no new gaps found, so no new code
changes were needed):

- **Phase 4 (Bible):** `bible.test.ts`, `bibleReader.test.ts`, `scripture.test.ts`, `scripture.ui.test.tsx`
  cover Read/Scroll reading-position sync, offline WEB-dataset access, search, highlights, bookmarks,
  notes, and Scripture-to-location/Reel/journey connections.
- **Phase 7 (backup/restore/offline):** spread across domains rather than one file —
  `library.test.ts`, `consentWipe.test.ts`, `notes.test.ts`, `nativeFiles.test.ts`, plus the
  domain-specific round-trips already covered under Phases 3/5 above (`heart.test.ts`'s
  `cleanHeartState`/`mergeHeart`, `pilgrimageProgress.test.ts`'s `savePilgrimage`/`loadPilgrimage`).
  `phase2.test.ts`'s "library backup" case explicitly rejects a foreign/invalid backup file.
- **Phase 8 (notifications):** `src/daily/reminders.ts` is small and fully covered —
  `applyReminder`/`migrateLegacyReminders` tested in `phase2.test.ts` and `heart.test.ts` (Five Minutes
  and Encouragement reminders scheduled/cancelled independently, legacy-id migration, invalid-time and
  permission-denied paths leaving any existing reminder untouched). `scheduleDaily` uses
  `expo-notifications`' `SchedulableTriggerInputTypes.DAILY`, which is inherently local-timezone-based —
  nothing to migrate for timezone handling. `cancelAllReminders` is wired into the clear-data path.
  Community in-app notifications have their own `NotificationsScreen`. Real on-device delivery (as
  opposed to scheduling logic) cannot be confirmed from a simulator or this audit — flagged as a genuine
  external verification gap, not a code defect, same caveat the project's own `docs/00-status-matrix.md`
  already carries for this.

No `.skip`/`xit`/`xdescribe` found anywhere in `__tests__/` at any point this session.

## Phase 9 — Consumer polish

One concrete defect was found and fixed during live Phase 6 testing (the Disable-PIN form's missing
auto-scroll, tapping it landed on the tab bar underneath) — moot now that the whole PIN/Disable-PIN
screen has since been removed by the Phase 6 product decision above, but it's recorded here since it was
real, verified work at the time. No other broken buttons/navigation/accessibility/loading/empty/
offline-state defects were found in the screens exercised this session (Settings, Home, Bible, Discover,
Daily Faith tabs). 3-tab navigation and visual identity (wordmark, milky scrim, black Reel viewport) are
unchanged.

---

**Status at end of this session:** Phases 1–9 have each had either live-device verification, a targeted
code/test audit, or both. Phase 6 ended with a product decision to remove the PIN/recovery-key system
entirely rather than ship it, cleanly reversing that session's own work with no risk to any private
record (see Phase 6 above). The other concrete gaps found along the way (`longestStreak` test coverage,
16 remaining parables) were fixed rather than just noted.
Remaining external blockers are content/footage/review, not code: real Facebook/Instagram Reel URLs for
biblical locations (Phase 1), real locations/footage or further location-less text lessons for 648 of 699
Walk Through the Bible lessons (Phase 2), a named reviewer's sign-off on all draft content (Phases 2 & 3),
and confirming real-device (non-simulator) notification delivery (Phase 8). Membership/billing/paywalls
remain untouched, as instructed, for last.
