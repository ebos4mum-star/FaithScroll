# Playback verification (development environment, headless Chromium)

Run with `N=11 node scripts/playback-probe.mjs` against `dist-web` (built with `--include-dev`).
It drives real mouse input, reads the `<video>` elements inside the provider frames and records what happened.
Nothing here is simulated. The probe serves the app under a normal hostname (`app.faithscroll.test`) because
TikTok refuses `localhost`/`127.0.0.1` as an embedding origin (player error 2005).
This is Chromium on a datacentre IP. It is **not** a real phone, and audio was never heard (state was read from the media elements).

## Results per platform

| Platform | Result | Detail |
|---|---|---|
| **TikTok** (3 videos) | **Plays** 3/3 after one tap; 3/3 advanced 3.0 s in 3 s (no stall) | Autoplay is not attempted: the embed only starts after a tap in this browser. Muted by default; app mute/unmute commands reach the player. Pause works (panel open pauses it, closing resumes it). Position kept. |
| **Facebook** (3 videos) | **Plays** 2/3 after a manual tap (i24NEWS, HolyLandPilgrim); each advanced 3.0 s in 3 s. The third (CUFI) never produced a video element in the 12 s window and was not played. Cause not determined (possibly restricted or removed by the page owner, or a host not allowed here). | Facebook gives no autoplay, pause or mute API: the page shows an honest note and no dead mute button. Leaving the page removes the frame, so audio stops. Because the player cannot be paused remotely, the video keeps playing while Heritage/Scripture/Prayer are open. |
| **YouTube Shorts** (4 videos) | **Not proven. Blocked by network policy.** | The player loads and shows its play button, but video bytes come from `rrN---sn-*.googlevideo.com`. Those names rotate on every load and are refused by the sandbox proxy. `www.google.com` and `m.youtube.com` are refused too. |
| **Instagram Reels** | **Not tested.** | The dev set has no real Instagram Reel (none could be confirmed). Needs a real Reel URL. |

## Cross-cutting checks (real input, Chromium)

* Vertical paging: one live frame at most (never overlapping audio). Passed on every provider page.
* Audio stops on leaving: after paging away from a *playing* TikTok and Facebook video no frame and no playing `<video>` remained.
* Heritage, Scripture, Prayer panels while a video is playing: open and close, same post and scroll position afterwards (TikTok and Facebook).
  TikTok pauses while a panel is open and resumes on close. Facebook keeps playing (limitation above).
* Reload restores the post you were on (e2e test).
* Unavailable video: TikTok error 2005 showed the "Couldn't load this post" card with Try again and Open on TikTok (seen for real).
  A deliberately removed video on each provider has not been tested.
* Loading speed: Facebook media ready about 2.5 s after the page arrived, first frame about 0.5 s after the tap. Others not measured reliably from a datacentre IP.

## Bugs found and fixed by this testing

1. Facebook plugin collapsed to zero width inside the sandbox host (black area). It now gets an explicit pixel width and CSS.
2. TikTok never started inside the sandbox host (sandbox flags are inherited by the nested frame, giving it an opaque origin). TikTok is now a direct cross-origin frame with its own sandbox and an origin-checked message bridge; the CSP `frame-src` allows `www.tiktok.com`.
3. On Facebook/Instagram pages the platform note pushed the Heritage/Scripture/Prayer row below the page bottom, under the tab bar, so it could not be tapped. The note height is now reserved in the layout.

## What still blocks proof, and what you need to do

1. **YouTube:** allow the wildcard `*.googlevideo.com` in the environment's network settings (the settings page accepts wildcards; the tool I use does not). Then run `N=11 node scripts/playback-probe.mjs` again.
2. **Facebook CUFI video:** after (1), re-run. If it still does not render, it is probably restricted; replace it in the dashboard.
3. **Instagram:** provide one real public Instagram Reel URL so it can be tested.
4. **Real device:** confirm autoplay, sound and swipe feel on an actual phone. A datacentre browser cannot prove that.

## Update: durations, unsuitable videos, TikTok/Facebook/YouTube metadata

Durations below are what each provider's own player reported (media element inside the official embed), read without playing:

| Video | Platform | Length | Policy |
|---|---|---|---|
| Gethsemane olive harvest | YouTube Short | 1:10 | preferred |
| Mount of Olives | YouTube Short | 0:22 | acceptable (under the preferred band) |
| Golgotha | TikTok | 0:24 | acceptable |
| Nativity grotto | TikTok | 0:35 | preferred |
| Sea of Galilee (i24NEWS) | Facebook | 3:00 | acceptable, at the 180 s maximum |
| Galilee storm/rainbows | Facebook | 0:16 | acceptable |
| Bethlehem | TikTok | 1:23 | preferred |
| Capernaum boat ride | YouTube Short | 0:20 | acceptable |
| Ancient wonders of Galilee | YouTube Short | 0:49 | preferred |
| Drone view of the Galilee shore (CUFI) | Facebook | none | **marked unsuitable**: its player never rendered. Hidden from the feed until staff replace it. |

YouTube durations were readable even though YouTube video bytes are still blocked here. YouTube *playback* remains unproven.

## Video duration policy (implemented)

* Preferred 30–90 s. Recommended minimum 15 s. Main-feed maximum 180 s (`src/content/duration.ts`).
* Under 15 s is allowed only with a recorded manual exception (name, date, reason). Over 180 s is never allowed.
* Duration comes from official player metadata where available, otherwise staff type it in the dashboard (the source is recorded).
* Dashboard: each entry shows a **Duration and suitability** panel and a badge in the list. Unknown duration is a warning in review and an error for approval and publishing. Too long, or too short without an exception, is an error from review onward.
* **Mark unsuitable** takes a video out of circulation with a reason (a published one is unpublished). **Replace video** swaps in another link, keeps the teaching text, and clears duration, media review, approval and featuring, so the entry starts again as a draft. Approval and publishing remain two separate steps.
* No new APIs, scraping or hosting: durations are typed in or read from the already-embedded official player.

## Scope freeze and V1 status

Duration policy and staff curation are frozen for V1. One required addition: when staff **replace** a video, the entry records `replacedOn`, and approval (and publishing) is refused until a named reviewer confirms the existing explanation, Scripture and prayer fit the new video ("Confirm relevance reviewed" in the dashboard). Replacing again clears that confirmation.

### Awaiting external input (cannot be completed from here)
* **YouTube playback proof:** needs `*.googlevideo.com` allowed in the environment network settings. Re-checked: still blocked. Re-run `N=11 node scripts/playback-probe.mjs`.
* **Instagram playback proof:** needs one real public Instagram Reel URL. The embed path is built and unit-tested but never exercised on a real Reel.

### Built, awaiting real-device verification
Autoplay and sound on iOS/Android browsers; swipe feel; Facebook/Instagram in-player controls; TikTok/YouTube behaviour on mobile data; Firefox and WebKit (not installed here); native iOS/Android builds (not attempted by design).

### Incomplete functionality
None that blocks V1 in the video experience. Authentication, account recovery, publishing automation and Cloudflare Access are intentionally on hold.
