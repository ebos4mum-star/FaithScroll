# 09 · TestFlight readiness (inspection only — nothing submitted, no credentials touched)

## What the repo now contains
- `app.json`: `ios.buildNumber: "1"`, `ios.infoPlist.ITSAppUsesNonExemptEncryption: false`, dark UI, portrait, iPhone only (`supportsTablet: false`). Android adaptive-icon background set to the app's dark colour.
- `eas.json`: `development` / `preview` (internal) / `production` (auto-increment build number) profiles and an empty `submit.production.ios` block. **No Apple ID, team ID, `ascAppId`, certificates or profiles are stored.**
- Verified here: `npx expo config --type introspect` resolves; Hermes bundles for **iOS and Android** compile (`expo export`). **No native iOS build was run** (needs macOS/EAS, and `api.expo.dev` is blocked in this container).

## Owner inputs required (blocking)
1. **Apple Developer Program membership** and an **App Store Connect** app record.
2. **Bundle identifier.** `app.faithscroll.prototype` is a placeholder; the real, permanent ID must be chosen before the first upload.
3. **Signing.** Choose EAS-managed credentials (simplest; requires `eas login` + Apple login by the owner) or manual certificates/profiles. Not configured by us.
4. **Domain.** YouTube embeds send `https://faithscroll.app` as the Referer (see `src/media/providers/youtube.ts`). The owner must control the real domain used there; it is also needed for a privacy-policy URL and support URL.
5. **Push entitlement decision.** `expo-notifications` is auto-linked and adds the `aps-environment` entitlement, so the App ID needs the Push Notifications capability even though only *local* reminders are used. Either accept the capability (EAS enables it with managed credentials) or remove the reminder feature/dependency before the first build.
6. **Export compliance.** `ITSAppUsesNonExemptEncryption=false` was set on the basis that the app only uses the OS's standard HTTPS. This is a legal declaration: **the owner must confirm it.**
7. **Brand assets.** `assets/icon.png` is a 1024×1024 RGB (no alpha) PNG but is the Expo template placeholder; replace icon, splash, adaptive icon. 
8. **App Store Connect metadata:** name (FaithScroll is a temporary name; check availability), privacy policy URL, App Privacy answers (data is stored on-device only; no tracking; third-party embeds from YouTube/TikTok/Meta load in web views and those providers may collect data — owner/legal to classify), age rating, support URL, TestFlight beta description and test contact.
9. **App Review notes:** content is third-party embeds shown via official provider embed mechanisms; Prayer Wall is local demonstration data only; no user-generated content is shared with other users in this build.

## Release gates that remain (from earlier phases)
Physical-device playback on each provider; commercial embedding permission from each provider; whether Instagram/Facebook embeds are acceptable inside an app web view for review.

## Suggested first TestFlight steps (owner-run)
`eas login` → decide bundle ID → `eas build:configure` is already satisfied by `eas.json` → `eas build --platform ios --profile production` → `eas submit --platform ios` (only when the owner is ready). Then follow `docs/07-physical-device-testing-guide.md`.
