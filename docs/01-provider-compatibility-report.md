# 01 · Media provider compatibility report (updated)

**Evidence legend:** ✅ verified by an automated or live check here · 📄 stated in current official docs, not run · ⚠️ not documented / assumption · ❌ untested · 📱 needs a physical device.

> **No playback has been run on any device.** "oEmbed returned HTTP 200" means the owner permits embedding and the public URL exists. It does **not** mean the embed plays inside a native WebView, and it does **not** grant commercial permission. Both are separate open questions (see `02`).

Docs re-read 2026-12-15: YouTube IFrame API + player parameters + Required Minimum Functionality + Developer Policies + ToS; TikTok Embed Player + Embed Videos; Meta Embedded Video Player, Embedded Posts, Instagram oEmbed, Instagram Embed Button, Graph oEmbed Video reference, Meta Platform Terms. Unreadable (JavaScript-only pages): Instagram Help Center embed article; TikTok "Embeds terms" page.

## Key new finding — Meta oEmbed no longer needs a token
Meta's Graph reference states: *"On June 15, 2026, we lifted the access token requirement from all Meta oEmbed APIs"* (Instagram oEmbed, Facebook oEmbed Post, Facebook oEmbed Video, Threads). App Review is no longer required to embed public Meta content; tokenless limit is **1,000 requests/hour per endpoint**. We confirmed this live: Instagram and Facebook-video oEmbed returned HTTP 200 with no token. Related changes in the same reference: `author_name`, `author_url` and `thumbnail_*` are no longer returned for the new oEmbed feature. Our creator attribution therefore comes from the public URL/page name, not from oEmbed.

## Matrix by format

| Format | Official embed method | Auth needed | Sample verified (oEmbed HTTP 200, 2026-12-15) | Host-side control | Intended experience achievable? |
|---|---|---|---|---|---|
| **YouTube video** | IFrame Player API | none (Referer must identify client) | ✅ 9 videos | 📄 play/pause/mute/loop/events/errors | Yes, pending 📱 |
| **YouTube Shorts** | same player, `/shorts/ID` → `/embed/ID` | none | ✅ 1 Short | 📄 same | Yes, pending 📱 |
| **TikTok video** | Embed Player `player/v1/{id}` | none | ✅ 3 posts | 📄 postMessage play/pause/mute/seek, events, errors | Yes, pending 📱 |
| **TikTok photo slideshow** | same player, `image` post type | none | ❌ **no real slideshow URL found/verified** (search returned none; a made-up ID is rejected, as it should be) | 📄 `navigateTo`, `onImageChange`, music play/pause | Documented, **unproven** |
| **Instagram Reel** | `blockquote.instagram-media` + `embed.js` (or oEmbed `html`) | none (since 2026-06-15) | ❌ no public Reel permalink obtainable (search engines don't index them) | ⚠️ none | Tap-to-play only; no autoplay/pause/mute |
| **Instagram image / carousel** | same | none | ✅ Meta's own documented test post `fA9uwTtkSN` (not biblical) | ⚠️ none; carousel swipes inside the embed | Yes for display; no control |
| **Facebook video** | `fb-video` via JS SDK (oEmbed Video returns the same markup, SDK `v27.0`) | none | ✅ 4 videos (2 in feed, 2 probes) | ⚠️ none documented now; `data-autoplay` muted, **not on mobile** | Tap-to-play only |
| **Facebook Reel** | ⚠️ **No Reels-specific embed documented** in the pages read; our parser accepts `/reel/ID` and uses `fb-video` | none | ❌ no public Reel URL verified | ⚠️ none | **Unproven**; may need "open on Facebook" |
| **Facebook photo post** | `fb-post` (Embedded Posts; public posts only; width 350–750) | none | ❌ both docs-example and search-found post URLs were **rejected by oEmbed Post (HTTP 400)** | ⚠️ none | **Unproven**; docs' own example URL failed |

### Restrictions that prevent the intended experience
1. **YouTube forbids overlays/obscuring any part of the player.** The classic "buttons floating over full-bleed video" is not allowed, so actions sit in a compact bar under the media. (The media area is now ≥ 68 % of the page height.)
2. **Instagram and Facebook expose no play/pause/mute/loop API.** True Reels-style autoplay and auto-pause are impossible for them; they need a tap and are *unmounted* when you scroll away (that is the only way to silence them).
3. **Facebook autoplay is excluded on mobile** by its own docs.
4. **Facebook Reels, Facebook photo posts, Instagram Reels, TikTok photo slideshows: no verified sample.** I could not obtain any public permalink that oEmbed accepts. The adapters exist and are unit-tested, but the formats are **unproven end-to-end**. The Probe tab lets you test any URL you have on a device in seconds.
5. **Provider JS inside a WebView is outside our control:** age gates, login walls, region blocks, cookie consent prompts and ads can appear inside the frame. They must not be hidden, and we do not hide them.

## Per-provider details (unchanged design, new facts)
- **YouTube:** Referer via WebView `baseUrl` (`https://faithscroll.app` placeholder). Autoplay only when >50 % visible and one autoplaying player per screen. Errors 100/101/150 → "unavailable"; 153 → config error. Player minimum 200×200 enforced.
- **TikTok:** `music_info=1` and `description=1` keep TikTok's attribution visible. Host-driven autoplay (`mute` then `play` after `onPlayerReady`); error 3002 means autoplay was blocked. The older blockquote *Embed Videos* page now says it "will be deprecated soon", so we use the Embed Player.
- **Instagram:** we do **not** persist oEmbed output (Meta: persisting/deriving metadata beyond providing the front-end view is "strictly prohibited"). The embed HTML is built locally from the permalink using the documented blockquote pattern.
- **Facebook:** SDK version updated from the docs sample (`v3.2`) to `v27.0`, which is what Meta's own oEmbed returns today. Reels accepted by parser as `reel` format (9:16), rendered via `fb-video`.

## What the automated tests prove vs. don't
Proves: URL parsing incl. hostile input, HTML construction, message→event mapping, commands only sent where documented, lifecycle with a mocked WebView. Does **not** prove any of the 📱 items. See `00` and `07`.
