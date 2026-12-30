# Feed experience, platform limits and verification status

## What the feed does
* **Full-screen vertical pages**, one post per page, snapping with swipe/scroll. Attribution, title and every action sit in the native bar **below** the player; nothing is drawn over a provider's player or its attribution.
* **One live player at a time.** Only the active page mounts an embed (`windowing.ts`, default window 0). Inactive pages are unmounted, so two sources can never play at once.
* **Pause when not active**: when the viewer leaves the page, opens a panel/sheet, switches tab or backgrounds the app, the active flag drops; players with a pause API are paused, the rest are unmounted.
* **Mute**: one app-wide choice, applied wherever the provider exposes it. The mute button is shown **only** when it can work (see table).
* **Unavailable / deleted / restricted / blocked**: the player reports an error; the page shows an explained card ("no longer available" or "couldn't load", with *Try again* and *Open on <platform>*). A 20-second load timeout never overrides a player that has already started.
* **Panels** (story and heritage with interesting facts and reflection questions, Scripture, prayer, notes, comments) open over the feed without moving it; closing returns to the same post (browser-tested).
* **Preloading, kept light**: on the web, after the viewer has consented to a provider, the connection to the *next* post's provider is warmed (`<link rel=preconnect>`). Nothing is mounted or played ahead, so there is no extra audio or extra renderer. Before consent, nothing is contacted.
* **Bookmarks and progress**: Save (bookmark), likes and notes are stored on the device. The post you were on is saved (database on phones; plus an immediate localStorage copy on the web) and the feed **mounts at that post** on the next launch. View history and dwell time continue as before.

## What each platform lets an app do
| | YouTube Shorts | TikTok | Facebook | Instagram |
|---|---|---|---|---|
| Autoplay of the active video | Yes, muted, when it is on screen (documented) | Yes, muted (documented; the browser may still refuse) | **No** (documented autoplay excludes phones) | **No** (embed.js has no play API) |
| App can pause an inactive video | Yes | Yes | No: unmounted instead | No: unmounted instead |
| App's mute/unmute reaches the player | Yes | Yes | **No** | **No** |
| Loop | Yes | Yes | No | No |
| Aspect ratio | 9:16 inside the area above the action bar, letterboxed on a dark stage | same | provider decides; landscape videos are letterboxed | provider decides |
| Required controls and attribution | untouched | untouched | untouched | untouched |

For Facebook and Instagram the app says so on the page ("press play and use the sound control inside the video") and does not show a mute button that would do nothing. **This is the best officially supported experience**, not a gap we can close by code: bypassing a platform's autoplay or control restrictions is not allowed.

## Verification status (honest)
| Check | Result |
|---|---|
| Paging, one live player at a time while moving through six pages, panels keep position, position restored after reload, honest FB/IG controls | **Browser-tested** (Chromium) against the real built app |
| Capability logic per provider, windowing, error/timeout state machine, approval workflow, duplicate detection | Unit-tested |
| Embeds issued by YouTube, TikTok and Meta for the ten dev videos | oEmbed returned HTTP 200 (a permission to embed, **not** proof of playback) |
| **Actual playback** of a YouTube Short, TikTok, Facebook video or Instagram Reel | **NOT verified.** The sandbox cannot reach the embed hosts (youtube-nocookie, facebook, instagram, TikTok's CDN are blocked by its network policy), so a real playback test cannot run here. Nothing about playback is claimed. |
| Instagram Reels | No Reel is in the dev set, so none has been exercised at all |
| Facebook *Reels* | The three Facebook items are videos, not confirmed Reels |
| Firefox and WebKit | Not installed here; reported as skipped |
| iOS / Android (WebView) | Not run: no simulators or native builds, by instruction |

**To verify playback**, open the app on a phone or desktop with normal internet access, tap *Play video* for each provider, and check: active video starts (YouTube/TikTok), previous one stops, sound control behaves as the table says, a removed video shows the explained card.

## Editorial approval vs publishing
`draft → review → approved → published (ready)`. **Approved** records who approved and when and keeps the entry private. **Publish** is a separate action that additionally needs the human media-review and rights record. `review → published` is no longer possible, `approved` entries never reach the catalog, and rejected or sent-back entries keep their note.
