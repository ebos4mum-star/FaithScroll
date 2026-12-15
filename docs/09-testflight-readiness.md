# 09 · First internal TestFlight build — readiness (nothing submitted, no credentials touched)

## Verified in this repo (Linux container, no Xcode)
- `npx expo prebuild --platform ios --no-install` in a throw-away copy succeeded and produced: bundle id `app.faithscroll.prototype`, version `1.0.0` build `1`, deployment target iOS 16.4, `ITSAppUsesNonExemptEncryption=false`, `UIUserInterfaceStyle=Automatic`, portrait, iPhone only, **empty entitlements file (no `aps-environment`)**, and `PrivacyInfo.xcprivacy`. Nothing from the scratch copy was committed.
- Hermes bundles for **iOS and Android** compile (`expo export`); 250 automated tests pass; `tsc` is clean.
- **Not run:** a native iOS compile, signing, archive or upload (needs macOS/EAS; `api.expo.dev` is blocked here).

## Local-only notifications (investigated)
`expo-notifications` adds the `aps-environment` push entitlement by default, even without the plugin entry (it is auto-linked). The documented plugin option `enableRemoteNotifications: false` removes it; it is set in `app.json`, and prebuild shows an empty entitlements file. Local daily reminders then use only `UNUserNotificationCenter` (iOS) and the system alarm scheduler (Android) with a runtime permission prompt. No APNs capability, no push token, no Firebase project, no server. Caveat: on **Android** the library statically links Google's `firebase-messaging` classes; with no `google-services.json` and no token request, nothing is initialised or contacted, but it is present in the binary. Not relevant to TestFlight.

## Signing requirements
iOS distribution needs an Apple **Distribution certificate** and an **App Store provisioning profile** for the bundle ID, under an Apple Developer Program team. Recommended: let EAS manage both (`eas build` creates them after the owner logs in with Apple credentials; capabilities are inferred from the entitlements — none needed here). Manual alternative: create them in the Apple Developer portal and register them with `eas credentials`. **We store no credentials; `eas.json` has none.**

## Owner inputs (blocking)
1. Apple Developer Program membership; Team ID; App Store Connect access (App Manager or Admin).
2. **Final bundle identifier** (reverse-DNS you control; permanent). Replace `app.faithscroll.prototype` in `app.json` (`ios.bundleIdentifier`, `android.package`).
3. **Domain** for the YouTube Referer (`https://faithscroll.app` in `src/media/providers/youtube.ts` is a placeholder) plus privacy-policy and support URLs.
4. Final app name and brand assets per `11-brand-assets-and-privacy.md`.
5. Confirmation of the export-compliance answer (`ITSAppUsesNonExemptEncryption=false`: standard HTTPS only) — a legal declaration.
6. Privacy declarations and age rating (see `11`), and review of every owner content entry.
7. Authorisation to run `eas build` (needs the owner's Expo + Apple login) and, separately, `eas submit`.

## Remaining native-build blockers / risks
- No native iOS build has ever been run: the first build may surface CocoaPods/Xcode issues in `react-native-webview`, `react-native-svg`, `expo-sqlite`, `expo-notifications`.
- Playback of every provider inside WKWebView is unverified (YouTube Referer behaviour, TikTok/Instagram/Facebook scripts).
- Commercial embedding permission per provider remains unresolved.
- `eas.json` uses `appVersionSource: remote` + `autoIncrement` (EAS owns the build number; `ios.buildNumber` in `app.json` is then only the initial value).

## Exact steps to the first internal TestFlight build (owner-run)
1. Enrol in the Apple Developer Program; note the Team ID.
2. Choose the bundle ID; edit `app.json` (`ios.bundleIdentifier`, `android.package`); optionally set `name`.
3. Replace icon/splash assets (`11`).
4. In App Store Connect → Apps → **+** → New App: platform iOS, name, language, the **same bundle ID** (register it under Certificates, Identifiers & Profiles first if it is not listed), SKU.
5. Add your internal testers under Users and Access (they must accept the invite), then create an **Internal Testing** group in the app's TestFlight tab.
6. On a machine with Node 22: `npm ci && npm run typecheck && npm test`.
7. `npm i -g eas-cli && eas login && eas init` (creates the Expo project id; commit the resulting `app.json` change).
8. `eas build --platform ios --profile production`. On the first run, sign in with the Apple account and accept EAS-generated credentials. Wait for the build (~15–30 min).
9. *Only after authorising submission:* `eas submit --platform ios --latest` (choose Apple ID or an App Store Connect API key).
10. In App Store Connect → TestFlight, wait for “Processing”, confirm the export-compliance prompt (already declared in `Info.plist`), add the build to the internal group.
11. Testers install via the TestFlight app and run `docs/07-physical-device-testing-guide.md`. Report provider playback results back before any external testing or release.
