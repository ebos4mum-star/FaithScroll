# 01 · Media provider compatibility report

**Status legend** — ✅ verified here · 📄 documented by the provider but *not run* · ⚠️ not documented / assumption · ❌ not tested

> **Read this first.** Nothing in this report was played back on a phone or emulator. The build container has no Android SDK, no device and a restricted network. What was verified: provider documentation (read 2026-12-15), live responses from YouTube's and TikTok's official oEmbed endpoints, JS bundle compilation, and 127 automated tests (logic only, with a mocked WebView). **Real playback, autoplay, gesture behaviour and memory are all untested** and listed as device-test items below.

## Summary matrix

| Capability | YouTube (video/Shorts) | TikTok (video/photo) | Instagram (Reel/image/carousel) | Facebook (video/photo post) |
|---|---|---|---|---|
| Official embed method | IFrame Player API / `/embed/ID` 📄 | Embed Player `www.tiktok.com/player/v1/{id}` 📄 (Embed Videos is marked "will be deprecated soon") | `blockquote.instagram-media` + `embed.js`, oEmbed via Graph API 📄 | `fb-video` / `fb-post` via JS SDK 📄 |
| Sample URLs checked | ✅ 10 videos + 1 Short return HTTP 200 on `youtube.com/oembed` | ✅ 4 posts return HTTP 200 on `tiktok.com/oembed` | ❌ none found; hosts blocked from build env; oEmbed requires an app token | ❌ 3 candidates found by search, unverified; hosts blocked |
| Videos **and** photos | Video + Shorts | Docs: player supports `video` and `image` post types 📄 | Photos, carousels, Reels, videos 📄 | Videos and posts 📄 |
| Host can play/pause | 📄 `playVideo/pauseVideo` | 📄 postMessage `play`/`pause` | ⚠️ no API → unmount only | ⚠️ none in current docs → unmount only |
| Host can mute/unmute | 📄 | 📄 `mute`/`unMute` | ⚠️ no | ⚠️ no |
| Autoplay | 📄 allowed, but only when >50 % visible and one autoplaying player per screen | 📄 `autoplay` param; browser policy may raise error 3002 | ⚠️ not documented | 📄 `data-autoplay` is muted and "does not apply to mobile devices" |
| Looping | 📄 `loop=1` + `playlist=<same id>` | 📄 `loop=1` | ⚠️ none | ⚠️ none |
| State events (ready/playing/buffering/ended) | 📄 `onReady`, `onStateChange` | 📄 `onPlayerReady`, `onStateChange` (−1/0/1/2/3), `onCurrentTime` | ⚠️ none (we poll the DOM for "rendered") | ⚠️ none (we poll the DOM) |
| Error reporting | 📄 `onError` 2, 5, 100, 101, 150, 153 | 📄 `onPlayerError` 1001, 2001, 3001, 3002 | ⚠️ none; timeout only | ⚠️ none; timeout only |
| Carousel | n/a | 📄 `onImageChange`, `navigateTo` | in-embed swipe (provider UI) | n/a |
| Deleted/private detection | 📄 error 100 (removed/private), 101/150 (embedding disabled) | 📄 error 1001 INVALID_VIDEO | ⚠️ renders an error card inside the embed; app can only time out | ⚠️ same |

## Provider notes

### YouTube — best supported
- Needs a `Referer`/client identity: error **153** otherwise. The WebView loads our HTML with `baseUrl = https://faithscroll.app` (**placeholder: owner must supply a real domain**). Not yet proven on device; 153 is the first thing to look for.
- `playsinline=1`, `rel=0`, `enablejsapi=1`, `origin` set. Minimum viewport 200×200 (480×270 recommended for 16:9); the layout enforces ≥ the minimum and never shrinks the player below it.
- Shorts use the same `/embed/ID` player; we render them 9:16.
- Every YouTube ID in the catalog returned HTTP 200 from oEmbed on 2026-12-15. oEmbed 200 does **not** prove embedding works in a WebView (age-restriction and region rules still apply) — only that the owner has not disabled embedding.

### TikTok — good, with doc caveats
- Uses the newer **Embed Player** (`player/v1`) because the docs mark the older blockquote "Embed Videos" as to be deprecated.
- The WebView hosts an `<iframe>` so the documented `window.postMessage` protocol (`x-tiktok-player`) can be bridged to React Native.
- `music_info=1` and `description=1` are enabled so TikTok's own attribution is shown.
- Autoplay is host-driven (send `mute`, then `play` after `onPlayerReady`); error **3002 AUTOPLAY_ERROR** is the signal the platform blocked it.
- oEmbed returned **no `author_name`** for these posts, so creator attribution in our catalog comes from the public URL handle, not from TikTok metadata.
- Short links (`vm.tiktok.com`) cannot be resolved without a network call and are rejected with guidance.
- ❌ Photo posts: the parser and docs support them but **no photo-post URL was verified**.

### Instagram — documented, least controllable
- Official pattern is `blockquote` + `https://www.instagram.com/embed.js`. oEmbed (`graph.facebook.com/.../instagram_oembed`) needs a Meta app and token (not available here).
- No play/pause/mute/event API exists. Consequences: **no auto-play**, **no auto-pause** (we unmount the WebView when the post leaves the screen), no loop control, no deleted-content signal except our 20 s timeout.
- Meta's oEmbed terms prohibit "consuming, manipulating, extracting, or persisting" oEmbed metadata beyond displaying the embed. We therefore do **not** call or store Instagram oEmbed data.
- ❌ No Instagram sample is in the catalog because no verifiable public permalink could be obtained. Use the in-app **Probe** tab.

### Facebook — documented, least verified
- Embedded video player docs list `data-autoplay`, `data-allowfullscreen`, `data-width` (min 220) etc.; **no host-side player API is documented now**, so none is claimed.
- Docs sample loads SDK `version=v3.2`; that version string is **likely outdated** and should be re-checked in Phase 2.
- ❌ No sample is in the feed; three candidate URLs are in `UNVERIFIED_PROBES` for the Probe tab.

## Device test plan (not yet executed)

Run on one mid-range Android and one iPhone, on Wi-Fi and throttled 3G. Record pass/fail/notes per cell.

| # | Test | YT | TT | IG | FB |
|---|---|---|---|---|---|
| 1 | Embed renders, no error 153 / blank frame | | | | |
| 2 | Autoplay muted on becoming active | | | n/a | n/a |
| 3 | Pauses on swipe away / app background / sheet open | | | unmount | unmount |
| 4 | Mute toggle in header and provider UI stay in sync | | | n/a | n/a |
| 5 | Loop on end | | | n/a | n/a |
| 6 | Vertical swipe starting on the player pages the feed | | | | |
| 7 | Horizontal carousel swipe doesn't page the feed | n/a | | | n/a |
| 8 | Buffering state visible (throttled network) | | | n/a | n/a |
| 9 | Deleted/private URL shows the "no longer available" card | | | timeout | timeout |
| 10 | Provider attribution, links and ads are fully visible and tappable | | | | |
| 11 | Fullscreen in/out returns to the feed at the same page | | | | |
| 12 | Back button / rotation behaviour | | | | |
