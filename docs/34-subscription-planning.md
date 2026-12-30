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

## Sunday Offering (owner decision, 2026-12-30)

- A separate, smaller purchase: starting at **$1.99 for seven days of Plus access**.
- **Does not auto-renew.** It is a one-time purchase of a fixed, time-boxed entitlement window, not a
  recurring charge.
- **No advertisements** anywhere in the app, in any tier — unchanged, already true today, and not something
  this purchase changes.
- Explicit owner framing: Sunday Offering is to be treated and presented as a **paid digital-access
  purchase** — seven days of the Plus feature set — **not as a charitable donation, tithe, or offering in
  the religious-giving sense**, even though its name evokes that. This matters for both store-policy
  classification and in-app copy: no "donate" language, no implication of a tax-deductible or
  charitable-giving transaction, no receipt framed as a donation receipt.

### Applicable Apple App Store billing requirements (research, not yet implemented)

- **Product type:** A fixed-duration, non-recurring grant of access is Apple's **non-renewing subscription**
  IAP type, not a consumable. Apple's own distinction (App Store Connect Help / Human Interface Guidelines):
  a consumable is something that depletes with *use* and can only run out by being used up; a non-renewing
  subscription grants a service for a **limited duration that does not auto-renew**, which is exactly Sunday
  Offering's shape. There is first-hand developer-forum evidence of Apple App Review rejecting a *consumable*
  that was really a 30-day access window, citing the guidelines — so filing this as a consumable instead of
  a non-renewing subscription is a real rejection risk, not a theoretical one. (Apple's separate "expiring
  consumables" program is a narrow exception for generative-AI token credits and does not apply here.)
- **Guideline 3.1.2(c) disclosure requirements:** the purchase flow must clearly state the subscription
  title, the exact length (7 days), the price ($1.99 or the then-current starting price), and provide
  working links to the Privacy Policy and Terms of Use/EULA at the point of purchase.
- **Restore Purchases:** non-renewing subscriptions do **not** restore automatically across a user's devices
  the way auto-renewable subscriptions do — Apple expects the app to implement its own "Restore Purchases"
  affordance that replays the user's non-renewing-subscription purchase history from the receipt. If Sunday
  Offering access needs to follow a user to a second device within its 7-day window, this restore flow is
  required engineering, not optional polish.
- **No real-world/charitable framing:** keeping the purchase framed as a digital-access product (per the
  owner's explicit instruction above) also avoids Apple's separate, stricter rules for real charitable
  donations inside apps (which push toward external payment rails, not IAP). Any in-app copy, receipt text,
  or marketing language must stay on the "7 days of Plus access" framing and avoid "donate"/"offering-as-
  gift" wording.
- Guidance here is based on current public Apple documentation and developer-forum precedent, not a
  from-Apple pre-clearance; the exact current text of Guideline 3.1.2 and 3.1.2(c) should be re-checked
  against developer.apple.com at implementation time, since App Review language and enforcement emphasis do
  shift between guideline revisions.

### Applicable Google Play Billing requirements (research, not yet implemented)

- Google Play's one-time products are only **consumable** (usage-depleted, re-purchasable) or
  **non-consumable** (one-time purchase, permanent benefit) — neither is a native fit for a *time-boxed*
  7-day entitlement; Google's official one-time-products documentation does not define a one-time product
  type with a built-in fixed expiry.
- The closer native fit on Android is Google Play Billing's **subscription with a prepaid (non-auto-renewing)
  base plan**: Play Billing Library v6+ supports subscription base plans that are prepaid for a fixed
  duration and do not renew automatically unless the user explicitly extends — which matches "does not
  auto-renew" directly, using Android's subscriptions object rather than its one-time-products object.
- This means **Apple and Google do not have a symmetric native product type** for Sunday Offering: iOS maps
  to a non-renewing subscription IAP; Android maps to a prepaid, non-auto-renewing subscription base plan.
  An alternative, store-agnostic approach also worth weighing at implementation time: sell it as a plain
  one-time (consumable-shaped) purchase on both stores and make FaithScroll's own backend the sole source of
  truth for the 7-day expiry window (receipt/purchase-token validated server-side, entitlement end-date
  computed and enforced by FaithScroll, not by either store's subscription machinery). That keeps both
  platforms' purchase flows simpler but shifts all expiry correctness onto our own backend.
- Either way, Google's lifecycle guidance recommends backend purchase processing and real-time entitlement
  tracking (Real-Time Developer Notifications) rather than only trusting on-device purchase state — relevant
  if Sunday Offering access needs to be consistent across a user's devices within the 7 days.

## Explicitly not decided here

- Exact mechanics of a "per week" counter (rolling 7 days vs. calendar week), what happens to a reel
  mid-playback when the weekly allowance is reached, or whether the counter resets client-side or needs a
  backend component — all implementation detail for whenever this phase is actually built.
- Whether any already-shipped free experience (Daily Faith, For Your Heart, Prayer, Reflection, Time
  Capsule, Footprints of History, Life in Bible Times, Christianity Around the World, Biblical Journeys,
  Bible Geography) becomes entitlement-gated — per every prior round's delivery report, all of these remain
  **entirely free today**, and this document does not change that.
- Whether richer Time Capsule reminders (flagged as an open question in `docs/33` §8) are ever gated.
- **Sunday Offering's final product-type decision** (Apple non-renewing subscription + Android prepaid
  subscription base plan, vs. a store-agnostic consumable-shaped purchase with FaithScroll's backend as the
  sole source of truth for the 7-day window) — needs explicit owner/engineering sign-off before
  implementation, since it changes how much entitlement logic lives in App Store/Play Billing vs. our own
  Supabase backend.
- Whether Sunday Offering access **stacks or overlaps** with an existing Plus subscription (e.g., a Plus
  monthly subscriber buying a Sunday Offering — does it do nothing, extend their period, or simply go
  unused?) — not decided.
- Whether Sunday Offering needs a **starting-price escalation** path (the owner's phrasing, "starting from
  $1.99," implies the price may change over time or by cohort) — not decided; today's one number to build
  against is $1.99.
- The exact Restore-Purchases UX for Sunday Offering on iOS (per the Apple section above, non-renewing
  subscriptions don't restore automatically — whether FaithScroll needs a visible "Restore Purchases" button
  somewhere, and where, is unresolved).
- Whether purchase/receipt validation and entitlement-window enforcement will be server-side (Supabase)
  or client-only — directly affects both the Apple/Android product-type decision above and offline
  enforcement of the 10-reels/week and 10-saved-reels limits.

## Why this is recorded now

The owner asked for the reel-allowance numbers (2026-12-28) and, separately, the Sunday Offering pricing and
billing-classification research (2026-12-30) to be captured in the subscription planning documentation
during phases that otherwise touch no entitlement code, so that a future subscription-implementation phase
starts from an unambiguous, dated record of what was actually approved and researched, rather than a verbal
instruction that could drift in memory.
