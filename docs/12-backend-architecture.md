# 12 · Shared community backend (Supabase-compatible) — prepared, NOT deployed

Nothing in this repository provisions, deploys or contacts a Supabase project. Without `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` the app uses `nullCommunity` (status `unconfigured`): every remote call refuses, guests keep every educational and private local feature, and the UI says plainly that community features are not live.

## What is shared and what never leaves the phone
| Stays on the device (never uploaded) | Goes to the backend only when you use that feature while signed in |
|---|---|
| Bible notes, personal reflections, viewing history, saved posts/prayers, recommendation preferences, private prayer list, "not interested" and followed-creator lists, library backups | Profile (handle, display name, bio), public prayer requests, "I prayed", encouragement/Scripture responses, answered-prayer testimonies, public likes, comments/replies, follows, reports, blocks, notifications |

Sign-in is an optional email one-time code. The session token is kept in the OS secure store (iOS Keychain / Android Keystore-backed `expo-secure-store`, chunked), never in SQLite. Tokens left in the old `sb.*` prefs by earlier builds are moved and deleted on first start (`src/community/secureStore.ts`). Without the native module (e.g. web) the session is in memory only. Migration `0007_hardening.sql` adds the audit fixes (SEC-01…SEC-14).

## Schema (`supabase/migrations/0001…0004`)
`profiles`, `user_roles`, `user_restrictions`, `follows` (user or creator key `provider:handle`), `post_likes`, `comments` (one level of replies), `prayer_requests`, `prayer_prayers`, `prayer_responses` (`encouragement` | `scripture` + reference), `notifications` (written only by triggers), `blocks`, `reports`, `mod_actions` (audit log), `rate_events`.

## Authorization
All authorization lives in Postgres (RLS on every table, `security definer` views/RPCs for public reads), never in the app. Verified against a real Postgres engine (PGlite) by `backend-tests/` (run through `npm test`): every table has RLS; guests can read but not write; users can only write as themselves; edit/delete cannot tamper with moderation fields; blocked users are filtered; rejected content never appears publicly.

## Anonymous prayer requests — display only
`prayer_requests.author_id` is **always stored**. `anonymous` changes only what other members see: the public `prayer_wall` view hides the author and notifications hide anonymous actors. Anonymity therefore never bypasses accountability: rate limits, spam scoring, bans, reports and moderation all apply to the real account. A moderator can resolve an anonymous author only through `mod_reveal_author(request, reason)`, which requires a reason and writes an audit row. Members can block an anonymous author with `block_request_author(request)` without learning who it is. The compose screen tells people this in plain words.

## Spam, scam and abuse prevention (server-side triggers)
- `content_risk` scores text (links, contact details, money/crypto/solicitation phrases, repetition). ≥5 is rejected (`rejected_spam`); ≥2 — or ≥1 from an account under an hour old — is stored as `pending_review` (visible only to its author and moderators).
- Rate limits per account: prayer requests 2/hour and 5/day; comments 5/minute and 60/day; responses 10/hour and 60/day; prayers 120/hour; likes 200/hour; follows 60/hour; reports 20/day; blocks 60/day; edits 30/hour. Duplicate text within a day is rejected.
- Muted or banned accounts (`user_restrictions`) cannot post; a profile with a handle is required to post.
- The TypeScript `contentRisk` mirrors the SQL function and is checked against shared test vectors (`backend-tests/risk-vectors.json`) so client hints never disagree with the server. The client check is a courtesy; the database is the authority.
- Client-side: `safeExternalUrl` (https only, no credentials, no IP/localhost), `RateLimiter`, friendly error mapping.

## Moderation
Reports go to `reports`; `mod_queue` / `mod_pending` list work; `mod_set_status`, `mod_resolve_report`, `mod_restrict_user`, `mod_lift_restrictions` act and log to `mod_actions`. Roles come from `user_roles` (`moderator`, `admin`). **There is no moderator app screen in V1**: moderation is done with these RPCs (SQL editor or a script using `ModerationService`). The integration exists and is tested; a moderator UI is a V1.x item.

### Phase 5 moderation changes (migrations 0005–0006)
- Roles: moderators can hide/restore/dismiss/warn and mute ≤30 days; **admins only** make permanent bans and use `mod_reveal_author` (reason ≥10 chars, audited). `my_role()`, `mod_hidden`, `mod_warn_user`, `mod_user_summary`, `mod_audit` support the console.
- A trigger on `mod_actions` requires a reason (≥3 chars) for every action except `report_dismiss`.
- `mod_queue`/`mod_pending`/`mod_hidden` never return the author of an anonymous request.
- `post_comments_page(post, limit, after)` pages root comments with their replies. Notifications and the wall support cursor paging.
- Private notes, reflections and history are on-device only; no table or RPC holds them.

## Account deletion
`delete_my_account()` removes the profile and all of the person's shared content, likes, follows, reports they filed and notifications, and the auth user. The Account screen has a confirmed delete. Local data is untouched.

## Activating it later (owner steps; nothing here was done)
1. Create a Supabase project. 2. Apply `supabase/migrations/*.sql` in order. 3. Enable email OTP auth; configure the sender/SMTP and the OTP email template to show the code. 4. Add the project URL and **anon** key to the build environment as `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY` (the anon key is designed to be public; never ship a service-role key). 5. Insert moderator rows into `user_roles`. 6. Review `docs/11-brand-assets-and-privacy.md`: the privacy policy and App Store privacy labels must be updated to describe the optional account and shared content before release. 7. Test on physical devices.

Costs and quotas depend on the owner's chosen Supabase plan and were not researched, per instruction.
