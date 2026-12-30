# 10 · Local content workflow (owner-supplied links)

No server, no upload, no AI. Content lives in `content/entries.json` inside the repo and ships with the app. Media is never copied: each entry is only a link that the official provider embed plays.

## Quick start
```
npm run content:add -- https://www.youtube.com/watch?v=… --pack galilee     # reuse an existing story
npm run content:add -- https://www.instagram.com/reel/…                    # new story (fills a template)
npm run content:list                                                        # see status of every entry
# edit content/entries.json: replace every TODO, set "status": "ready"
npm run content:check                                                       # full validation (no network)
```
Then rebuild/run the app. The database reseeds automatically when the content changes (`contentKey`); personal data is never touched.

## Accepted links (detected automatically)
| Provider | Videos | Pictures / slideshows |
|---|---|---|
| YouTube | `youtube.com/watch?v=`, `youtu.be/`, `/shorts/` | — |
| TikTok | `tiktok.com/@user/video/<id>` | `tiktok.com/@user/photo/<id>` (slideshow) |
| Instagram | `/reel/<code>` | `/p/<code>` (image or carousel) |
| Facebook | `/videos/<id>`, `/reel/<id>`, `fb.watch` | `/photo`, `/posts/<id>` |
The exact parsers are in `src/media/providers/*`; a link they cannot parse is reported by `content:check`. A link that parses can still fail to play (private/removed/embedding disabled): the app shows an “unavailable” card, and only a physical device shows real playback.

## An entry
```jsonc
{
  "id": "my-nazareth-reel",              // unique lowercase slug
  "status": "draft",                     // "draft" = hidden, "ready" = shown
  "url": "https://www.instagram.com/reel/…",
  "title": "Your own title",             // your wording, not the creator's caption
  "creator": { "name": "…", "profileUrl": "https://…" },   // attribution is always shown
  "ownerConfirmedEmbedRights": true,     // you attest you have read the provider's embed terms / have permission
  "pack": "galilee"                      // reuse an existing story …
  // … or instead of "pack": "newPack": { …see below… }
}
```
A `newPack` (the biblical heritage content shown in the Heritage / Scripture / Prayer panels, Discover and Daily Faith) needs: `id, name, region, modernSetting, category, story[≥2 paragraphs, ~100+ words], heritage[{basis: account|tradition|evidence, text}], historicalContext[…], spiritual, application[], topics[], characters[], miracles[], events[], scripture[{reference:"Luke 2:39-40", summary:"your paraphrase"}], prayer, prayerAnchors[≥2 phrases that appear in the prayer], reflection?, reflectionQuestions[≥1]`. `content/example.entry.json` is a template (not loaded). Several entries may share one pack.

## Rules the checker enforces
Unique ids; supported parseable link; title + creator; embed-rights attestation; exactly one of `pack`/`newPack`; every field above; Scripture references shaped like `Mark 1:21-28`; prayer anchors present in the prayer; claim labels valid. Drafts only need a valid id and link. Owner entries are marked **“unverified”** (no oEmbed check was run) until you test them on a device.

## What this does not do
No video/photo upload or hosting, no scraping, no download, no automatic discovery, no remote editing. Theological review of your own text is the owner's responsibility (see `05-known-limitations.md`).
