# 21 — Making FaithScroll operational: status, and your one setup checklist

Written for reading on a phone. Anything marked **ASK** needs your approval before I do it; **YOU** means only you can do it (accounts, payments, identity).

## 1. Honest status (what is real, what is not)

| Area | State | Evidence |
|---|---|---|
| Media: YouTube video/Shorts, TikTok video, Facebook video, Instagram posts, TikTok photo slideshow, FB/IG reels | Official embed integrations are **built and unit-tested** (URL parsing, HTML construction, player state machine, one-active-player, pause when scrolled away, mute, loading, "unavailable" and provider-restriction states). oEmbed returned HTTP 200 for the sample videos on 2026-12-15. | **No playback has been run on any phone.** Instagram and Facebook expose no play/pause/mute API, so they are tap-to-play and are unmounted when scrolled away (docs/01). Facebook Reels, Instagram Reels, TikTok slideshows and FB photo posts have **no verified sample URL**. |
| Authorized photographs | Optional **cover photo with recorded rights** exists (Discover). | An in-feed photo **slideshow** of authorized images is **not built** (see §6). |
| Backend (accounts, profiles, likes, comments, follows, prayer requests, anonymous prayers, I Prayed for You, answered prayers, notifications, reports, blocking, moderation, account deletion) | Real Supabase client + 7 SQL migrations; 43 backend tests on PGlite (a real Postgres engine) with a PostgREST shim. | **Never run against real Supabase.** Both Supabase projects on your account are paused (INACTIVE) and untouched. A live verifier is ready: `npm run verify:supabase` (§3). |
| Publishing | Dashboard → signed, versioned static catalog → apps fetch and verify it. Add/edit/review/publish/withdraw/rollback work without changing code or rebuilding apps, once the catalog URL is set in the build. | Tested end to end locally (dashboard e2e, signature and sync tests). **No host exists yet**, so no phone has ever downloaded a real release. |
| Content | **16 original draft story packs** in `content/library/packs.json` (places, miracles, characters, events, archaeology, worship, testimonies, encouragement). Pass the same validator as publishing. | All are **unreviewed drafts**: no human sign-off is recorded and none reach the app. Each still needs a real, rights-checked media link (§5). |

## 2. Costs (check current prices on each site; I did not research them)
- **Free tier is enough to start:** Supabase Free, Cloudflare Pages (web app + catalog), GitHub, Resend free tier for sign-in emails, Expo account.
- **Unavoidable if you ship in stores:** Apple Developer Program (yearly fee), Google Play developer account (one-time fee). Not needed until TestFlight/Play testing.
- **Optional:** a custom domain (yearly). The app can run on a free `*.pages.dev` address first.
- Supabase's built-in email sender is heavily rate-limited, so real sign-in codes need your own sender (Resend). Free projects pause after a period of inactivity (that is why both are INACTIVE now); fine for testing, not for launch.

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

## Update: priorities and what is on hold
* **On hold by your decision:** registration, PIN protection, account recovery and e-mail authentication. The Supabase project, its security rules and the verified community functions are untouched and preserved (public sign-up stays disabled). Revisit later; the SMTP step above is only needed then.
* **Active:** inline video playback, authorized photo slideshows, storytelling, Scripture connections, prayers, content sourcing (docs/23) and the publishing workflow.
* **Phone dashboard and Cloudflare publishing:** built; setup steps and the signing-key decision are in docs/22. Nothing is deployed until you complete those steps and approve.
