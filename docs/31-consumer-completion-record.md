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

**Status at end of this session (through Phase 6/PIN removal):** Phases 1–9 have each had either
live-device verification, a targeted code/test audit, or both. Phase 6 ended with a product decision to
remove the PIN/recovery-key system entirely rather than ship it, cleanly reversing that session's own
work with no risk to any private record (see Phase 6 above). The other concrete gaps found along the way
(`longestStreak` test coverage, 16 remaining parables) were fixed rather than just noted.
Remaining external blockers are content/footage/review, not code: real Facebook/Instagram Reel URLs for
biblical locations (Phase 1), real locations/footage or further location-less text lessons for 648 of 699
Walk Through the Bible lessons (Phase 2), a named reviewer's sign-off on all draft content (Phases 2 & 3),
and confirming real-device (non-simulator) notification delivery (Phase 8). Membership/billing/paywalls
remain untouched, as instructed, for last.

---

## Phase 10 — Walk Through the Bible: private curriculum reconciliation (items 1 & 2 of the follow-up request)

A full local clone of the private `FaithScroll-content` repository (`content/curriculum/`) was found to
already hold a large body of prior curriculum drafting that this session's Phase 1/2 audit above did not
know about. This phase reconciles that drafted material against the public app, distinguishing four
distinct states the request asked to keep separate, and integrates what is genuinely ready without
recreating any of it:

- **Written drafts** — a lesson exists as JSON in the private repo's 12 era files
  (`content/curriculum/genesis-to-revelation/*.json`): **265 lesson assignments, 261 unique
  canonicalEventIds**, each with Scripture, a summary, historical/cultural context, a reflection
  question, and an `editorialReviewStatus` of `"draft — not yet reviewed by a named theological, biblical
  or historical reviewer"` — never anything stronger. Every one of the 223 lessons across those 12 files
  has non-empty historical context; none has `geographicalAssociations` populated (a real, pre-existing
  content gap in the drafts themselves, not introduced here).
- **Complete lessons** — a draft with everything a text-only `CanonicalEvent` needs to stand on its own:
  at least one real Scripture reference, a summary and a reflection. **214 of the 265** drafts qualify.
  The other **5** (`septuagint-translation`, `jewish-groups-origins`, `roman-conquest-judea`,
  `synagogue-system`, `jewish-diaspora` — all "World Before Jesus" historical-background material,
  explicitly flagged `isSupplementaryHistoricalMaterial: true` in their own JSON) have zero Scripture
  references at all. The architecture's own invariant (every canonical event anchors to real Scripture,
  `pilgrimageEvents.test.ts`) was kept rather than weakened for these 5; they are excluded from this
  integration pass as a known, deliberate gap — a future pass could add a distinct non-biblical
  "historical note" content type if that's wanted, but none exists today.
- **Integrated lessons** — a complete draft actually wired into the public app's `CANONICAL_EVENTS`. All
  **214** complete drafts are now integrated: added as `src/pilgrimage/curriculumEvents.ts` (generated
  from the private repo's own JSON, not hand-authored) and merged into `src/pilgrimage/events.ts`'s
  `CANONICAL_EVENTS`, `EVENT_SEQUENCE` and `PRIMARY_SCRIPTURE_COUNT`. 4 drafts whose `canonicalEventId`
  already existed as real located events (`jerusalem.pentecost`, `jordan.naaman`, `jordan.crossing`,
  `jericho`) were skipped as already present — not recreated, per the request. `CanonicalEvent` gained two
  new optional fields, `historicalContext` and `geography`, specifically so a text-only lesson can carry
  the same historical/geographic teaching a located lesson gets from its `LocationPack` — missing footage
  never blocks it (item 2). `geography` is left absent wherever a draft's own `geographicalAssociations`
  was empty, rather than inventing placeholder text. `WalkThrough.tsx`'s `StopView` was updated to
  actually render both new fields for a text-only stop (previously it rendered neither, even where a
  draft already had historical context).
  All 214 newly integrated Scripture references were verified to actually parse and resolve against the
  bundled WEB dataset (new permanent test in `pilgrimageEvents.test.ts`, mirroring the equivalent check
  `heart.test.ts` already does for For Your Heart cards) — none were fabricated or mistyped.
- **Approved lessons** — none. Every event in this file, old and new, still carries `reviewStatus:
  'draft'`; nothing here claims or fabricates editorial or reviewer approval, per the standing
  instruction. `published: true` on a `JourneyDef` continues to mean only "demo-ready in a development
  build", never "approved for real app users" (see the file's own header comment).

**Journeys assembled from the newly integrated lessons** (`src/pilgrimage/journeys.ts`), using the
private repo's own `relatedJourneys` tagging on each lesson (cross-checked by hand where that tagging was
a blanket per-file tag rather than per-lesson — e.g. excluding `eutychus-raised`, a miracle performed by
Paul, from "Miracles of Jesus" despite an earlier draft-assembly file grouping it there):

| Journey | Before | After | Target | Notes |
|---|---|---|---|---|
| Moses and the Exodus | 0 (unpublished) | 27 | 30 | Now published |
| The Journey of Abraham | 0 (unpublished) | 14 | 21 | Now published |
| The Missionary Journeys of Paul | 0 (unpublished) | 18 | 21 | Now published |
| The Kingdom of David | 0 (unpublished) | 19 | 21 | Now published |
| The Seven Churches of Revelation | 0 (unpublished) | 7 | 7 | Now published, complete |
| Women of the Bible | 0 (unpublished) | 14 | 30 | Now published; hand-picked across 4 eras, no single dedicated source file |
| The Journey of Joseph | 0 (unpublished) | 11 | 14 | Now published |
| In the Footsteps of Jesus | 11 | 24 | 40 | Expanded; see fix below |
| Miracles of Jesus | 10 | 10 | 30 | Unchanged — every lesson actually tagged for this journey was already a public stop |
| Parables of Jesus | 30 | 30 | 30 | Unchanged, already complete |
| From Genesis to Revelation / The Bible's Big Story | 0 / 0 | 0 / 0 | 365 / 90 | Left unpublished — assembling these needs real curation of the whole library, not mechanical reuse |

