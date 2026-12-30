# FaithScroll — Recovery / Handoff Documentation

Status snapshot as of 2026-12-30, for resuming work (on this Mac or another) without losing any prior work.

## 1. Repositories — both clean, pushed, and verified (local hash == remote hash)

**Application — `~/Desktop/FaithScroll`**
- Remote: `ebos4mum-star/FaithScroll`
- Branch: `claude/beautiful-einstein-hetdn8`
- **Latest commit: `2cf4259263669ad7d543b94e53c024eb42e824de`** — "Bump iOS build number to 2 for first TestFlight upload"
- Verified 2026-12-30: `git rev-parse HEAD` == `git rev-parse origin/claude/beautiful-einstein-hetdn8` == `2cf4259263669ad7d543b94e53c024eb42e824de`. Working tree clean except the local-only, git-ignored build artifacts in §4.
- To resume on another Mac: `git clone https://github.com/ebos4mum-star/FaithScroll.git`, `git checkout claude/beautiful-einstein-hetdn8`, `npm ci`.

**Private content — `~/Desktop/FaithScroll-content`**
- Remote: `ebos4mum-star/FaithScroll-content`
- Branch: `main`
- **Latest commit: `162ef312baf64c4065c1c7500c7451d40a9d458f`** — "Update tracker: 1 Pergamon Instagram Reel, first Seven Churches site (161->162 active)"
- Verified 2026-12-30: local hash == remote hash. Working tree clean, nothing stashed, nothing uncommitted.

## 2. Current development status

