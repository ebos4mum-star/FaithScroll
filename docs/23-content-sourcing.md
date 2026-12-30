# Sourcing content (videos, photographs, stories)

FaithScroll never downloads, copies or re-hosts anyone's media. Every item is either an **embed of a public post** (the creator's own player is shown) or an **authorized photograph** you supply by https link with its rights recorded.

## Videos (YouTube, TikTok, Instagram, Facebook)
1. Find a public video that **teaches** (a site, a story, an artifact, a passage). Prefer creators who clearly allow embedding (YouTube "Allow embedding" is on by default; TikTok/Instagram/Facebook posts must be public and embeddable).
2. In the dashboard paste the link: it detects the provider and format (Short, Reel, video, photo post).
3. Write **your own title** (not the creator's caption) and record the creator's name and profile for attribution.
4. A named person watches the whole video, confirms attribution and that embedding is allowed; note where permission was checked (link or e-mail date) in *evidence*.
5. Fill the story: Scripture connections, claims labelled by basis (what the Bible says / evidence / tradition / disputed / application), a prayer that echoes the story's wording.
6. Do not publish a video whose creator asked for removal, whose content is doctrinally contested without saying so, or that you have not watched.

## Authorized photographs and slideshows (2–12 photos)
Allowed sources: your own photographs; photographs a photographer gave you written permission to use; **public domain** images; images under licences that allow this use with attribution (for example Creative Commons "CC BY" or "CC BY-SA" on Wikimedia Commons, and museum open-access collections). Avoid "non-commercial" or "no-derivatives" licences unless you have checked they cover an app that accepts tips.
For **every** photo record: the https link to the image file, alt text (what it shows), the credit line exactly as the licence requires, the licence name, a link where the licence can be checked, and who confirmed it and when. The app will not show a slideshow unless every photo is complete.
Test the link on your phone: the dashboard shows a preview straight from your link. If the host blocks hot-linking the photo will not load in the app either; use a source that allows it or one you control.

## Reference library
`content/library/packs.json` holds 16 unreviewed teaching drafts (places, miracles, characters, worship, testimonies, encouragement). In the dashboard use *Fill from library pack* to start from one. They are drafts: biblical, historical and theological reviewers must sign them before anything is published.

## Source search tool and current candidates
`content/sources/candidates.json` lists public videos found by search for the draft packs (19 so far, for Siloam, Bethesda, the Dead Sea Scrolls, Hezekiah's Tunnel, Magdala, the Cyrus Cylinder, the Arch of Titus and Capernaum). `npm run sources:check` asks YouTube's official oEmbed whether each one is public and embeddable and records the creator. **This is not a rights check.** Nothing in the file is approved.
Six of them (including the Israel Museum's Great Isaiah Scroll video and Smarthistory's Arch of Titus video) already exist as **draft** entries in `content/entries.json`, each paired with its draft teaching pack. They stay drafts until a named person watches the video, confirms attribution and embedding rights, and biblical, historical and theological reviewers sign the pack. Reviewer names and permission evidence are recorded in the private content repository, never in this public repo.
Photographs: no photographs have been sourced or confirmed yet. Add them in the dashboard once you have checked the licence of each image.