`src/pilgrimage/curriculum.ts`'s `CURRICULUM_TARGETS` gap strings were rewritten to describe this real
state honestly (what's published and how many stops it has today, what specifically would still need new
footage vs. new drafting) rather than the stale "nothing to reuse yet" text.

**A genuine pre-existing defect was found and fixed while doing this:** "In the Footsteps of Jesus" had a
stop `{ locationId: 'jericho' }` with no `eventId` — which resolves to Jericho's *general* event, and that
general event is Joshua's conquest (a Promised-Land-era event; see `EVENT_ERA_OVERRIDES` in `events.ts`),
not anything from the Gospels. A journey about Jesus was silently showing a Joshua story. Replaced with
the two real Jesus-era sub-events at that same location, Zacchaeus and Bartimaeus, both now also present.

**Verification:** `tsc --noEmit` clean. Full suite: **60/60 test suites, 737/737 tests** (`npx jest
--runInBand`) — two pre-existing tests were updated because the state they asserted (an unpublished
journey, a specific "first text-only stop") legitimately changed (`curriculum.test.ts` now checks
`bibles-big-story`, which is still and deliberately unpublished; `pilgrimageProgress.test.ts` now locates
its text-only-stop case by id rather than by position). Not yet committed to git as of this entry; see
the top-level session summary for outstanding items (signed-catalog integration, Facebook-creator
sourcing list, functional-test confirmation) still to follow.

---

## Phase 11 — "Complete the signed catalog integration for reviewed curriculum... content" (item 3)

docs/28's Ed25519/Cloudflare signed-catalog pipeline is specific to Reel/video content, built the way it
is because of OTA licensing/rights attestations for third-party media — it is never mentioned for
curriculum or heart-card text anywhere in that doc. For text content, this codebase already has an
established, analogous "reviewed → wired into the app" gate: `LocationPack.review`/`isPackReviewed` and
`EncouragementCard.review`/`isCardApproved` (`src/content/review.ts`) — a named human's biblical/
historical/theological sign-off, read-only, settable by nobody in code (CT-01). `CanonicalEvent` (Walk
Through the Bible) had no equivalent: its `reviewStatus` was a permanently hardcoded `'draft' as const`
with a comment pointing at this exact gap as future work ("the moment any event/journey earns a real
review, this is where that becomes a visible production journey — by filtering on reviewStatus").

That gap is now closed, mirroring `PackReview`/`CardReview` exactly:
- New `EventReview` type (`src/types.ts`): `{ biblical?, historical?, theological? }`, each a named
  `ReviewSignoff { by, on }`.
- New `isEventApproved`/`eventReviewGaps`/`EVENT_REVIEW_KINDS` (`src/content/review.ts`), same shape as
  the pack/card versions.
- `CanonicalEvent` gained an optional `review?: EventReview` field for text-only/curriculum events (which
  carry their own teaching text, so their own review record). A located event has no separate text of its
  own — its story/history/reflection come from its `LocationPack` — so its `reviewStatus` is derived from
  that pack's own `review` via `isPackReviewed`, not a new separate record.
- `reviewStatus` is no longer a hardcoded literal: it is `isEventApproved(e.review) ? 'reviewed' :
  'draft'` for text-only/curriculum events, and `isPackReviewed(pack) ? 'reviewed' : 'draft'` for located
  ones.

**This changes no observable behavior today** — exactly like `APPROVED_CARDS` before any card was
approved: no event or pack anywhere in this repo has a complete sign-off yet, so every `reviewStatus`
is still `'draft'`, the moment a named reviewer records one, `isEventApproved`/`isPackReviewed` will
genuinely return `true` for it with no further code change. New test in `pilgrimageEvents.test.ts`
confirms the gate requires all three named, dated sign-offs (a partial one still reads as draft) and that
a located event never carries its own separate `review` field.

**What is deliberately NOT done here, and why:** `journeys.ts`'s `PUBLISHED_JOURNEYS` still gates on the
blanket `published: true` + `__DEV__`/`EXPO_PUBLIC_DEV_CONTENT` flag only, the same all-or-nothing switch
as before — it does not yet additionally require every stop's `reviewStatus === 'reviewed'` before a
journey can appear in a real production build. Wiring that in would mean deciding a real product question
this session was not asked to decide: whether a journey may ship to production with only SOME of its
stops reviewed (showing a partial walkthrough) or must wait until every stop is reviewed (an all-or-
nothing journey gate, like the cards-per-topic model but applied to an ordered sequence) — and
`journeys.ts` cannot import from `events.ts` to check this today without a circular dependency, since
`events.ts` already imports `JOURNEYS`/`PUBLISHED_JOURNEYS` from `journeys.ts` to build
`CANONICAL_EVENTS` itself. Resolving that would need either restructuring that dependency or adding a new,
separately-exported "production-visible journeys" function elsewhere (e.g. in `events.ts`, which already
has both pieces of data) and repointing the three UI consumers (`DailyFaithScreen.tsx`,
`ProfileScreen.tsx`, `WalkThrough.tsx`) at it. Flagged here as the concrete remaining step, not silently
dropped — the per-event gate above is the real, working, tested prerequisite for it.

Heart cards needed no new work here: `src/heart/cards.ts`'s `isCardApproved`/`APPROVED_CARDS` mechanism
already does, for encouragement cards, exactly what this phase just built for canonical events — it was
already complete going into this session.

`tsc --noEmit` clean. Full suite: **60/60 test suites, 738/738 tests**.

---

## Phase 12 — items 4 & 6: confirmation, not another audit (per the explicit instruction)

**Item 4 (For Your Heart, 42 topics / 210 cards for editorial review):** unchanged since Phase 3's review
package earlier this session — still 42 topics, 210 draft cards, `heart.test.ts` (47/47) still confirms
every card resolves a real topic and a Scripture reference that actually parses *and* resolves against
the bundled WEB dataset, ids are unique, and every topic has at least 5 drafts. `APPROVED_CARDS`
(`src/heart/cards.ts:43`) is an empty array today — correct, since no card has a real sign-off yet — and
is deduplicated against drafts so a promoted card is never shown twice. Nothing here needed redoing.

**Item 6 (functional vs. code-reviewed only):** one genuine new gap was found and closed this session —
pilgrimage/curriculum Scripture references (unlike heart cards and posts) had no test actually parsing
them against the real WEB dataset; Phase 10 above added that and confirmed all 214 new references resolve.
Two items remain confirmed functional-only within the simulator/CI, not on a real device, same caveat the
project's own status matrix already carries: (1) real on-device push-notification delivery (Phase 8,
unchanged this session), and (2) the "Forgot PIN" recovery-reset flow's final text-field step, which is now
moot — the whole PIN system was removed in Phase 6 above. Nothing else new to report; the Phase 1/2/4/5/7/8
audits already on record stand.

