# 02 · Embedding permissions & restrictions report

**This is an engineering reading of public documentation, not legal advice.** Nothing here has been confirmed with the providers. Before any paid/ad-supported launch, a lawyer should review each item in the *Unresolved* column.

Docs read on 2026-12-15: YouTube Required Minimum Functionality, YouTube API Developer Policies, IFrame API reference, player parameters; TikTok Embed Player and Embed Videos; Meta Instagram oEmbed and Facebook Embedded Video Player pages. **Not read (could not be reached or not located):** YouTube/Google Terms of Service in full, TikTok Terms of Service and Developer Terms, Meta Platform Terms, Instagram Terms of Use, and any commercial/advertising addenda.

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
| **Instagram oEmbed:** use only to provide a front-end view; "consuming, manipulating, extracting, or persisting the metadata… for any purpose other than providing a front-end view… is strictly prohibited" | We do not call Instagram oEmbed or store any of its output. |
| Instagram: private, age-restricted accounts, accounts with embeds disabled and Stories are unsupported; Shadow DOM unsupported | Handled as "unavailable" via timeout; WebView (not Shadow DOM) is used. |
| Instagram oEmbed rate limit 1,000 requests/hour | Not applicable (not called). |
| **TikTok:** the older embed "provides proper attribution by showing the video creator, video description and background sound" and links back to TikTok | We enable `music_info=1` and `description=1`; no UI hides TikTok's own links. |
| **Facebook:** the video must be **public**; `data-width` ≥ 220 px; captions desktop only | Parser accepts only public-style permalinks; minimum width enforced. |
| All providers: **no scraping, downloading, extraction, re-hosting** (project rule) | Only provider-issued player/iframe URLs are loaded; navigation to non-provider hosts is refused in the WebView and opened in the system browser instead. |

## Attribution and branding implemented
Every post shows: platform badge that links to the original post, creator name that links to their profile, and a verification note. TikTok/YouTube/Meta branding inside the players is untouched.

## Unresolved restrictions (need owner/legal decisions)

1. **Commercial use.** Whether a paid, subscription- or ad-supported app that surrounds third-party embeds with its own content is permitted under each provider's terms was **not confirmed**. YouTube's developer policies and TikTok/Meta terms contain monetisation and "no obstruction of ads" clauses that I could not read in full. *Action: counsel review before any monetisation.*
2. **YouTube API Services registration.** Using the IFrame Player in an app may require accepting the YouTube API Services Terms of Service; the audit/quota process (if any) for an embed-only app is **unconfirmed**.
3. **YouTube stored data.** The static catalog stores creator name and channel URL obtained via oEmbed. If these count as API Data, they may need periodic refresh/deletion. *Mitigation available:* store only the video ID and fetch attribution at runtime, or store creator text typed by an editor.
4. **Creator consent & fair presentation.** Embeds are permitted by the *platform*, but a religious-education framing of someone's video (e.g. our reordered title, "Heritage" panel next to it) might conflict with the creator's intent. Our titles are original, but a policy for creator takedown/opt-out is needed.
5. **Content review.** We verified *embeddability*, not *content*. The videos have not been watched or doctrinally screened (one of them, `jordan`, is a news clip). All catalog items need human editorial review.
6. **TikTok Embed Player terms.** The Embed Player page links to Terms of Service; whether use inside a native app WebView (vs. a website) is explicitly allowed is **not stated** on the pages read.
7. **Instagram/Facebook in a native app.** Docs describe "websites and apps" for Instagram oEmbed; Facebook's embed docs describe websites. Native-WebView use of the Facebook plugin is **unconfirmed**. Meta may also require an app and `Meta oEmbed Read` feature for server-side oEmbed.
8. **Referer domain.** `https://faithscroll.app` is a placeholder; owner should use a domain they control, because it identifies the app to YouTube.
9. **Privacy / consent.** Each embed loads provider cookies and trackers inside the WebView (`thirdPartyCookiesEnabled`). GDPR/ePrivacy/COPPA and Apple/Google store-privacy disclosures need review; consider consent before the first embed loads and YouTube's `youtube-nocookie.com` domain (permitted by our parser, not yet used).
10. **App-store policy.** Apple 5.2 (intellectual property) and Google Play UGC/IP policies for apps that mainly surface third-party content: not reviewed.
11. **"Religious content" and children.** If minors may use the app, platform age gates (YouTube "made for kids", TikTok/Instagram age restrictions) will affect embeddability.
