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

## Phases 2–9

Not yet started this session. Plan (update as work proceeds):

2. Walk Through the Bible — count existing lesson drafts against the 699-assignment/12-journey target
   before writing anything; reuse canonical lessons.
3. For Your Heart — 210/210 cards already written (confirmed: `src/heart/draftCards.ts` has exactly 210,
   `src/heart/topics.ts` has exactly 42 topics); **0 of 210 carry a reviewer sign-off**
   (`review:` field), so production ships 0 cards today (`src/heart/cards.ts` gate). Verify functionality
   with dev content; prepare the consolidated editorial review package; do not fabricate approval.
4. Bible experience (Read/Scroll, offline, search, highlights, notes, etc.) — verify against existing
   tests.
5. Biblical Passport / streaks / achievements — verify, fix genuine defects only.
6. Optional PIN — verify remaining flows.
7. Backup/restore/offline — real round-trip tests with isolated records.
8. Notifications — verify scheduling/cancellation/permissions; distinguish simulator vs device delivery.
9. Consumer polish — fix concretely broken things found along the way; no redesign.
