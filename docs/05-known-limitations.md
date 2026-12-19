# 05 · Known limitations & unresolved issues

## Provider restrictions that prevent the intended experience
1. YouTube prohibits overlays on its player → actions are below the media, not over it.
2. Instagram and Facebook have no player-control API → no autoplay-on-scroll, auto-pause, loop or mute from the app; they are tap-to-play and unmounted when scrolled away. Facebook autoplay is documented as not applying to mobile.
3. Facebook Reels have no documented embed; Facebook photo-post embeds failed oEmbed with both the docs' example and a search-found URL; Instagram Reels and TikTok photo slideshows had no obtainable public sample. **These formats are implemented but unproven.**
4. Commercial permission for any provider is unconfirmed (`02`).

## Not verified (honest status)
1. **No physical-device or emulator test of any kind was performed.** The app has never been seen running. Playback, autoplay, mute sync, loop, buffering, fullscreen, gesture conflicts and memory are all untested.
2. **Instagram:** one non-biblical technical sample (Meta's documented test post) passed oEmbed; no biblical Instagram sample exists. **Facebook:** 2 videos are in the feed and 2 are probes (oEmbed 200); no Reel or photo-post sample passed. Nothing has rendered in a real WebView.
3. **TikTok photo slideshows: no verified sample.** Support is from documentation only (`image` post type, `navigateTo`, `onImageChange`).
4. YouTube/TikTok oEmbed HTTP 200 proves the *owner permits embedding*, not that the WebView will play it (regional, age or device rules may still block).
5. `faithscroll.app` Referer origin is a placeholder; YouTube error 153 handling is untested.

## Product / UX limitations (by design, due to provider rules)
- **No overlay UI on video.** Reels-style right-rail buttons over the video are not allowed by YouTube policy, so actions live below the player; the result is less immersive than TikTok-style full-bleed video.
- **Instagram/Facebook cannot autoplay, auto-pause, loop or mute from the app.** They need a tap and are unmounted when scrolled away.
- **Swipe conflict risk:** a vertical drag that starts on a WebView may be captured by the embed (especially on Android). Mitigation in place: WebView scroll disabled for YouTube/TikTok, and the info panel below the player is a large native paging surface. Real behaviour untested; a dedicated swipe strip beside the player may be needed (must also not overlay the player).
- **Fullscreen:** native fullscreen from the provider player may bypass our paging/state; untested.
- **Short links** (`vm.tiktok.com`, `fb.watch`) need resolving; only full URLs are accepted.
- Likes/saves are on-device. Public likes and comments exist only when the community backend is configured and you are signed in; a guest’s likes stay private on the device and never become public. Shares send the original URL only.
- **Notes:** backup is JSON text via the OS share sheet (no file picker/import-from-file, to avoid new dependencies); restore is by pasting. Search is plain `LIKE`, not ranked or stemmed. Editing a note does not update its saved references (by design). If a catalog post's `id` changes, "Go to post" will not find it (the note still shows its saved references and original URL).
- Notes UI is untested with a real keyboard, long notes, or large font sizes.

## Content limitations
- All educational text (story, heritage, context, meaning, application, prayers) was **drafted with AI assistance and has not had theological, historical or scholarly review.** Nothing is marked reviewed; the app labels it “Pending expert review” and the dashboard/validator refuse to publish new content without named reviewers (`review` sign-offs, docs/15). Depth is enforced by tests (word counts, anchors) but accuracy is not. Facts flagged for review: Egeria dating, Gethsemane tree-dating study, Cana/Khirbet Qana archaeology, Capernaum synagogue dating, Jericho wall debate, UNESCO inscription years.
- Third-party video **content was not watched or vetted**; titles and wording are original, but a video could contradict our panels or contain unsuitable material.
- Scripture is given as references and paraphrased summaries; no translation text is bundled (licence-safe, but users must open their Bible).
- English only; no VoiceOver/TalkBack audit has been done (labels, roles and 44 pt targets are in place); icons come from one vector family.

## Engineering limitations
- `expo install` / Expo Go compatibility could not be checked (api.expo.dev blocked); dependency versions were set manually (`react-native-webview@14.0.1`, `expo-sqlite@58.0.19`). Run `npx expo-doctor` on a networked machine.
- Expo Go may not include these exact native modules for SDK 58; a **development build** (`expo run:android` / EAS) is the safe path.
- `INFO_HEIGHT` (214) is a fixed constant; small phones / large font sizes may clip the info panel. Needs responsive handling.
- Metrics are in-memory only; there is no native memory probe in-app.
- `window.__fsCmd` bridge scripts are plain strings; they are unit-tested for content but not executed in a JS engine.

## Phase 2 limitations
- Prayer Wall is **local demonstration only**: no other person ever sees a request, encouragement or "prayed". There is no moderation, reporting or safety system; one must exist before any shared backend.
- Personalisation is a small transparent heuristic over 15 posts / 10 packs; it will feel repetitive until the catalog grows. Language selection exists but only English content ships.
- Trivia: 20 questions only.
- Daily Faith watch step uses the pack's first post; a provider embed may be unavailable (card handles this).
- Reminders are untested on a device (the push entitlement is removed; see `09`).
- Phase 3: icons are now a single line-icon family and safe areas use `react-native-safe-area-context`; light/dark has been contrast-tested by formula only — **visual quality on real screens is unverified**. Changing appearance remounts the app (feed position resets).
- Owner content entries are `unverified` until tested on a device; the content checker cannot prove playback or permission.
- Personal data backup is share-sheet/paste based; no file picker or automatic backup.
