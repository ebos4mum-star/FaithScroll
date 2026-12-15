> **Historical (Phase 2).** Statements below such as "no backend" describe Phase 2 only. See docs/12 and docs/15 for the current state.

# 08 · Phase 2 — local-first product (what was built and how far it is verified)

Evidence levels as in `00-status-matrix.md`. **Nothing here has run on a phone or emulator.** No backend, no remote AI, no paid API, no uploads, no Supabase.

## Navigation
Five tabs (`App.tsx`): **Home · Discover · Prayer · Daily Faith · Profile**. There is no Create tab (asserted by a test). Home stays mounted (scroll position kept, players pause off-tab); other tabs mount on demand so their players stop.

## Home (immersive Faith Feed)
- Header removed to maximise media; the mute control and a format label (Video / Short / Reel / Photo / Slideshow) sit in the native attribution row **below** the player. Nothing overlays an embed.
- Same page for every provider/format; the provider's own restrictions still govern (e.g. Instagram/Facebook tap-to-play).
- All eight actions kept (Like, Comment, Save, Share, Note, Heritage, Scripture, Prayer). The Prayer sheet gained **Save this prayer**.
- Order comes from the on-device recommender; optional trivia cards are interleaved.

## Local personalisation (`src/reco`, `src/state/prefs.ts`)
Inputs: chosen interests, content category/topics/characters/location, likes (×3), saves (×4), notes (×4), views (decayed, 14-day half-life), preferred language. Novelty bonus, recent-repeat penalty, language mismatch penalty, no same-pack back-to-back. Deterministic; explainable (`whyShown`). **Nothing leaves the device.** Viewing history is excluded from the library export.

## Discover (`src/discover`)
Facets: location, character, Scripture book, miracle, historical event, spiritual topic, plus text search and story cards. Built from the existing catalog (taxonomy added to the 10 packs). Selecting a result opens the post in Home.

## Five Minutes with God (`src/daily`)
Deterministic per local date; avoids recently completed packs, prefers interest matches. Five steps: Scripture → Watch (embedded media) → Teaching → Prayer (heritage-specific) → Reflect (private). Progress persists in SQLite; previous journeys listed; optional single local reminder via `expo-notifications` behind an adapter. No streaks, points or remote generation.

## Bible trivia
20 questions (2 per pack) with explanation + Scripture reference after answering. Optional (Settings toggle, Skip button), one card per ~5 posts, answered questions never repeat, no scoring.

## Prayer Wall (preparation)
`src/prayer/contracts.ts` is the UI↔data contract (requests, anonymous display, encouragement, answered, "I prayed for you"); `store.ts` is the on-device implementation. **Honesty rules, enforced by tests:** sample rows are labelled "Sample · demonstration only"; the screen carries a "Demonstration data — not a live community" banner; `prayedCount` is `null` for all local/demo data so no fabricated counts or engagement are ever shown (only "You prayed"); only the author may mark answered/delete; own requests say "Only on this device · not shared".

## Spiritual library (Profile)
My Bible Notes (unchanged screen), saved posts, saved prayers, viewing history (clearable), Daily Faith history, personal reflections (create/edit/delete), settings (interests, language, trivia, developer tools incl. Probe + Diagnostics), export/restore of a `faithscroll-library` v1 JSON (merge-only, newer reflection wins). Export uses the OS share sheet; nothing is uploaded.

## Data
SQLite schema v3 (migrates from v2 in a transaction): `view_history`, `trivia_answers`, `saved_prayers`, `reflections`, `daily_progress`, `prayer_requests`, `prayer_prayed`, `prayer_encouragements`.

## Verification summary
| Area | Automated (real SQL / pure logic) | Mocked UI | Needs device |
|---|---|---|---|
| Schema v3, stores, prayer wall rules | ✅ | | |
| Recommender, discover, journey, trivia interleave, reminder scheduling logic, library backup | ✅ | | Perceived quality of ranking with real use |
| Five tabs, onboarding, Prayer/Discover/Daily/Profile flows | | ✅ (mocked WebView) | Layout, safe areas, keyboard, touch targets, scrolling feel |
| Local notifications | ✅ via adapter (permission denied path, scheduling call) | | Real permission prompt and delivery at the chosen time |
| Embedded playback in Daily Faith Watch step | | ✅ wiring | Everything the provider does |
