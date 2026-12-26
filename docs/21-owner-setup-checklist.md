# 21 — Making FaithScroll operational: status, and your one setup checklist

Written for reading on a phone. Anything marked **ASK** needs your approval before I do it; **YOU** means only you can do it (accounts, payments, identity).

## 0. Round B update (2026-12-17): community sign-in is now anonymous, not email

Everything below section 0 describes the **old** email/OTP design (Resend, 6-digit codes, "Confirm email"). That design has been **replaced**, by your own decision, with Supabase Anonymous Authentication. Read this section first; treat the Resend/OTP steps further down as historical.

- **What changed:** the moment someone prays for a request, posts, responds, likes or comments, FaithScroll silently calls Supabase's `signInAnonymously()` and gets a real, persistent identity — no email, password, OTP, or registration screen, ever. Just browsing the Prayer Wall or Reels never creates one. Migration `supabase/migrations/0010_anonymous_auth.sql` adds this (auto-creates a `guest_xxxxxxxx` profile on sign-in, and hardens `is_moderator`/`is_admin` to never treat an anonymous session as staff).
- **Resend/SMTP is no longer needed** for the ordinary community experience at all — step A.3/A.4 below (OTP + Resend) only matters again if you ever bring back email accounts.
- **The administrator/moderator console (`admin/moderation.ts`) still uses real email + password sign-in** (never anonymous) — exactly as before, except the old send-code/verify-code flow is now a single password field. You still create that one account yourself in Supabase Dashboard → Authentication → Users → Add user, then grant it the `admin` role with the SQL statement in A.8.
- **Settings screen renamed:** "Community account" is now "Community settings" (display name, my shared requests, my testimonies, notifications, blocked people, guidelines, privacy info, sign out / delete my community data). No Profile tab was added — none of this lives in a new tab.
- **Round C update (2026-12-18): live two-session verification complete, community functionality is DONE.** With anonymous sign-ins and "Allow new user signups" both turned on, live-tested against the real project with two independent anonymous sessions: prayer requests, prayer counts, testimonies, Reel likes, comments, replies, notifications, reporting, blocking (mutual, as designed — a block hides content both directions), moderation (queue, resolve report, hold/release a post), session persistence across reconnects, and account deletion. Confirmed by direct REST/RPC access (not just the app's client) that anonymous authors are never exposed server-side. Confirmed anonymous sessions hit the same per-type rate limits as any account — no bypass.
- **Anonymous-only signup hook added** (`supabase/migrations/0012_anonymous_only_signup_hook.sql`, deployed live): a Postgres "Before User Created" Auth Hook that rejects any new-user creation that isn't anonymous (403), registered in Dashboard → Authentication → Hooks. This exists because turning on "Allow new user signups" (required for anonymous sign-in) also exposes the public email/password signup endpoint to the anon key — the hook closes that gap without touching the email provider itself, so the admin console's email+password **sign-in** stays unaffected. Confirmed live: a direct `signUp({email, password})` call is rejected with the hook's message; `signInAnonymously()` succeeds.
- **Confirmed anonymous accounts can never hold admin/moderator power.** `is_admin`/`is_moderator` (migration 0010) require `is_anonymous = false` on the account — granting the `moderator` role to an anonymous user's id has no effect until that identity is upgraded to a real account (e.g. via Supabase's standard `updateUser({email, password})` anonymous-to-permanent upgrade, which is **not** blocked by the new hook since it links an existing user rather than creating one). Verified live: upgraded a test identity this way, granted it `moderator`, and confirmed full moderation access only *after* the upgrade.
- **"Allow new user signups" has been turned back OFF** after this round's testing, restoring the pre-test restricted state — no new anonymous (or any other) session can be created right now. The anonymous provider and the Before-User-Created hook are both left in place.
- **Before public launch:** turn "Allow new user signups" back ON (Dashboard → Authentication → Sign In / Providers). Nothing else needs to change — the hook, RLS, and rate limits already behave correctly with it on. Enabling anonymous sign-ins is not itself a launch decision; it was used here only for controlled testing.
- Membership, Offering, billing integrations, and TestFlight uploads remain on hold per your instruction — out of scope until you ask for them.

## 1. Honest status (what is real, what is not)

