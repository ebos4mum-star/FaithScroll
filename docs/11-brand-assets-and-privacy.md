# 11 · App icon, splash specification and privacy review

## Icon and splash specifications (owner to supply; current files are Expo template placeholders)
| Asset | File | Spec |
|---|---|---|
| iOS / universal icon | `assets/icon.png` | 1024×1024 px, PNG, sRGB, **no alpha / transparency**, square (iOS applies the rounded mask), no text smaller than ~60 px, keep key artwork inside the central ~80 %. |
| Android adaptive foreground | `assets/android-icon-foreground.png` | 1024×1024 PNG, transparent; keep artwork inside the central 66 % (≈ 672 px) safe zone. |
| Android adaptive background | `assets/android-icon-background.png` | 1024×1024 solid or subtle gradient (config colour is `#0B0A08`). |
| Android monochrome | `assets/android-icon-monochrome.png` | 1024×1024, single-colour on transparent (themed icons). |
| Splash mark | `assets/splash-icon.png` | Transparent PNG, ≥ 1024 px square, artwork ≈ 600 px centred; rendered 200 pt wide on `#FBF7EF` (light) / `#0B0A08` (dark) — configured in `app.json` via `expo-splash-screen`. |
| App Store screenshots (needed for review, not for internal TestFlight) | — | 6.9" iPhone 1320×2868 (or the sizes App Store Connect currently asks for). |
Design notes: the UI palette is warm parchment/gold on near-black; a simple cross, scroll or light motif reads well at 29 px. The name “FaithScroll” is temporary: do a trademark/App Store name check before final art.

## Privacy review (engineering view; owner and counsel make the final declarations)
**What the app itself does:** stores notes, reflections, preferences, history, saved items and prayer drafts in an on-device SQLite database. In this build there is no account required, no analytics SDK, no ad SDK and no remote AI; the community backend (`docs/12`) is prepared but not deployed. **Once it is switched on, this section and the privacy policy must be updated**: an optional email-code account and the shared content a person chooses to post (prayer requests, responses, comments, likes, follows, reports) are then stored on the owner's Supabase project, and account deletion is available in-app. Exports go only where the user sends them through the share sheet. Local reminders use on-device notifications; no push token is requested and the push entitlement is removed.
**Third-party embedded media (the open question):** YouTube, TikTok, Instagram and Facebook players run inside web views. Those companies may set cookies, read the IP address/device characteristics and log playback, under their own policies, whenever an embed loads. This traffic is not under FaithScroll's control. Decisions for the owner/counsel:
1. How to answer App Store Connect “App Privacy” (data collected by third-party code: identifiers, usage data) — the conservative position is to disclose that embedded providers may collect these and that the app does not link them to a user account.
2. Whether App Tracking Transparency is required (the app does not track; providers might in their own context). Currently **no ATT prompt and no `NSUserTrackingUsageDescription`**.
3. A public **privacy policy URL** (required): must state local-only storage, the third-party embeds, accounts (optional once the backend is live), how to delete data (including in-app account deletion) (uninstall / Clear history).
4. App Review guideline 1.2 (user-generated content): all media is owner-curated and links out to the original; nothing is uploaded, but each entry should be reviewed before marking `ready`. When the community backend is not configured the Prayer Wall is labelled local demonstration data; once it is configured, requests are visible to other users under the community guidelines. (Earlier wording: not visible to anyone else.
5. Age rating questionnaire: religious content; unrestricted web access via embeds may need to be declared.
**Privacy manifest:** `app.json` declares `NSPrivacyTracking=false`, email address, user ID and other user content (linked, not tracking, app functionality) for the optional community account, and the required-reason API entries (UserDefaults CA92.1, FileTimestamp, SystemBootTime, DiskSpace) typical for Expo/React Native apps. Prebuild confirmed `PrivacyInfo.xcprivacy` is generated. **Verify on the first archive** with Xcode → Product → Archive → Generate Privacy Report; correct reason codes if Apple's tooling disagrees.
