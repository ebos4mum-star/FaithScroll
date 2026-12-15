# 07 · Physical-device testing guide

Goal: replace every **Needs device** item in `00-status-matrix.md` with a recorded result in about 60–90 minutes, with no emulator.

## 0 · What you need
- One Android phone (mid-range, Android 10+) **and** one iPhone if possible. Test the Android phone first.
- A computer with Node 20+, and the repo checked out on a networked machine (this build environment blocks Expo's servers).
- Wi-Fi, plus a way to throttle (airplane-mode toggle is enough for the offline test).

## 1 · Install a development build (not Expo Go)
```bash
npm install
npx expo-doctor                 # confirm dependency versions; fix anything it flags
# Android (USB debugging on, phone connected):
npx expo run:android --device
# iPhone (needs a Mac + Xcode):
npx expo run:ios --device
```
If you only have a phone and no SDK: `npx eas-cli build --profile development --platform android` creates an installable build (EAS free tier; **ask the owner before creating an Expo account**, this guide does not require it).

## 2 · Smoke test (5 min)
1. App opens on the Feed; first post shows "Loading from YouTube…" then the player. Record **if you see YouTube error 153** (means Referer problem: see `docs/02`).
2. Header: 🔇 is on. Tap 🔊; audio plays. 📊 opens diagnostics.
3. Swipe up through all 15 posts without tapping any player.

## 3 · Test matrix (record P / F / n/a + note)
Do each row on both phones.

| # | Test | How | Pass criteria |
|---|---|---|---|
| 1 | Autoplay | Land on a YouTube post | Starts muted within ~3 s without a tap |
| 2 | Auto-pause | Swipe to next post; press Home; open a sheet | Previous post stops (audio silent) every time |
| 3 | One player only | 📊: "mounted now" / "peak" | `peak` = 1 (2 briefly during a swipe is acceptable; 3+ is a fail) |
| 4 | Mute sync | Tap 🔊 then use YouTube's own mute | Header icon follows, and the next post respects the header |
| 5 | Loop | Let a Short finish | Replays |
| 6 | Buffering | Toggle airplane mode mid-play, then restore | "Buffering…" or provider spinner; recovers or shows error with **Try again** |
| 7 | Unavailable | Probe tab: paste `https://www.youtube.com/watch?v=AAAAAAAAAAA` | "This post is no longer available" card + "Open on YouTube" |
| 8 | **Swipe conflict** | Start a vertical swipe **on the player** (YouTube, TikTok, FB, IG) | Feed pages. If not, note which provider; fallback is to swipe on the bar |
| 9 | Horizontal swipe in carousels | TikTok photo / IG carousel in Probe | Carousel advances; feed does not page |
| 10 | Fullscreen | YouTube fullscreen button, then back | Returns to same post, playback state sane |
| 11 | Provider controls/attribution/ads visible | Look at each provider's player | Nothing of ours overlaps; ads, links and creator names are tappable |
| 12 | Tap platform chip / creator | Bar under the video | Opens the original post / profile in the system browser |
| 13 | Ad click-through | Tap any ad/link inside an embed | Opens the system browser, not inside the WebView |
| 14 | Facebook embed | Feed: "A virtual tour on the Sea of Galilee" | Renders; record whether tap-to-play is needed and sound behaviour |
| 15 | TikTok embed | Feed: TikTok posts | Plays; record `AUTOPLAY_ERROR` if any |
| 16 | Instagram | Probe tab → the "Meta’s documented Instagram test post" chip | Renders; post must not auto-pause (expected: unmounts when you leave) |
| 17 | **Untested formats** | Probe: paste a real **Facebook Reel**, **Instagram Reel/carousel**, **TikTok photo slideshow** URL you can open in a browser | Record exactly what renders; this decides ship/tap-to-play/drop |
| 18 | Small / large text | OS font scale 130 %+ | Action bar labels not clipped; 8 buttons all tappable |
| 19 | Safe areas | Notched phone, gesture nav | Action bar not under system bars |

## 4 · Notes feature on device (10 min)
1. Tap 📝 Note on 3 posts, write text, change topics, save. Badge count appears on the Note button.
2. Notes tab: search `roof`, filter by Location / Scripture / Topic chips, clear filter.
3. Edit a note, delete a note (confirm dialog appears).
4. **Go to post** returns to the right post and playback starts there.
5. **Backup (JSON)** → share sheet: save to Files/Drive/e-mail yourself. Delete all notes. **Restore…** → paste the JSON → notes return, no duplicates.
6. Force-quit and reopen: notes persist. Airplane mode: notes still work.
7. **Original unavailable**: in Probe, a dead video shows the unavailable card; confirm the corresponding note still opens with its saved title, creator, location and Scripture.

## 5 · Memory and performance (20 min, Android)
```bash
adb shell dumpsys meminfo app.faithscroll.prototype | head -40   # baseline after launch
# swipe through all posts, 3 passes; after each pass:
adb shell dumpsys meminfo app.faithscroll.prototype | grep -E "TOTAL|Native Heap|Java Heap|WebViews"
adb shell dumpsys gfxinfo app.faithscroll.prototype | grep -E "Janky|50th|90th"
```
Record TOTAL PSS at baseline, after each pass, and after 2 min idle. **Healthy:** plateau, <~50 MB growth per pass. Also note ms-to-ready per provider from 📊 diagnostics. iPhone: Xcode → Instruments → Allocations + Time Profiler while swiping.

Try `src/media/windowing.ts` → `DEFAULT_WINDOW = { preloadAhead: 1, preloadBehind: 0 }`, rebuild, compare PSS peak and ms-to-ready.

## 6 · Record results
Copy the table into an issue or doc. For each fail, capture: provider, post, phone model + OS, a 10 s screen recording, and `adb logcat -s ReactNativeJS:V chromium:V` output if available.

## 7 · Report back
Send the filled matrix. The owner then decides, per provider: **ship / tap-to-play / open-on-provider only / drop**.

## Phase 2 additions to the device checklist
1. First launch: onboarding appears once; chosen interests visibly influence Home order after relaunch.
2. Five tabs reachable one-handed; no Create tab; tab bar clear of the home indicator.
3. Home: mute chip and format label sit below the player; no overlay on any provider; trivia card appears after ~5 posts, can be skipped, shows explanation + reference.
4. Discover: facet browse, search, open-in-Home lands on the right page; story card opens the sheet.
5. Prayer: banner visible; sample rows labelled; "I prayed for you" ↔ "You prayed"; own request create/answer/delete; keyboard does not hide the compose box.
6. Daily Faith: journey stable across relaunch on the same day; Watch step plays/falls back; reflection saves; reminder permission prompt appears and a notification arrives at the set time (also test denied permission).
7. Profile: notes, saved posts, saved prayers, history clear, reflections edit/delete, library export via share sheet and restore by paste.

## Phase 3 additions to the device checklist
1. Appearance: Profile → Settings → Appearance (System / Light / Dark). Switch the phone between light and dark; every tab, sheet and the tab bar must stay legible; status bar icons must contrast. Note: changing appearance remounts the app.
2. Icons: all five tab icons, the eight post actions and the mute button are crisp, evenly weighted and have ≥ 44 pt touch targets; VoiceOver reads each by name (Like, Comment, Save, Share, Note, Heritage, Scripture, Prayer).
3. Panels: Heritage, Scripture, Prayer and Note sheets are comfortable to read at the largest Dynamic Type size; nothing is clipped on a small phone and a Dynamic Island phone; the sheet clears the home indicator.
4. Safe areas: no content under the notch/island or home indicator on any tab, including with the keyboard open.
5. Reminders: set a time in Daily Faith, accept the permission prompt, confirm delivery; deny the prompt once and confirm the message is clear. Confirm there is no push-related prompt or Settings entry beyond “Notifications”.
6. Owner content: add one `ready` entry per provider you intend to use (`docs/10`), rebuild, and record whether each plays, falls back to the “unavailable” card, or needs a tap.