| Area | State | Evidence |
|---|---|---|
| Media: YouTube video/Shorts, TikTok video, Facebook video, Instagram posts, TikTok photo slideshow, FB/IG reels | Official embed integrations are **built and unit-tested** (URL parsing, HTML construction, player state machine, one-active-player, pause when scrolled away, mute, loading, "unavailable" and provider-restriction states). oEmbed returned HTTP 200 for the sample videos on 2026-12-15. | **No playback has been run on any phone.** Instagram and Facebook expose no play/pause/mute API, so they are tap-to-play and are unmounted when scrolled away (docs/01). Facebook Reels, Instagram Reels, TikTok slideshows and FB photo posts have **no verified sample URL**. |
| Authorized photographs | Optional **cover photo with recorded rights** exists (Discover). | An in-feed photo **slideshow** of authorized images is **not built** (see §6). |
| Backend (accounts, profiles, likes, comments, follows, prayer requests, anonymous prayers, I Prayed for You, answered prayers, notifications, reports, blocking, moderation, account deletion) | Real Supabase client + 9 SQL migrations; 43+ backend tests on PGlite (a real Postgres engine) with a PostgREST shim, **plus a three-account live verifier already run and passed 11/11 against the real project** `omytcclzlksuoyilmhhg` (see §7 below) — this already exercises two people on the same prayer request (one posts, two others pray and respond), not just one. | Public sign-up is still **disabled** on that project by your own prior decision (§"Update: priorities" below): the app build has no `EXPO_PUBLIC_SUPABASE_URL`/`ANON_KEY` set, so every device still runs on `nullCommunity`. Nothing is public until you set those build variables and re-enable sign-up. |
| Publishing | Dashboard → signed, versioned static catalog → apps fetch and verify it. Add/edit/review/publish/withdraw/rollback work without changing code or rebuilding apps, once the catalog URL is set in the build. | Tested end to end locally (dashboard e2e, signature and sync tests). **No host exists yet**, so no phone has ever downloaded a real release. |
| Content | **16 original draft story packs** in `content/library/packs.json` (places, miracles, characters, events, archaeology, worship, testimonies, encouragement). Pass the same validator as publishing. | All are **unreviewed drafts**: no human sign-off is recorded and none reach the app. Each still needs a real, rights-checked media link (§5). |

