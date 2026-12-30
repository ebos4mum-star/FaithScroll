# 02 · Embedding permissions & restrictions report

**This is an engineering reading of public documentation, not legal advice.** Nothing here has been confirmed with the providers. Before any paid/ad-supported launch, a lawyer should review each item in the *Unresolved* column.

Docs read on 2026-12-15: YouTube Required Minimum Functionality, API Developer Policies, API Services Terms, YouTube Terms of Service, IFrame API and player parameters; TikTok Embed Player, Embed Videos and Developer Terms of Service; Meta Instagram oEmbed, Embed Button, Graph oEmbed Video reference, Facebook Embedded Video Player and Embedded Posts, and Meta Platform Terms. **Could not be read:** Instagram Help Center embed article and Instagram Terms of Use (JavaScript-only/blocked), TikTok "Embeds terms" page (JavaScript-only), TikTok general Terms of Service (no embed clause found by text search), Meta Commercial Terms (linked, not fetched).

## Authentication and commercial permission — direct answers
| Question | YouTube | TikTok | Instagram | Facebook |
|---|---|---|---|---|
| Is an API key / login / app review needed to **embed**? | No (client identification via Referer) | No | **No since 2026-06-15** (oEmbed tokenless; HTML embed never needed one) | **No since 2026-06-15** (oEmbed) / SDK plugin needs none |
| What do official pages say about **commercial** use of embeds? | YouTube ToS: users may view Content "for personal, non-commercial use" and "may also show YouTube videos through the embeddable YouTube player." Nothing found granting or denying embedding inside a paid app. | TikTok Developer Terms forbid using Developer Services "for any commercial or unauthorized purpose" without TikTok's written consent; **unclear whether the Embed Player is a "Developer Service"** or a plain embed. Embed pages link to ToS. | Meta Platform Terms grant a limited, non-sublicensable licence "subject to… all other applicable terms"; Instagram oEmbed is "only meant to be used for embedding Instagram content in websites and apps." No explicit commercial statement found. | Same Meta Platform Terms. Plugin docs describe websites; native-app use not addressed. |
| Conclusion | **Unresolved. Do not monetise on the strength of this report.** Ask each provider in writing, or obtain legal review, before charging users, selling ads, or sponsor placement around embedded media. | | | |


## Rules we found and how the prototype responds

| Rule (source) | Prototype response |
|---|---|
| **YouTube:** no overlays, frames or other visual elements in front of *any part* of the player, including controls; nor to obscure it (Required Minimum Functionality) | All controls and attribution sit in a native area *below* the player; nothing is positioned over any WebView. The loading skeleton is rendered *behind* the (transparent) WebView. |
| YouTube: do not use touch events on a player to initiate actions | No gesture handlers wrap the player. |
| YouTube: autoplay only when the player is visible and **more than half** visible; **no more than one** autoplaying YouTube player per screen | Feed activates a page at ≥ 60 % visibility (`itemVisiblePercentThreshold: 60`); only the active page mounts a player (`DEFAULT_WINDOW` = 0 preload). |
| YouTube: identify the client via HTTP `Referer`; don't suppress it | WebView `baseUrl` + `<meta name="referrer" content="strict-origin-when-cross-origin">`. |
| YouTube: minimum 200×200 viewport, must fit controls | Layout enforces provider `minSize`. |
| YouTube developer policies: do not "download, import, backup, cache, or store copies of YouTube audiovisual content" without approval; no offline playback | We store only IDs/URLs and our own text. No thumbnails, captions or media are cached. |
| YouTube API data storage limits | Creator name + channel URL were copied from oEmbed into the static catalog. **Unresolved** whether that counts as "API Data" with refresh duties (see below). |
| **Meta Platform Terms:** do not sell, license or purchase Platform Data; use only for permitted purposes | We store no Meta-provided data; creator names are editorial text from the public URL/page name. |
| **Instagram oEmbed:** use only to provide a front-end view; "consuming, manipulating, extracting, or persisting the metadata… for any purpose other than providing a front-end view… is strictly prohibited" | We do not call Instagram oEmbed or store any of its output. |
| Instagram: private, age-restricted accounts, accounts with embeds disabled and Stories are unsupported; Shadow DOM unsupported | Handled as "unavailable" via timeout; WebView (not Shadow DOM) is used. |
| Meta oEmbed tokenless limit 1,000 requests/hour/endpoint | Not applicable in-app: the app makes no oEmbed calls at all. Only the developer's one-off verification did. |
| **TikTok Developer Terms:** do not "remove, obscure, or alter any legal, copyright, trademark or other proprietary notices" | Player is unmodified; no overlay. |
| **TikTok:** the older embed "provides proper attribution by showing the video creator, video description and background sound" and links back to TikTok | We enable `music_info=1` and `description=1`; no UI hides TikTok's own links. |
| **Facebook:** the video must be **public**; `data-width` ≥ 220 px; captions desktop only | Parser accepts only public-style permalinks; minimum width enforced. |
| All providers: **no scraping, downloading, extraction, re-hosting** (project rule) | Only provider-issued player/iframe URLs are loaded; navigation to non-provider hosts is refused in the WebView and opened in the system browser instead. |