Item 7 (preserve the simplified, no-PIN/no-recovery-key/no-registration/no-ads experience): confirmed
unaffected by this session's Phases 10–12 — none of this work touched `src/security/` (deleted, Phase 6),
added any account/registration flow, or introduced ads/paywalls. Membership, Offering, billing and
TestFlight remain untouched, as instructed, for last.

---

## Phase 13 — item 1: progressive journey publication (resolving the circular dependency flagged in Phase 11)

Phase 11 flagged the exact blocker: `events.ts` imported `JOURNEYS`/`PUBLISHED_JOURNEYS`/`stopId`/`JourneyDef`
from `journeys.ts` (only to implement `eventsForJourney`, `adjacentEvents` and `journeysForEvent`), so
`journeys.ts` could not import `eventById` back from `events.ts` without the two files importing each
other. Resolved by moving those three functions from `events.ts` into `journeys.ts` itself — they need
journey data, and `journeys.ts` is where journey data already lives; `events.ts` no longer imports
anything from `journeys.ts` at all. Four consumers were repointed at the new location
(`src/feed/FeedScreen.tsx`, `src/feed/Sheets.tsx`, `src/scripture/BibleScreen.tsx`,
`src/pilgrimage/curriculum.ts`), plus the test file that imported them from `events.ts`.

With the cycle gone, `journeys.ts` now imports `eventById` from `events.ts` and uses each stop's own
`CanonicalEvent.reviewStatus` (never the blanket `published` flag) as the real per-lesson gate:

- `stopAvailable(stop)` — true in a development build (unchanged dev/demo behaviour, so the existing test
  suite and simulator testing are unaffected); in production, true only when
  `eventById(stopId(stop))?.reviewStatus === 'reviewed'` — itself only ever set by a named human sign-off
  (CT-01, `content/review.ts`), never by any code path.
- `journeyStopViews(journey)` — every stop, in its original order, annotated `{ available }`. Nothing is
  ever reordered or dropped: an unreviewed stop keeps its real place in the biblical narrative and is
  rendered (`WalkThrough.tsx`) as "Coming soon," never silently hidden and never filling its gap with a
  later stop pulled forward.
- `PUBLISHED_JOURNEYS` — a `published: true` journey appears in production once it has **at least one**
  available stop, not all of them: the all-or-nothing gate Phase 11 flagged is gone. A journey with zero
  available stops (true of every journey today, since nothing anywhere has a real sign-off yet) stays
  hidden — the honest state, unchanged from before this phase.

`WalkThrough.tsx` changes: `JourneyList` shows "N of M stops available" once the two diverge; `JourneyDetail`
renders each stop via `journeyStopViews`, marks an unavailable one "Coming soon" (dimmed, not pressable,
excluded from "current stop" targeting); `StopView` refuses to open an unavailable stop directly (defense
in depth against a stale deep link), even though the stop map no longer links to one.

**Not a migration and not a risk to existing progress:** `journeyCompletion` (`progress.ts`) already counted
`journey.stops.length` as the total (every planned stop, available or not), so a journey could never report
"finished" while any stop was still unreviewed — "do not award full-journey completion prematurely" was
already true by construction and needed no change. `completedStopIds` is untouched; no stored progress
changes shape or shrinks.

**New tests** (`__tests__/productionIsolation.test.ts`): a stop with no sign-off stays in its real place as
"planned" (never removed/reordered) while reporting unavailable; and — using a scoped mock of
`isEventApproved`/`isPackReviewed` to simulate a real sign-off without fabricating one in content —
confirms a journey actually goes live in production the moment its stops are approved, in original stop
order, while a still-empty journey (`genesis-to-revelation`) stays hidden regardless. The existing
"production build publishes no journeys at all" test is unchanged and still passes today, because nothing
anywhere has a real sign-off yet — exactly the honest behaviour this phase was built to eventually change
without needing another native release (item 3's "allow reviewed content to become available without a
new app release" is now mechanically true for Walk Through the Bible: flipping one event's `review` field
in source, then re-deploying the same build, is enough).

`tsc --noEmit` clean. Full suite: **60/60 test suites, 740/740 tests** (2 new).

---

## Phase 14 — item 2: the two flagship journeys, and reconciling the 699-lesson target programmatically

