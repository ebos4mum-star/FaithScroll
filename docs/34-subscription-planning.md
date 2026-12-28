# FaithScroll — Subscription Planning (not yet implemented)

Status: **planning record only**. No subscription, purchase, billing, paywall, or entitlement-gating code
has been written for any of the decisions below. `src/tipping/` remains the app's only real entitlement
module, and it is unchanged. FaithScroll Plus (`src/screens/PlusScreen.tsx`, `src/plus/PlusArt.tsx`) remains
a design-only preview, reachable only through the hidden `__DEV__` + 5-tap developer gate, never shown to a
production user. Implementing any of this is a separate, owner-approved future phase.

This doc exists so future implementation work has one place to read the owner's actual pricing/entitlement
decisions, rather than reconstructing them from scattered mentions across round-by-round delivery reports.

## Approved future prices (unchanged, first recorded in `docs/33`)

- Monthly: **$4.99**
- Annual: **$19.99**
- Lifetime: **$29.99**

## Free-tier reel allowance (owner decision, 2026-12-28)

- Free users receive **10 geographical reels per WEEK**, not per day. ("Geographical reels" means the
  location-pack reel content Home/Discover/journeys surface today — this is a *future* limit on how many
  of those a free user may watch in a rolling week, not a change to anything currently shipped.)
- The separate **10 saved reels** allowance (how many reels a user may bookmark/save at once) is
  **unchanged** by this decision — it is a distinct limit from the weekly watch allowance above.
- **Plus receives unlimited reels** — no weekly watch cap, no saved-reel cap.

## Explicitly not decided here

- Exact mechanics of a "per week" counter (rolling 7 days vs. calendar week), what happens to a reel
  mid-playback when the weekly allowance is reached, or whether the counter resets client-side or needs a
  backend component — all implementation detail for whenever this phase is actually built.
- Whether any already-shipped free experience (Daily Faith, For Your Heart, Prayer, Reflection, Time
  Capsule, Footprints of History, Life in Bible Times, Christianity Around the World, Biblical Journeys,
  Bible Geography) becomes entitlement-gated — per every prior round's delivery report, all of these remain
  **entirely free today**, and this document does not change that.
- Whether richer Time Capsule reminders (flagged as an open question in `docs/33` §8) are ever gated.

## Why this is recorded now

The owner asked for this specific number (10 geographical reels/week, not/day) to be captured in the
subscription planning documentation during a content-completeness phase that otherwise touches no
entitlement code, so that a future subscription-implementation phase starts from an unambiguous, dated
record of what was actually approved, rather than a verbal instruction that could drift in memory.