## Notes feature and third-party content
Personal notes store only the user's own text plus **references** (title written by us, original URL, creator name, location, Scripture list). They contain **no third-party media, captions or oEmbed data**, and exports contain the same. This is intended to keep notes clear of the Instagram/Meta "no persisting oEmbed metadata" restriction; legal review should confirm.

## Attribution and branding implemented
Every post shows: platform badge that links to the original post, creator name that links to their profile, and a verification note. TikTok/YouTube/Meta branding inside the players is untouched.

## 2026-12-22 addendum: re-checked against Meta's current developer docs

Re-read today against live Meta/Facebook developer pages (not a new legal opinion, same "engineering reading" caveat as above):

- **Embedded Video Player** (`developers.facebook.com/docs/plugins/embedded-video-player/`) is still documented purely as a **website** plugin: it requires the Facebook JS SDK loaded on a page and an `fb-video` tag. No official Meta page addresses native-app/WebView use one way or the other. The only evidence found of it running inside a React Native WebView is an **anecdotal developer-community thread** (not Meta guidance), which also notes the fullscreen button doesn't appear on iOS/Android. Item 7 below is therefore still **open**, not resolved, by today's check.
- **oEmbed tokenless access is confirmed current**: Meta's own 2026-06-15 blog post confirms App Review is no longer required to call its oEmbed endpoints for public content. This is a technical access change only — the same post and the oEmbed docs still restrict use of the returned metadata to "providing a front-end view," so it does not establish authorization for the embedded *player* inside a native app, per this doc's existing caveat not to rely on oEmbed alone.
- **Commercial use of embeds**: no Meta documentation found that specifically addresses monetized use of the video/Reel embed. Meta's 2026 Commercial Terms (effective ~Nov 2026) govern business data use/crawling for linked business accounts generally; they don't speak to embed display rights. Still unresolved, same as item 1 below. Not currently load-bearing since monetization is inactive.
- **Conclusion unchanged**: public Facebook/Reels content cannot be treated as authorized for use via official embeds inside a native app without separate written confirmation from Meta. Decision taken 2026-12-22: the 5 owner-supplied Facebook Reels (`dev-fb-owner-*`) are reintroduced into `devLocations.ts` for **isolated development/internal-testing only** (gated by `devOnly`, never reaches a production build), specifically so they can be experienced on a physical device via internal TestFlight while this authorization question stays open. They remain excluded from any future public-distribution build until native-app embedding permission and creator consent are both resolved. The 2 non-Reel Facebook videos (`dev-sea-of-galilee-fb`, `dev-galilee-storm-fb`) stay excluded (`unsuitable`) outright, unaffected by this decision.

## Unresolved restrictions (need owner/legal decisions)

1. **Commercial use.** Whether a paid, subscription- or ad-supported app that surrounds third-party embeds with its own content is permitted under each provider's terms was **not confirmed**. YouTube's developer policies and TikTok/Meta terms contain monetisation and "no obstruction of ads" clauses that I could not read in full. *Action: counsel review before any monetisation.*
2. **YouTube API Services registration.** Using the IFrame Player in an app may require accepting the YouTube API Services Terms of Service; the audit/quota process (if any) for an embed-only app is **unconfirmed**.
3. **YouTube stored data.** The static catalog stores creator name and channel URL obtained via oEmbed. If these count as API Data, they may need periodic refresh/deletion. *Mitigation available:* store only the video ID and fetch attribution at runtime, or store creator text typed by an editor.
4. **Creator consent & fair presentation.** Embeds are permitted by the *platform*, but a religious-education framing of someone's video (e.g. our reordered title, "Heritage" panel next to it) might conflict with the creator's intent. Our titles are original, but a policy for creator takedown/opt-out is needed.
5. **Content review.** We verified *embeddability*, not *content*. The videos have not been watched or doctrinally screened (one of them, `jordan`, is a news clip). All catalog items need human editorial review.
6. **TikTok Embed Player terms.** The Embed Player page links to Terms of Service; whether use inside a native app WebView (vs. a website) is explicitly allowed is **not stated** on the pages read.
7. **Instagram/Facebook in a native app.** Instagram oEmbed says "websites and apps"; Facebook's plugin docs describe websites. Native-WebView use of the Facebook plugin is **unconfirmed**. (Token/app-review is no longer required for oEmbed as of 2026-06-15, but that is a technical gate, not a commercial licence.)
8. **Referer domain.** `https://faithscroll.app` is a placeholder; owner should use a domain they control, because it identifies the app to YouTube.
9. **Privacy / consent.** Each embed loads provider cookies and trackers inside the WebView. YouTube now uses `youtube-nocookie.com` with third-party cookies off and a non-persistent store; the other providers still need theirs (see docs/16). GDPR/ePrivacy/COPPA and Apple/Google store-privacy disclosures need review; consider consent before the first embed loads and YouTube's `youtube-nocookie.com` domain (permitted by our parser, not yet used).
10. **App-store policy.** Apple 5.2 (intellectual property) and Google Play UGC/IP policies for apps that mainly surface third-party content: not reviewed.
11. **"Religious content" and children.** If minors may use the app, platform age gates (YouTube "made for kids", TikTok/Instagram age restrictions) will affect embeddability.
