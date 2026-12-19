# First TestFlight build, built on your own Mac

No EAS project, Expo account, Expo permission or paid service is needed. Xcode compiles and uploads; Apple signs.

## What is already prepared
- Bundle id (iOS) and package (Android): **`app.faithscroll.mobile`**, FaithScroll's own. Version 1.0.0, build 1, portrait phone app, privacy manifest included, `ITSAppUsesNonExemptEncryption` = false. The old `app.faithscroll.prototype` id is retired. Change it in `app.json` *before* the first upload if you prefer another; it cannot change after App Store Connect has it.
- `scripts/mac-build.sh` runs the whole thing. It writes only to the git-ignored `ios/`, `android/` and `build/` folders of this project, and does not read or change Nadiya or Swipe a Need.
- Checked in the cloud: both native projects generate with this id (`expo prebuild`) and both JavaScript bundles compile. Not checked: an Xcode compile, signing and upload, because that needs your Mac.

## Your Mac, in order
1. Xcode installed, opened once, licence accepted, signed in under Settings → Accounts with the Apple ID that belongs to the FlexApp Software Inc. team. Also Node 20+ and CocoaPods (`brew install cocoapods`).
2. `git clone` the repo (branch `claude/beautiful-einstein-hetdn8`), then `cd FaithScroll && npm ci && scripts/mac-build.sh check`.
3. In App Store Connect (My Apps → +): create a new app, platform iOS, name **FaithScroll** (if Apple says the name is taken, use "FaithScroll: Bible Stories"; the home-screen name stays FaithScroll), bundle id `app.faithscroll.mobile` (it appears after the first Xcode signing; or register it first under Certificates, Identifiers & Profiles), SKU `faithscroll-ios`. Do not submit for review.
4. `APPLE_TEAM_ID=<your 10-character Team ID> scripts/mac-build.sh ios`. The Team ID is under developer.apple.com → Membership details. Automatic signing creates a FaithScroll-only App ID and profile in that team; existing apps are untouched.
5. Wait for the email "processing complete", then TestFlight → Internal Testing → add yourself → open TestFlight on your iPhone. Internal testing needs no Apple review.

Archive without uploading: `scripts/mac-build.sh ios-archive-only` (the .ipa lands in `build/ipa`).

## Android, locally
`scripts/mac-build.sh android` (needs Android Studio's SDK and Java 17) gives an APK for your phone. EAS is not required.

## What this build is
The release app bundles the production code: no sample content, an empty video catalog until stories are approved, the whole Bible offline, Daily Faith and the three tabs. It is for testing only and is not a public release.