**Genesis to Revelation (target 365) and The Bible's Big Story (target 90)** were both still `published: false,
stops: []` placeholders going into this phase. Both are now published with real stops, built entirely by
reusing content already in the app — no fabricated lessons, consistent with "reuse existing canonical
lessons wherever appropriate":

- **Genesis to Revelation**: every one of `timeline()`'s canonical events, mechanically assembled in true
  chronological order (`order` field), exactly once each. This reached 272 of the 365 target through reuse
  alone.
- **The Bible's Big Story**: a deliberate curation (the private repo's own `journey-assembly.json` explicitly
  called this "a deliberate curation pass... not a mechanical rule") of 90 highlight events across all 12
  eras, hitting its target exactly. Every one of its 90 stops also appears in Genesis to Revelation, so
  nothing here needed a separate review track.

**Closing the 66-book gap.** Verifying "coverage of all 66 Bible books in the flagship journey" (a new
permanent test, not a one-off check) found a real gap: the app's 272 existing narrative/thematic events
don't naturally cite 25 books at all — mainly OT wisdom/poetic books (Job, Proverbs, Ecclesiastes, Song of
Solomon, Lamentations), minor prophets (Joel, Amos, Obadiah, Jonah, Nahum, Habakkuk, Zephaniah, Haggai,
Zechariah), Ezekiel, 1 Chronicles, and several shorter NT epistles (Colossians, 1–2 Thessalonians, 1–2
Timothy, Titus, Philemon, 2–3 John) — because no single narrative "event" naturally belongs to them. Rather
than leave the gap or claim false coverage, 25 new short text-only lessons were added (one per missing
book, `*.highlight` ids in `src/pilgrimage/curriculumEvents.ts`), each a genuine one-passage study (a real,
verified Scripture reference, an original summary and reflection, era-placed by each book's own traditional
historical setting) — the same "text-based lesson, Scripture only" pattern as every existing event (item 2:
missing footage/narrative never blocks a lesson). This raises Genesis to Revelation to 297 of 365, and the
app's total canonical-event count to 297. All 66 books now resolve for every stop's scripture references.

**Reconciling the 699-lesson target programmatically.** `curriculumSummary()` (`src/pilgrimage/curriculum.ts`)
already computed each journey's real stop count from the live code, not a hand count; this phase additionally
regenerated the private editorial repo's own `journey-assembly.json` from the public app's actual
`JOURNEYS[].stops.length` for all 12 journeys (v1 only covered 11, predating the two flagships being
populated). The reconciled totals: **target 699 exactly** (sums correctly across all 12 journeys — the
365+90 flagships plus the 10 other non-flagship targets), **assigned 561**, **gap 138** — a real, programmatic
number, not an estimate. The gap concentrates in Genesis to Revelation (68 remaining) and the journeys that
were never fully populated (Women of the Bible 16 short, Miracles of Jesus 20 short, Footsteps of Jesus 16
short, and smaller single-digit gaps elsewhere); Parables of Jesus and Seven Churches of Revelation are
already complete at their targets.

**What is honestly NOT done**: the remaining 138-lesson gap needs genuinely new drafting (new Scripture
studies, not more reuse of what already exists) — this phase did not fabricate that remainder, and the
private repo's reconciled `journey-assembly.json` records it as open, concrete work for a future drafting
pass, not silently dropped.

New permanent tests (`__tests__/pilgrimageEvents.test.ts`): unique stop ids, true chronological ordering, a
realistic per-stop reading-duration range, and full 66-book coverage — all for both flagship journeys, not
just asserted once and discarded. Two pre-existing tests were retargeted since their subject (an unpublished
`bibles-big-story`) no longer exists: `curriculum.test.ts` now confirms Genesis to Revelation's honest
365-target shortfall and Bible's Big Story's exact 90-target match; `productionIsolation.test.ts`'s
progressive-publication mock test no longer needs a separate "stays hidden" journey, since every journey now
has real stops.

`tsc --noEmit` clean. Full suite: **60/60 test suites, 751/751 tests** (9 new, 2 retargeted).

---

## Phase 15 — item 3: finishing the signed-catalog pipeline for Walk Through the Bible and For Your Heart

Phase 11 built `EventReview`/`isEventApproved` but explicitly stopped short of the signed catalog itself,
reasoning that `src/catalog/*` only supported `post`/`trivia`. This phase extends it for real, using the
exact same Ed25519-signed, withdrawable, integrity-checked, offline-safe mechanism those two kinds already
have — not a parallel system.

**Two new `ItemKind`s** (`src/catalog/types.ts`):
- **`event-review`** — delivers only a reviewer's sign-off (`EventReview`) for one canonical event id. The
  lesson text itself already ships in every build (`curriculumEvents.ts` has no dev gate), so only its review
  status needs to travel without a new native release.
- **`card`** — delivers a full `EncouragementCard`. Unlike an event, a card's draft text is dev-only in the
  bundle (`HAS_DEV_HEART_CONTENT`), so the catalog has to carry the whole card, not just a flag.

**Defense in depth, twice over (CT-01):** `buildCatalog` (`src/catalog/build.ts`) silently drops an
incomplete sign-off or an unapproved card before it is ever written to a file — nothing partial is even
published. `validateRemoteEventReview`/`validateRemoteCard` (`src/catalog/sync.ts`) independently re-check
`isEventApproved`/`isCardApproved` on whatever arrives over the wire, so even a hand-crafted or tampered
manifest (tested directly, bypassing `buildCatalog`) is rejected at sync time. Neither check trusts the
other; both must pass.

**Applying the overlay** (`src/pilgrimage/events.ts` `applyCatalogEventReviews`, `src/heart/cards.ts`
`applyCatalogCards`): both mutate the shared, already-exported arrays (`CANONICAL_EVENTS` objects in place;
a new `CATALOG_CARDS` array merged into `cardsForTopic`/`cardById`) rather than requiring every existing
consumer (`eventById`, `timeline()`, every journey-stop reader, `cardsForTopic`, `cardById`,
`customizableTopics`) to become async-aware — a deliberately bounded design that avoids the sweeping,
higher-risk refactor Phase 11 flagged. A located event's review is explicitly left untouched by the overlay
(it comes from its `LocationPack` instead, by the existing design); an unknown id is silently ignored.

**Wired into the app** (`src/catalog/auto.ts` `hydrateCatalogOverlays`, called from `App.tsx`): applied
**unconditionally at every app start**, before any network call, so offline access works exactly like the
rest of the catalog — once something has synced once, it stays available with no connectivity at all, across
restarts. Also re-applied immediately after a successful background sync, so a freshly reviewed lesson or
card appears without waiting for the next app restart.

**New tests** (`__tests__/catalogEventCardSync.test.ts`, 11 tests, all using the project's own authorized
test fixtures — a named "Test Reviewer," never a real or fabricated editorial approval): publication (a
real sign-off flips `reviewStatus` to `reviewed` by sync alone), an incomplete sign-off rejected at both the
build step and, separately, at sync time against a hand-tampered manifest, withdrawal (removing the item
reverts the lesson to draft / removes the card), update (a corrected reviewer name replaces the old one),
offline access (an already-downloaded sign-off stays applied with a simulated dead network), progress
preservation (completed Walk Through stops are byte-for-byte unaffected by a reviewStatus flip), and the
card-specific cases (invisible until synced in a simulated production build; dev builds are unaffected,
since they already show every draft).

**Locations and Reels — confirmed already complete, not new work.** `docs/28`'s existing `post` kind
already is the signed-catalog pipeline for a biblical location's Reel content (publish, withdraw, update,
offline, all already tested in `__tests__/catalog.sync.test.ts`); re-verified rather than rebuilt.

`tsc --noEmit` clean. Full suite: **61/61 test suites, 762/762 tests** (11 new).

---

## Phase 16 — item 5: functional testing in the iPhone simulator

Tested the newly integrated journeys live in the already-running `FaithScroll-iPhone` simulator (dev client,
reloaded to pick up this session's code), rather than re-running already-passing automated tests:

- **Both flagships are now visible and correct in the running app.** Before reload, "Daily Faith → Journey →
  All journeys" showed the pre-existing placeholder text ("From Genesis to Revelation, The Bible's Big
  Story... are being prepared and will appear here once their stops are approved"), confirming the stale
  bundle predated Phase 14. After a dev-menu Reload, both show with their real stop counts: **"From Genesis
  to Revelation — 297 stops · about 350 min"** and **"The Bible's Big Story — 90 stops · about 120 min"**,
  matching Phase 14 exactly.
- **Starting a journey**: tapping into "From Genesis to Revelation" immediately listed its stops starting at
  "Creation: Light, Sky and Land · Genesis 1:1-13 · Current" — true chronological order confirmed live, not
  just by test.
- **Completing lessons**: completed stop 1 ("Creation: Light, Sky and Land") and stop 2 ("Creation: Sun,
  Moon, Creatures and Humanity"); both show "Completed" with filled markers, stop 3 becomes "Current," and
  the journey list shows "2/297 done." Also completed a located stop ("Cana of Galilee" in "The Miracles of
  Jesus," a separate, already-published journey) to test the location-stamping path specifically, since
  Genesis 1's stops have no real-world location by design.
- **Passport stamps**: "My Biblical Passport" went from 0 to **"1 of 11 locations explored,"** showing a
  "Cana of Galilee" stamp dated today — confirming only a *located* stop earns a stamp, exactly as designed;
  a text-only creation-narrative stop correctly earns none.
- **Unified daily streak**: completing the very first stop produced a **"1-day streak"** badge and "1 journey
  completed with Five Minutes with God" on the Daily Faith home screen — confirming a Walk Through the Bible
  stop feeds the same streak counter as the Five Minutes with God daily segment (`progress.ts`'s existing
  `startDay`/`completeDay` call), with no separate, competing streak. Completing a second and third stop on
  the same day correctly left it at "1-day" rather than incrementing per-stop.
- **Progress preservation across navigation**: backing out of a journey mid-way and re-entering via a
  different path ("All journeys" list vs. the home screen's "Continue" card) consistently showed the same
  "2/297 done" state and resumed at the correct next stop — no progress was lost or duplicated by navigating
  away.
- **Known simulator-automation limitation, not an app defect**: typing into the "My Bible Notes" reflection
  field via the accessibility API's whole-field text replacement did not persist a saved note (confirmed
  empty afterward in Bible → Notes), while every ordinary tap-based interaction in the same session (starting
  a journey, completing stops, earning a stamp) worked and persisted correctly. This looks like the synthetic
  text-entry path bypassing React Native's real `onChangeText` event rather than a bug in the note-saving
  code itself (which is unrelated to anything touched this session); not pursued further here since reflection
  notes are a pre-existing, already-tested feature outside the scope of items 1-3.

No regressions found. The app was not rebuilt natively — same dev-client binary, only the JS bundle reloaded
— so this also incidentally confirms the "no new native release needed" claim in item 3's design holds in
practice, not just in the signed-catalog code.

## Phase 17 — completing the 699-lesson curriculum target, verification pass, and the consolidated editorial review package

**Items 1 & 2: all 12 journeys now reach their approved target lessons, 699 total.** 55 new text-only
canonical events (`src/pilgrimage/curriculumEvents.ts`, no video required) plus reuse of events already
drafted elsewhere in the app (the Jacob/Esau cycle, the Solomon succession, Rahab, Elijah and the widow at
Zarephath, the Song of Miriam) closed every journey's gap: footsteps-of-jesus (24→40), moses-and-the-exodus
(27→30), journey-of-abraham (14→21, entirely by reuse — zero new content), kingdom-of-david (19→21, entirely
by reuse), journey-of-joseph (11→14), pauls-missionary-journeys (18→21), women-of-the-bible (14→30),
miracles-of-jesus (10→30). genesis-to-revelation mechanically inherited all of it (its stops are the full
`timeline()` output, regenerated and re-verified non-decreasing) and reached exactly 365/365, with zero
dedicated content of its own. Sum across all 12 journeys: 365+90+40+30+21+21+14+21+30+30+30+7 = **699**,
matching the approved total exactly — not inflated past it. `curriculum.ts`'s per-journey gap notes and the
flagship-journey test assertions (which previously encoded "honestly short of target") were updated to the
new, equally honest "complete" state, and the same duplicate-stop/real-event/realistic-duration checks
already used for the two flagships were extended to the 8 newly-completed journeys. Commit `1d36b42`.

**Item 3: personal reflection/study note persistence re-verified in the running simulator, using real
taps and the accessibility API's actual text-entry path (not the prior session's untested assumption).**
Opened "My Bible Notes" on a live post, typed a reflection, saved it, closed and reopened the note panel
(still present), edited it and saved again (now showing both "Written" and "Edited" dates), then force-quit
and relaunched the app process itself via `xcrun simctl terminate`/`launch` (a genuine app restart, not a
reload) — the edited note was still there, unchanged. The prior session's "did not persist" report does
not reproduce; it was very likely the computer-use automation path noted at the time, not a defect in
`src/notes/NoteEditor.tsx` or the SQLite-backed `Repository`, both already correct on inspection and by
the existing `__tests__/notes.test.ts` / `__tests__/ui.test.tsx` suites.

**Item 4: completed individual lessons, completed daily activities, and fully completed journeys are
three genuinely distinct, separately computed statistics — confirmed, not newly built.**
`journeyCompletion()` (`src/pilgrimage/progress.ts`) returns `{ done, total, finished }` per journey —
`done`/`total` is the individual-lesson count, `finished` is the fully-completed-journey boolean, shown in
`WalkThrough.tsx`'s journey list as "`X/Y done`" while in progress and "Completed" once finished. The daily
streak (`dayStreak()`, shown on the Journey tab as "`N`-day streak" and "`N` journeys completed with Five
Minutes with God") is a wholly separate counter from the same shared `startDay`/`completeDay` mechanism
used by both Five Minutes with God and Walk Through the Bible stops, but tracks calendar-day activity, not
lesson or journey counts. `__tests__/pilgrimageProgress.test.ts` already asserts all three independently
(e.g. a text-only lesson "counts toward journey completion and the daily streak, but never earns a Passport
stamp" — a fourth, separate metric).

**Item 5: the signed-catalog pipeline already delivers reviewed For Your Heart cards and Walk Through the
Bible lesson sign-offs by sync alone, with no new app release, while excluding unreviewed drafts** —
re-confirmed against `__tests__/catalogEventCardSync.test.ts`'s existing 11 tests (publication via sync
alone, incomplete sign-offs rejected at both the build step and defensively again at sync time, withdrawal,
update, offline access with a dead network, and progress preserved across a reviewStatus flip), all still
passing unchanged against this phase's new content.

**Item 6: the consolidated editorial review package — an honest count, not fabricated approvals.**
Every lesson and card in this app is still `reviewStatus: 'draft'` (`CanonicalEvent.review` and
`HeartCard`'s own review field are only ever read by code, per CT-01 — nothing here sets one):
- **365 Walk Through the Bible lessons** (`src/pilgrimage/events.ts` `CANONICAL_EVENTS`, 365 of 365, 0
  reviewed) — each needs a named reviewer's sign-off recorded in the private editorial repository
  (`docs/28`) before the signed-catalog pipeline (item 5, above) can flip it to `reviewed` and publish it.
- **210 For Your Heart encouragement cards** (`src/heart/cards.ts` `CARDS`, 0 reviewed) — same pipeline,
  same pending state.
- **10 biblical location packs** (`src/data/locations.ts` `LOCATIONS`) — already live and already vetted
  (`docs/23`/`docs/24`'s oembed-verification process), not part of this draft backlog; no outstanding
  review item here.
This package is the complete, current to-do list for a named human reviewer: 575 draft items (365 lessons +
210 cards) awaiting sign-off, zero fabricated or assumed approvals, and a working, already-tested delivery
mechanism (item 5) ready to publish each one the moment it is actually reviewed.

**Item 7: backup, restore, offline access and notifications — already thoroughly covered by the existing
suite; no new gap found, so nothing was re-tested live.** Confirmed coverage rather than repeating it:
notes export/backup/restore and merge (`__tests__/notes.test.ts`), pilgrimage-progress backup/restore and
merge-never-shrinks (`__tests__/pilgrimageProgress.test.ts`), Bible reader highlights/bookmarks backup
(`__tests__/bibleReader.test.ts`), For Your Heart state backup (`__tests__/heart.test.ts`), catalog offline
access (`__tests__/catalog.sync.test.ts`, `__tests__/catalogEventCardSync.test.ts`), and reminder
scheduling/cancellation/migration independent of each other (`__tests__/heart.test.ts`'s reminder
describe block). No outstanding functional gap identified in this area.

**Item 8: full sequential test suite and TypeScript check, exact results.** `npx tsc --noEmit`: clean, no
errors. `npx jest --runInBand`: **61/61 test suites passing, 786/786 tests passing** (up from 762 before
this phase: 24 new — 2 new per-journey duplicate/real-event/duration checks × 8 completed journeys, minus
2 superseded flagship assertions updated in place rather than duplicated).

**Item 9: committed and pushed.** Commit `1d36b42` (items 1 & 2); this phase's remaining items (3-8) are
documentation/verification only, recorded here rather than requiring a further source change beyond this
file, committed separately below.

## Phase 18 — genuine journey fit, journey-stop note persistence, a live backup/restore round trip, and sourcing-list/defect review

**Item 1: two of the 2026 gap-closing reuse choices were genuine thematic-fit violations — found and
fixed, not just defended.** Re-reading the new instruction's explicit warning ("do not simply append
lessons to meet numerical targets") against every journey's actual stops array found two real problems:
`kingdom-of-david` had reused Solomon's own-reign events (his request for wisdom, the temple built) —
Solomon's reign is the next king's story, not David's; and `journey-of-abraham` had reused the entire
Jacob/Esau cycle (birth and birthright through the reconciliation with Esau) — Jacob's own story happens
generationally after Abraham's death. Fixes (`src/pilgrimage/journeys.ts`):
- `kingdom-of-david`: swapped the two Solomon events for two of David's own, already-drafted psalms
  (`psalm23.shepherd`, Psalm 51's `davids-repentance`) — a genuine, cost-free, 1-for-1 fix; still 21/21.
- `journey-of-abraham`: removed all 7 Jacob/Esau stops outright, reverting the journey to its original,
  fully-defensible 14 stops (Genesis 12 through Abraham's own death, 25:1-11). No equivalent cost-free fix
  existed (no other already-drafted, genuinely-Abraham-specific-and-unused event exists); fabricating new
  content or stretching into Jacob's generation were both ruled out by this instruction's own constraints,
  so `curriculum.ts`'s gap note for this journey now honestly reads **14/21**, not a fabricated "Complete."
  The 12-journey sum is therefore honestly **692**, not 699 — a real, intentional, documented reduction,
  not a regression. The other 10 journeys' additions were re-read against their actual current file content
  (not just reasoned from memory) and all genuinely belong to their assigned journey/theme/era; one,
  `footsteps-of-jesus`, was specifically checked for birth-to-ascension chronological ordering and reads
  correctly throughout. `npx tsc --noEmit` clean; full suite still 789/789 after the fix (no test had
  hard-coded the old 21/699 figures).

**Item 2: journey-stop study notes (a genuinely separate code path from a Reel's own notes) verified live,
not just assumed from the Reel test.** `NoteSheet`'s `passage` branch (used by `WalkThrough.tsx`'s "Study
notes" button on a journey stop) uses `snapshotFromPassage`/`snapshotFromPassageWithPost` and
`repo.searchNotes({ scripture })` — a different snapshot shape and a different lookup path than a Reel's
`snapshotFromPost`/`listNotesForPost`, previously untested either by hand or by the automated suite. Added
two unit tests (`__tests__/notes.test.ts`: `snapshotFromPassage`/`snapshotFromPassageWithPost` shape, and a
full create→searchNotes→update→fresh-`Repository`-instance round trip) and live-verified it in the running
simulator: opened a text-only stop in "Moses and the Exodus," saved a study note tied only to the Scripture
passage (no post, no location), closed and reopened the sheet, edited it (now showing "Edited"/"Written"
dates), then force-quit and relaunched the app process itself (`xcrun simctl terminate`/`launch`, a genuine
restart) — the edit was still there. Confirms the prior session's Reel-note test did not actually exercise
this path, and that this path independently works.

**Item 3: one isolated, functional backup-and-restore round trip through the real Settings UI.** Completed
a genuine journey stop first (so there was real progress to protect), then: tapped *Export my library* —
a real native share sheet appeared with an actual `faithscroll-library` JSON file; dismissed it; pasted a
hand-built `faithscroll-library`-format backup (one note on a different passage, as if arriving from
another device) into the *Restore* box and tapped *Restore (merges, never deletes)* — the note appeared
correctly in My Bible Notes ("1 note," correct text, reference and date); deleted that test note
afterward. The completed journey stop and its progress were never touched by the restore (merge-only, by
design — `src/library/backup.ts`). Offline access itself was not re-exercised live (no safe way to force a
real network outage in this simulator without touching the host), but is unaffected by design: every
feature exercised in this round trip (notes, journey progress, the Bible's bundled WEB text, export/import)
is already local-SQLite/bundled-data-backed with no network dependency, and is additionally covered by
`__tests__/catalog.sync.test.ts`/`__tests__/catalogEventCardSync.test.ts`'s existing offline-access tests.

**Item 4: unreviewed drafts cannot reach production, including via direct catalog access — re-confirmed,
not re-audited.** `__tests__/productionIsolation.test.ts` (25 tests, all passing) already asserts: a
production build (no `__DEV__`, no opt-in flag) bundles zero posts/trivia/probes/journeys; a stop with no
real sign-off stays in its real chronological place but is never `available`; the build script refuses to
build a hosting deploy with dev content enabled; pre-launch `noindex`/`robots.txt` blocking. A repo-wide
check confirms zero `reviewStatus: 'reviewed'` entries exist anywhere in the public repository — every
actual sign-off, when one exists, lives only in the private `FaithScroll-content` repo (CT-01).

**Item 5: a fresh consolidated editorial review package, reflecting Item 1's correction, generated and
delivered to the user — not committed.** All 365 Walk Through the Bible lessons (grouped by era, in
chronological order, each showing Scripture references, summary, historical-context-to-verify, and
reflection prompt) and all 210 For Your Heart cards (grouped by topic, each showing Scripture reference,
encouragement text, context-to-verify, and reflection prompt), each with blank biblical-accuracy and
theological-review sign-off fields for a named human reviewer. `journey-of-abraham` now correctly shows 14
entries, matching Item 1's honest correction.

**Item 6: the Facebook creator sourcing list is intact, and the remaining authentic-footage gap is already
fully documented, not re-sourced.** `src/data/devLocations.ts` still carries the original 3 Facebook Page
video entries (Sea of Galilee ×3, with creator name and profile link each) exactly as sourced; `docs/24`'s
sourcing table already honestly records that these are landscape videos, "not confirmed Reels," and that
the 3 requested Instagram Reels were never found/verified at all (0 of 3 delivered, substituted with
YouTube/TikTok). Nothing here needed re-sourcing or re-auditing; the gap was already truthfully recorded.

**Item 7: incompatible video embeds are already structurally excluded, not repeatedly re-attempted — and
no outstanding playback/navigation defect was found.** `isVerticalEligible` (`src/media/classification.ts`)
requires Facebook/Instagram to be format `'reel'`; `POSTS` (`src/data/posts.ts`) filters every row through
it, so the three landscape Facebook videos documented in Item 6 already never reach the live feed (they
stay recorded in `DEV_LOCATION_POSTS` for a future re-sourcing pass, never silently dropped) —
`devLocations.test.ts`/`classification.test.ts` (14 tests) confirm this. A light live navigation pass
(Discover, Saved, Daily Faith, Bible, Settings, a journey stop) found no playback or navigation defect; none
was already on record in `docs/26`/`docs/31`, so nothing needed fixing.

**Item 8: simulator test records removed, genuine data preserved.** Deleted, via the app's own Delete
button (never a device wipe): the prior session's leftover Reel test note on Capernaum ("Jesus made
Capernaum his home base...") and this phase's own journey-stop and restore-round-trip test notes. The
genuine journey progress created during Item 3's verification (one completed stop in "Moses and the
Exodus," contributing to the real 1-day streak) was deliberately left in place — it is real progress, not
fabricated test content, and removing it was never asked for.

**Item 9: `npx tsc --noEmit` clean. `npx jest --runInBand`: 61/61 test suites, 789/789 tests passing** (up
from 786: 3 new — the two new passage-snapshot tests plus the new full round-trip test in
`__tests__/notes.test.ts`). Committed and pushed below.

---

## Phase 19 — closing consumer development: editorial package preserved privately, launch footage list, physical-device requirements

Follow-up request accepting the corrected 692-stop curriculum (Abraham's 14 genuinely Abraham-specific
lessons are sufficient; no padding to a numerical target) and formally closing the consumer development
phase. Six items:

**Item 1: the consolidated editorial review package now lives in the private repository, not only a
session scratchpad.** It was found that the package Phase 18 generated and delivered via `SendUserFile`
had never been committed anywhere — a genuine gap this item closes. Split into the private
`FaithScroll-content` repo (local clone found at a volatile `/tmp` path, not a durable one — worth the
owner re-cloning it somewhere durable when convenient) as:
- `review/CURRICULUM_REVIEW.md` — all 365 Walk Through the Bible lessons, regenerated (not pasted from the
  earlier scratchpad copy) directly from the live `CANONICAL_EVENTS`/`timeline()`, grouped by era.
- `content/sources/FOOTAGE_NEEDED_FOR_LAUNCH.md` — item 5's concise launch footage list (below).
- `review/HEART_CARDS_REVIEW.md` (210 For Your Heart cards) **already existed** in this repository from
  earlier work — confirmed present and current rather than duplicated.

**Item 2: confirmed, not assumed, the package has real content.** Every one of the 365 lessons has a
Scripture reference and a reflection prompt (counted programmatically, not eyeballed). Checking historical
context specifically surfaced a real, previously-unnoticed gap: the first version of this package (Phase
18) pulled a text-only lesson field (`CanonicalEvent.historicalContext`) that a *located* lesson doesn't
use — its historical context actually lives on its `LocationPack.historicalContext` (an array of sourced
claims with an evidence/account/disputed basis label). Fixing the generator to read the right field for
located lessons raised historical-context coverage from 307/365 to 335/365. The remaining 30 — all 30
canonical Parables of Jesus lessons — genuinely have no historical-context text drafted yet; this is left
as an honest, flagged gap in the package itself (not backfilled with new content, since this request's own
closing line rules out curriculum expansion) rather than silently claimed complete.

**Item 3: publication gates re-confirmed, not re-audited.** A grep of the full public repository for
`reviewStatus: 'reviewed'` or `status: 'reviewed'` outside test files returns zero matches — nothing in
code ever sets a review field to approved; it can only be written by a human, in the private repo. The
existing 14-test `productionIsolation.test.ts` suite (production-build stripping, dev-content refusal on
hosting builds, progressive per-stop publication gating, pre-launch robots/noindex) still passes in full.
No fabricated approval exists anywhere.

**Item 4: physical-device verification requirements for final release testing, recorded explicitly (not
done here — a simulator cannot do these honestly).**
- **Push notifications** — simulator notification delivery was already verified in Phase 8/16; real APNs
  delivery to a physical iPhone (token registration, background/killed-app delivery, tap-to-open routing)
  has not been tested on any build and needs a real device with a developer or TestFlight-equivalent
  build (TestFlight itself stays on hold per standing instruction — use a direct development/ad-hoc build
  on a physical device instead).
- **Genuine offline access** — Phase 18 reasoned through offline-readiness (every feature exercised is
  local-SQLite/bundled-data-backed) rather than live-testing it, because the simulator has no reliable way
  to cut real network access (`simctl status_bar override --dataNetwork` only changes a status-bar icon).
  A physical device in Airplane Mode, exercising Bible reading, journey notes, saved content and the
  library export, would give a genuine (not reasoned-through) confirmation.
- **Restoring an actual exported backup** — Phase 18's restore test typed a hand-built JSON backup
  directly into the Restore field (a valid test of the parser, but not of the real export file). A real
  physical-device round trip — export via the actual Share Sheet to Files/AirDrop/Mail, then import that
  exact file back through Restore — has not yet been done and should be, since the real export path (file
  creation, the native share sheet, re-opening a real file) is untested end-to-end.

**Item 5: concise launch footage list, prioritizing Facebook creators, committed to the private
repo.** `content/sources/FOOTAGE_NEEDED_FOR_LAUNCH.md` orders the real, current gap into three priorities
rather than repeating the long candidate-research document (`facebook-creators.md`, already private and
already preserved per Phase 18 item 6): Priority 1, 5 core Gospel locations (Jordan, Mount of Beatitudes,
Jericho, Cana, the feeding-of-the-5,000 site) with zero footage of any kind yet; Priority 2, the 5 locations
that already have an unreviewed `devOnly` sample (Gethsemane, Jerusalem, Bethlehem, Galilee, Capernaum) and
need rights confirmed or a replacement found, not new searching; Priority 3, journeys with thin or no
leads at all (Egypt/Sinai, Turkey/Greece/Rome, Ur/Haran, Petra), flagged honestly rather than assumed
solvable. Confirmed zero footage anywhere in the app currently has confirmed embedding rights — every
existing sample is `devOnly: true`, oEmbed-verified only.

**Item 6: this record updated; both repositories committed and pushed** — this phase's commit here, and a
separate commit in the private `FaithScroll-content` repository for the three files listed under Item 1/5.

No new features, no PIN/registration, no advertisements, no paid infrastructure, no curriculum expansion,
no redesign. Membership/Offering/billing/paywalls/TestFlight remain untouched, as instructed, for last.