- **Storybook visual redesign:** complete, across all 11 experiences plus the Bible tab's discovery-vs-reading split. Scripture reading layout and Home Bible Reels feed deliberately preserved pixel-for-pixel.
- **Production readiness phase:** complete (`e52d2f3`). Six workstreams (performance, reliability, community/backend security, privacy/accessibility, production isolation, test stability) all delivered real fixes with full regression passing: `tsc` clean, 87/87 Jest suites (1454/1454 tests), 49/49 backend tests, production web build + isolation check clean.
- **Monetization planning:** researched only, nothing implemented. `docs/34-subscription-planning.md` has the owner's approved pricing (Monthly $4.99 / Annual $19.99 / Lifetime $29.99 / Sunday Offering $1.99 for 7 days, non-auto-renewing), the free-tier reel allowance (10/week, 10 saved), and Apple/Google billing-classification research with open architecture decisions still needing owner/engineering sign-off.
- **TestFlight — first internal build, in progress:**
  - **Build 1** (version 1.0.0) was already uploaded to App Store Connect in an earlier session (confirmed by Apple's own rejection of a later re-upload attempt: `"The bundle version must be higher than the previously uploaded version... previousBundleVersion: 1"`).
  - **Build 2** (version 1.0.0, build `2`) was archived, signed with the **Apple Distribution: FlexApp software Inc. (9RA6G4GC6Q)** certificate, and **uploaded successfully** to App Store Connect on 2026-12-30 — `xcodebuild` reported `Uploaded FaithScroll` / `** EXPORT SUCCEEDED **`. Apple's processing step (usually 5–30 minutes) had not been confirmed complete before this session was paused for a full backup — **check App Store Connect → TestFlight for build 2's processing status**, and add yourself/other internal testers there once it clears.
  - A separate local-export pass (to also keep a local `.ipa` copy per §4) was interrupted mid-run by a hung `codesign` process (see §6) and had to be killed; it is safe to rerun (`xcodebuild -exportArchive` against the existing `build/FaithScroll.xcarchive`, destination `export`) — it does not re-upload or consume another build number.
  - **Content note:** the production signed catalog (`content-repo/content/entries.json`) currently has **zero approved entries**, so this build's Home/Discover reel feed is intentionally **empty** — this is the existing, correct "no unapproved content ships" safeguard, not a bug. All other experiences (full offline Bible, Daily Faith, Prayer & Reflection, Time Capsule, Biblical Journeys, Footprints of History, Life in Bible Times, Christianity Around the World, Bible Geography, Notes/Highlights/Bookmarks, Settings, Plus preview via dev gate) are fully present and functional.

## 3. Remaining development tasks

1. Confirm build 2's TestFlight processing finished in App Store Connect; add internal testers.
2. Complete the **physical-device testing checklist** (cannot be done in the simulator) — see `docs/32-v1-feature-plan-tracker.md`'s most recent "Production readiness" round for the full list: VoiceOver/TalkBack, Dynamic Type at largest sizes, keyboard-avoidance on Prayer/Community composer forms, Reduce Motion/Reduce Transparency on real hardware, BottomSheet focus behavior, plus the general storybook/reel/Bible/PIN/notification/backup-restore/performance checks the owner asked for in the TestFlight-handoff request.
3. **Monetization implementation** — not started, intentionally. Needs owner sign-off first on the open entitlement-architecture questions in `docs/34-subscription-planning.md` (Apple non-renewing-subscription vs. Android prepaid-subscription-base-plan asymmetry for Sunday Offering; server-side vs. client-side expiry enforcement; Plus/Sunday-Offering stacking behavior).
4. Content approval: the production catalog has zero approved entries; populating it with reviewed/signed content is a separate, deliberate editorial step (see `docs/28-private-content-and-signed-catalog.md`), not a code task.

## 4. Local-only files needing separate secure backup (not in GitHub, by design)

These are correctly excluded from both repos (`.gitignore`: `/ios`, `/android`, `/build/`, `node_modules/`, `dist-web/`, `.expo/`, `admin/.build/`) because they are regenerable build output or binary signing material, not source — but they are **not currently backed up anywhere off this Mac**:

- **`build/FaithScroll.xcarchive`** (~111 MB) — the full signed Xcode archive for build 2, including dSYMs (needed later to symbolicate any crash report from this build).
- **`build/ipa/FaithScroll.ipa`** (~17.8 MB) — the distribution-signed IPA for build 2 (version 1.0.0, build 2; signed with certificate `C919B71B04A3A0160D50BDCADEE7D7E121E11BAD`, "Apple Distribution: FlexApp software Inc.", expires 11/16/27; provisioning profile "iOS Team Store Provisioning Profile: app.faithscroll.mobile", UUID `606aef6e-2194-4ab5-8225-9984530ac972`, also expires 11/16/27).
- **The Apple Distribution signing certificate and its private key** — these live only in this Mac's login Keychain, not as a file anywhere. If you want to be able to sign a release build from a *different* Mac without regenerating it via Apple's automatic-signing flow, you (not an automated tool) would need to open Keychain Access, locate "Apple Distribution: FlexApp software Inc. (9RA6G4GC6Q)", export it as a password-protected `.p12`, and store that `.p12` + its password somewhere secure off this Mac (a password manager or encrypted drive) — this was **not done** in this session, since exporting a private key requires entering a Keychain password, which is not something this automated session will do.
- The provisioning profile itself is lower-risk to lose: with automatic signing and your Apple ID still logged into Xcode, Xcode/Apple will regenerate an equivalent one on the next build.
- None of the above are in Git, and none should ever be — they are binary signing/build artifacts, not source.

## 5. Sensitive files — verified NOT committed, and don't need to be

- No `.p12`, `.cer`, or `.mobileprovision` files exist anywhere in the repository tree (checked).
- `.env` **is** tracked in git (as it has been since before this session) but contains **only public-by-design values**: the public signed-catalog URL and its Ed25519 **public** verification key, plus the Supabase project URL and its **anon/publishable** key (protected by server-side RLS, not secrecy). No service-role key, no private signing key, no password, ever belongs here — and none is present.
- No Apple API key, certificate, or provisioning-profile content was ever written into any tracked file.

## 6. Known issue hit this session — codesign hanging on a keychain prompt

During this session's build attempts, `codesign` (invoked internally by `xcodebuild -exportArchive`) hung indefinitely, at near-zero CPU, while re-signing `ExpoFileSystem.framework`. Process inspection showed a `SecurityAgent` process (macOS's keychain-authorization dialog) running the whole time — this is almost certainly a "codesign wants to use your private key in your keychain" prompt sitting unanswered on-screen. It happened on **two separate runs**: the first blocked the initial build-2 attempt (resolved once the user addressed the dialog, i.e. entered the Mac password or clicked Allow), and a second popped up again for a *separate* local-export-only pass (not yet resolved when this session was paused for backup). If this recurs: check the screen for a "codesign wants to access confidential information in your keychain" dialog and approve it; if it keeps recurring on every build, open Keychain Access, find the Distribution certificate's private key, Get Info → Access Control, and set it to allow `codesign`/`xcodebuild`/`security` without prompting.

## 7. Required environment to resume

- Xcode 26.1 (already installed on this Mac), licence accepted, signed into Settings → Accounts with an Apple ID on the **FlexApp software Inc.** team (Team ID `9RA6G4GC6Q`).
- Node 20+, CocoaPods (`pod`) — both already present on this Mac.
- `APPLE_TEAM_ID=9RA6G4GC6Q` environment variable for any `scripts/mac-build.sh ios*` invocation.
- No EAS account, no Expo account, no App Store Connect API key needed — this whole pipeline uses Xcode's own automatic signing and upload.
- `.env` is already committed with the correct public values; no secrets to configure.

## 8. Build/install instructions (unchanged mechanism, see `docs/30-first-testflight-build-on-your-mac.md` for full detail)

- `bash scripts/mac-build.sh check` — verify local tooling.
- `APPLE_TEAM_ID=9RA6G4GC6Q bash scripts/mac-build.sh ios` — full archive + upload to App Store Connect/TestFlight (consumes a build number; bump `app.json`'s `expo.ios.buildNumber` first if the last one is already on App Store Connect).
- `APPLE_TEAM_ID=9RA6G4GC6Q bash scripts/mac-build.sh ios-archive-only` — archive + export a local `.ipa` only, no upload (still re-signs for distribution, so it can still trigger the keychain prompt in §6).