## 2. Costs — researched against supabase.com/pricing, 2026-12-17 (was previously "not researched")
- **Supabase Free ($0/month):** 500 MB database, 5 GB egress (+5 GB cached), 50,000 monthly active users, custom SMTP included. **Free projects pause after 1 week of inactivity** — the real project has been paused before for exactly this reason. Limit of 2 active projects per organization.
- **Supabase Pro (from $25/month):** base fee includes $10/month of compute credit (covers one project on Micro compute — enough for FaithScroll's traffic for a long time), 8 GB database (then $0.125/GB), 250 GB egress (then $0.09/GB), 100,000 MAU (then $0.00325/MAU ≈ $3.25 per extra 1,000). Spend caps are **on by default**, so costs cannot silently run away. **Pro projects are never paused for inactivity** — the reason to upgrade from Free is not features, it's staying live.
- **Practical read for FaithScroll's likely early scale** (a few dozen to a few hundred real community users): Free tier covers it. The only thing Free cannot do reliably is stay un-paused without regular activity — a real risk for a pre-launch app with few visitors. Moving to Pro ($25/month floor) is the first real recurring cost, and only becomes necessary once you want the Prayer Wall to stay up continuously rather than being woken on demand.
- **Resend (sign-in emails):** free tier is enough for OTP volume at this scale (Supabase's own built-in sender is rate-limited too low for real use, so a sender like Resend is still required, free or not).
- **Cloudflare Pages, GitHub, Expo:** free tiers cover the web build and catalog hosting at this scale.
- **Unavoidable if you ship in app stores:** Apple Developer Program (yearly fee), Google Play developer account (one-time fee). Not needed until TestFlight/Play testing, and not part of this round.
- **Optional:** a custom domain (yearly). The app can run on a free `*.pages.dev` address first.
- **Bottom line: $0/month to turn the Prayer Wall on for real testing**, with the sole caveat that an idle Free project pauses after a week and needs a manual "restore" click. The first unavoidable recurring cost ($25/month) only arrives if/when you want it always-on. Nothing here has been purchased or enabled — this is pricing research only.

## 3. The checklist (do in order)

**A. Backend (Supabase)**
1. **YOU** (phone browser, supabase.com/dashboard): decide which project to use. Recommended: the existing *“…’s Project”* (the other one is named *DanceHall*, unrelated; I will not touch it). **ASK:** "Restore that project and apply FaithScroll's migrations?" Restoring a paused free project and applying the SQL is reversible only by deleting the project.
2. After approval I (a) check the project is empty, (b) apply `supabase/migrations/0001…0007` in order, (c) run Supabase's security and performance advisors and fix findings, (d) list tables/policies to confirm RLS is on everywhere.
3. **YOU**: Authentication → Providers → Email: enable **Email OTP**, set code length **6**. Authentication → Email Templates → Magic link/OTP: make the message show `{{ .Token }}`. Turn **on** “Confirm email”.
4. **YOU**: create a free Resend account, verify a sender address, then Supabase → Auth → SMTP settings: enter the Resend SMTP details (host, port, user, password). This password is a secret: type it only into Supabase.
5. **YOU**: Authentication → Rate limits: keep defaults or lower. Project Settings → API: copy the **Project URL** and the **anon (public)** key.
6. **ASK/YOU**: for the live security test, create a **service_role** key use only for `npm run verify:supabase`. I will request it through a secure form (never in chat). It creates and deletes three `verify-*@example.com` test accounts. Revoke/rotate it afterwards.
7. I run `npm run verify:supabase` (real client + real RLS: guests, impersonation, anonymous author leakage, notification forgery, moderation lock-out, account deletion) and report PASS/FAIL honestly.
8. **YOU**: give yourself moderator/admin: Supabase → SQL editor → insert your user id into `user_roles` (I will give the exact one-line statement once you have signed up once).

**B. Hosting (Cloudflare Pages, free)**
9. **YOU**: create a Cloudflare account; Workers & Pages → Create → Connect to Git → choose the GitHub repo `ebos4mum-star/FaithScroll`; build command `npm run web:build`, output `dist-web`.
10. **YOU**: add build variables: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `EXPO_PUBLIC_CATALOG_URL`, `EXPO_PUBLIC_CATALOG_PUBLIC_KEYS` (the public key from step 12), and (for the player Referer) your final site URL.
11. Create a second Pages project (or a folder in the first) that serves the catalog files only. **ASK** before I create anything that publishes publicly.

**C. Catalog signing and publishing**
12. **YOU**: on a computer or in a free GitHub Codespace (the dashboard and signing key run locally; there is no hosted dashboard by design): follow docs/16 to create the **Ed25519 signing key**. Keep the private key out of the repo; give me only the **public** key.
13. Publish loop (no code change, no app rebuild): `npm run admin` → add/edit entry → Review → Publish → Generate catalog → upload `content/dist/` (git push to the catalog repo/branch). Apps pick it up within 12 h. Withdraw = Unpublish + regenerate (tombstone). Re-sign before the manifest's 180-day expiry.

**D. Content (you and reviewers)**
14. **YOU**: for each library pack you want live: find a real video that genuinely matches, check the creator's permission / the provider's embed terms, record that in the dashboard's *Human review* fields, have named people sign off biblical/historical/theological accuracy, then Publish. Nothing is marked reviewed by me.

**E. Legal and store setup (later, before public launch)**
15. **YOU**: legal review of the Privacy Policy, Terms, community guidelines and the safeguarding/crisis text (currently labelled DRAFT in the app). Set `EXPO_PUBLIC_SUPPORT_EMAIL` and the policy URLs.
16. **YOU** (when ready, not now): Apple Developer and Google Play accounts; App Store privacy labels; EAS account. **No TestFlight or native build is done in this phase.**

## 4. What I can do the moment you approve step 1
Apply migrations, run advisors, run the live verifier, fix anything it finds, and re-run. I will not enable anything public, create paid resources, or change DNS without a separate approval.

## 5. Publishing without rebuilding (what the apps do)
Apps ship with a bundled starter catalog plus the **public** signing key. At most every 12 hours they fetch `manifest.json`, check the Ed25519 signature, version, expiry and per-item hashes, re-validate every item (media re-parsed locally, https only), and apply all-or-nothing. A bad or unsigned release is ignored. Personal notes keep their own snapshots, so withdrawing content never deletes anything people wrote.

## 6. Not built yet (decision recorded, not skipped silently)
- **In-feed authorized photo slideshow** (owner-supplied images with recorded rights, swipeable, with credit). The rights model exists (`CoverImage`), but a new post type touches parsing, catalog validation, the dashboard and the feed player. Proposed as the next engineering item; it needs no new infrastructure.
- **Real playback verification** on iPhone/Android, including provider consent walls and age/region gates, is physical-device work and must be done by you or a tester (docs/07).
- **Moderator console** (`admin/moderation.html`) is local-only like the dashboard.

## Real-project status (project `omytcclzlksuoyilmhhg`)

- Verified live: migrations 0001–0009 applied; `npm run verify:supabase` passes 11/11 against the real project (profiles, wall, anonymity, I Prayed for You, responses, likes/comments/follows, notifications, reporting/blocking, moderation as admin incl. audited author reveal, mute/lift, hold/release, account deletion).
- Advisors: remaining findings are documented by-design (see migration 0008). Public sign-up is disabled (`disable_signup`).
- Owner still required: custom SMTP (e.g. Resend free tier) so sign-in emails contain the 6-digit code; then grant yourself admin with
  `insert into public.user_roles(user_id, role) values ('<your auth user id>', 'admin');` in the Supabase SQL editor after your first verified sign-in. Not yet done: your identity has not been verified.
- Client wiring: set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` as build variables (Cloudflare Pages / EAS). The anon key is public by design but is not committed. The service key must never be placed in any app build.

## 7. Deployment readiness, point by point (this round's review — no infrastructure created, nothing deployed)

Reusing the existing Supabase implementation and its nine migrations; nothing below is a second backend.

| Requirement | Status |
|---|---|
| Supabase project configuration | Already exists: project `omytcclzlksuoyilmhhg`. Currently paused (Free tier pauses after a week idle) — restoring it is a one-click, reversible action, not a new resource. |
| Database migrations | `0001`–`0009` already applied, in order, to that project. |
| Authentication configuration | Email OTP is the only method, 6-digit code, "Confirm email" on; **public sign-up is currently disabled** — that is your own prior decision, preserved, not changed by this review. |
| Row-level security | On for every table (checked by Supabase's own advisor and by the live verifier below); remaining advisor notes are accepted by design and documented in migration `0008`. |
| Moderation administration | Role-based (`moderator`, `admin`) via `user_roles`; hide/restore/warn/mute/ban/audit all exist as `ModerationService` RPCs. No moderator app screen yet — moderation today is done with these RPCs directly (SQL editor or a small script), which is adequate for a small early community and was a deliberate V1 scope decision, not an oversight. |
| Environment variables | `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` — public-by-design values, not secrets, but **not currently set** in this build's `.env`, which is why every device still runs on `nullCommunity` and the Prayer Wall says "not live in this build." Setting them is the actual on/off switch. |
| Account deletion | `delete_my_account()` removes the profile and all of the person's shared content, likes, follows, filed reports and notifications, and the auth user; already covered by the live verifier (a deleted user's prayers do not remain). |
| Expected operating costs | Researched this round (§2, above): **$0/month** to turn it on for real testing (Supabase Free + Resend free tier + Cloudflare Pages free tier), with the one caveat that an idle Free project pauses after a week. The first real recurring cost is Supabase Pro at $25/month, only needed once you want it always-on rather than restored on demand. |
| Two-user community verification | **Already built and already passing**, not merely planned: `scripts/live/verify.ts` (run via `npm run verify:supabase`) creates three real accounts against the live project and specifically checks the two/multi-person prayer scenarios item 3 asks for — one person posts a request (named and anonymous), a second and third person each press "I prayed for you" (idempotent, and no one can pray as someone else), add an encouragement and a Scripture response, the author marks it answered with a testimony, an anonymous author stays hidden from the other users at the database level, blocking and reporting work, a muted account is rejected and later allowed to post again, and deleting an account cleans up their prayers everywhere. This already passed 11/11 against the real project (see "Real-project status" above). |

**What is genuinely left before the Prayer Wall could go live for real people**, in order: (1) you restore the paused project, (2) you configure a real email sender (Resend) so sign-in codes actually arrive, (3) you re-enable public sign-up (currently off by your own choice), (4) the `EXPO_PUBLIC_SUPABASE_URL`/`ANON_KEY` build variables are set, (5) you grant yourself the `admin` role after your first real sign-in. **None of these five steps were taken in this round** — no infrastructure was created or paid for, no sign-up was re-enabled, and no build variable was set. All five need your explicit approval, each named individually, before I touch any of them.

## Update: priorities and what is on hold
* **On hold by your decision:** registration, PIN protection, account recovery and e-mail authentication. The Supabase project, its security rules and the verified community functions are untouched and preserved (public sign-up stays disabled). Revisit later; the SMTP step above is only needed then.
* **Active:** inline video playback, authorized photo slideshows, storytelling, Scripture connections, prayers, content sourcing (docs/23) and the publishing workflow.
* **Phone dashboard and Cloudflare publishing:** built; setup steps and the signing-key decision are in docs/22. Nothing is deployed until you complete those steps and approve.
