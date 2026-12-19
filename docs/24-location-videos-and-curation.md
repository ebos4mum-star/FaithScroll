# Location videos (development feed) and staff curation

## What was added
Ten **development-only** posts about real biblical places (`src/data/devLocations.ts`), shown first in the feed. Each uses the platform's **official embed** and carries: location name, country or territory, creator attribution and profile link, biblical events, Scripture references, a story, documented-versus-traditional/disputed claims, interesting facts, reflection questions, a prayer, and the original video link. The existing 44 library packs are untouched.

They are `devOnly`, have **no human review** and are never part of a published catalog. Nothing can be published until a named person records the media review and permissions in the dashboard.

## Sourcing result (honest)
| Requested | Delivered | Notes |
|---|---|---|
| Facebook Reels ×3 | 3 Facebook **videos** | oEmbed returns 200 for all three. They are landscape videos from Facebook Pages, **not confirmed Reels**. All three are Sea of Galilee. |
| Instagram Reels ×3 | **0** | No specific Reel could be found or verified from this environment (instagram.com is not reachable, searches returned profiles only). Three YouTube/TikTok substitutes fill the slots. |
| TikTok ×2 | 3 | 2 requested (Golgotha, Grotto of the Nativity) + 1 substitute (Bethlehem). |
| YouTube Shorts ×2 | 4 | 2 requested (Gethsemane olive harvest, Mount of Olives) + 2 substitutes (Capernaum, Galilee). |

**View counts.** Public page data showed about 4.8 million plays for the Golgotha TikTok and 1.4 million for the Nativity TikTok on 2026-12-15. All other counts are **unverified**, so no engagement figure is stored or displayed anywhere, and the "millions of views" target is **not** met for the other eight. Staff can use the dashboard's Discover panel to find stronger candidates.

**Playback.** Embeddability was checked with each platform's official oEmbed endpoint (YouTube, TikTok, Meta). That proves the platform will issue an embed, not that a given video plays on a device. In-app playback on iOS/Android, and in-browser playback of Facebook embeds, are **unverified here**. If a platform blocks a video in an embed, the app shows the platform's own message and the entry's note should record it; nothing is simulated.

## Dashboard additions
* **Discover**: pick a place, open each platform's own public search page (YouTube, TikTok, Instagram, Facebook). No scraping, no downloading.
* **Add**: paste a link; platform, format and "new / already in the app / already in the dashboard" appear instantly. Duplicates are refused across link shapes (watch / shorts / youtu.be / tracking parameters).
* **Preview**: official embeds for all four platforms.
* **Workflow**: draft → review → *Approve and publish* (needs the human-review record), **Send back for revision** (note required), **Reject** (reason required, never ships), unpublish.
* **Feature** (published only) and **↑/↓ reorder**. Order and featuring reach the catalog as each post's `rank` and `featured`, and the feed ranks featured posts higher.
* Rejection reasons and revision notes are private editorial records: keep them in the private content repository, never the public one.
