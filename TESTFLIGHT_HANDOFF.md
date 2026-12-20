# FaithScroll — TestFlight Handoff

Status snapshot as of 2026-12-19, for continuing in VS Code without losing any prior work.

## 1. Repositories — both clean and pushed

**Application — `~/Desktop/FaithScroll`**
- Remote: `ebos4mum-star/FaithScroll`
- Branch: `claude/beautiful-einstein-hetdn8`, in sync with `origin` (no unpushed commits, nothing to pull).
- Latest commit: `46ba1ee` — "Add a branded pre-player facade for YouTube, replacing its red play button"
- Working tree is clean except:
  - `build/` (the local Xcode archive + exported IPA — see §3). Just added `/build/` to `.gitignore` so it's never accidentally committed (it's ~127 MB of build output, not source).
- **Known pre-existing issue, not fixed, flagged for your decision:** `.env` is tracked in git history (committed at `bfa4671`, modified at `4be77cd`). Contents are only `EXPO_PUBLIC_*` values (`EXPO_PUBLIC_CATALOG_URL`, `EXPO_PUBLIC_CATALOG_PUBLIC_KEYS`, `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`) — these are public-by-design values Expo bundles into the client anyway (the Supabase key is an anon key meant to be public; the catalog key is a public verification key), not server secrets. Still, tracking `.env` at all contradicts the "no `.env` files in the public repo" instruction. I did not touch this — removing it from tracking going forward (`git rm --cached .env` + add `.env` to `.gitignore`) is easy and safe; fully scrubbing it from history would need a rewrite + force-push, which I won't do without your explicit go-ahead.

**Private content — `~/Desktop/FaithScroll-content`**
- Remote: `ebos4mum-star/FaithScroll-content`
- Branch: `main`, in sync with `origin`.
- Latest commit: `a483834` — "Correct brand slogan to 'You'll never walk alone.' in brand identity doc"
- Working tree clean, nothing stashed, nothing uncommitted.

## 2. The 100 playback-confirmed videos — accounted for exactly

Source of truth: `src/data/devLocations.ts` in the app repo (`__DEV__`/`EXPO_PUBLIC_DEV_CONTENT`-gated only, never in a plain production build).

- 108 total candidate rows in that file.
- 6 are marked `UNSUITABLE` (kept for provenance, hidden from the feed): 3 TikTok entries (confirmed, reproducible player failures) + 1 Facebook landscape video (`dev-galilee-shore-fb`, never rendered) + 2 YouTube Shorts replaced after failing live playback/content checks.
- Of the remaining, suitable rows: **95 YouTube Shorts** + **5 owner-supplied Facebook Reels** (`dev-fb-owner-sodom-1/2`, `dev-fb-owner-jacobswell`, `dev-fb-owner-gethsemane`, `dev-fb-owner-ascension`) = **exactly the 100 vertical-eligible, playback-confirmed videos** your request describes. (Two more Facebook entries exist — `dev-sea-of-galilee-fb`, `dev-galilee-storm-fb` — but they're landscape videos, not Reels, so they sit outside that 100-count by design.)
- All verification is `oembed-verified`, checked on `2026-12-15`; live Simulator playback/content verification is documented inline in the same file (see the big comment block above `DEV_LOCATION_POSTS`) and cross-referenced in the private repo's `content/sourcing/playback-tests.md`, `coverage-tracker.md`, and `event-associations.md` / `event-directory.json` for curriculum/event associations. Nothing here is missing or diverged between the two repos.

**Unchanged safeguard:** a plain Release build still ships with an **empty** video feed (`src/data/posts.ts` excludes the dev catalog unless `EXPO_PUBLIC_DEV_CONTENT=1` is set at build time). This is the one still-open content decision — see §4.

## 3. Apple signing — resolved

The VS Code session completed what my last report flagged as blocked. Confirmed by inspecting the actual build output:

- `build/ipa/DistributionSummary.plist`: signed with certificate type **Apple Distribution** (SHA1 `C919B71B04A3A0160D50BDCADEE7D7E121E11BAD`, expires 11/16/27), team **9RA6G4GC6Q**.
- `build/ipa/FaithScroll.ipa` (18 MB) exists, exported via `-exportArchive` with `method: app-store-connect`, `teamID: 9RA6G4GC6Q`, `signingStyle: automatic` — this is a genuine App Store-distributable IPA, not the Development-signed one from before.
- Bundle ID `app.faithscroll.mobile`, version `1.0.0`, build `1` — confirmed inside the archived app's own `Info.plist`, matching `app.json`.
- `ios/FaithScroll.xcodeproj/project.pbxproj`: I did **not** touch it this round, per your instruction. (Note for context: it now shows the template's default `DEVELOPMENT_TEAM = 9RA6G4GC6Q` plus the original `"iPhone Developer"` legacy identity string, with no `CODE_SIGN_STYLE`/`ProvisioningStyle` override — different from my own mid-session pbxproj edit from before, so the VS Code session likely re-ran `expo prebuild` and then resolved signing another way, e.g. command-line build setting overrides and/or a manually downloaded distribution profile via Xcode Accounts. Whatever the mechanism, the *result* — a correctly Distribution-signed archive and IPA — is already on disk and preserved untouched.)
- I did not find any upload or validation log yet (no `altool`/`xcrun notarytool`/App Store Connect upload trace in `build/`) — so the IPA has been exported but, as far as I can tell from disk, not yet validated or uploaded.

## 4. App Store Connect

Per your message: **registration is complete** under the name **"FaithScroll: Bible & Reels"**. I have no App Store Connect API key (none exists in `.env` or anywhere searched) and haven't created one, so I can't independently verify version/build/internal-testing-group configuration there — that needs a quick manual check at appstoreconnect.apple.com when you're ready to upload.

## 5. Remaining open item — your decision

**Content flag for the archive.** The IPA currently in `build/ipa/FaithScroll.ipa` was built without `EXPO_PUBLIC_DEV_CONTENT=1`, so it will install with an empty video feed. To test real playback on your phone, a fresh archive/export needs that env var set at build time (ships only the 100 oEmbed-verified sample videos above, internal-testing-only, never for public release). Not done yet — say the word and I'll rebuild with it.

## 6. Scope held

No video re-sourcing, no screen redesigns, no curriculum changes, no PIN/membership work, no broad audit, no EAS/paid build service, no TestFlight upload, no App Store Connect changes attempted.
