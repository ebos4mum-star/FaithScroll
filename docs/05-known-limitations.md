# 05 · Known limitations & unresolved issues

## Not verified (honest status)
1. **No physical-device or emulator test of any kind was performed.** The app has never been seen running. Playback, autoplay, mute sync, loop, buffering, fullscreen, gesture conflicts and memory are all untested.
2. **Instagram: zero verified sample URLs.** **Facebook: zero verified.** Both hosts were blocked from the build environment and both oEmbed APIs need a Meta app token. Only adapters + URL-parsing tests exist.
3. **TikTok photo posts and carousels: no verified sample.** Support is from documentation only.
4. YouTube/TikTok oEmbed HTTP 200 proves the *owner permits embedding*, not that the WebView will play it (regional, age or device rules may still block).
5. `faithscroll.app` Referer origin is a placeholder; YouTube error 153 handling is untested.

## Product / UX limitations (by design, due to provider rules)
- **No overlay UI on video.** Reels-style right-rail buttons over the video are not allowed by YouTube policy, so actions live below the player; the result is less immersive than TikTok-style full-bleed video.
- **Instagram/Facebook cannot autoplay, auto-pause, loop or mute from the app.** They need a tap and are unmounted when scrolled away.
- **Swipe conflict risk:** a vertical drag that starts on a WebView may be captured by the embed (especially on Android). Mitigation in place: WebView scroll disabled for YouTube/TikTok, and the info panel below the player is a large native paging surface. Real behaviour untested; a dedicated swipe strip beside the player may be needed (must also not overlay the player).
- **Fullscreen:** native fullscreen from the provider player may bypass our paging/state; untested.
- **Short links** (`vm.tiktok.com`, `fb.watch`) need resolving; only full URLs are accepted.
- Comments/likes/saves are single-device demo state. Shares send the original URL only.

## Content limitations
- All educational text was **drafted by an AI assistant and has not had theological, historical or scholarly review.** Facts flagged for review: Egeria dating, Gethsemane tree-dating study, Cana/Khirbet Qana archaeology, Capernaum synagogue dating, Jericho wall debate, UNESCO inscription years.
- Third-party video **content was not watched or vetted**; titles and wording are original, but a video could contradict our panels or contain unsuitable material.
- Scripture is given as references and paraphrased summaries; no translation text is bundled (licence-safe, but users must open their Bible).
- English only; no accessibility audit beyond labels/roles; emoji used as icons (replace with a vector icon set in Phase 2).

## Engineering limitations
- `expo install` / Expo Go compatibility could not be checked (api.expo.dev blocked); dependency versions were set manually (`react-native-webview@14.0.1`, `expo-sqlite@58.0.19`). Run `npx expo-doctor` on a networked machine.
- Expo Go may not include these exact native modules for SDK 58; a **development build** (`expo run:android` / EAS) is the safe path.
- `INFO_HEIGHT` (214) is a fixed constant; small phones / large font sizes may clip the info panel. Needs responsive handling.
- Metrics are in-memory only; there is no native memory probe in-app.
- `window.__fsCmd` bridge scripts are plain strings; they are unit-tested for content but not executed in a JS engine.
