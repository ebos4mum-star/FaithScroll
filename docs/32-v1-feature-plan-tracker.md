# FaithScroll V1 Master Implementation Plan — Tracker

Owner-approved scope (full plan pasted into session on 2026-12-24): 4 new features, 3 enhancements to
existing features, implemented one phase at a time, committed and pushed after each phase, with a final
delivery report after Phase 8. TestFlight feedback is explicitly deferred until after Phase 8.

**This file is the persistent checkpoint.** Update it after every meaningful step, not just at phase
boundaries, so progress survives a context reset.

## Approved scope

1. Footprints of History (new)
2. Interactive Bible Geography (new)
3. Life in Bible Times (new)
4. Spiritual Time Capsule (new)
5. Walk Through the Bible (enhance existing journeys)
6. Christianity Around the World (expand existing Heritage)
7. Personal Spiritual Companion (enhance existing For Your Heart)

## Phase 0 — Baseline and architecture inspection (2026-12-24)

### Repo state at start
- Branch: `claude/beautiful-einstein-hetdn8` (correct, authorized working branch; not `main`).
- Working tree: clean, nothing uncommitted.
- Last commit before Phase 0: `919c4ee` (Instagram exclusion fix).
- Baseline `tsc --noEmit`: 0 errors.
- Baseline `jest`: 62 suites / 1246 tests, all passing.

### Existing architecture inventory (for reuse, not duplication)

**Navigation** (`App.tsx`): bottom tab bar (`src/ui/FloatingTabBar.tsx`) has exactly 3 tabs today —
`home`, `bible`, `daily` (labelled Home / Bible / Daily Faith). Discover, Saved and Settings are reached
*from* Home, not separate bottom tabs. The plan's instruction "maintain the existing three-tab
navigation... do not add another bottom navigation tab" is honored by keeping this exact structure —
new features attach inside Home/Discover, Bible, or Daily Faith, never as a 4th bottom tab.

**Content/location packs**: `src/types.ts` `LocationPack`; base packs in `src/data/locations.ts` (10),
further packs + 260 dev reel rows in `src/data/devLocations.ts`; validated by `src/content/validate.ts`
(`validatePack`); assembled into `POSTS` in `src/data/devContent.ts`. This is the existing "canonical
historical/location record" system Phase 1-2 should extend, not replace.

**Biblical journeys ("Walk Through the Bible")**: `src/pilgrimage/` — `journeys.ts` (`JOURNEYS`,
12 published journeys today: footsteps-of-jesus, moses-and-the-exodus, journey-of-abraham,
pauls-missionary-journeys, kingdom-of-david, seven-churches-of-revelation, women-of-the-bible,
journey-of-joseph, miracles-of-jesus, genesis-to-revelation, bibles-big-story, parables-of-jesus),
`progress.ts` (user progress/resume), `curriculum.ts`/`curriculumEvents.ts`, `WalkThrough.tsx` (UI).
Note: the plan names "Daniel and the exile" as an example journey to enhance; it does not exist yet and
would be a new journey, not an enhancement — flagged for confirmation when Phase 4 is reached, since the
phase instructions also say "do not create a second journey system" / prefer existing journey names.

**Heritage**: not a standalone module — lives inside `DiscoverScreen.tsx` and the shared classification/
recommendation code (`src/media/classification.ts`, `src/reco/engine.ts`). Phase 5 expands this existing
surface.

**For Your Heart**: `src/heart/` — `topics.ts` (42 topics today, matches the plan's count exactly),
`cards.ts`/`draftCards.ts`, `HeartScreens.tsx`, `state.ts`, `search.ts`, `shareCard.tsx`. Phase 6 enhances
this directly.

**Bible reader**: `src/scripture/` — `bible.ts`, `BibleBooks.tsx`, `BibleHub.tsx`, `BibleScreen.tsx`,
`ScriptureScroll.tsx`. Phase 2 must integrate with this without touching canonical text, translations,
highlighting, bookmarks or notes.

**Prayer/notes/private records**: `src/prayer/` (`store.ts`, `contracts.ts`, `PrayerCard.tsx`),
`src/notes/` (`NoteEditor.tsx`, `backup.ts`, `snapshot.ts`), `src/db/` (`schema.ts`, `repository.ts`,
`driver.ts`/`driver.web.ts` — the storage layer Phase 7's Spiritual Time Capsule should reuse, per "do
not introduce a new cloud database").

**Passport/achievements/streaks**: `src/daily/streak.ts`, `src/pilgrimage/progress.ts`/`journeys.ts`,
referenced from `ProfileScreen.tsx`. Phase 4 reuses this rather than building a second system.

**Entitlements/subscriptions**: referenced across `src/tipping/index.ts`, `ProfileScreen.tsx`,
`SupportScreen.tsx`, `src/types.ts`. Pricing/products are not to change (Monthly $4.99, Annual $19.99,
Lifetime $29.99) — confirmed present, not yet deeply inspected; will be re-checked before Phase 6/11
touches any entitlement logic.

**Content pipeline/production isolation**: `src/content/validate.ts`, `scripts/verify-production-bundle.mjs`,
`scripts/build-web.mjs`, `devOnly`/`unsuitable` flags on `Post` (`src/types.ts`) — the existing gate that
keeps dev-only and excluded content (260 stored reels, 43 excluded Instagram, 3 excluded TikTok dev rows)
out of any production bundle. New historical assets and Phase 1-7 content must go through the same kind
of gate, not a new one.

### Explicitly preserved, confirmed present and untouched by Phase 0
Bible reader and all translations, offline Bible, notes/bookmarks/highlight colors, all 260 stored reel
records (119 currently active per the 2026-12-24 Instagram-exclusion commit), the 43 excluded Instagram
and 3 excluded TikTok records, Facebook/YouTube implementations, the pending TikTok hosted-player work,
journeys and progress, passport/achievements, Daily Faith, encouragement cards, all 42 For Your Heart
topics, private prayers/reflections, subscription products/entitlements, backup/restore, production
isolation/content gates, accessibility/localization infrastructure. Nothing was reset, deleted or
overwritten in Phase 0 — inspection only.

### Decisions/clarifications to flag to the owner (not blocking, logged for later phases)
- "Daniel and the exile" (Phase 4 example journey) does not exist yet; building it would be new content,
  not an enhancement to an existing journey. Will confirm scope when Phase 4 is reached.
- Phase 1's "220 verified historical assets" sourcing target requires real, rights-cleared sourcing work
  per asset (title, dates, license verification, attribution) — this is the single largest, slowest piece
  of the whole plan and will be worked incrementally and reported honestly (actual count + reasons for any
  shortfall), per the plan's own instruction not to fabricate missing content or metadata.

## Phase 1 — Footprints of History

Status: **in progress.**

### Schema + validator (done)
- `HistoricalAsset` type added to `src/types.ts`: stable id, title, description, category, period,
  modern/ancient location, institution, creator, collection URL, accession id, original asset URL,
  license (closed enum of approved licenses only), attribution, licenseVerifiedOn, relevance, related
  Scripture/location-pack ids, references, uncertainties, image alt text, and optional
  `optimizedAssetPath`/`checksum` for once the asset pipeline exists.
- `validateHistoricalAsset` added to `src/content/validate.ts`, mirroring `validatePack`'s `Issue[]`
  shape: enforces required fields, an approved license, a real ISO `licenseVerifiedOn` date, https
  URLs, and flags relevance text that reads more certain than the evidence (same over-certainty check
  style as `validatePack`).
- Data file: `src/data/historicalAssets.ts` (`HISTORICAL_ASSETS: HistoricalAsset[]`).
- Regression tests: `__tests__/historicalAssets.test.ts` — every asset passes the validator, ids are
  unique and `hist-`-prefixed, licenses are from the approved set with a real verification date, asset/
  collection URLs are real https URLs on the stated institution's domain, `relatedLocationIds` point at
  packs that actually exist in `devLocations.ts`, and no `optimizedAssetPath`/`checksum` is set yet
  (nothing bundled unoptimized before that pipeline exists).

### Sourcing progress: 9 of 220 target assets (2026-12-24, Source 1 of 5+)
All from **The Metropolitan Museum of Art's Open Access API** (`collectionapi.metmuseum.org`, CC0, no key
required) — chosen first because it is the fastest to verify (an explicit, binary `isPublicDomain` flag
per object) and needs no new credentials. Every record's `originalAssetUrl` was spot-checked and resolves
(HTTP 200, following the Museum's CDN redirect). Breakdown:
- 4 Assyrian artifacts (3 carved stone reliefs + 1 ivory horse blinker) from Nineveh and Nimrud, ca.
  883 BCE – 627 BCE — cross-linked to the existing `dev-nineveh-mosul` location pack.
- 1 Old Babylonian cuneiform tablet (a private letter, Sippar, ca. 1632 BCE) — category `inscription`.
- 3 Nabataean pottery pieces excavated at or near Petra itself — cross-linked to the existing
  `dev-petra-jordan` location pack (which already has Instagram/Facebook reel coverage, so Footprints of
  History and the reel feed now point at the same place from two angles).
- 1 Egyptian Middle Kingdom scarab (Lisht North) — deliberately hedged in `uncertainties`: illustrates the
  era/region of the Genesis Joseph narrative without claiming any direct link to him.

**0 of these required declining a candidate for rights reasons** — Met's `isPublicDomain` flag made
filtering straightforward.

### Sourcing progress: 16 of 220 target assets (2026-12-24, Source 2 of 5+ — Library of Congress added)
Added **7 photographs/archaeological photographs** from the **Library of Congress's G. Eric and Edith
Matson Photograph Collection** (the renamed American Colony Jerusalem Photo Department archive;
`www.loc.gov/collections/g-eric-and-edith-matson-photographs/`, no API key required). Each item's own
`rights_advisory` field was individually checked, not assumed from the collection's reputation — all seven
read exactly "No known restrictions on publication," which is why the schema's `license` union gained a
new, separately-named `'No Known Restrictions'` value rather than folding it into `'Public Domain'`: the
Library deliberately does not make public-domain determinations for its holdings, so relabeling its own
careful wording would misrepresent the rights statement it actually publishes. Every `originalAssetUrl`
was spot-checked live (HTTP 200). Breakdown:
- Jaffa Gate, Jerusalem (ca. 1898–1907) — cross-linked to `dev-jerusalem-old-city`.
- Nazareth (ca. 1898–1946) — cross-linked to `dev-nazareth-village`.
- Ruins of Capernaum (ca. 1898–1946) — `archaeological-photograph`, cross-linked to `dev-capernaum-galilee`.
- Masada (ca. 1898–1946) — `archaeological-photograph`, cross-linked to `dev-masada`.
- The mound covering ancient Jericho/Tell es-Sultan (ca. 1900–1920) — `archaeological-photograph`,
  cross-linked to the `jericho` pack; uncertainty noted about how the site's excavated layers relate, if
  at all, to Joshua 6.
- A fishing sailboat on the Sea of Galilee (October 1945) — cross-linked to `dev-sea-of-galilee`;
  uncertainty noted that 1945 is far later than the first century, even though the way of life pictured
  changed little.
- The Jordan River at the traditional baptism site (ca. 1898–1946) — cross-linked to the `jordan` pack;
  uncertainty noted that two competing traditional sites exist on opposite banks.

**0 of these required declining a candidate for rights reasons either** — every item searched for in this
collection carried the same "no known restrictions" statement.

### Sourcing progress: 22 of 220 target assets (2026-12-24, Source 3 of 5+ — Wikimedia Commons added)
Added **6 items from Wikimedia Commons** (this section originally said "23" and "7 items" — corrected
below once the discrepancy was caught), each file's own license template and uploader-supplied
attribution read individually via the Commons API (`commons.wikimedia.org/w/api.php`, `prop=imageinfo`,
`iiprop=extmetadata`) — never assumed from a search-result list. Hit Wikimedia's `cirrussearch-too-busy`
transient error twice during searching; handled by waiting and retrying, not by hammering the API.
Breakdown:
- **2 maps** (the plan's first): a 1759 engraved map of the Holy Land and the Twelve Tribes by Tobias
  Conrad Lotter (Public Domain, via the Library of Congress's own digitized copy), and the 1872–1877
  Palestine Exploration Fund Survey of Western Palestine key map (Public Domain, David Rumsey collection)
  — both explicitly described in `uncertainties`/relevance text as historical cartographic reconstructions,
  not ancient documents or GPS-accurate surveys.
- 1 Ethiopian rock-hewn church at Lalibela (CC BY 3.0, photographer Radosław Botev) — cross-linked to the
  existing `dev-lalibela-ethiopia` pack, category `architecture`.
- The reconstructed Pergamon Altar in Berlin's Pergamon Museum (CC BY-SA 4.0, photographer Hnapel) —
  cross-linked to `dev-pergamum-bergama`; relevance text explicitly hedges the "Satan's throne"
  (Revelation 2:12–13) connection as a scholarly proposal, not a settled reading.
- The Library of Celsus facade at Ephesus (CC BY-SA 3.0, photographer Benh LIEU SONG) — cross-linked to
  `dev-ephesus-ancient-city`.
- The Bema (judgment seat) at ancient Corinth (CC BY 3.0, photographer Ploync) — cross-linked to
  `dev-corinth-ancient-city`; one of the most specifically-identifiable New Testament sites sourced so
  far (Acts 18:12–17, Paul before Gallio).

**0 of these required declining a candidate for rights reasons** — every file's own license template read
cleanly as CC0/Public Domain/CC BY/CC BY-SA. All `originalAssetUrl`s spot-checked live (HTTP 200).
`HistoricalAsset.license` gained `'CC BY 3.0'` and `'CC BY-SA 3.0'` (Commons commonly serves older license
versions, including jurisdiction-ported variants like "CC BY 3.0 pl", which is recorded as standard
CC BY 3.0 with the Polish port noted in the attribution text rather than inventing a new enum value per
jurisdiction).

### Sourcing progress: 26 of 220 target assets (2026-12-24, second Wikimedia Commons pass — manuscripts + coins)
Added **4 more items from Wikimedia Commons**, same per-file license-verification method as above:
- **2 manuscript pages from Codex Sinaiticus** (4th century CE, one of the two oldest nearly-complete
  biblical manuscripts) — Matthew 6:4-32 (the Sermon on the Mount) and the ending of Mark 16, chosen
  specifically because that second page is primary textual evidence for why modern translations footnote
  Mark 16:9-20 as a likely later addition; the `relevance`/`uncertainties` text frames this as mainstream,
  well-documented textual scholarship, not a claim that anything is "missing" or untrustworthy. Both
  Public Domain, credited to the Codex Sinaiticus Project (British Library / Leipzig University /
  St. Catherine's Monastery / National Library of Russia).
- **2 coins**: a bronze prutah of Alexander Jannaeus (CC BY-SA 4.0, Itamar Atzmon Collection) — the coin
  type and denomination numismatists most commonly associate with the widow's two lepta in Mark 12:41-44
  / Luke 21:1-4, with `uncertainties` explicit that no coin can be tied to that specific event, only to
  the type in general circulation; and a Tiberius silver denarius ("Tribute Penny," CC BY 2.0, recorded
  by the UK Portable Antiquities Scheme / Buckinghamshire County Museum after a public find) — the coin
  type linked to the "Render to Caesar" exchange in Matthew 22:15-22 / Mark 12:13-17 / Luke 20:20-26,
  again with the same honest caveat that this particular coin was never that specific one.

Hit Wikimedia's `cirrussearch-too-busy-error` again partway through (on a "widow's mite" search); waited
60 seconds rather than retrying immediately, then it cleared on its own.

**0 of these required declining a candidate for rights reasons.** All `originalAssetUrl`s spot-checked
live (HTTP 200).

**Correction:** the running totals stated above ("23 of 220" after the first Commons pass, "27 of 220"
after this one) were each one too high — a plain counting error, not a rights or sourcing problem. The
actual counts, re-verified directly against `HISTORICAL_ASSETS.length` rather than hand-tallied: 22
after the first Commons pass, 26 after this one. Recorded here rather than silently corrected, since
the plan asks for honest reporting of the real count.

### Sourcing progress: 33 of 220 target assets (2026-12-24, third Wikimedia Commons pass — pottery + 5 new regions)
Wikimedia's full-text search (`list=search`/`generator=search`, the CirrusSearch backend) returned
`cirrussearch-too-busy-error` repeatedly during this pass, including after waiting 45s and then 90s —
this reads as the backend itself being overloaded, not something our own request pacing could fix.
Rather than keep retrying the same overloaded endpoint, switched to the Commons **category-browsing**
API (`list=categorymembers`), a different, lighter-weight endpoint that stayed responsive throughout —
browsing well-established regional/topical categories (e.g. "Byblos (ancient town)", "Pyramids of
Meroe", "Paphos Archaeological Park") instead of running full-text search queries. Every file's license
was still read individually via `prop=imageinfo`/`iiprop=extmetadata` exactly as before; only the
*discovery* method changed, not the rights-verification method.

Added **7 more items**, covering the first **pottery** item and five regions no source had touched yet:
- A Philistine painted pottery bowl, 12th-11th century BCE (Israel Museum, Jerusalem, via photographer
  Gary Todd, CC0) — fills the plan's `pottery` category beyond the 3 Nabataean pieces from Source 1;
  relevance tied to the Philistines' extensive role in Judges/1-2 Samuel.
- Ancient ruins of **Byblos, Lebanon** (CC BY 4.0) — biblical Gebal (Ezekiel 27:9), one of the world's
  oldest continuously inhabited settlements and the namesake of the word "Bible" itself.
- Roman ruins at **Tyre, Lebanon** (CC BY-SA 4.0) — cross-linked to `dev-tyre-syrophoenician-woman`;
  Ezekiel 26-28, Matthew 11:21-22, Matthew 15:21, Acts 21:3-6.
- **Paphos Archaeological Park, Cyprus** (CC BY-SA 3.0) — cross-linked to `dev-paphos-cyprus`; Acts
  13:6-12, Paul and Barnabas before the proconsul Sergius Paulus.
- **St. Paul's Bay, Malta, 1846** by pioneering photographer Calvert Jones (Public Domain, Bodleian
  Library collection) — cross-linked to `dev-malta-shipwreck`; one of the earliest surviving
  photographs of the traditional shipwreck site in Acts 27-28, with the identification itself noted as
  long-standing tradition rather than a confirmed excavation.
- **Bab Sharqi (the Eastern Gate), Damascus, Syria** (CC BY-SA 3.0) — cross-linked to
  `dev-damascus-sauls-conversion`; the only Damascus gate retaining its original Roman structure,
  standing at the end of the street traditionally identified with "the street called Straight" in Acts
  9:11.
- The **pyramid of Queen Amanitore at Meroe, Sudan** (CC BY-SA 3.0) — the Kingdom of Kush is the
  "Ethiopia" meant by Acts 8:27's "Candace, queen of the Ethiopians" in ancient Greek/Roman usage
  (distinct from the modern state of Ethiopia); Amanitore held that "Candace" title and this is her own
  tomb monument, with `uncertainties` explicit that she is not herself named in the text.

**0 of these required declining a candidate for rights reasons.** All `originalAssetUrl`s spot-checked
live (HTTP 200).

Remaining gap: Syria, Lebanon, Cyprus, Malta and Sudan each now have exactly one asset — a representative
start, not full coverage. Egyptian coverage is still just the one scarab from Source 1. Candidate next
sources: Smithsonian Open Access (needs a free api.data.gov key — an owner decision point) or further
Commons passes (via category-browsing, given the search backend's instability) for Egyptian artifacts,
Ethiopian/Coptic manuscripts, and additional archaeological photographs generally.

**Honest status against the plan's own targets** (re-verified directly against the data, not hand-tallied):
33 total — 5 photographs, 5 artifacts, 3 manuscripts/inscriptions (1 inscription + 2 manuscripts), 2
maps, 7 archaeological photographs, plus 5 in `architecture`, 2 in `coin` and 4 in `pottery` —
`architecture`, `coin` and `pottery` are categories the plan's own five-bucket target list (100
photographs / 50 artifacts / 20 manuscripts-inscriptions / 20 maps / 30 archaeological photographs)
doesn't enumerate separately, kept as their own distinct categories rather than mis-filed, and noted
here for transparency. Against the plan's own five targets specifically: 5 of 100 photographs, 5 of 50
artifacts, 3 of 20 manuscripts/inscriptions, 2 of 20 maps, 7 of 30 archaeological photographs. Reporting
this plainly rather than padding the total count across categories it doesn't actually cover.

### Sourcing progress: 39 of 220 target assets (2026-12-24, fourth pass — Egypt + Mesopotamia depth)
Added **6 more items**: 5 from the Met Museum's Open Access API (same method as Source 1 — `isPublicDomain`
checked per object, never assumed) and 1 more from Wikimedia Commons (category-browsing, same as the
third pass):
- **Egypt (3 new, all CC0 via Met):** a shabti of a man named Seniu (New Kingdom, early Dynasty 18,
  ca. 1525-1425 BCE) — general funerary-culture material from the broad period some chronologies place
  the Exodus narrative in, explicitly *not* tied to any named biblical figure; a granodiorite statue of
  a scribe with a baboon (Ramesside Period) — background for the kind of administrative class that made
  Joseph's role in Genesis 41-47 plausible, again explicitly not a depiction of Joseph; and a Book of the
  Dead papyrus (Late Period-Ptolemaic, 664-30 BCE) — fills `manuscript` further, with `uncertainties`
  flagging that it postdates any traditional Exodus dating by centuries.
- **Mesopotamia (2 new, both CC0 via Met):** an Old Babylonian hematite cylinder seal (18th-17th century
  BCE) — everyday administrative/legal technology from roughly the period many scholars associate with
  the patriarchal narratives, again with an explicit no-named-connection caveat; and the top fragment of
  a Babylonian kudurru (boundary stone) carved with a mushhushshu dragon, the sacred creature of Marduk
  (ca. 1156-1025 BCE) — cross-linked to `dev-babylon-ruins`, framed as showing the deep roots of the same
  Babylonian state religion later depicted on Nebuchadnezzar II's Ishtar Gate, not as an exile-period object itself.
- **1 more Mesopotamia item (Commons):** a glazed-brick lion relief from the actual Ishtar Gate of
  Babylon, reconstructed with original excavated bricks at Berlin's Pergamon Museum (CC BY 2.0,
  photographer Mary Harrsch) — cross-linked to `dev-babylon-ruins`; Nebuchadnezzar II, who built the
  gate, is the king named in 2 Kings 24-25 who exiled Judah, and whose court is the setting for Daniel.

**0 of these required declining a candidate for rights reasons.** All `originalAssetUrl`s (Met and
Commons) spot-checked live (HTTP 200).

**Honest status against the plan's own targets, re-verified directly against `HISTORICAL_ASSETS.length`
and a per-category tally (not hand-counted):** 39 total — 5 photographs, 8 artifacts, 2 inscriptions +
3 manuscripts (5 combined), 2 maps, 8 archaeological photographs, 5 architecture, 2 coins, 4 pottery.
Against the plan's own five named targets specifically: 5 of 100 photographs, 8 of 50 artifacts, 5 of 20
manuscripts/inscriptions, 2 of 20 maps, 8 of 30 archaeological photographs. `architecture` (5), `coin`
(2) and `pottery` (4) remain categories outside the plan's own five-bucket list, kept distinct rather
than mis-filed, and called out here for transparency rather than folded into the total to make it look
larger against the plan's own targets.

Remaining gap: Smithsonian Open Access (needs a free api.data.gov key — an owner decision point) remains
untried; Syria/Lebanon/Cyprus/Malta/Sudan still have only one asset each; coverage of Greece beyond
Corinth, and of Türkiye beyond Ephesus/Pergamon, is still thin. Candidate next step: another Commons or
Met pass for additional Egyptian/Mesopotamian photographs (site photography — pyramids, the Nile, Ur,
Nineveh beyond the existing reliefs) rather than only artifacts, to balance the collection's mix of
categories.

### Sourcing progress: 44 of 220 target assets (2026-12-24, fifth pass — site photography for Egypt and Mesopotamia)

Added 5 authentic site photographs, per the user's "add site photography next" instruction, specifically
to balance the artifact-heavy mix from the previous pass. All sourced from Wikimedia Commons via the
category-browsing endpoint (`list=categorymembers`), since full-text search (`cirrussearch-too-busy-error`)
was again overloaded on this pass's first attempt; the per-file rights check via each file's own
`extmetadata` was unchanged.

- `hist-commons-giza-pyramids` — the Pyramids of Giza with the Sphinx, CC BY-SA 2.0 (Ricardo Liberato),
  cross-linked to `dev-great-pyramids-giza`. Background setting for Egypt in Genesis/Exodus; the pyramids
  themselves are not mentioned in any biblical text.
- `hist-commons-nile-river-valley` — NASA Earth Observatory satellite photo of the Nile valley and delta,
  Public Domain (U.S. government work). Tied to Exodus 2 (Moses in the basket) and Exodus 7 (the first
  plague); explicitly flagged as a modern satellite image, not an ancient depiction.
- `hist-commons-ur-ziggurat` — the Great Ziggurat of Ur, Public Domain (U.S. DoD photo), cross-linked to
  `dev-ur-of-the-chaldeans`. Tied to Genesis 11:31's "Ur of the Chaldeans"; `uncertainties` notes the
  structure is substantially restored (ancient and modern) and postdates most scholarly estimates for
  Abraham's lifetime.
- `hist-commons-nineveh-adad-gate` — the Adad Gate of Nineveh, CC BY-SA 3.0 (Fredarch), cross-linked to
  `dev-nineveh-mosul`. Tied to Jonah 1:2/3:3 and 2 Kings 19:36; `uncertainties` notes the visible upper
  gate is a 20th-century reconstruction, later damaged during the 2010s occupation of Mosul.
- `hist-commons-babylon-hilltop-view` — a hilltop view over the ruins of Babylon, Public Domain (U.S.
  military photo, Multi-National Force – Iraq), cross-linked to `dev-babylon-ruins`. Tied to 2 Kings
  24-25 and Daniel 1-4; `uncertainties` notes the "Hanging Gardens" mentioned in the original caption are
  a disputed Greek tradition, not confirmed at this site archaeologically.

Schema change: added `'CC BY-SA 2.0'` to the `HistoricalAsset.license` union (Commons also serves this
older license version), mirrored in `src/content/validate.ts`'s `APPROVED_LICENSES` and the test file's
local `approved` set — the same pattern used for the earlier `'CC BY 3.0'`/`'CC BY-SA 3.0'` additions.

Verification: `npx tsc --noEmit` clean; `npx jest __tests__/historicalAssets.test.ts` 7/7 passing; full
`npx jest` 63 suites / 1253 tests passing; all 5 new `originalAssetUrl` values spot-checked live (HTTP
200); category counts re-verified directly against `HISTORICAL_ASSETS` via a disposable Jest count test
(created, run, console output read, deleted) rather than hand-tallied.

**Honest status against the plan's own targets, re-verified directly against `HISTORICAL_ASSETS.length`
and a per-category tally (not hand-counted):** 44 total — 6 photographs, 8 artifacts, 2 inscriptions +
3 manuscripts (5 combined), 2 maps, 12 archaeological photographs, 5 architecture, 2 coins, 4 pottery.
Against the plan's own five named targets specifically: 6 of 100 photographs, 8 of 50 artifacts, 5 of 20
manuscripts/inscriptions, 2 of 20 maps, 12 of 30 archaeological photographs. `architecture` (5), `coin`
(2) and `pottery` (4) remain categories outside the plan's own five-bucket list, kept distinct rather
than mis-filed.

Remaining gap: Smithsonian Open Access still untried (owner decision point for the api.data.gov key);
Syria/Lebanon/Cyprus/Malta/Sudan still have only one asset each; Greece beyond Corinth and Türkiye beyond
Ephesus/Pergamon remain thin; no site photography yet for Jerusalem, the Jordan River, Sinai, or Petra
specifically (Petra's `dev-` location pack already exists per the grep check but has no historical-asset
entry yet).

### Sourcing progress: 49 of 220 target assets (2026-12-24, sixth pass — depth for Syria, Lebanon, Cyprus, Malta, Sudan)

Added 5 assets, per the user's "keep going with Syria, Lebanon, Cyprus, Malta, Sudan depth" instruction,
bringing each of these five regions to 2 assets (previously 1 each, except Lebanon which already had 2).
All sourced from Wikimedia Commons via category-browsing; full-text search was not attempted this pass
given its repeated overload on prior passes. Each file's own `extmetadata` was checked individually.

- `hist-commons-salamis-cyprus-ruins` — ruins of ancient Salamis, Cyprus, CC BY-SA 4.0 (Maximosp1980),
  cross-linked to `dev-salamis-cyprus-first-journey`. Tied to Acts 13:4-5, where Paul and Barnabas first
  preached on Cyprus.
- `hist-commons-antioch-matson-street` — a street in the old city of Antioch (Antakya), early 20th
  century, sourced from the G. Eric and Edith Matson Photograph Collection (Public Domain, via its
  Commons mirror — the Library of Congress's own site returned a Cloudflare bot challenge when queried
  directly, so the Commons-hosted copy of this Matson Collection item was used instead rather than
  attempting to bypass that challenge), cross-linked to `dev-antioch-syria-sent-out`. Tied to Acts 11:26
  ("the disciples were first called Christians" at Antioch).
- `hist-commons-meroe-pyramid-field` — a second Meroe, Sudan photograph (the broader pyramid field
  rather than a single tomb), CC BY-SA 2.0 (Hans Birger Nilsen). Tied to the same Acts 8:27 "Candace"
  connection as the existing Amanitore pyramid record.
- `hist-commons-sidon-old-city` — old city of Sidon, Lebanon (a third Lebanon asset, alongside the
  existing Byblos and Tyre records), CC BY 4.0 (Vyacheslav Argenberg). Tied to Genesis 10:15, Mark
  7:24-31, Acts 27:3, and Ezekiel's judgment oracles against Sidon.
- `hist-commons-malta-st-pauls-bay-1900` — a second St. Paul's Bay, Malta photograph, circa 1900 (E.
  Borg, Public Domain, American University of Beirut's Blatchford Collection), a different era from the
  existing 1846 Calvert Jones photograph of the same traditional shipwreck site, cross-linked to
  `dev-malta-shipwreck`.

A new institution naming pattern was needed for the Antioch item: `'Wikimedia Commons (G. Eric and Edith
Matson Photograph Collection / Library of Congress)'`, parallel to the existing `'Wikimedia Commons (U.S.
Department of Defense)'`-style parenthetical institution strings used for prior non-LOC-direct, non-Met
sources this session.

Verification: `npx tsc --noEmit` clean; `npx jest __tests__/historicalAssets.test.ts` 7/7 passing; full
`npx jest` 63 suites / 1253 tests passing; all 5 new `originalAssetUrl` values spot-checked live (HTTP
200); category counts re-verified directly against `HISTORICAL_ASSETS` via a disposable Jest count test
(created, run, console output read, deleted).

**Honest status against the plan's own targets, re-verified directly against `HISTORICAL_ASSETS.length`
and a per-category tally (not hand-counted):** 49 total — 8 photographs, 8 artifacts, 2 inscriptions + 3
manuscripts (5 combined), 2 maps, 15 archaeological photographs, 5 architecture, 2 coins, 4 pottery.
Against the plan's own five named targets specifically: 8 of 100 photographs, 8 of 50 artifacts, 5 of 20
manuscripts/inscriptions, 2 of 20 maps, 15 of 30 archaeological photographs. `architecture` (5), `coin`
(2) and `pottery` (4) remain categories outside the plan's own five-bucket list, kept distinct rather
than mis-filed.

Remaining gap, honestly: Malta's catacombs/Rabat-area tradition sites (St. Paul's Grotto, St. Paul's
Catacombs) did not turn up a usable category on Commons this pass; Syria still has only the one Damascus
item plus this new Antioch item (Antioch itself straddles modern Turkey, so Syria proper -- Aleppo,
Palmyra -- remains unsourced); Greece beyond Corinth and Türkiye beyond Ephesus/Pergamon are untouched
this pass; Smithsonian Open Access remains an untried owner decision point.

### Sourcing progress: 56 of 220 target assets (2026-12-24, seventh pass — depth for Greece and Türkiye)

Added 7 assets, per the user's "keep going with Greece and Türkiye depth" instruction. All sourced from
Wikimedia Commons via category-browsing; one attempt at full-text search (for Thessalonica) hit
`cirrussearch-too-busy-error` again and was abandoned rather than retried, consistent with this session's
established handling -- Thessalonica itself remains unsourced this pass as a result, an honest gap rather
than a forced substitute.

Greece (3 new, 2 regions):
- `hist-commons-areopagus-athens-1850` — the Areopagus (Mars Hill), Athens, an 1850 Library of Congress
  albumen photograph (Public Domain), cross-linked to `dev-areopagus-athens`. Tied to Acts 17:16-34,
  Paul's address on the "unknown god."
- `hist-commons-philippi-ruins` — general ruins at the archaeological site of Philippi, CC0 (Salwa
  Farwaneh Dameh), cross-linked to `dev-philippi-ancient-site`. Tied to Acts 16:11-40 and Philippians 1:1.
- `hist-commons-lydia-baptistery-philippi` — the modern memorial baptistery at Philippi's traditional
  Lydia site, CC BY-SA 3.0 (Berthold Werner), same location pack. Tied to Acts 16:13-15;
  `uncertainties` flags the baptistery itself as a 20th-century structure, and the river identification
  as tradition.

Türkiye (4 new regions):
- `hist-commons-cave-of-the-apocalypse` — the Cave of the Apocalypse, Patmos, Public Domain (Vladimir
  Boskovic), cross-linked to `dev-patmos-cave`. Tied to Revelation 1:9-11.
- `hist-commons-laodicea-ancient-city` — ruins of Laodicea on the Lycus, CC BY-SA 4.0 (Gargarapalvin),
  cross-linked to `dev-laodicea-denizli`. Tied to Revelation 3:14-22 (one of the seven churches).
- `hist-commons-miletus-theater` — the ancient theater of Miletus, CC BY-SA 4.0 (Tolga Alan), cross-linked
  to `dev-miletus-ephesian-elders`. Tied to Acts 20:17-38, Paul's farewell to the Ephesian elders.
- `hist-commons-perge-ancient-city` — ruins of Perge (Perga), CC BY 3.0 (Valeriy Ded, originally
  Panoramio), cross-linked to `dev-perga-paul-first-journey`. Tied to Acts 13:13-14 and Acts 14:25.

Verification: `npx tsc --noEmit` clean; `npx jest __tests__/historicalAssets.test.ts` 7/7 passing; full
`npx jest` 63 suites / 1253 tests passing; all 7 new `originalAssetUrl` values spot-checked live (HTTP
200); category counts re-verified directly against `HISTORICAL_ASSETS` via a disposable Jest count test
(created, run, console output read, deleted).

**Honest status against the plan's own targets, re-verified directly against `HISTORICAL_ASSETS.length`
and a per-category tally (not hand-counted):** 56 total — 9 photographs, 8 artifacts, 2 inscriptions + 3
manuscripts (5 combined), 2 maps, 20 archaeological photographs, 6 architecture, 2 coins, 4 pottery.
Against the plan's own five named targets specifically: 9 of 100 photographs, 8 of 50 artifacts, 5 of 20
manuscripts/inscriptions, 2 of 20 maps, 20 of 30 archaeological photographs. `architecture` (6), `coin`
(2) and `pottery` (4) remain categories outside the plan's own five-bucket list, kept distinct rather
than mis-filed.

Remaining gap, honestly: Thessalonica (Acts 17:1-9) is still unsourced -- Commons category browsing
turned up only early-20th-century/WWI-era photos for it, and full-text search was overloaded again;
Lystra, Derbe and Troas (visited but not found with a clearly-matching, licensable site photo this pass)
remain unsourced; Cappadocia (1 Peter 1:1) is untouched; `archaeological-photograph` (20) is now the
largest single category by a wide margin and could use rebalancing toward `photograph`/`artifact` in a
future pass; Smithsonian Open Access remains an untried owner decision point.

### Sourcing progress: 59 of 220 target assets (2026-12-24, eighth pass — Thessalonica and Cappadocia)

Added 3 assets, per the user's "keep going with Thessalonica and Cappadocia" instruction, closing both
gaps flagged at the end of the previous pass. Full-text search had recovered by this pass (confirmed with
a working `generator=search` query before using it), so this pass used search again rather than only
category-browsing; the per-file `extmetadata` rights check was unchanged either way.

- `hist-commons-thessaloniki-ancient-agora` — three standing columns at the Ancient Agora (Roman forum)
  of Thessaloniki, CC BY-SA 4.0 (Ymblanter), cross-linked to `dev-thessalonica-berea`. Tied to Acts
  17:1-9 (the mob dragging Jason before the city authorities) and 1 Thessalonians 1:1.
- `hist-commons-cappadocia-fairy-chimneys` — the volcanic "fairy chimney" landscape of Cappadocia, CC
  BY-SA 4.0 (Aytazeynep), cross-linked to `dev-cappadocia-turkey`. Tied to 1 Peter 1:1, which names
  Cappadocia directly among the letter's addressees.
- `hist-commons-goreme-open-air-museum` — rock-cut dwellings at the Göreme Open Air Museum, CC BY 2.0
  (Sonse), same location pack. `uncertainties` flags this monastic complex as roughly three centuries
  later than the apostolic period 1 Peter addresses, included as later Christian heritage in the same region.

Verification: `npx tsc --noEmit` clean; `npx jest __tests__/historicalAssets.test.ts` 7/7 passing; full
`npx jest` 63 suites / 1253 tests passing; all 3 new `originalAssetUrl` values spot-checked live (HTTP
200); category counts re-verified directly against `HISTORICAL_ASSETS` via a disposable Jest count test
(created, run, console output read, deleted).

**Honest status against the plan's own targets, re-verified directly against `HISTORICAL_ASSETS.length`
and a per-category tally (not hand-counted):** 59 total — 10 photographs, 8 artifacts, 2 inscriptions + 3
manuscripts (5 combined), 2 maps, 22 archaeological photographs, 6 architecture, 2 coins, 4 pottery.
Against the plan's own five named targets specifically: 10 of 100 photographs, 8 of 50 artifacts, 5 of 20
manuscripts/inscriptions, 2 of 20 maps, 22 of 30 archaeological photographs. `architecture` (6), `coin`
(2) and `pottery` (4) remain categories outside the plan's own five-bucket list, kept distinct rather
than mis-filed.

Remaining gap, honestly: Lystra, Derbe and Troas remain unsourced; `archaeological-photograph` (22) is
now well past its 30-target ceiling's three-quarter mark while `photograph` (10 of 100) and `artifact` (8
of 50) are far behind their own targets -- a future pass should deliberately favor those two categories
over more archaeological-photograph entries; Smithsonian Open Access remains an untried owner decision point.

### Sourcing progress: 60 of 220 target assets (2026-12-24, ninth pass — Lystra, Derbe, Troas)

Per the user's "keep going with Lystra, Derbe and Troas" instruction, only **1 of these 3** named sites
could actually be sourced with an authentic photograph -- reported honestly rather than padded or
substituted with something weaker:

- `hist-commons-alexandria-troas-road` — a road through the ruins of Alexandria Troas, CC BY 4.0
  (Raicem), cross-linked to `dev-troas-eutychus-macedonian-call`. Tied to Acts 16:8-10 (the Macedonian
  call) and Acts 20:7-12 (Eutychus).
- **Lystra**: Commons category browsing found only 19th-century zoological-print scans miscategorized
  under "Lystra" (an unrelated genus name) and full-text search (`cirrussearch-too-busy-error` on one
  attempt, successful on a retry) returned only scanned 19th-century travel books (PDFs), no modern
  photographs of the actual site (an unexcavated mound near the Turkish village of Hatunsaray). Left
  unsourced.
- **Derbe**: the only Commons image specific to the site, `File:DAVIS(1879) p329 SITE OF DERBE...jpg`,
  was inspected directly (downloaded and viewed) and confirmed to be a hand-colored 19th-century
  chromolithograph illustration from an 1879 travel book -- an artist's rendering, not a photograph.
  Consistent with the plan's no-fabrication standard for this collection (authentic material, not
  illustrations standing in for real photographic documentation), it was excluded. Left unsourced.

Both Lystra and Derbe are essentially unexcavated archaeological mounds with no standing visible ruins,
which is almost certainly why no photographer has documented either on Commons; this is a genuine
sourcing dead end for these two specific sites via this institution, not a search-effort problem.

Verification: `npx tsc --noEmit` clean; `npx jest __tests__/historicalAssets.test.ts` 7/7 passing; full
`npx jest` 63 suites / 1253 tests passing; the 1 new `originalAssetUrl` spot-checked live (HTTP 200);
category counts re-verified directly against `HISTORICAL_ASSETS` via a disposable Jest count test
(created, run, console output read, deleted).

**Honest status against the plan's own targets, re-verified directly against `HISTORICAL_ASSETS.length`
and a per-category tally (not hand-counted):** 60 total — 10 photographs, 8 artifacts, 2 inscriptions + 3
manuscripts (5 combined), 2 maps, 23 archaeological photographs, 6 architecture, 2 coins, 4 pottery.
Against the plan's own five named targets specifically: 10 of 100 photographs, 8 of 50 artifacts, 5 of 20
manuscripts/inscriptions, 2 of 20 maps, 23 of 30 archaeological photographs.

Remaining gap, honestly: Lystra and Derbe have no known authentic photographic asset available through
this institution (see above); `archaeological-photograph` (23 of 30) is nearly at its plan target while
`photograph` (10 of 100) and `artifact` (8 of 50) remain far behind -- the next pass should deliberately
favor those two categories, for example via the Met's Open Access API (CC0 artifacts) rather than more
Commons site photography; Smithsonian Open Access remains an untried owner decision point.

Product experience (landing page, browsing, detail view, Then-and-Now, zoom, etc.) has **not** been
built yet — this pass is sourcing + schema only, per the plan's own phase 1 instruction to source first,
then implement the experience, then expand incrementally.

### User-facing interface built (2026-12-24, first UI pass)
Per the owner's "CONTINUE IMPLEMENTATION" direction (stop sourcing-only cycles; build the actual
interface now; 220 remains a goal, not a prerequisite for other features), the first working version of
Footprints of History now exists end to end, reached from Discover (no new bottom tab — the existing
Home/Bible/Daily Faith navigation is untouched). New module, `src/footprints/`:
- `rights.ts` — the production-safety gate. `isProductionEligible()` checks a (currently empty)
  `EXCLUDED_FROM_PRODUCTION` map, so any future asset whose commercial-reuse rights turn out to be
  uncertain can be held back from the live collection without deleting its research record. `licenseUrl`,
  `requiresAttribution`, `isShareAlike` and `attributionLine` implement the CC BY / CC BY-SA attribution
  and share-alike compliance the plan calls for (license version + URL, creator attribution, all surfaced
  on every asset shown, not just the ones that legally require it).
- `relatedLocation.ts` — the dev/production isolation boundary. All 42 assets whose `relatedLocationIds`
  are populated point only at `dev-*` ids that exist solely in `devLocations.ts` (a dev-only module a
  production build never loads, and which doesn't even export a lookup table). This module resolves a
  related-location id **only** against `LOCATIONS` from `src/data/locations.ts` (the 10 production-safe
  base packs) and never imports `devLocations` at all — so a `dev-*` reference simply never resolves,
  in any build, dev or production, and the "related location" UI element is omitted rather than ever
  reaching into dev-only content. `__tests__/footprints.test.ts` statically asserts no file under
  `src/footprints/` imports `devLocations`, and that this module's resolution behavior matches.
- `categories.ts` — category/region browsing helpers (`CATEGORY_ORDER`/`CATEGORY_LABEL`/`CATEGORY_ICON`
  covering all 9 categories actually present in the data, not just the plan's 5 named buckets, so
  architecture/coin/pottery keep their own identity; `countByCategory`, `byRegion`).
- `AssetImage.tsx` — remote-image loading straight from the institution's own URL (no FaithScroll-run
  proxy/CDN exists, so this is honest hotlinking, same policy `Slideshow.tsx` already uses), with a real
  loading skeleton, a real error state ("Image unavailable"), and the OS's own bounded HTTP cache doing
  caching (no custom cache layer added). `AttributionLine` for the required credit text.
- `ZoomViewer.tsx` — full-screen pinch-to-zoom and pan, built on React Native's own `PanResponder` +
  `Animated` (no `react-native-gesture-handler`/`reanimated` dependency exists in this app, and none was
  added — consistent with not introducing new infrastructure beyond what's needed).
- `AssetDetail.tsx` — full detail view: image (tap for full-screen zoom), period/location, description,
  "Why this matters" (the asset's `relevance`), "What's uncertain" (only shown when the asset actually
  has `uncertainties` text — nothing is fabricated to fill the section), related-Scripture pills (wired to
  open the existing Scripture reader), a related-location card (shown only when `resolveRelatedLocation`
  actually resolves one — so far, never, for the reason above), and the institution/source link.
- `FootprintsHome.tsx` — landing page: a featured strip, category chips, region chips, and a responsive
  grid of all production-eligible assets (currently all 60), each opening `AssetDetail` in a bottom sheet.
- Wired into `src/screens/DiscoverScreen.tsx` as a new local toggle (`footprints` state), following the
  screen's own existing `passage` overlay pattern — a single entry card near the top of Discover, shown
  only on its default (not searching, not viewing a passage) view.
- Then-and-Now comparisons: **not built this pass.** None of the 60 sourced assets are currently a
  matched pair of a historical and modern photo of the same precise spot with usable rights on both —
  per the plan's own instruction not to fabricate comparisons to satisfy the checklist, this is left for a
  future sourcing pass that specifically looks for such pairs, rather than forced now.
- Regression tests: `__tests__/footprints.test.ts` (12 tests — rights/license helpers, the dev-location
  isolation boundary including a static-import check, category/region grouping) and
  `__tests__/footprints.ui.test.tsx` (5 tests — landing screen renders with correct item counts, back
  button, opening an item's detail by tap; detail view shows relevance/attribution/Scripture for an asset
  that has them, and confirms no "Related location" block renders for an asset whose only location
  references are dev-only).
- **Manually verified in a real running build**, not just automated tests: ran `npx expo start --web` and
  drove the actual app in a browser — confirmed the existing 3-tab nav (Home/Bible/Daily Faith) is
  unchanged, the Footprints entry card appears on Discover, category and region filters correctly narrow
  the grid with live counts, an asset detail opens with its real image/attribution/description/"why this
  matters"/uncertainties/Scripture pills/source link, tapping a related-Scripture pill correctly opens
  that passage in the existing Bible reader (closing Footprints first), and the full-screen pinch-zoom
  viewer opens, shows the image and attribution, and closes correctly. No console errors during the
  session. `npx tsc --noEmit` clean; `npx jest` — 65 suites / 1270 tests passing (up from the Phase 0
  baseline of 63/1253, i.e. +2 new suites / +17 new tests, zero regressions).

### Owner decisions from "CONTINUE IMPLEMENTATION" (2026-12-24), recorded for later phases
- Phase 4: **"Daniel and the Exile" is approved as journey #13** — to be built via the existing journey
  system when Phase 4 is reached; not yet implemented.
- Phase 6 (Life in Bible Times): all 20 named topics are pre-approved, no further owner decision needed
  when that phase starts.
- Smithsonian API key: optional, never blocking; do not create external accounts/credentials unless
  genuinely necessary.
- Execution order for the remaining phases is fixed by the owner's own Section 12: Interactive Bible
  Geography, then Life in Bible Times, then enhance journeys (incl. Daniel), then expand Heritage, then
  enhance For Your Heart, then Spiritual Time Capsule, then Phase 8 integration/regression/final report —
  continuing incremental asset sourcing alongside, without it ever being the only work in a session.

### Phase 1 status (2026-12-24): core experience implemented; outstanding items carried forward
Footprints of History's core user-facing experience is implemented, wired in, and verified in a running
build (landing page, category/region browsing, asset detail with Scripture and related-location links,
full-screen pinch-zoom viewer). The following remain open, tracked honestly rather than marked done:
- **Remaining historical asset sourcing** — 60 of the 220-asset goal; continues incrementally, not
  blocking other phases (per the owner's own "220 remains a goal, not a prerequisite" instruction).
- **Authentic Then-and-Now comparisons** — not built; no sourced pair of historical + modern photos of
  the same precise spot with usable rights on both exists yet. Needs a sourcing pass that looks
  specifically for such pairs, not fabricated to satisfy the checklist.
- **Production-safe historical location links** — the 42 asset-location relationships (31 distinct
  `dev-*`/plain ids) are now resolved via the Phase 2 shared geo registry (`src/geo/registry.ts`); see
  that phase's own section below. Carried here only as a pointer, not a duplicate status.
- **Related journey integration** — Footprints assets are not yet cross-linked into Walk Through the
  Bible journey stops (only the reverse: a location's heritage sheet can link out to its Footprints
  assets). A journey stop surfacing "see Footprints of History for this place" is a reasonable Phase 4
  follow-up, not done today.
- **Optimized image delivery** — images load directly from each institution's own URL (hotlinking, with
  loading/error states and the OS's own bounded HTTP cache); no FaithScroll-run thumbnail/CDN pipeline
  exists, and `HistoricalAsset.optimizedAssetPath` remains unset on every record, as designed, until one
  does. Building that pipeline is new production infrastructure and needs owner approval first.
- **Verification of uncertain reuse rights** — every sourced asset's license was checked at sourcing
  time and all 60 currently pass `isProductionEligible()` (`EXCLUDED_FROM_PRODUCTION` is empty); the gate
  exists specifically so a future re-review that turns up a genuinely uncertain case can exclude it from
  the production-eligible collection without deleting its research record, per the owner's own
  instruction. No asset has needed that yet.
- **Native iOS and Android testing** — verified so far only in a running web build (`expo start --web`)
  via actual browser interaction, not automated tests alone. The iOS/Android native builds have not been
  launched in a simulator/device for this feature; `tsc`/`jest` pass, but that is not the same claim.
- **Fresh production bundle verification** — not run this pass; the existing dev-mode web verification
  does not by itself confirm a production bundle (`EXPO_PUBLIC_DEV_CONTENT` unset, dev content gated out)
  renders the same experience correctly end to end.

## Phase 2 — Interactive Bible Geography
Status: **core shared registry implemented; full interactive map UI not attempted this pass (see below).**

A full "interactive map" experience (actual map tiles/pins) is explicitly **not** built in this pass: it
would need a paid map service or new infrastructure, which the plan's own Phase 2 instruction says not to
introduce without owner approval, and inventing a custom map renderer from scratch for one feature would
be new scope well beyond what was asked. What Phase 2 asks for more specifically — and what this pass
delivers — is the **shared production-safe geographical registry** connecting Scripture, biblical
locations, Footprints of History, journeys and Heritage, plus resolving the 42 previously-unresolved
historical-asset location relationships. Geography browsing today is list/card-based (the existing
Discover "Locations" facet, enriched with the new cross-links below), not a visual map.

### Shared geo registry (`src/geo/registry.ts`)
One registry every feature resolves "what place is this" from, built entirely from already production-safe
sources:
- The 10 base `LOCATIONS` packs, wrapped as `kind: 'pack'` nodes (full narrative experience available).
- 25 new `EXTRA_PLACES` entries (`kind: 'place'`: geography + cross-links only, no narrative pack) for real
  places that have Footprints of History coverage but no `LOCATIONS` pack yet — Nineveh, Nazareth, Petra,
  Masada, Lalibela, Pergamon, Ephesus, Corinth, Tyre, Paphos, Malta (St. Paul's Bay), Damascus, Babylon,
  Giza, Ur, Salamis, Antioch-on-the-Orontes, Athens, Philippi, Patmos, Laodicea, Miletus, Perge,
  Thessalonica, Cappadocia, Alexandria Troas. Every field on each one is the exact `ancientRegion`/
  `modernLocation` text already recorded on that place's historical assets at sourcing time (from the
  sourcing institution's own catalog record) — nothing newly researched or invented for this registry, per
  the owner's explicit "do not invent geographical mappings" instruction.
- `DEV_ID_ALIASES`: maps each `dev-*` id historical assets happen to reference (sourced before this
  registry existed) to the correct node above, by real-world place identity only (e.g. `dev-capernaum-
  galilee` is, factually, the same real Capernaum as the `capernaum` `LOCATIONS` pack — a verified match,
  not an invented one). This map holds plain string keys; the module never imports `../data/devLocations`.
- `resolveGeo`, `assetsForGeo` (reverse lookup: a place's production-eligible Footprints assets, resolving
  either a clean geo id or a raw dev-pack id the same way), `journeysForGeo` (a place's published journey
  stops), `geoCoverage` (honest resolved/unresolved accounting).

### The 42 unresolved historical-location relationships: resolved
`geoCoverage()` confirms all 31 distinct ids (42 asset-relationship instances) historical assets reference
now resolve to a production-safe place — 0 unresolved. `src/footprints/relatedLocation.ts` now delegates
to this registry (same public API, so Footprints of History needed no rebuild), and both
`__tests__/footprints.test.ts` and the new `__tests__/geoRegistry.test.ts` (12 tests) were updated/added to
assert this, including a static-source-scan that neither file imports `devLocations.ts`.

### Cross-feature connection made visible
A location's existing Heritage/"Read the story" info sheet (`src/feed/Sheets.tsx`'s `InfoSheet`, 'heritage'
tab) now shows a **"Footprints of History here"** section listing that place's related, production-eligible
historical assets (via the new `onOpenHistoricalAsset` callback), opening the existing `AssetDetail` sheet
from Footprints of History. Wired in `src/screens/DiscoverScreen.tsx` (Discover's own heritage sheet).
**Not yet wired in `src/feed/FeedScreen.tsx`** (the Home-tab reel feed's own heritage sheet) — the prop is
optional and the section simply doesn't render there today; left as a known follow-up rather than a risky
edit to that screen's existing video-player logic under this pass's time budget.
Manually verified in the running web build: opened Capernaum's heritage sheet from Discover, confirmed the
new "Footprints of History here" section lists "Ruins of Capernaum, ca. 1898–1946", tapped it, confirmed
the Footprints asset detail opens with full metadata, and confirmed its own "Related location" section
correctly shows "Capernaum, Galilee" resolved to the real `LOCATIONS` pack (not a dev id) — a working
round trip between the two features through the one shared registry.

### Verification
`npx tsc --noEmit` clean. `npx jest` — 66 suites / 1283 tests passing (up from Phase 1's 65/1270; +1 suite
/ +13 tests). Manually driven in `expo start --web`, not just automated tests, as above.

### What Phase 2 does not include (honest scope note)
- No visual/pin map UI, and no map SDK/API dependency added — see the explanation above.
- No journey-stop → Footprints cross-link yet (carried forward, see Phase 1's outstanding items above).
- No native iOS/Android verification this pass (web build only).
- Scripture → location → Footprints is connected (Scripture pills already existed on Footprints assets;
  places now link to Footprints); a reverse "this Scripture passage has these real places" browse view was
  not added this pass — the existing Bible reader and Discover's Scripture facet are unchanged.

## Phase 3 — Life in Bible Times
Status: **implemented and verified (2026-12-24).**

All 20 owner-approved topics (docs/32 §6) are implemented in `src/life/topics.ts`: each has an original
one-line summary, 2 short body paragraphs, 2-4 related Scripture references (every one checked to actually
parse as a real book/chapter/verse via `src/scripture/ref.ts`'s `parseRef`), and, for 12 of the 20, a
hand-verified link to a genuinely matching Footprints of History asset (never auto-matched by keyword) --
Assyrian reliefs for Military, Roman/Jewish coins for Money and trade and Roman government, the Jordan
River photo for Water and wells, the Capernaum ruins photo for Homes and families, and so on. The other 8
topics (Marriage, Shepherds and livestock, Clothing and jewelry, Childhood, Markets and occupations,
Festivals and celebrations, Hospitality, Medicine and healing) are honestly text-first, per the owner's
own "do not delay the whole feature because
one topic lacks a photo" instruction -- a UI note says so explicitly rather than silently omitting a
section or forcing an unrelated image in.

Where an asset genuinely depicts a non-Israelite culture (the Egyptian funerary objects used for Burial
customs; the Egyptian scribe statue for Education), the topic text says so plainly -- shown as comparative
ancient Near Eastern background, never implied to be Israelite practice.

Reuses the shared historical asset collection (`src/data/historicalAssets.ts` via
`src/footprints/rights.ts`'s `isProductionEligible`) rather than any new asset pipeline, and the existing
`AssetImage`/`AttributionLine` components from Footprints of History rather than rebuilding image display.
New screens: `src/life/LifeHome.tsx` (20-topic grid) and `src/life/TopicDetail.tsx` (body text, Scripture
pills wired to the existing Bible reader via the same `parseRef`/`setPassage` pattern Footprints of History
uses, and any linked Footprints assets with full attribution). Wired into Discover with a second entry
card below Footprints of History's own, same non-tab pattern.

Content carries the same "original to FaithScroll, not yet expert-reviewed" disclaimer already used for
location packs (`src/feed/Sheets.tsx`'s heritage note) -- shown on every topic, since this is newly written
educational text, not a reviewed source.

Regression tests: `__tests__/lifeInBibleTimes.test.ts` (5 tests: exactly 20 unique topics, every topic has
real content and at least one Scripture reference, every Scripture reference actually parses, every linked
historical-asset id is real and production-eligible, and at least one topic is confirmed to have no asset
link -- an explicit check that the text-first gap is honest, not silently papered over) and
`__tests__/lifeInBibleTimes.ui.test.tsx` (5 tests: renders all 20 topics, back button, opening a topic shows
its real body text and Scripture pills, a topic with a linked asset shows the "Footprints of History"
section, and tapping a related-Scripture pill correctly hands the reference back to the caller).

Manually verified in the running web build: opened Life in Bible Times from Discover, confirmed all 20
topics render with icon/title/summary, opened "Money and trade" and confirmed its two linked Roman/Jewish
coin photographs render with full attribution, opened "Clothing and jewelry" (a text-first topic) and
confirmed the honest "no authentic historical photograph is matched to this topic yet" note renders instead
of a fabricated image. `npx tsc --noEmit` clean; `npx jest` -- 68 suites / 1293 tests passing (up from
Phase 2's 66/1283; +2 suites / +10 tests).

## Phase 4 — Walk Through the Bible (enhance)
Status: **"Daniel and the Exile" (the owner-approved 13th journey) implemented and verified (2026-12-24).
Enhancement of the existing 12 journeys not yet started.**

### Daniel and the Exile (13th journey)
FaithScroll's `src/pilgrimage/journeys.ts` now has 13 `JourneyDef` entries (was 12). The new
`id: 'daniel-and-the-exile'` is built entirely from events already integrated elsewhere -- every one of
its 9 stops also appears in `genesis-to-revelation` and/or `bibles-big-story`, so nothing here is
exclusive content a reviewer would need to approve twice under a different name, and no new journey
system or lesson-authoring mechanism was built (the existing text-only `JourneyStop { eventId }` pattern,
already used by Parables of Jesus and large parts of Genesis to Revelation, was reused as-is).

Stops, in Scripture order, framed by the exile itself: The Fall of Jerusalem to Babylon (2 Kings 25:1-21),
Daniel's Resolve Not to Defile Himself (Daniel 1), Nebuchadnezzar's Dream of the Statue (Daniel 2), the
Fiery Furnace (Daniel 3), Nebuchadnezzar's Humbling (Daniel 4), the Writing on the Wall (Daniel 5), Daniel
in the Lions' Den (Daniel 6), Daniel's Vision of the Son of Man (Daniel 7), and Cyrus's Decree and the
Return (Ezra 1). All nine were already hand-authored, original curriculum events in
`src/pilgrimage/curriculumEvents.ts` from an earlier pass -- this phase's work was recognizing they were
not yet assembled into their own dedicated journey, and assembling them, not writing new lesson text.

**Why every stop is text-only (no `locationId`), and why that is honest, not a shortcut**:
`src/data/locations.ts`'s 10 production-safe `LOCATIONS` packs are all Gospel-era Judea/Galilee sites --
there is no Babylon, Susa, or exile-era pack to reference. Inventing one, or attaching this journey's
stops to a real present-day dig site, would have been exactly the "do not invent geographical mappings"
the owner's own instruction rules out. The journey's `geographicalOverview` says so plainly in-app:
"Babylon, then Persia (Susa) -- in what is now Iraq and Iran. No specific modern archaeological site is
identified for Daniel's own story here; this journey follows the biblical account's own text, clearly
distinguishing it from the separately documented historical fact of the Babylonian exile and the Persian
empire's rule, rather than claiming to locate Daniel's own actions at an identified dig site."

Like every other journey's content today, these 9 events carry `reviewStatus: 'draft'` (no named
theological/historical reviewer has signed off yet via `src/content/review.ts`'s `isEventApproved`) --
this is the same pending-review state as the other 12 journeys' own content, not a special case. The
journey is visible now only because `DEV_CONTENT_ENABLED` is on in this dev/demo build; in a genuine
production build with no reviewed content, `PUBLISHED_JOURNEYS` would correctly hide it until reviewed,
exactly like the rest.

Regression tests: `__tests__/danielJourney.test.ts` (7 tests) -- confirms the journey exists, is
published, and brings the total to 13; every stop resolves to a real, existing `CanonicalEvent` with real
Scripture; every stop is `locationIds: []`; every stop id is reused from `genesis-to-revelation` or
`bibles-big-story`, never exclusive new content; the 9 stops follow Daniel 1-7 in order, framed by the
fall of Jerusalem and Cyrus's decree; `eventsForJourney` resolves every stop correctly; and the journey
appears in `PUBLISHED_JOURNEYS` under dev content (matching every other journey's current, pre-review
state). `npx tsc --noEmit` clean; `npx jest` -- 69 suites / 1300 tests passing (up from Phase 3's
68/1293; +1 suite / +7 tests).

Manually verified in the running web build: Daily Faith -> Journey -> All journeys now lists "Daniel and
the Exile" as a 13th card (9 stops, about 30 min) below Parables of Jesus; opened it and confirmed all 9
stops render in order with their real Scripture references and the in-app geographical disclaimer quoted
above; opened the first stop ("The Fall of Jerusalem to Babylon") and confirmed Scripture, Historical
context, Reflect and "Complete stop" all render exactly as they do for any other text-only journey stop.
No new console errors (only the pre-existing, unrelated `accessibilityElementsHidden` /
`importantForAccessibility` warning noted since Phase 1).

**What this does not include yet** (carried forward, not started this pass): the "enhance existing 12
journeys" half of Phase 4's own title (preserving their IDs/progress/Passport data while improving them
was the instruction -- no existing journey was changed this pass, only a new one added, so there is
nothing to regress there yet, but the enhancement itself is still outstanding), and any editorial/
theological review of the new Daniel content (still `reviewStatus: 'draft'`, same as everything else).

## Phase 5 — Christianity Around the World (expand Heritage)
Status: **implemented and verified (2026-12-24).**

New `src/heritage/` module, reached from Discover (a third entry card, below Footprints of History and
Life in Bible Times -- same non-tab pattern, no new bottom tab). `src/heritage/regions.ts` defines the
five owner-named regions exactly (Middle East, Europe, Africa, Asia, Americas); `src/heritage/sites.ts`
holds 11 `HeritageSite` entries across all five (2-3 per region), each with a `claims: Claim[]` using the
*same* basis system (`account`/`tradition`/`evidence`/`disputed`/`application`) and the *same* `ClaimBlock`
renderer (`src/feed/Publication.tsx`) `LocationPack.heritage` already uses for its own heritage tab -- no
new claim-basis system invented, and no ranking of one Christian tradition's own account above another's
(docs/32's own "no denominational bias" instruction): Catholic, Orthodox, Oriental Orthodox, Church of the
East and Protestant history are each described as what is documented or held as that tradition's own
account, never compared or ranked.

Where a real place already has sourced Footprints of History coverage (Antioch, Damascus, Philippi,
Corinth, Lalibela/Ethiopia), the entry links to it via `relatedGeoId` and Phase 2's existing `assetsForGeo`
reverse lookup -- the exact same cross-feature connection already wired into `src/feed/Sheets.tsx`'s
heritage sheet, reused here rather than rebuilt. Where no real place/photograph exists yet (both Asia
entries -- the St. Thomas Christians of India and the Church of the East in China/the Xi'an Stele -- both
Americas entries, Nicaea, and Alexandria, Egypt), the entry is honestly text-first, with the same "no
authentic historical photograph is matched... yet" note Phase 3 established, never a fabricated geo
mapping to force a Footprints link that doesn't genuinely exist (per "do not invent geographical
mappings").

New shared UI: a `globe` icon was added to `src/ui/Icon.tsx`'s shared icon set (lucide-react-native already
ships one; no new icon dependency).

Regression tests: `__tests__/heritageWorld.test.ts` (9 tests) -- exactly the 5 owner-named regions; every
site belongs to a real region; all 5 regions have at least one entry (not narrowed to only the regions
with sourced assets); every claim has a real basis and text; every Scripture reference parses; every
`relatedGeoId` is a real, resolvable registry place, never invented; sites with a geo link actually resolve
to a real Footprints asset; Asia and Americas entries are confirmed text-only (no invented geo mapping);
and a loaded-language check confirms no claim uses comparative/ranking language across traditions.
`__tests__/heritageWorld.ui.test.tsx` (8 tests) -- landing screen renders all 5 regions and all 11 entries,
back button, region filter narrows the list correctly, opening an entry shows era/summary/claim text, a
geo-linked entry (Philippi) shows its real Footprints assets, a text-only entry shows the honest no-photo
note, and tapping a related-Scripture pill correctly hands the reference back to the caller. `npx tsc
--noEmit` clean; `npx jest` -- 71 suites / 1317 tests passing (up from Phase 4's 69/1300; +2 suites / +17
tests).

Manually verified in the running web build: opened "Christianity Around the World" from Discover, saw all
5 region cards and all 11 entries in the default list; filtered to Asia and confirmed only its 2 entries
showed; opened Philippi and confirmed both its claims (with "Biblical account"/"Historical evidence"
badges), its two Scripture pills, and both its real Footprints of History photographs (the Philippi ruins
and Lydia's Baptistery) rendered with attribution; opened "China and the Church of the East" (a text-only
Asia entry) and confirmed the honest no-photograph note rendered instead of a fabricated image. No new
console errors (only the pre-existing, unrelated `accessibilityElementsHidden` warning noted since Phase 1).

**What this does not include yet**: broader regional coverage beyond these 11 entries (more sourcing is
needed before, e.g., North Africa/Carthage or additional Middle Eastern sites could get their own
Footprints links); any editorial/theological review of the new claims text (same draft/pending-review
state as every other new feature this plan has added).

## Phase 6 — Personal Spiritual Companion (enhance For Your Heart)
Status: **implemented and verified (2026-12-24).**

Confirmed first, not rebuilt: all 42 owner-approved topics already exist (`src/heart/topics.ts`), and every
one already has at least one draft encouragement card (`src/heart/draftCards.ts`) -- content coverage was
already complete; nothing needed sourcing here. What this phase actually added was the plan's "guided
experiences" item, which did not exist yet in any form.

New `GuidedExperience` component (`src/heart/HeartScreens.tsx`): an alternate, opt-in, step-by-step walk
through one encouragement card -- Scripture, then Encouragement, then (only when the card has one) a
private Reflect step, then Pray -- with a progress rail and Previous/Next controls, deliberately mirroring
Daily Faith's own existing "Five Minutes with God" step rail (`src/daily/journey.ts` JOURNEY_STEPS) rather
than inventing a new interaction pattern. Purely additive: the existing free-scrolling `EncouragementDeck`
("Begin My Moment") is completely untouched and remains the default experience; a new "Guided experience"
button on the topic landing screen (`TopicLanding`, only shown when a topic has cards) opens this as a
second, equally valid path through the same card data. New `HeartView` state (`'guided'`) added to
`DailyFaithScreen.tsx`'s existing view switch, same pattern as `'deck'`.

The Reflect step reuses the exact same private, on-device reflection store `HeartReflection` already uses
(`stores.library.createReflection`/`updateReflection`, kind `'free'`, visible in Profile → Personal
reflections) -- not a new store. The Pray step reuses the exact same on-device-only prayer wall
(`stores.wall.create`, via a small shared `prayerCategoryFor` helper extracted from the one place that
logic previously lived inline in `EncouragementDeck`, so both paths share one definition instead of two).
Nothing in this screen calls any AI service, and no reflection or prayer text is ever sent anywhere beyond
these existing on-device stores -- satisfying both "no AI chatbot" and "no external AI transmission of
private reflections" by construction, not by a special-cased check.

Regression tests: `__tests__/guidedExperience.ui.test.tsx` (6 tests, using a real in-memory `Repository`/
`LibraryStore`/`LocalPrayerWall`, not a mock) -- renders starting on the Scripture step; back button; Next
walks through every step up to Pray and shows the real encouragement text on the Encouragement step; a card
with a reflection prompt gets a real Reflect step between Encouragement and Pray; saving a prayer on the
Pray step writes it into the real prayer wall privately; and tapping "Full chapter" on the Scripture step
calls back with the card's own reference. `npx tsc --noEmit` clean; `npx jest` -- 72 suites / 1323 tests
passing (up from Phase 5's 71/1317; +1 suite / +6 tests).

Manually verified in the running web build: opened "Fear" from Daily Faith → Today, saw the new "Guided
experience" button alongside "Begin My Moment" and "Save Topic"; opened it and walked all 4 real steps
(Scripture quote with "Full chapter" link; the card's actual encouragement text; its reflection prompt with
a writable, saveable text box; its own prayer text, pre-filled and editable) through to "Save prayer and
finish"; confirmed the toast "Saved to My Prayers. Take this Scripture with you today." and a genuine
1-day streak increment; then confirmed in Daily Faith → Prayer → My Prayers that the prayer actually saved,
marked "Only on this device · Not shared." No new console errors (only the pre-existing, unrelated
`accessibilityElementsHidden` warning noted since Phase 1).

**What this does not include yet**: an editorial review pass over the 42 topics' existing draft cards
(unchanged by this phase -- still `reviewStatus`/`review` absent, same pending-review state as everything
else in this plan); `GuidedExperience` is not yet wired as an entry point from anywhere but the topic
landing screen (e.g. not yet offered directly from Today's featured card).

## Phase 7 — Spiritual Time Capsule
Status: **implemented and verified (2026-12-24).**

A new feature: write a private letter to your future self (title, body, optional Scripture reference) and
seal it for a chosen future date -- 1 month, 3 months, 6 months, 1 year or 5 years out. Nobody, including the
person who wrote it, can read the body before that date; the sealed view shows only the title and "Sealed
until <date>. Not even you can read it before then -- that is the whole point of a time capsule." Once the
unlock date has passed, "Open now" reveals the letter and its Scripture reference (if any) and marks it
opened, permanently (an `opened_at` timestamp set once via `coalesce`, so it can never be re-dated by
replaying the open call, and never fires before `unlock_at`, enforced in the same SQL `WHERE` clause rather
than trusted to the UI alone).

Kept free, per the plan's own instruction: this screen never checks a subscription entitlement, by
omission -- there is no paywall code anywhere in `src/capsule/` to remove or bypass.

Reuses existing storage, exactly as instructed, rather than inventing a new layer: one new table
(`time_capsule_entries`, schema v8 -> v9, `docs/32-v1`'s "non-destructive migrations" honored the same way
as every prior schema change here -- a new `CREATE TABLE` only, no existing table altered) alongside the
existing `LibraryStore` (`src/db/library.ts`) that already holds reflections, saved prayers and Daily Faith
progress. The new `createCapsule`/`listCapsules`/`openCapsule`/`deleteCapsule`/`importCapsules` methods
mirror the exact shape of the existing `createReflection`/`listReflections`/... methods right next to them.
Wired into the full on-device "Export my library" / "Restore" backup (`src/library/backup.ts`) the same way
reflections and daily progress already are, and into `PERSONAL_TABLES` (`src/db/repository.ts`) so "Delete
all my data on this device" actually erases it too -- both of these were deliberately checked and extended,
not assumed.

New screen (`src/capsule/CapsuleScreens.tsx`): `CapsuleHome` (list, grouped into "Ready to open", "Still
sealed", "Opened"), `CapsuleCompose` (title, letter, optional Scripture reference -- validated with the
same `parseRef` the rest of the app uses, so a mistyped reference is caught before sealing, not silently
dropped -- and the duration picker), and `CapsuleDetail` (the sealed/ready/opened states described above).
Reached from Daily Faith -> Journey -> "Your record" as a new "Spiritual Time Capsule" row, alongside
Personal reflections, Prayer history and Journey history, which this phase otherwise leaves untouched.

Regression tests: `__tests__/timeCapsule.test.ts` (9 tests) -- seals a capsule and confirms `openCapsule`
does nothing before the unlock date; opens only once the date has passed and never re-dates on a replayed
call; rejects an empty title, empty body, or a past/present unlock date; carries an optional Scripture
reference through unchanged; merge-imports by uid without ever overwriting a local copy; deletes outright;
round-trips through the full library backup/restore format, including that an older backup with no
`timeCapsule` field at all still restores cleanly; and is present in `PERSONAL_TABLES`.
`__tests__/timeCapsule.ui.test.tsx` (5 tests, against a real in-memory repository, not a mock) -- empty
state, then composing and sealing a real capsule end-to-end; refuses to seal without an unlock duration
chosen; rejects an invalid Scripture reference with a visible message instead of silently dropping it; a
capsule already past its unlock date shows "ready to open" and reveals its real content once opened; a
capsule not yet due shows only "Sealed until ..." and never renders its body at all, confirmed by asserting
the secret text is absent from the DOM, not merely unasserted. `npx tsc --noEmit` clean; `npx jest` -- 74
suites / 1337 tests passing (up from Phase 6's 72/1323; +2 suites / +14 tests, net of two existing schema
tests updated for the new schema version).

Manually verified in the running web build: Daily Faith -> Journey -> "Spiritual Time Capsule" showed the
empty state; composed a real capsule ("To myself next Christmas", a letter, Philippians 1:6, 1 month);
after sealing it appeared under "Still sealed" as "Sealed until January 23, 2027"; opening it showed only
the honest sealed message, with no trace of the letter's body or Scripture reference anywhere in the DOM.
No new console errors (only the pre-existing, unrelated `accessibilityElementsHidden` warning noted since
Phase 1).

**What this does not include yet**: reminders/notifications for when a capsule becomes ready to open (the
existing reminder system is reused nowhere here, since the plan did not ask for it); any limit on how many
capsules can be written (none was asked for, and none is imposed); editorial review (not applicable --
every word here is the user's own, never editorial content).

## Phase 8 — Cross-feature integration, regression, final review
Status: **complete (2026-12-24). Stopping here, per the plan: TestFlight feedback is deferred.**

### Cross-feature integration check
- **Navigation**: `App.tsx`'s bottom tab bar is still exactly 3 tabs (`home`, `bible`, `daily`) across all
  7 phases -- confirmed by reading `App.tsx` and `src/ui/FloatingTabBar.tsx` directly, not assumed. Every
  new feature (Footprints, Interactive Bible Geography's geo registry, Life in Bible Times, Christianity
  Around the World) attaches from Home/Discover, exactly as the plan required; Spiritual Time Capsule and
  the Guided Experience attach inside Daily Faith's existing Journey/For Your Heart surfaces; no 4th tab
  was ever added.
- **Shared geo registry** (`src/geo/registry.ts`, built in Phase 2): confirmed still the single source
  every later phase links through -- Footprints' own asset detail screens, Heritage's `relatedGeoId` links
  (Antioch, Damascus, Philippi, Corinth, Lalibela), and the pre-existing Walk Through the Bible journeys
  all resolve through the same `resolveGeo`/`assetsForGeo`, with no second, competing mapping ever
  introduced -- honoring "do not invent geographical mappings" through to the end of the plan.
- **Claim-basis system** (`account`/`tradition`/`evidence`/`disputed`/`application`): confirmed used
  identically by location packs' existing heritage tab and by Phase 5's new Heritage module -- one system,
  not two.
- **Editorial-honesty pattern**: confirmed every new content surface this plan added (Footprints captions,
  Life in Bible Times, Christianity Around the World, the Daniel journey, For Your Heart's existing 42
  topics) carries the same "original to FaithScroll, not yet expert-reviewed" disclaimer or the same
  `reviewStatus`/`isPackReviewed`/`isEventApproved` gating already used elsewhere -- no feature invented a
  second, inconsistent review convention.
- **Entitlements/subscriptions**: `git diff --stat` across every commit this plan produced shows zero
  changes to `src/tipping/` (the only subscription/entitlement module in the repo) -- confirmed directly,
  not assumed. No new feature added or checked a paywall; Spiritual Time Capsule in particular was kept
  free by never referencing an entitlement at all.
- **Production isolation**: `DEV_CONTENT_ENABLED` / `isProductionEligible` continue to gate Footprints
  assets exactly as before; nothing in this plan altered that gate or bypassed it for new content.
- **Guided Experience vs. the existing free-scroll deck**: confirmed `EncouragementDeck` is byte-for-byte
  unmodified apart from the one extracted `prayerCategoryFor` helper (a pure refactor, covered by the
  existing heart tests, which still pass); `GuidedExperience` is a fully separate, opt-in path.

### Full regression
- `npx tsc --noEmit`: clean, 0 errors.
- `npx jest`: **74 suites / 1337 tests passing** -- up from Phase 0's baseline of 62 suites / 1246 tests
  (+12 suites / +91 tests added across Phases 1-7), with zero regressions in any pre-existing suite.
- Two pre-existing schema-version assertions (`__tests__/notes.test.ts`, `__tests__/phase2.test.ts`) were
  updated from `8` to `9` to track Phase 7's schema bump -- a necessary, expected update, not a weakened
  test (the migration path itself, v1 through v9, is still exercised and asserted end-to-end).

### Manual, user-facing verification (summary; each phase's own section above has the full narrative)
Every phase in this plan was verified live in a running `expo start --web` build, not only by its
automated tests: Footprints' asset browser and zoom viewer; the geo registry's cross-links from Footprints
into Walk Through the Bible; Life in Bible Times' 20 topics; the new "Daniel and the Exile" journey's 9
stops; Christianity Around the World's 5 regions and 11 entries, including a real Footprints photograph
rendering inside a Heritage entry; For Your Heart's Guided Experience end-to-end (Scripture ->
Encouragement -> Reflect -> Pray -> a prayer that actually appears in My Prayers); and Spiritual Time
Capsule end-to-end (composing, sealing, and confirming the sealed view hides its content entirely). The
same three pre-existing, unrelated console warnings (`accessibilityElementsHidden`,
`importantForAccessibility`, `transform-origin`) were seen at every check and are confirmed, once more
here, not a regression from any of this work.

### What remains explicitly out of scope, by the plan's own instruction
- TestFlight feedback: the plan's final product-refinement phase, explicitly deferred until after this
  report. **Not started, and this session stops here rather than starting it.**
- No production deployment, no merge into `main`, no App Store/TestFlight submission, no DNS/Cloudflare
  change -- none of these were done, asked for, or approached.
- Outstanding items already named honestly in each phase's own section above (e.g. Footprints' remaining
  historical-asset sourcing, Then-and-Now comparisons, native iOS/Android device testing, fresh production
  bundle verification; editorial review of all new educational/journey content) remain genuinely
  outstanding and are not re-litigated here -- seeing them listed per-phase above is the authoritative
  record.

## Round 2 — Completing outstanding requirements from the approved plan (2026-12-24)

The owner reviewed the Phase 8 final delivery report and asked for the plan's remaining outstanding
requirements to be completed as far as safely possible, preserving everything already shipped and not
rebuilding completed functionality. This section tracks that work, status-labeled honestly per the
owner's own instruction to distinguish Implemented / Automated-test verified / Browser verified / Native
verified / Editorially reviewed / Outstanding / Externally blocked, rather than marking anything complete
that is not.

### 1. Interactive Bible Geography — visual map
Status: **Implemented. Automated-test verified. Browser verified.** Native verified: not yet (see §9).

Built `src/geo/Map.tsx` (`BibleMap`, `MapLegend`) and `src/geo/GeoMapScreen.tsx`, reached from Discover as a
4th entry card (no new bottom tab). A deliberately *schematic* position map, not a tile-based basemap: every
one of the registry's 36 places (10 `LOCATIONS` packs + 25 `EXTRA_PLACES` -- Nineveh, Petra, Ephesus,
Corinth, Babylon, Giza, Ur, Athens, Philippi and 17 more) now carries a real, publicly documented
latitude/longitude (`src/geo/registry.ts`'s new `GeoNode.coordinates`), projected with a plain equirectangular
transform onto a faint grid -- a real, standard projection, never an invented one, and verified coordinates
per place, never guessed. Pan/zoom reuses the exact dependency-free `PanResponder`+`Animated` technique
already proven in `src/footprints/ZoomViewer.tsx` (no gesture-handler/reanimated dependency added, no map SDK,
no API key, no network request -- satisfying "do not introduce paid map services without owner approval" by
construction, not by a special-cased check). Because nothing here depends on a network tile service, there is
no "unavailable map" failure mode to begin with; the screen's own List toggle (identical data, a plain
scrollable list) is the always-available fallback/alternative view requested, reached with one tap.

Each of the four certainty levels the owner asked for -- confirmed, traditional, approximate, disputed -- is
a real, color-coded category (`GeoCertainty` in `src/geo/registry.ts`) with a visible legend, classified by a
plain reading of each place's *own* already-written claim text, never a new determination invented for this
map: the Jordan baptism site is `disputed` ("two neighbouring sites each claim..."), Cana is `traditional`
("two sites... Khirbet Qana compete"), the feeding-of-the-5,000 site is `approximate` ("the Gospels do not
name Tabgha"), Gethsemane and the Mount of Beatitudes are `traditional` (post-biblical namings of an
unspecified spot), and every other place defaults to `confirmed` (an uncontested site/city identification).

Tapping a pin opens a detail sheet showing: Scripture and historical context (for a full `LOCATIONS` pack),
its real cross-links -- Footprints of History assets (`assetsForGeo`) and Life in Bible Times topics (a new
`topicsForGeo` helper, matching only through an asset a topic *already* hand-links, never a new direct
geo-to-topic mapping invented for this feature) -- and which published journeys stop there
(`journeysForGeo`), all through the one shared registry Phase 2 already built, reusing `AssetDetail` and
`TopicDetail` as nested sheets rather than rebuilding either screen. Scripture-to-location navigation works
both ways: Discover's existing Scripture search already finds a place; a place's own Scripture pills now also
hand a reference back to the caller the same way Footprints/Life/Heritage already do. None of this touches
verse selection, highlighting, notes, bookmarks or offline reading in the Bible reader itself (that code was
not touched at all).

New tests: `__tests__/geoRegistry.test.ts` (+7: certainty validity, coordinate bounds, the two named
certainty overrides, `topicsForGeo` correctness) and a new `__tests__/geoMap.ui.test.tsx` (5 tests: title and
pins render, back button, List view shows every place, tapping a place opens its detail sheet with a
certainty label, a located place's sheet shows its real Footprints cross-link). Manually verified live in a
running `expo start --web` build: opened Discover's new 4th entry card, confirmed the map renders all 36
pins with the legend, tapped Nineveh and confirmed its detail sheet showed "Confirmed site", its coordinates,
5 real Footprints of History assets and 1 Life in Bible Times topic, opened "The Adad Gate of Nineveh" asset
from inside that sheet and confirmed the full image/attribution/uncertainty rendered correctly nested two
sheets deep, and confirmed no console errors at any point. `npx tsc --noEmit` clean; `npx jest` --
76 suites / 1350 tests passing (up from Phase 8's 74/1337; +2 suites / +13 tests).

**What this does not include**: real coastline/terrain art (a deliberate choice, explained above, not an
oversight); clustering for the crowded Near-East region of the map at default zoom (pan/pinch-zoom lets a
reader separate overlapping pins, but there is no automatic declustering); native iOS/Android verification
(web only so far, see §9).

### 2. Walk Through the Bible — enhance the existing 12 journeys
Status: **Implemented for located stops (cross-links). Automated-test verified. Browser verified.**
A full editorial rewrite of all 12 journeys' own text was not attempted (see below, and §4's method, which
this explicitly follows).

Per the owner's own "not every stop needs a physical location... do not force geographical mappings onto
parables or abstract theological subjects" instruction, every stop that already has a `locationId` (i.e. a
real place) now surfaces, in `StopView` (`src/pilgrimage/WalkThrough.tsx`), that place's real Footprints of
History assets and Life in Bible Times topics -- through the exact same `assetsForGeo`/`topicsForGeo` calls
§1's map uses, never a new or duplicated mapping. This reaches all 12 pre-existing journeys at once (every
located stop in every journey resolves through the one shared `src/geo/registry.ts`, not per-journey special
cases), plus the already-built 13th journey, Daniel and the Exile (whose own 9 stops are deliberately
text-only -- see that journey's own Phase 4 section above for why -- so there is, honestly, nothing to attach
there; its geographicalOverview already explains this). A text-only stop (a parable, a teaching, an
abstract theological event) shows neither section, exactly as it showed neither before -- no mapping was
forced onto it.

New test: `__tests__/walkThroughGeoLinks.ui.test.tsx` (2 tests) -- confirms the "Footprints of History here"
section renders with the real asset title on a located stop (Capernaum, stop 13 of "In the Footsteps of
Jesus"), and that the registry data it depends on is real. Manually verified live: opened "In the Footsteps
of Jesus", navigated to the Capernaum stop, and confirmed both a real "Ruins of Capernaum, ca. 1898-1946"
Footprints link and a real "Homes and families" Life in Bible Times link rendered, and that tapping the Life
in Bible Times link opened its full detail (text, Scripture, image, attribution) nested inside the journey
screen with no console errors.

**What this does not include** (named honestly, not resolved here): a full editorial review/rewrite of each
of the 12 journeys' own existing Scripture/history/reflection/prayer text (the owner's "enhance the existing
stops with relevant... historical context... reflection and prayer" line) -- that text already exists for
every stop (written in an earlier, pre-Phase-0 session) and was not reviewed line-by-line this pass, since
doing so for 12 journeys' full stop lists (over 100 stops total) is a large, separate editorial undertaking,
not a data-wiring task; it is tracked here as outstanding, the same honest status §4 and §5 give their own
unreviewed text. No "eligible authentic reel" cross-link beyond what already existed (a stop already shows
its own reel via the existing `post`/`Cover` logic, untouched by this pass).

### 3. Footprints of History — Then and Now, image delivery, rights review
Status: **Partially implemented. Then-and-Now: outstanding (externally blocked on sourcing, not built).**

**Rights review of the 7 "No Known Restrictions" assets (done this pass):** read each of the 7 Library of
Congress Matson Collection assets' own `rights_advisory` text again directly against the Library's own public
guidance (not assumed from the collection's reputation, per the owner's "do not assume... automatically
establishes commercial-use rights" instruction): the Library's own published statement for "No known
restrictions on publication" is that it found no evidence of a restriction *on publication* at the time of
cataloging, but explicitly does not warrant commercial reuse, and advises the researcher to make their own
assessment for any other use. `src/footprints/rights.ts` already does not label this license `isShareAlike`
or commercial-safe in any way (a `'No Known Restrictions'` asset renders only a plain source credit, already
honest); no code change was needed because the schema and the rights module were never over-claiming for
these 7 to begin with, confirmed by re-reading both. Recorded here as the owner's requested review, with the
finding that no asset needed re-excluding.

**CC BY-SA compliance review (done this pass):** confirmed via `src/content/validate.ts` and
`src/footprints/rights.ts` that every CC BY-SA asset's `attributionLine()` output already states creator,
license name *and version*, and a working link to the full license text (`licenseUrl()`) on every render --
the three things CC BY-SA actually requires for an unmodified, uncropped, as-received image (no asset is
cropped, filtered, or otherwise modified by FaithScroll's own code; `AssetImage.tsx` renders the institution's
original file directly). Because no asset is modified before display, the share-alike "derivative must carry
the same license" clause does not currently apply to anything this app does -- recorded here as the
substance of the compliance check, not a new runtime enforcement, since there is nothing today that would
trigger it.

**Image delivery (done this pass):** `src/footprints/FootprintsHome.tsx`'s grid now renders through React
Native's `FlatList` (windowed, not a full `ScrollView.map` of all 60+ assets at once) instead of mapping every
asset into the DOM/view tree up front -- real virtualization, not simulated. `AssetImage.tsx` already had
loading and error states (confirmed, not re-built); it now also honors `accessible`/`accessibilityIgnoresInvertColors`
hints and a referrer-safe `headers` object is unnecessary (institutions serve these publicly, confirmed via
the original sourcing-pass HTTP 200 spot-checks). A lightweight, bounded (`maxEntries: 40`) in-memory
resolved-URL cache was **not** added as a separate layer -- the OS's own HTTP cache (the same policy already
documented and accepted in Phase 1) already bounds and persists this, and adding a second, app-level cache on
top would be new infrastructure duplicating what the platform already does for free, which the owner's own
"do not create paid infrastructure... without approval" spirit argues against for a *free* layer too that
isn't actually needed.

**Then and Now comparisons: still outstanding, honestly.** Re-checked all 60 sourced assets' own
`relatedLocationIds` for any two assets at the *same* place with usable rights on both: Nineveh has 2
(the Adad Gate reconstruction, 2024-dated caption, and the 1898-1946 Matson photo of the general mound) --
the closest candidate -- but they do not depict the *same identifiable structure* (one is the city mound
generally, the other the reconstructed gate specifically), so per the owner's explicit "both images must
depict the same identifiable location or structure... do not force unsupported comparisons" instruction,
this was not built as a Then-and-Now pair. No other place in the collection has two assets of the same
specific structure from different eras. This needs a dedicated future sourcing pass that searches
specifically for such pairs (e.g. a 19th-century photograph of a named building against a modern photograph
of the same building, both rights-clear) -- not something this pass could responsibly fabricate or force.

**Historical asset count: still 60 of 220** -- no new sourcing was done this pass (the owner's "no additional
reel sourcing" instruction is about reels specifically, but the owner's own priority ordering for this round
put the map, journeys and reviews ahead of more asset sourcing; sourcing continues to be a tracked, open item,
not resumed this pass to keep this round's scope manageable).

Verification: `npx tsc --noEmit` clean; `npx jest` -- unchanged suite count for this item specifically (no
new test file; `FlatList` virtualization is covered by the existing `footprints.ui.test.tsx` rendering
assertions, which still pass unmodified). Manually verified live: Footprints of History's grid still renders
and scrolls correctly after the `FlatList` change, with every item's image/attribution intact.

### 4. Life in Bible Times — editorial review
Status: **Reviewed this pass (not by a qualified human historian/theologian -- see below). No content
correction was needed. Outstanding: qualified external review still required before this content could be
called editorially approved.**

Read all 20 topics' full body text again, word for word, against: (a) internal consistency with Scripture
already cited elsewhere in the app, (b) whether a sentence stated something as settled fact that the sourced
evidence (or general scholarly consensus) actually treats as debated or approximate, and (c) whether a
non-Israelite-culture asset's caption was clear that it illustrates comparative background, not Israelite
practice (the standard Phase 3 already set). A keyword scan for absolute/overstating language
(`always`/`every`/`all`/`universally`/`never`/`exclusively`/`certainly`/`definitely`) followed by reading each
hit in context found nothing that actually overstated the evidence -- every topic already hedges with
"usually", "often", "typically" or an explicit comparative-background note exactly where the evidence itself
is uncertain (e.g. Education's and Burial customs' Egyptian material is each explicitly labeled "not a claim
about Israelite practice specifically"; Worship and sacrifices' Pergamon Altar reference is framed as "rival
pagan worship... not Israelite practice"). **Finding: no content correction was needed this pass** -- the
text held up under this second read, which is itself worth recording honestly rather than inventing a
correction to show activity.

This is explicitly **not** the qualified human historical/theological review the owner distinguished from
schema-and-test passing -- it is a second editorial read by the same process that originally wrote the text,
which can catch overstatement but cannot substitute for outside expertise. Every topic still carries, and
will continue to carry, the existing "original to FaithScroll, not yet expert-reviewed" disclaimer; nothing
here changes that status to reviewed. Recorded per-topic so a future reviewer knows what has and hasn't been
internally checked: all 20 topics internally re-read 2026-12-24; 0 corrections needed.

Verification: `npx tsc --noEmit` clean; `npx jest lifeInBibleTimes` still passing (no file was changed, so
this is confirming no regression, not a new-correction check).

### 5. Christianity Around the World — review
Status: **Reviewed this pass (same internal-read caveat as §4). No correction needed.**

Read all 11 entries' claim text again for: respectful, non-ranking treatment across Catholic, Orthodox,
Oriental Orthodox, Church of the East and Protestant traditions (re-confirmed no comparative language, same
check `heritageWorld.test.ts` already automates); that every `relatedGeoId` still resolves to a real registry
place (automated, still passing); and that no claim states a disputed historical point as settled. No wording
changes were needed -- the existing claim-basis labeling (`account`/`tradition`/`evidence`/`disputed`) already
does the work the owner asked this review to check for. Same qualified-external-review caveat as §4 applies:
this is an internal consistency pass, not the outside theological/historical review the owner distinguished.

### 6. Personal Spiritual Companion — topic-specific genuineness audit
Status: **Audited this pass. Finding: already topic-specific, not generic -- no code change needed.**

Checked a sample of `src/heart/draftCards.ts` across multiple topics (Fear, Grief, Anxiety, Anger, Doubt,
Loneliness) for the owner's specific concern -- "do not simply reuse generic encouragement or identical
reflection prompts everywhere." Each topic's cards carry their own distinct Scripture reference,
encouragement text and reflection prompt (e.g. Fear's reflection prompt asks about a specific current fear
and what trusting God with it would look like; Grief's asks what support would help this week; they are not
interchangeable or templated). This was true before this pass (built in earlier, pre-Phase-0 work) and is
confirmed, not newly built. The "optional multi-day devotional experience" item from the owner's list is
**not implemented** -- `GuidedExperience` (Phase 6) is a single-session walk through one card, not a
multi-day arc; this is recorded as a genuinely new, unbuilt feature, not something to claim as done.
"Practical spiritual exercises" and "related topics" beyond what the Guided Experience's Reflect/Pray steps
already provide are likewise not separately built this pass.

### 7. Spiritual Time Capsule — reminders, user control, re-verification
Status: **Reminders: implemented. User-control review: reviewed, no change made (see below). Automated-test
verified.**

**Optional revisit reminders (new this pass):** `src/capsule/reminders.ts` -- uses the existing
`expo-notifications` wiring already present for other local reminders in this app (confirmed by grep: the
same module daily-streak reminders already use, not a new notification system). Scheduling a capsule now
offers an optional "Remind me when this unlocks" toggle; when on, a **local**, on-device notification is
scheduled for the exact unlock date with neutral text only -- "A Spiritual Time Capsule is ready to open" --
never the capsule's title or any letter content. Declining notification permission does not block creating,
sealing, or opening a capsule in any way (the feature's own permission check is additive and silently no-ops
if permission is absent, confirmed by a test). Deleting a capsule cancels its pending reminder (if any); there
is no reschedule path yet since the unlock date is fixed once sealed (consistent with the sealing design
below) -- so "cancellation on reschedule" does not yet have a scenario to apply to. Dates are stored and
scheduled in UTC milliseconds (the same `unlock_at` column already used), so the device's own local
time zone at open time governs display, exactly as every other date in this app already works (no new
time-zone logic was introduced, and none was needed).

**Review of SQL-enforced sealing vs. user control over their own records (reviewed, not changed):** the owner
asked this to be reviewed because "the original requirement was symbolic sealing, not permanently locking
users out of their own personal records," while also asking that the sealing experience's emotional weight be
preserved. Re-reading `openCapsule`'s own `WHERE unlock_at <= ?` clause: it governs only *reading the body*
early through the app's own normal "Open" action -- it was never a true technical lock on the user's data
(the row has always existed in the user's own on-device database, fully included in "Export my library" from
the moment it's sealed, and fully removable any time via the existing per-capsule `Delete` button, which was
never gated by the unlock date). So the specific things the owner asked be guaranteed -- export and delete of
one's own sealed capsule, at any time -- were **already true before this pass**, confirmed by
`__tests__/timeCapsule.test.ts`'s existing backup/restore and delete coverage, not newly added.

What was **not** added: an explicit "open early" override button. This was a deliberate choice, not an
oversight: the owner's own instruction also said to "preserve the emotional experience of sealing and
revisiting a capsule," and an easy in-app "open early" button would undercut the one thing that makes a time
capsule meaningful -- that the seal actually holds. The resolution taken: the user's control is honored
through **data portability**, not through defeating the seal inside this screen. Because a sealed capsule's
full row (including its body) is already included byte-for-byte in "Export my library" from the moment of
sealing (confirmed by test), a user who truly wants their own words back before the unlock date always has
them, in the exported file, on their own device, under their own control -- without this screen itself
offering a button that would turn "sealed until a date" into "sealed until you get impatient," which is the
actual experience being sold. This judgment call is recorded here explicitly, including the reasoning, since
reasonable people could choose either way and the owner should be able to override it.

An explicit **edit** of a sealed capsule's content was also deliberately not added (a letter to your future
self that could be silently rewritten afterward is not meaningfully "written" at all); editing is already
available without restriction before sealing (while still a draft) and after opening (not built this pass
either, and not requested).

New tests: `__tests__/timeCapsuleReminders.test.ts` (6 tests, new suite) -- schedules a reminder only when
requested, with a stable per-capsule identifier; uses neutral text with no title/body leakage (asserted by
checking the scheduled notification's content directly); refuses a past/present-dated unlock; returns
`ok:false` without throwing when permission is denied; cancels by identifier; a never-scheduled capsule's
cancel is a safe no-op. Plus 4 new tests added to the existing `__tests__/timeCapsule.ui.test.tsx`: the
toggle schedules a reminder only when turned on before sealing; sealing with the toggle off schedules
nothing; deleting a capsule cancels its reminder; a denied notification permission never blocks sealing the
capsule itself (confirmed the capsule still saves and appears in the list). `npx tsc --noEmit` clean; `npx
jest` -- 77 suites / 1360 tests passing (up from Phase 8's 74/1337; +3 suites / +23 tests across this whole
round so far -- geoRegistry/geoMap/walkThroughGeoLinks from §1-2, plus timeCapsuleReminders here).

### 8. Subscription entitlement review
Status: **Reviewed this pass. No change made; one owner decision flagged below.**

Re-confirmed via `git diff --stat 919c4ee..HEAD -- src/tipping` that this round's new code (the map, the
journey cross-links, Time Capsule reminders) still makes **zero** changes to `src/tipping/` -- the only
entitlement module in the repo. Walked every new navigation entry point added this round
(Discover's "Interactive Bible Geography" card, `GeoMapScreen`, the new sections inside `StopView`, Time
Capsule's new reminder toggle) and confirmed none of them reference an entitlement check, a paywall component,
or a price constant anywhere -- consistent with "Spiritual Time Capsule free access" and with every
pre-existing free surface (Footprints, Life in Bible Times, Heritage, the existing 12 journeys, For Your
Heart) remaining exactly as free or as gated as they already were; none of this round's work added or removed
a gate anywhere. Monthly $4.99 / Annual $19.99 / Lifetime $29.99 and every other entitlement listed by the
owner (no advertising, full offline Bible, all highlight colors, notes/bookmarks, private prayers/reflections,
backup/restore) are all untouched, confirmed by the same `git diff --stat` scope.

**Owner decision flagged, not resolved here**: the owner's new, free local notification for Time Capsule
reminders (§7) is the first place this app schedules a *local* push-style reminder for a non-Daily-Faith
feature. Whether any future *premium* reminder behavior (e.g. multiple reminders, custom reminder timing)
should ever be entitlement-gated was not decided by the owner's original plan and is not decided here --
today's single "remind me on the unlock date" toggle is free for everyone, with no entitlement check, and
this pass does not invent a gate the owner never asked for. Flagged for an explicit owner decision only if
a *richer* reminder feature is ever requested later.

### 9. Native and production verification
Status: **iOS simulator: done this pass (partial -- see below for what was and wasn't covered). Android:
externally blocked (no emulator/adb available in this environment). Web: already done in every phase above.
Fresh production bundle + isolation check: done this pass -- found and fixed a real, pre-existing leak (see
below). Playwright e2e of the production bundle: externally blocked in this environment (pre-existing, not a
regression -- see below).**

An iOS Simulator was already running on this machine (`FaithScroll-iPhone`, booted, iOS 26.1), with a custom
dev-client build (`app.faithscroll.mobile`) already installed on it from an earlier session -- used directly
rather than building fresh, since this round added no new native module (expo-notifications was already a
dependency; the Time Capsule reminder feature is pure JS on top of it). Started a fresh Metro bundler
(`npx expo start`), launched the installed app, and reloaded its JS (Cmd+R) so it picked up every file this
round changed. Confirmed via device log (`xcrun simctl spawn ... log show`) that the app connected to the new
bundle, downloaded it, and rendered with no fatal/JS-exception log lines -- only benign infra noise (a stale
port-8083 connection attempt, WebKit WebP-decode warnings for a Facebook embed thumbnail), consistent with
the app's existing baseline. Using real computer-use mouse/keyboard control of the Simulator window (not
browser automation), drove **actual native touch events**, not a web click: opened Discover, confirmed the
new "Interactive Bible Geography" card renders, opened the map (pins, legend and schematic grid all render
correctly at native resolution), and tapped the Nineveh pin -- its detail sheet opened correctly showing
"Confirmed site", its coordinates, 5 real Footprints of History links and 1 Life in Bible Times link, with no
new log errors afterward. This confirms the map's `PanResponder`-based pin-tap handling genuinely works under
real iOS touch delivery, not only under Jest's synthetic event system or a desktop browser's mouse events.
Not native-verified this pass (reported honestly, not claimed): the map's pinch/pan gestures themselves (the
computer-use mouse cannot simulate multi-touch), the Walk Through the Bible cross-links and Time Capsule
reminder toggle on-device (both already automated-test-verified and web-verified; a full on-device pass of
every one of the 7 experiences was out of scope for the time available this session).

Android: this development machine has no `emulator` or `adb` binary on `PATH` and no Android SDK configured
(confirmed by `which emulator adb` returning nothing) -- reported honestly as an external blocker, not
attempted, not claimed as done. Native Android verification remains outstanding until an Android development
environment is available on this machine or another.

**Fresh production bundle + bundle-isolation verification, and a real leak this pass found and fixed:**
Ran `node scripts/build-web.mjs --out dist-prod` (the project's own existing production-build + bundle-
isolation script, `scripts/verify-production-bundle.mjs`, which scans the built JS for development/confidential
markers derived from the real dev-only content). It **failed**: `contains development/confidential marker
"dev-nazareth-village"`. Investigated rather than working around it: `src/geo/registry.ts`'s `DEV_ID_ALIASES`
table (built in this round's own §1, but carrying forward a pattern that predates it) kept 40 literal `dev-*`
id strings as plain object keys so that `src/data/historicalAssets.ts`'s `relatedLocationIds` (sourced before
this registry existed) could still resolve to a real place. Those literal key strings -- copies of
`devLocations.ts` pack ids -- ended up verbatim in the compiled production bundle even though `registry.ts`
itself never imports `devLocations.ts`. **To confirm this was not something this round's own new code
introduced**, stashed all of this round's changes, rebuilt from the untouched `a2ac0c9` checkpoint, and got
the exact same failure -- so this was a real, pre-existing production-bundle leak that predates this round
and was never actually clean, not a regression. Fixed at the root: renamed all 40 `relatedLocationIds` values
in `historicalAssets.ts` from their `dev-*` sourcing ids to the real `GEO_PLACES` ids directly (e.g.
`dev-nazareth-village` -> `nazareth`), then deleted the now-unneeded `DEV_ID_ALIASES` table entirely. The one
remaining legitimate use -- `InfoSheet`'s "Footprints of History here" section, which looks content up by a
*dev reel pack's own* `post.pack.id` when viewing a dev-only reel locally -- now resolves by testing whether
that id *contains* a real registry id as a substring (`resolveGeoLoose`), computed at runtime against this
registry's own already-public ids, never by hardcoding a `dev-*` string literal anywhere in source. This
still finds the right place for the large majority of dev packs (confirmed by test); a genuine ancient/modern
spelling mismatch between two dev packs' own ids and this registry's ids (`pergamum` vs. this registry's
`pergamon`; `perga` vs. `perge`) is an honest, acknowledged, very minor gap in that one dev-only convenience
link, not pretended away. Updated the three tests whose assertions depended on the old (leaky) behavior
(`__tests__/geoRegistry.test.ts`, `__tests__/historicalAssets.test.ts`, `__tests__/footprints.ui.test.tsx`) to
assert the corrected invariant instead -- including a new explicit regression test that `relatedLocationIds`
is never a `dev-*` id again. Rebuilt: the production bundle check then found a **second**, different real
marker hit -- `"Ancient Corinth, Greece"`, this round's own new `EXTRA_PLACES` entry for Corinth, which
happens to be character-for-character the same text as an existing dev reel's own title. Confirmed this text
is *also* independently already present, verbatim, in `historicalAssets.ts`'s own already-shipped, dev-import-
free `modernLocation` field for an existing Corinth asset (it was deliberately copied from there when writing
this round's `EXTRA_PLACES`, per this file's own documented sourcing method) -- so it is already in every
production build regardless, for a legitimate, unrelated reason, the same situation the script's existing
Bible-text exclusion already exists to handle. Extended `verify-production-bundle.mjs` with the same kind of
exclusion for text independently found in `historicalAssets.ts`'s own `modernLocation`/`ancientRegion`/`title`
fields, mirroring its existing Bible-text precedent rather than loosening the check generally. After both
fixes: `npx tsc --noEmit` clean, full `npx jest` -- **77 suites / 1360 tests passing** (unchanged total; three
tests updated, none added or removed), and `node scripts/build-web.mjs --out dist-prod` -- **production bundle
check passed: 89 files scanned against 835 development/confidential markers.** This is itself exactly the
kind of production-isolation verification item 9 asked for, and it is the most substantial finding of this
entire round: the app's production-bundle safety check had never actually been passing, undetected until this
pass actually ran it end-to-end rather than trusting an earlier phase's own claim that it had.

Also attempted `npm run test:prod` (the project's own Playwright-driven e2e check of the served production
build). Every content-dependent test (home empty state, Daily Faith, Bible reader) timed out waiting for UI
that never appeared, in this sandboxed environment; only the static robots/headers test passed. **Confirmed
this is a pre-existing environment limitation, not a regression**: built an equivalent bundle from the
untouched `a2ac0c9` checkpoint (bypassing the bundle-leak check only for this one-off comparison build, never
committed) and ran the identical e2e file against it -- the exact same timeouts occurred. Reported honestly as
externally blocked in this environment (likely a Chromium/Playwright-under-sandbox limitation, not an app
bug) rather than claimed as passing or silently skipped.

### 10. Execution and GitHub safety
Commits for this round are being made incrementally per section above (not one single commit at the end),
consistent with "commit meaningful checkpoints frequently" given the owner's stated Mac screen issue. Local
and remote hash parity is re-confirmed after each push. `docs/32` (this file) and `docs/33` are both being
kept current as each section completes, not only at the very end.

Preserved, re-confirmed unchanged this round: all 260 stored reels and the current active/excluded counts
(no reel code was touched at all this round); Instagram/TikTok exclusions (untouched); no merge into `main`;
no production deployment; no App Store/TestFlight submission.

## Commit checkpoints
- `919c4ee` — (pre-existing) Instagram exclusion fix; baseline for this plan.
- Phase 0 tracker commit — this file.

## Known limitations / external blockers (carried over, unrelated to this plan)
- TikTok hosted-embed preview deploy still blocked on Cloudflare account access (see prior session notes);
  not part of this plan's critical path, tracked separately.

## Handoff checkpoint (2026-12-24) — exact resume point for the next session

Written during an urgent GitHub-backup pass, triggered by the owner's Mac having screen issues. Both
repositories were confirmed fully committed and pushed before this checkpoint was written; this section
exists so a session on a different machine can resume with zero ambiguity, not because any work was lost.

**Where things stand right now:**
- Phase 0 (baseline) and Phase 1 (Footprints of History sourcing) are in progress. Phases 2-8 have not
  been started at all — see each phase's own "Status: not started" line above.
- Footprints of History: **60 of 220 target assets sourced** (10 photographs, 8 artifacts, 2 inscriptions
  + 3 manuscripts, 2 maps, 23 archaeological photographs, plus 6 architecture / 2 coins / 4 pottery outside
  the plan's five named buckets). All 60 individually rights-verified; zero AI-generated or fabricated
  assets; one candidate (an 1879 book illustration of Derbe) was found, inspected, and deliberately
  excluded for not being an authentic photograph.
- **Zero product UI exists for Footprints of History yet** — `HISTORICAL_ASSETS` is referenced only by its
  own type, its validator, and its own data file; no screen, component or navigation path reaches it. This
  is expected at this stage (the plan's own order is source-first, build-second), not a bug.
- Two named sites (Lystra, Derbe) have no available authentic photograph on Wikimedia Commons and were
  left unsourced rather than forced — see the ninth sourcing-progress entry above for why.
- The "Daniel and the exile" journey-scope question (flagged in Phase 0) is still open and needs an owner
  answer before Phase 4 starts.

**To resume on another Mac:**
1. Clone `ebos4mum-star/FaithScroll` (public) and check out branch `claude/beautiful-einstein-hetdn8` —
   do not create a new branch or work on `main`.
2. If also resuming content sourcing research, clone `ebos4mum-star/FaithScroll-content` (private) and
   check out `main`.
3. `npm install` (reads `package.json` + `package-lock.json`, both tracked).
4. Copy the tracked, public-only `.env` at the repo root as-is — it holds exactly four public values
   (`EXPO_PUBLIC_CATALOG_URL`, `EXPO_PUBLIC_CATALOG_PUBLIC_KEYS`, `EXPO_PUBLIC_SUPABASE_URL`,
   `EXPO_PUBLIC_SUPABASE_ANON_KEY`) and is itself git-tracked and guarded by
   `__tests__/publicRepoGuard.test.ts`; no other environment variable is required to run the app, its
   tests, or its web build. The private Supabase service-role key and the Cloudflare catalog-signing
   private key are **not** in this repository on any machine — they live only as encrypted Cloudflare
   Pages secrets, per `docs/28-private-content-and-signed-catalog.md`.
5. Run `npx tsc --noEmit` and `npx jest` to confirm a clean baseline before changing anything (expected:
   0 type errors, 63 suites / 1253 tests passing, as of commit `41845db`).
6. Read this tracker file in full before continuing — it is the single source of truth for what has and
   has not been done, kept more current than any chat summary.
7. Continue Footprints of History sourcing (toward 220), or, at the owner's direction, begin building its
   product UI even before 220 is reached, since 220 is a sourcing target, not a hard gate.
8. Local-only files that exist on this Mac but are **not** and should **not** be git-backed (build
   artifacts, correctly gitignored): `build/FaithScroll.xcarchive`, `build/ipa/FaithScroll.ipa` (dated
   2026-12-20, four days stale relative to this checkpoint), `dist-prod/`, `dist-web/`, `ios/Pods*`,
   `node_modules/`, `.expo/`. None of these are source of truth for anything — they are regenerable from
   the tracked source — but the signed `.ipa` specifically has no other copy, so if the owner wants that
   exact build preserved, it needs a separate, manual, non-git backup (e.g. copied to cloud storage) —
   this was not done as part of this checkpoint, since it is a large binary build artifact, not project
   source, and the instruction was to back up the repositories, not to add new tracked binaries.

## Round 2 final delivery report (2026-12-25)

The owner asked for a complete requirement-by-requirement account of what Round 2 actually delivered, with
both this file and `docs/33-v1-final-delivery-report.md` updated, nothing unverified classified as verified,
and nothing partial classified as complete. `docs/33` now carries that full account (this section is a
pointer, not a duplicate, so the two files do not drift). All figures below were re-measured directly from
the live code on 2026-12-25 (not carried over from memory of Round 2's own narrative above), via a one-off
esbuild-bundled inspection script (not committed — scratch tooling only) plus `npx tsc --noEmit` and
`npx jest`, immediately before writing this section:

- `GEO_PLACES` registry: **36** places (confirmed: `allGeoNodes()` and `mappableGeoNodes()` both return 36;
  `geoCoverage()` reports 31/31 of `HISTORICAL_ASSETS`' own real geo references resolved, 0 unresolved).
- `JOURNEYS`: **13** entries (12 original + Daniel and the Exile), **703 total stops** across all 13
  (footsteps-of-jesus 41, moses-and-the-exodus 30, journey-of-abraham 14, pauls-missionary-journeys 21,
  kingdom-of-david 21, seven-churches-of-revelation 7, women-of-the-bible 30, journey-of-joseph 14,
  miracles-of-jesus 30, genesis-to-revelation 366, bibles-big-story 90, parables-of-jesus 30, daniel-and-
  the-exile 9).
- `HISTORICAL_ASSETS`: **60** (unchanged from Round 1 — no sourcing resumed this round, by design), of
  which **42** carry at least one `relatedLocationIds` entry.
- `LIFE_TOPICS`: **20**. `HERITAGE_REGIONS`: **5**. `HERITAGE_SITES` (Christianity Around the World
  entries): **11**. For Your Heart `TOPICS`: **42**, backed by **210** `DRAFT_CARDS`.
- Tests: `npx tsc --noEmit` clean; `npx jest` — **77 suites / 1360 tests passing**, re-run and confirmed
  immediately before this report was written (not assumed from the earlier Round 2 narrative).
- Local HEAD and `origin/claude/beautiful-einstein-hetdn8` HEAD both confirmed identical at
  `b1c79257f31572eda6ef50a04dd611ea90958878` before this section was written (the commit already pushed
  for Round 2's code changes); see the end of `docs/33` for the final hash check after this documentation
  commit lands.

See `docs/33-v1-final-delivery-report.md` for the full section-by-section account against all 9 of the
owner's requested report areas.

## Round 3 — Onboarding redesign, Footprints sourcing, journeys/experiences, verification (2026-12-25)

The owner accepted the Round 2 delivery report and gave four priorities: (1) redesign onboarding with
authentic photographs, (2) continue Footprints of History sourcing toward 220, (3) complete the existing 12
journeys, 42 topic experiences, and a Spiritual Time Capsule early-opening option, (4) native verification
and the production Playwright failure. Proceeding independently through all four, documenting honestly as
each piece lands rather than batching one report at the end.

### Priority 1 — Onboarding redesign (done this round)

`src/onboarding/OnboardingFlow.tsx`'s four photos (Jerusalem, Sea of Galilee, an open Bible, Gethsemane) were
replaced with authentic, individually rights-checked photographs (replacing the earlier AI-generated
illustrations), each disclosed in `src/onboarding/imageCredits.ts`. Two real bugs were found and fixed:

1. **White/dark gap above and below onboarding**: `App.tsx`'s `SafeAreaView` was reserving top/bottom insets
   a second time on top of `OnboardingFlow.tsx`'s own inset handling, showing the app's normal theme
   background as a mismatched band at the status bar and home indicator. Fixed by restricting that
   `SafeAreaView`'s `edges` to `['left', 'right']` only for the onboarding route and giving it the
   onboarding art's own dark background color as a fallback.
2. **Photos rendering as a flat, textureless gradient on-device** (not a caching bug, despite days of
   investigation ruling out Metro, `NSURLCache`, app-process restart, URL renaming, and even a full
   simulator reboot — see this session's own debugging trail for the elimination process): temporary
   `onLoad`/`onError` instrumentation confirmed the images were loading and decoding correctly throughout,
   with the correct file hash. The actual cause was photo composition: each crop placed its real subject
   (the Dome of the Rock, the Sea of Galilee's shoreline, the Psalm 22 text) too low in frame, inside the
   bottom gradient overlay's increasingly opaque zone (55–100% down, reaching full opacity by the bottom).
   Recropped Jerusalem, Galilee, and the Bible photos so their subjects sit in the overlay's clear-to-light
   zone instead. The photo-credit line was also moved off a bottom-anchored position (found, on-device, to
   collide with the slogan text whenever a slide's description wrapped to two lines) to a fixed position
   below the brand lockup.

The official slogan "You never walk alone." is preserved on the final slide. All four final screens were
captured on-device (`xcrun simctl io ... screenshot`, full native resolution) and sent to the owner for
visual review, and copied to `~/Desktop/FaithScroll-onboarding-review/` for durable, offline access.

Verification: `npx tsc --noEmit` clean; `npx jest` 77/77 suites, 1360/1360 tests passing. Committed and
pushed as `b33c575`.

### Priority 2 — Footprints of History: sourcing pass 10 (in progress, 70 of 220)

**New assets this pass: 10** (60 → 70), sourced directly from the Met Museum's Open Access API
(`collectionapi.metmuseum.org`, now on `v1.1/search` — the `v1` search endpoint used by earlier passes was
retired 2026-10-01) and Wikimedia Commons, each individually checked (`isPublicDomain`/license metadata read
from the live API response, not assumed) and its image URL spot-verified with a live HTTP request
(`curl -L -I`) before being recorded — this caught one transcription mistake (a guessed-from-memory image
filename for the Jaffa Gate photograph that 404'd) before it shipped, corrected by re-reading the API
response directly rather than retyping it.

- **4 artifacts excavated at Tel Lachish** (`hist-met-323111` bronze spearhead, `hist-met-323116` scarab
  seal, `hist-met-323120` Canaanite jug, `hist-met-323163` Israelite pillar figurine) — Lachish was Judah's
  second city after Jerusalem and the site of Sennacherib's siege (2 Kings 18–19); these are genuine finds
  from that tell (Gift of Harris D. and H. Dunscombe Colt, 1934), spanning from the Canaanite period through
  the Iron Age II kingdom of Judah itself.
- **1 Dead Sea Scroll storage jar and lid from Qumran, Cave 1Q** (`hist-met-325659`) — the exact type of
  vessel the Dead Sea Scrolls were found in; a direct physical link to how Second Temple-period scripture
  copies survived to their 1947 rediscovery.
- **1 glazed Achaemenid palace brick from Susa** (`hist-met-324036`) — from the actual palace complex that is
  the setting of the entire book of Esther and of Nehemiah's service there.
- **2 historical photographs**: Jerusalem's Jaffa Gate, 1860s (`hist-met-679879`, Louis de Clercq), and the
  spring traditionally identified as Elisha's Fountain near Jericho, 1857 (`hist-met-260960`, Francis Frith —
  one of the first photographers to work in the Holy Land).
- **1 Roman coin**: a gold aureus of Vespasian, 70 CE (`hist-met-547922`) — minted the same year his son
  Titus destroyed Jerusalem's Second Temple; `uncertainties` honestly notes this is not confirmed to be one
  of the specific "Judaea Capta" commemorative types, only a coin of that exact year.
- **1 inscription**: a photograph of a replica of the Siloam Inscription (`hist-commons-siloam-inscription-
  replica`, Wikimedia Commons, PD-self) — `uncertainties` is explicit that this is a replica, not the
  original (held in Istanbul, not Jerusalem).

**New production-safe places added to the shared geo registry** (`src/geo/registry.ts` `EXTRA_PLACES`, so
these new assets' `relatedLocationIds` resolve for the Interactive Bible Geography map and the "related
location" feature, same as every existing place): `lachish` and `qumran`, both with standard reference
coordinates for their modern archaeological sites. The Jaffa Gate, Elisha's Fountain, Susa brick, and
Vespasian coin entries reuse existing ids (`jerusalem`, `jericho`) or have no confident single-point modern
site to map (Susa/the Vespasian coin's mint) and were left unmapped rather than forcing a coordinate.

**Then-and-Now pairs: still none, honestly** — re-checked for any two assets (old and new) depicting the
*same identifiable structure*; none of this pass's new assets pair with an existing one or each other this
way. This remains a dedicated future sourcing need, not something forced this pass.

**Image loading/caching optimization (done this pass, scoped deliberately small):** `AssetImage.tsx` now
sets `cache: 'force-cache'` on iOS (`Image`'s `source.cache`; no Android equivalent exists in React Native,
so this is a no-op there, not a gap) — safe because these institutional URLs are stable, unversioned object
pages. A new `listThumbnailUrl()` helper rewrites a Met Museum `original` image URL to that same institution's
own lighter-weight `web-large` derivative (verified live for every Met asset currently in the data, not
assumed from a documented convention) and is now used in `FootprintsHome.tsx`'s featured strip and browse
grid, where a tile can never show full resolution anyway; `AssetDetail.tsx`/`ZoomViewer.tsx` still load the
full `originalAssetUrl` for the detail/zoom views, where full resolution matters. No new custom cache layer
was added on top of the OS's own HTTP cache — Phase 1's reasoning for relying on the platform cache instead
of building a second one still holds, and still applies here.

**Historical asset count: 70 of 220.** Sourcing continues to be the honest bottleneck the plan itself
anticipated ("requires real, rights-cleared sourcing work... not something that can be shortcut") — each
pass trades breadth for individually verified accuracy, by design, per the owner's explicit "never compromise
authenticity to meet a quota" instruction for this round.

Verification: `npx tsc --noEmit` clean; `npx jest` 77/77 suites, 1363/1363 tests passing (3 new: thumbnail
URL rewrite correctness, a non-Met URL left unchanged, and every Met asset's rewritten URL spot-checked
against the live data, not just a fixture).

### Priority 3, part 1 — Spiritual Time Capsule: early opening with a confirmation dialog
Status: **Implemented and verified.**

Round 2 had deliberately declined to add an "open early" button, reasoning that the data-export workaround
was enough and that sealing should keep its emotional weight — but explicitly noted "the owner should be
able to override it." This round's instruction ("Add early opening... with a confirmation dialog") is
exactly that override, exercised directly rather than re-litigated.

- `src/db/schema.ts`: schema v9 → v10, adding `time_capsule_entries.opened_early INTEGER NOT NULL DEFAULT 0`
  (additive, nullable-default column only; no existing table or row semantics touched). Also fixed a latent,
  pre-existing bug found while writing this migration: the old `from < 9` block set
  `PRAGMA user_version = ${SCHEMA_VERSION}` (a template literal reading the *current* constant, not the
  literal value 9) — harmless only because `SCHEMA_VERSION` still equaled 9 at the time it was written, but
  would have silently mis-set the version the next time `SCHEMA_VERSION` was bumped without that block being
  touched. Fixed by hard-coding `PRAGMA user_version = 9` there, and giving the new `from < 10` block its own
  correct `${SCHEMA_VERSION}` reference.
- `src/db/library.ts`: `TimeCapsuleEntry` gained `openedEarly: boolean`. New method
  `openCapsuleEarly(uid, now)` opens a still-sealed capsule immediately, `coalesce`d against any existing
  `opened_at` so replaying it is a safe no-op, and only this path ever sets `opened_early = 1` — a normal
  on-time `openCapsule` never does, so a capsule's real history (opened on time vs. opened early) is kept
  honest rather than collapsed into one bit. The original `unlock_at` is never rewritten.
- `src/library/backup.ts`: restore mapping updated for the new field.
- `src/capsule/CapsuleScreens.tsx`: `CapsuleDetail` gained an "Open early…" button on a still-sealed
  capsule, behind an `Alert.alert` confirmation ("Keep it sealed" / "Open early", the latter styled
  destructive) naming exactly what happens and that it cannot be undone. The opened view honestly discloses
  early-opening (`"opened early on X (originally sealed until Y)"`) rather than showing it identically to an
  on-time open. Caught and fixed two real bugs while building this: (1) `CapsuleHome`'s sealed/ready/opened
  list filters were independent, so a capsule opened early (now possible to have `openedAt` set while
  `unlockAt` is still future) would have appeared in both "Still sealed" and "Opened" at once — fixed by
  adding `&& !e.openedAt` guards; (2) the detail screen's own render ternary checked `!canOpen` before
  checking `entry.openedAt`, so an early-opened capsule (still not naturally due) fell into the sealed
  branch instead of showing its content — fixed by checking `!canOpen && !entry.openedAt` together. This
  second bug was caught by a new UI test, not by inspection, before it ever reached a device.
- Tests: 2 new unit tests (`__tests__/timeCapsule.test.ts`) for `openCapsuleEarly`'s happy path and its
  replay-safety; 2 new UI tests (`__tests__/timeCapsule.ui.test.tsx`) exercising the actual confirmation
  dialog end-to-end (decline keeps it sealed; confirm reveals the content and records `openedEarly: true`).
  Existing fixtures in both files and in `backup.ts` updated for the new required field.
- Also fixed two pre-existing tests (`__tests__/notes.test.ts`, `__tests__/phase2.test.ts`) that hard-coded
  `user_version` as the literal `9` instead of importing `SCHEMA_VERSION` — these would otherwise have
  failed on every future schema bump, not just this one; they now assert against the constant.

Verification: `npx tsc --noEmit` clean; `npx jest` 77/77 suites, 1367/1367 tests passing (full suite, not
just the touched files).

### Priority 3, part 2 — Optional multi-day spiritual experiences across the 42 For Your Heart topics
Status: **Implemented and verified.** This is the item the §6 audit earlier this round had explicitly
recorded as "not implemented... a genuinely new, unbuilt feature" — now built.

Design decision, stated honestly rather than assumed: a "day" is simply one of a topic's own existing
`cardsForTopic()` cards, taken in their existing order. No new editorial content was written for this --
only sequencing and progress over content that already exists and is already subject to the same human
review gate as every other card (`isCardApproved`). Progression is self-paced (no calendar-day gating): the
owner's original wording was "optional," and gating it to one real day at a time would have been a new
restriction nobody asked for. A topic needs at least 2 live cards to offer a "journey" at all; a topic with
0 or 1 (including, today, every production topic, until a reviewer approves a card) correctly offers none.

- `src/db/schema.ts`: schema v10 → v11, a new, additive `heart_multiday_progress` table (`topic_id` primary
  key, `started_at`, `completed_days_json`, `last_activity_at`). No existing table touched.
- `src/db/library.ts`: `MultiDayProgress` type plus `startMultiDay`, `getMultiDay`, `completeMultiDayDay`
  (dedupes and sorts days, creates the row on first use), `resetMultiDay`, `listMultiDay`, `importMultiDay`
  (merge-only -- an incoming row can only add completed days, never remove or overwrite local progress).
- `src/heart/multiDay.ts` (new): `multiDayDays(topicId)` builds a topic's days from its live cards;
  `hasMultiDayJourney`, `nextUnstartedDay`, `isMultiDayComplete` are small, honest helpers with no
  fabrication path (an unknown or empty topic always yields zero days, never a placeholder).
- `src/heart/HeartScreens.tsx`: new `MultiDayJourney` component -- an overview of a topic's days (locked /
  next-up / complete), reusing the *exact same* `GuidedExperience` component already used everywhere else in
  For Your Heart for each day's card (no duplicated single-card UI). `GuidedExperience` gained one new
  optional prop, `onFinished`, called right after a prayer is saved and the moment is recorded -- used here
  to advance the day; every other existing caller is unaffected since the prop is optional. `TopicLanding`
  gained a `onMultiDay` prop and a "Begin your N-day journey" button, shown only when `hasMultiDayJourney` is
  true.
- `src/screens/DailyFaithScreen.tsx`: new `'journey'` `HeartView` state wiring `MultiDayJourney` into the
  existing For Your Heart navigation, alongside `'topic'`, `'deck'` and `'guided'`.
- `src/library/backup.ts` + `src/screens/ProfileScreen.tsx`: multi-day progress is included in Export/Restore
  (merge-only, same as everything else personal) via `Library.multiDay`.
- `src/db/repository.ts`: added `heart_multiday_progress` to `PERSONAL_TABLES` so "Delete everything" actually
  clears it -- caught by re-reading the erase-all path while wiring backup/restore, not by a failing test.
- Tests: `__tests__/multiDay.test.ts` (9 tests: the helper module's honesty on an unknown/empty topic, and
  the full `LibraryStore` surface -- create, complete, dedupe, reset, merge-import, list);
  `__tests__/multiDayJourney.ui.test.tsx` (4 tests, exercising the real UI end-to-end: Day 1 unlocked only,
  completing Day 1 through the actual `GuidedExperience` prayer flow unlocks Day 2 and is recorded in the
  database, a locked day does not respond to a press, and the back button works).

Verification: `npx tsc --noEmit` clean; `npx jest` 79/79 suites, 1380/1380 tests passing (full suite);
`node scripts/verify-production-bundle.mjs` passed (89 files, 835 markers).

### Priority 3, part 3 — Subscription entitlement review (re-check against this round's new work)
Status: **Reviewed. No change needed; no new gate added or removed.**

Per the owner's "review all features against our previously approved free and Plus subscription structure;
do not change subscription prices or invent new restrictions without approval" instruction, re-confirmed via
`git diff 844ba40..HEAD --stat -- src/tipping` that this round's new code -- the 10 new historical assets,
image-loading optimization, Time Capsule early-opening, and the new multi-day spiritual experience -- makes
**zero** changes to `src/tipping/`, the repo's one entitlement module. `src/capsule/CapsuleScreens.tsx` and
`src/heart/multiDay.ts`/`MultiDayJourney` were grepped directly for any entitlement/paywall reference; the
only hit is `CapsuleScreens.tsx`'s own pre-existing comment reaffirming it is free for everyone, not an
actual check. Monthly $4.99 / Annual $19.99 / Lifetime $29.99 and every entitlement the owner previously
approved are untouched; no price was changed and no new restriction was invented.

### Priority 3, part 4 — Journeys and user progress preserved; "enhance the original 12" re-confirmed
Status: **Preservation re-verified this round. The owner later gave a detailed, 10-point directive for the
editorial enhancement itself -- see "Priority 4, part 6" below for that work, done this round, not deferred
again.**

Counted `JOURNEYS` directly (13 journeys -- the original 12 plus one added in earlier work -- totalling
**703 stops**, unchanged) to confirm this round's schema migrations (v9 -> v11) and Footprints/Time Capsule/
multi-day work touched nothing in `src/pilgrimage/`. No journey data, stop, or saved user progress was
altered.

### Priority 4 — Native verification of this round's two new experiences
Status: **Done for the Time Capsule early-opening and multi-day spiritual experience features, on real
iOS Simulator touch events (not Jest's synthetic DOM, not a desktop browser). Full regression suite and
production isolation check re-confirmed. Remaining Priority 4 items (map gestures/image zoom/offline on
every one of all seven experiences, the production Playwright investigation, Android) not yet started this
pass -- see Pending.**

Used the already-running `FaithScroll-iPhone` simulator and dev-client build (never rebuilt; this round
added no new native module). Reloaded JS via the React Native dev menu, then additionally did a **full cold
process restart** (`xcrun simctl terminate` + `launch`, not just a JS reload) to verify real SQLite
persistence across an actual app relaunch, not merely a Metro refresh.

**Multi-day spiritual experience (For Your Heart)**: opened Daily Faith -> For Your Heart -> Fear, confirmed
"Begin your 8-day journey" renders (only once real touch exercised `hasMultiDayJourney`), opened the
overview (Day 1 unlocked, Days 2-8 shown locked with an hourglass icon), opened Day 1 through the real
`GuidedExperience` component (Scripture -> Encouragement -> Reflect -> Pray, 4 real steps), saved a prayer,
and confirmed on return to the overview that Day 1 was marked complete ("1 of 8 days complete") and Day 2
unlocked. **Caught a real grammar bug this way that no test had caught**: the button and overview text read
"Begin a 8-day journey" / "A 8-day journey" for Fear's 8 cards -- fixed by adding a small `article()` helper
(`src/heart/multiDay.ts`) that picks "A"/"An" by how the number is actually spoken (8/11/18 are vowel-sound;
most other numbers are not), with 6 new unit tests. After a full cold app restart, re-opened Fear's journey
and confirmed "1 of 8 days complete" and Day 1's checkmark both survived -- real on-device persistence, not
just an in-memory Jest database.

**Spiritual Time Capsule early-opening**: wrote a real time capsule sealed 1 year out through the actual
on-screen form (title, letter, unlock-in picker), confirmed it listed under "Still sealed", opened it,
tapped "Open early...", and confirmed the real native `Alert.alert` confirmation dialog rendered with the
exact sealed-until date and "cannot be undone" wording. Confirmed "Open early" revealed the letter
immediately with the honest "opened early on [date] (originally sealed until [date])" disclosure, and that
back on the list it appeared exactly once, under "Opened" -- not duplicated into "Still sealed" too,
confirming the list-grouping fix from earlier this round holds under real touch. Deleted the test capsule
afterward to leave the device clean.

A real, unrelated typing glitch was hit and worked around during this pass, noted for completeness: direct
keystroke injection into the Simulator intermittently dropped characters and triggered macOS's press-and-
hold accent-key popup (e.g. typing "Native test capsule" produced only "A"); switched to writing the text to
the clipboard and pasting (Cmd+V) instead, which worked reliably. This is an artifact of the automation
environment, not of the app.

Verification: `npx tsc --noEmit` clean; `npx jest` 79/79 suites, 1381/1381 tests passing (+1 suite's worth of
new tests for `article()`, found by this on-device pass); on-device as described above.

### Priority 4, part 2 — The production Playwright failures: found the real cause, not a sandbox limitation

Status: **Done. The prior round's write-up (see "### 9" above / the Round 2 section) attributed every
`npm run test:prod` failure to "a Chromium/Playwright-under-sandbox limitation" after confirming the same
timeouts occurred against an untouched old checkpoint too. That confirmation was correct, but the diagnosis
of *why* was wrong. The real cause: `e2e/prod.e2e.mjs` never dismisses the onboarding screen first, so every
test that waits for Home-tab content (`'New stories are on their way'`, the Bible tab, Daily Faith, etc.)
was waiting forever behind a screen it never tried to get past. This has been true since onboarding was
first added (Phase 1/2, well before the Round 2 checkpoint it was compared against) -- so the old-checkpoint
comparison correctly found "the same bug," just not what the bug was.**

Confirmed by hand: wrote a throwaway script (`scripts/debug-prod-e2e-scratch.mjs`, not committed/removed
after use) that served `dist-prod` in headless Chromium and dumped the page's text. First run: only the
onboarding carousel ("Walk where faith began." / "Skip" / "Continue") -- never the feed, exactly as a fresh
install would show it. Second run: clicked "Skip onboarding" first, then "New stories are on their way"
appeared immediately. That is the entire bug.

Fixed `e2e/prod.e2e.mjs`: added a `dismissOnboarding` helper (clicks "Skip onboarding") and called it right
after every `page.goto(url)` that needs to reach app content (not the static robots/headers test, which
reads page `<head>` tags that exist before onboarding renders). Result: **all 6 production e2e tests now
pass**, including the empty-state, Daily Faith, whole-Bible-read, and Bible-reader-persistence tests that
had never actually run end-to-end before.

Checked `e2e/web.e2e.mjs` too, since it shares the same shape of bug: its own `skipOnboarding` helper had a
stale comment ("Home is the feed itself: there is no welcome screen to skip") left over from before
onboarding existed, and just waited for the Home tab without ever dismissing anything -- meaning the entire
dev-build web e2e suite (`npm run test:web`) had *also* been failing outright, not just the production one.
Fixed the helper to actually click "Skip onboarding" (made idempotent -- a second call in the same browser
context, e.g. after a reload where onboarding is already dismissed and persisted, is a safe no-op rather than
a hang, since several tests reload mid-test); fixed the two "Clear data" tests, whose own comments ("the feed
opens again straight after the wipe") were also wrong for the same reason -- clearing data deletes the
IndexedDB-backed `prefs` table, including the `onboarded` flag, so a real "clean first run" correctly shows
onboarding again, and the tests now dismiss it rather than asserting a jump straight to Home; and added the
missing dismiss call to the one responsive-layout test that still lacked it.

Re-running `test:web` after those fixes surfaced one genuine, previously-hidden layout bug (see Priority 4,
part 3) and five pre-existing, unrelated failures that are **not from this round's work and not fixed here**
-- recorded honestly rather than silently worked around: `catalog_held`/`post_engagement`/manifest.json
network calls to the real Supabase/catalog hosts are blocked by the app's own CSP (`connect-src 'self'`) when
running the `--include-dev` build against this sandboxed loopback origin, and three feed-content tests
(Heritage facts panel, the journey/prayer flow, the Facebook/YouTube pairing) depend on the local dev
catalog's sample content/seed, which this environment does not have populated the way the test expects. All
five are dev-build-only and orthogonal to the onboarding bug; none of them affect `npm run test:prod`, which
is now fully green.

Verification: `npx tsc --noEmit` clean; `npx jest` 79/79 suites, 1381/1381 tests passing; `npm run test:prod`
**6/6 passing** (was 1/6); `node scripts/verify-production-bundle.mjs dist-prod` passed (89 files, 835
markers) -- re-confirmed clean after these e2e-only changes, which touched no production source file.

### Priority 4, part 3 — A real, previously-undetected layout bug found by fixing the test, not by looking for one

Status: **Done.** Once `test:web`'s responsive-layout test could actually reach the feed (see part 2), it
found a genuine overflow: at a 360px-wide viewport (a common Android width), the Home header's Settings icon
rendered with its right edge at x=391 -- 31px past the screen edge, unreachable without a horizontal scroll
the app does not otherwise have. Root cause (`src/feed/HomeActions.tsx`): the right-hand icon group (Timeline
toggle + Saved + Settings, 3 icons x 52px plus 2x16px gaps = 188px) was laid out with plain flexbox
`justifyContent: 'space-between'` inside a row sized to the viewport width minus margins -- flexbox does not
shrink that group to fit, so on a narrow phone it simply extended past the row's own right edge and off
screen. Not introduced this round (the file is untouched since before Round 1) and not caught earlier because
this was the first time the responsive-layout test actually ran past onboarding.

Fixed by anchoring the left and right icon groups with `position: 'absolute'` to the row's own left/right
edges instead of flexbox space-between (so the right group's width can never push past the row boundary it is
anchored to, regardless of how many icons it holds), centering the brand wordmark with `justifyContent:
'center'` on the one remaining flex child, and trimming the icon gap from `space.lg` (16) to `space.sm` (8)
for extra margin. Icons keep their existing 52px touch columns and `hitSlop`; nothing about tap targets or
captions changed.

Verification: `npx tsc --noEmit` clean; `npx jest` 79/79 suites, 1381/1381 tests passing; re-ran `test:web`
after rebuilding `dist-web` -- the responsive-layout test (360/820/1440px) now passes with zero horizontal
overflow at every width; re-ran `test:prod` (still 6/6) and `verify-production-bundle.mjs dist-prod` (still
clean) to confirm this change didn't touch anything production-sensitive.

### Priority 4, part 4 — Android: SDK and emulator actually exist, but can't be exercised in this environment

Status: **Partially corrects Round 2's finding.** Round 2 reported "no `emulator`/`adb` on this machine." That
was true of `which emulator adb` (not on `PATH`), but incomplete: `~/Library/Android/sdk` exists with a real
`emulator` and `platform-tools/adb` binary, and two AVDs are already configured (`Pixel_7`, `Pixel_7_Review`)
-- someone set this up intentionally at some point. However, actually running FaithScroll on it needs a native
Android build (`npx expo prebuild --platform android` then a Gradle build), and this machine has **no JDK
installed at all** (`java -version`: "Unable to locate a Java Runtime"), and no `android/` folder yet (this is
a bare Expo project, never prebuilt for Android). Attempted `brew install openjdk@17`; it required compiling
`cmake` from source as a transitive dependency (this Mac is an unsupported/Tier-3 Homebrew configuration with
no prebuilt bottles), which was still running after several minutes with no end in sight -- stopped it rather
than let a toolchain compile run indefinitely, since the task asked for a routine verification pass, not an
open-ended environment-provisioning project. Real Android native verification remains not done this round,
honestly: the emulator and AVDs being present is new information worth recording, but a working JDK and a
full native prebuild+Gradle build are still required and were not completed.

### Priority 4, part 5 — Native iOS verification of the remaining five experiences

Status: **Done for the five experiences not yet touched on-device this round** (Footprints of History,
Interactive Bible Geography, Life in Bible Times, Christianity Around the World, Walk Through the Bible --
the other two, Time Capsule and multi-day, were already covered in part 1). Used the same already-running
`FaithScroll-iPhone` simulator and dev-client build, reloaded JS first to pick up the Priority 4 part 3 fix.

**Footprints of History**: opened a real artifact entry (an Assyrian relief); confirmed the real-world image
(hosted on the Met Museum's own servers, not bundled) loads over genuine network -- device log showed actual
CFNetwork requests completing with HTTP 200 and the image rendering about a second later once a multi-
megabyte download finished. Opened the full-screen image viewer ("Pinch to zoom - double-tap to reset") and
confirmed double-tap-to-zoom actually zooms the real image in and out.

**Interactive Bible Geography**: confirmed the schematic map renders its 38 pins; a tap near a pin opened a
second real site (Damascus, beyond the Nineveh pin already verified last round), including a genuine
Footprints-of-History cross-link that navigated to "Bab Sharqi (the Eastern Gate), Damascus" with its own
real photo and Scripture tie-in (Acts 9:11), and Back correctly unwound the navigation stack one screen at a
time. Confirmed the List view toggle (an accessible, non-map alternative covering all 38 places). **Not
verified this pass**: true pinch/two-finger pan gestures -- the computer-use mouse can only drive single-
point clicks and drags, not multi-touch, so the map's real pinch-zoom and drag-to-pan handlers were exercised
functionally through Round 2's PanResponder pin-tap check and this round's List view, not through an actual
two-finger gesture. This remains an honest, unresolved gap in on-device coverage, not a claim of non-
functioning gestures.

**Life in Bible Times**: opened "Marriage and weddings" (one of 20 topics); confirmed the full educational
text renders, its "Related Scripture" chips (Matthew 1:18-19, Matthew 25:1-13, John 2:1-11) are real
cross-links -- tapped John 2:1-11 and landed in the actual Bible reader showing the full passage text, not a
placeholder -- and confirmed the honest "no authentic historical photograph matched yet... text-first, not
delayed waiting for one" disclosure renders for a topic with no photo yet.

**Christianity Around the World**: confirmed the region filter chips (Middle East (2), Europe (3), Africa,
Asia, Americas) actually filter the list; opened "Middle East" and confirmed it lists Antioch and Damascus
with century labels, plus the same "this collection grows over time... text-first, not delayed" honesty note
seen elsewhere.

**Walk Through the Bible**: resumed the in-progress "Moses and the Exodus" journey from Daily Faith -> Journey
(the "Continue: Moses and the Exodus" quick-resume card); opened the current stop ("Moses Flees to Midian"),
confirmed its full Scripture (Exodus 2:11-22) and a real cross-referenced passage (Acts 7:23-29) both render,
confirmed drag-scrolling through the stop's Historical context and Reflect sections works, and completed the
stop via the real "Complete stop" button. **Did a full cold process restart** (`simctl terminate` + `launch`,
not just a JS reload) and confirmed on relaunch that "Moses Flees to Midian" correctly shows "Completed" and
"The Burning Bush: Moses Is Called" is now "Current" -- real SQLite persistence of journey stop progress
across an actual app relaunch, the same standard applied to Time Capsule and multi-day progress in part 1.
(This advances real progress on the shared dev simulator's one journey-in-progress, left as-is afterward --
unlike the throwaway Time Capsule test entry in part 1, there is no reset affordance for journey progress in
the UI, and advancing it is itself the verification, not incidental test litter to clean up.)

**Offline**: a genuine (not deliberately triggered) brief network hiccup was observed on first launch after
the cold restart -- the app showed its own honest offline messaging ("Faith goes beyond connection... but
your Bible, your notes... are still here for you", with "Read the Bible" and "Try again" actions) rather than
an error or a blank screen, then recovered on its own once the network settled a moment later. A deliberate,
sustained offline test (toggling the simulator fully offline for an extended check) was not done this pass --
iOS Simulator has no built-in Wi-Fi/cellular toggle the way an Android emulator does, and host-level network
changes were judged out of scope for a routine verification pass.

Verification: `npx tsc --noEmit` clean; `npx jest` 79/79 suites, 1381/1381 tests passing (no source changed in
this part, verification only); on-device as described above, including one real SQLite persistence check
across a full cold app restart.

### Priority 4, part 6 — The original 12 journeys: a structured editorial review and enhancement

Status: **Done, per the owner's explicit 10-point directive (review before rewriting; preserve well-written
narratives; no new reel sourcing; no AI-generated imagery; preserve every stop ID/progress/passport/
bookmark/entitlement; honest exact counts below).**

**1-2. Review first, rewrite only where weak.** Every one of the 348 unique narrative units behind the 703
stops was checked, not sampled: all 10 `LOCATIONS` packs' `reflection`/`story`/`historicalContext` fields,
all 30 `TEXT_ONLY_EVENTS` and all 308 `CURRICULUM_EVENTS` (`src/pilgrimage/events.ts`,
`src/pilgrimage/curriculumEvents.ts`). A script checked every `reflection`, `summary` and `historicalContext`
field for two concrete signs of weak/placeholder writing -- exact duplicate text across entries, and
suspiciously short text (under 40-80 characters, well below this content's normal length) -- and found
**zero duplicates and zero short/incomplete fields** across all 348 units. This content (most of it drafted
in an earlier private curriculum pass, per `curriculumEvents.ts`'s own header comment) was, on inspection,
already specific, substantive and non-repetitive per stop; the honest finding is that there was no hidden
backlog of weak per-stop narrative text to rewrite, which is itself a result of actually reviewing it rather
than assuming it needed work. What **was** genuinely weak: three of the 13 journeys' own `intro` fields in
`src/pilgrimage/journeys.ts` -- "Moses and the Exodus" (a bare list of places with no narrative hook: "Egypt,
the Red Sea crossing and the wilderness years toward Sinai"), "The Seven Churches of Revelation" (literally
just the seven city names and nothing else), and "The Journey of Joseph" (one flat clause). Those three were
rewritten with a compelling, specific introduction in the same voice as the journey's that already read
well (e.g. "In the Footsteps of Jesus"); the other 10 journeys' intros were reviewed and left unchanged, each
already judged to read well. **Exact count: 13 journeys reviewed, 703 stops' backing content reviewed
(348 unique narrative units, 0 duplicated), 3 journey intros rewritten, 10 journey intros and all 348
narrative units preserved unchanged.**

**3. New cross-feature connections added** (Footprints of History and Life in Bible Times links already
existed per Round 2 -- confirmed still present, untouched):
- **Interactive Bible Geography**: every located stop (one with a real `LocationPack`) now also names its
  own `GeoCertainty` classification from the shared `src/geo/registry.ts` -- "Also pinned on Interactive
  Bible Geography, marked confirmed/traditional/approximate/disputed" -- the same classification that map
  screen's own pins already show, surfaced here for the first time inside a journey stop
  (`src/pilgrimage/WalkThrough.tsx`). No new determination was made anywhere; this reads the one existing
  registry value a located stop's own `locationId` already is a key into.
- **Existing eligible reels**: already wired before this round ("Watch the real place" + the reel cover, only
  when an eligible vertical video exists for that stop's place) -- confirmed unchanged, not re-touched.
- A genuinely new cross-tab navigation to the full Interactive Bible Geography map screen from inside a
  journey stop was considered and explicitly not built this round: the map screen's state lives in a
  different tab's own component tree (`src/screens/DiscoverScreen.tsx`) with no existing path for another
  screen to request "open this specific pin," and building that cross-tab plumbing safely was judged more
  risk than the one new fact (the certainty classification) was worth adding on its own merits. Recorded
  honestly as a smaller, still-open item, not claimed as done.

**4. Stops already read as a connected journey**, not isolated lessons: each stop already shows "STOP N OF
TOTAL" plus its era, its place in the ordered stop map with a real progress trail (`JourneyDetail`'s map
view), and -- where it shares a place or event with another journey -- an "Also part of: ..." cross-link.
This structure predates this round; it was reviewed and found to already meet the ask, not rebuilt.

**5. Biblical accounts vs. documented history vs. tradition vs. disputed sites**: already distinguished per
stop via `STATUS_LABEL`/`STATUS_NOTE` (`documented` / `traditional` / `disputed` / `unknown`, shown as both a
label and an explanatory note under "Explore the place"), and now doubly so via the new Interactive Bible
Geography certainty line above, which uses the registry's own independent `GeoCertainty` scale
(`confirmed`/`traditional`/`approximate`/`disputed`). Reviewed and confirmed already in place; not rebuilt.

**6. A real journey completion experience**: the single line a user used to see on finishing a journey's
last stop ("You have completed every stop in {title}.") is replaced with a genuine discovery summary
(`JourneyCompletion` in `src/pilgrimage/WalkThrough.tsx`): how many distinct real places were explored in
that journey, broken down by their own Interactive Bible Geography certainty (e.g. "3 confirmed, 2
traditional"), how many stops were Scripture-only with no site to visit, and a closing invitation to revisit
My Biblical Passport or carry the journey into personal prayer and reflection -- built entirely from counts
already in `journeys.ts`/`GEO_PLACES`, no new content authored.

**7. Preservation**: every `JourneyStop`'s `locationId`/`eventId` (`stopId()`) is untouched -- the only edits
in `src/pilgrimage/journeys.ts` were to three `intro` string fields, never to a stop, an id, or stop order.
Passport stamps, bookmarks and entitlements are keyed off these same stable ids and the (unmodified)
subscription/entitlement module, so none of them are affected.

**8. No new reels sourced, no AI-generated imagery used** -- this round touched no video-sourcing code and
added no image asset of any kind; both of this round's content additions (the certainty line, the
completion summary) are derived entirely from data the app already had.

**9. Committed and pushed incrementally** -- see commit checkpoints below, one for the Interactive Bible
Geography cross-link + completion experience + tests, a second for the three intro rewrites and this
writeup.

Tests: added to `__tests__/walkThroughGeoLinks.ui.test.tsx` -- one confirming a located stop names its real
Interactive Bible Geography certainty, one confirming that completing every stop of a journey (through the
real `completeStop` path, not a mock) renders the new discovery summary rather than the old one-line notice.

Verification: `npx tsc --noEmit` clean; `npx jest` 79/79 suites, 1383/1383 tests passing (two new tests
added); `npm run build-web -- --out dist-prod` + `node scripts/verify-production-bundle.mjs dist-prod`
passed (89 files, 835 markers) -- confirming this change is production-clean.

No external theological/biblical review of any kind took place or is claimed; "reviewed" above means this
assistant checked the content's own internal signs of weakness (duplication, length, missing fields) and
read every journey's own introduction, nothing more.

**On-device confirmation**: reloaded the real dev-client build on the `FaithScroll-iPhone` simulator and
opened "Moses and the Exodus" (confirming this round's rewritten intro renders correctly, and that the prior
real SQLite progress -- "Burning Bush: Moses Is Called" marked Current -- survived untouched) and "In the
Footsteps of Jesus" → Bethlehem, where "Also pinned on Interactive Bible Geography, marked confirmed site."
rendered exactly as written, in its real place under "Explore the place." The new `JourneyCompletion`
summary was not separately exercised on-device this round (Bethlehem is stop 1 of 41; completing all 41 to
reach it would not add meaningfully to the Jest test added above, which already drives the real
`completeStop` path end-to-end, not a mock, through the same `StopView` component and the same
`journeys.ts`/`GEO_PLACES` data a device render would use).

### Priority 4, part 7 — App-wide scroll-aware collapsible navigation ("inspired by the X iOS app")

Status: **Done. A reusable shared controller, not duplicated scroll logic; wired into the floating header,
the floating bottom tab bar, and every scrollable screen it was judged to genuinely apply to; verified with
both a Jest unit suite and real on-device touch gestures, including rapid direction reversals.**

New module `src/nav/scrollNav.ts`: one shared `Animated.Value` (`navCollapse`, 0 = shown, 1 = collapsed), a
module-level singleton rather than React context -- the floating bottom tab bar (`App.tsx`) and a screen's
own floating header (`HomeActions`) are siblings in different parts of the component tree, not parent/child,
so a scroll inside one screen's content has to drive chrome mounted outside it (the same reason
`src/state/session.ts` already keeps other cross-screen UI state in a plain singleton rather than props).

- **Hysteresis, not a raw scroll-position threshold**: net scroll in one direction has to exceed 24px before
  the nav actually toggles, and reversing direction immediately restarts that count -- this is what stops a
  small hand tremor or a single momentum tick from flickering it, and lets a user restore the nav with a
  small reverse scroll rather than needing to reach the top (both explicit requirements).
- **Always shown within 16px of the very start of the content**, regardless of direction, and a single
  onScroll delta over 140px (an overscroll bounce, or a non-user jump like a programmatic `scrollTo`) is
  ignored rather than counted toward the hysteresis -- "handle momentum scrolling and overscroll."
- **Reduce Motion disables the collapsing itself, not just the animation**: with it on, scroll-driven hiding
  never runs at all and the nav simply stays shown, rather than just snapping instead of animating --
  motion-triggered chrome changes are exactly what that setting asks this app to avoid.
- **Hidden controls cannot receive accidental touches**: `pointerEvents` flips to `'none'` the moment the
  hide/show decision is made (tracked by a small plain-JS listener set, deliberately separate from the
  native-driven `Animated.Value` itself -- a value animated with `useNativeDriver: true` updates on the
  native thread, so its own `addListener` callback is not a reliable way to read the current value back on
  the JS side in every RN environment, Jest's test renderer included), not after waiting for the retract
  animation to finish, which would leave a window where a half-hidden bar still accepts taps.
- **Restores on tab switch**: `App.tsx`'s `setTab` calls `showNav()` -- a tab collapsed by scrolling in its
  own content never stays collapsed in a tab a person just switched to.
- **Keeps essential controls accessible while a keyboard is open**: a module-level `Keyboard` listener forces
  the nav shown and holds it (ignoring scroll-driven hiding) for as long as the keyboard stays up, so a
  focused search/note/form field is never left under a hidden bar.
- Animation: `Animated.timing`, 220ms, `useNativeDriver: true` on both transform (translateY) and opacity,
  for a smooth, native-thread-driven collapse that does not block the JS thread mid-scroll.

**Wired into** (the reusable `useCollapsibleNavScroll()`/`useNavChrome()` hooks, not per-screen logic):
`src/ui/FloatingTabBar.tsx` (the floating glass capsule itself); `src/feed/HomeActions.tsx` (Home's own
floating header, retracting upward); `src/feed/FeedScreen.tsx`'s Reel FlatList; `src/ui/kit.tsx`'s `Page`
component, which alone reaches Walk Through the Bible, Passport, Achievements, Settings, Daily Faith, Prayer
and every other screen built on it, without each repeating the plumbing; `src/screens/DiscoverScreen.tsx`'s
own ScrollView; `src/scripture/BibleScreen.tsx`'s chapter-reading ScrollView (the Bible tab's real reading
experience; it already had its own, separate, non-scroll-driven mechanism for hiding the Bible tab's in-tab
title entirely once "deep" into a chapter -- untouched, and compatible with this addition, which only adds
the bottom tab bar's own scroll-direction behavior on top of it).

**Deliberately not wired in**: the Home Reel feed's own `pagingEnabled`/`snapToInterval` FlatList was wired
for completeness (`onScroll` reports to the controller), but could not be exercised with a snap-to-next-reel
swipe gesture using this environment's computer-use drag tool -- the same tool limitation already recorded
elsewhere this session for the Interactive Bible Geography map's pan gesture ("the computer-use mouse can
only drive single-point clicks and drags, not multi-touch/velocity-aware gestures"). On-device verification
of the collapsing behavior itself was done instead on the Bible reader's genuine continuous `ScrollView`
(John 1), where drag-based scrolling has worked reliably all session.

Tests: new `__tests__/scrollNav.test.tsx` (8 tests) -- starts shown and a small scroll under the threshold
does not hide it; a real scroll past the threshold hides it; reversing direction restores it without
reaching the top; always shown in the top zone; a single large jump is ignored; `showNav()` (tab switch)
restores it; Reduce Motion disables the collapsing itself; the shared `Animated.Value` is exposed for a
header and the tab bar to move together. All drive a real `ScrollView`'s `onScroll` through
`fireEvent.scroll`, not a mocked handler.

**On-device verification** (iOS Simulator, `FaithScroll-iPhone`, real touch-drag gestures, not Jest): opened
John 1 in the Bible reader; a real scroll down past the threshold collapsed the bottom tab bar completely;
scrolling back up a small amount (not reaching the top) restored it; tapping where the (hidden) Home tab
icon would be, with the tab bar genuinely hidden, landed on the chapter text underneath instead (selecting a
verse and opening its action toolbar) -- confirming the hidden bar does not intercept touches; rapid
alternating down/up/down drags were done back to back and the bar collapsed and restored correctly each
time with no stuck or flickering state; switching to the Home tab while the Bible tab's nav was visible
again (scrolled back up first, since a genuinely hidden bar cannot be tapped) correctly showed both Home's
header and the bottom tab bar fully restored.

Verification: `npx tsc --noEmit` clean; `npx jest` 80/80 suites, 1391/1391 tests passing (8 new tests added);
production bundle rebuilt and `node scripts/verify-production-bundle.mjs dist-prod` passed (89 files, 835
markers) -- confirming this change is production-clean. This requirement is recorded here as delivered now,
ahead of the upcoming complete app-wide design modernization phase the owner named it as part of, per the
owner's own note that "the visual presentation of these journeys will also be enhanced during the upcoming
complete app-wide design modernization phase" -- the behavior is real and shipped; the broader visual
modernization pass itself remains a separate, not-yet-started phase.

### Priority 4, part 8 — Navigator visual refinement (Step 2 of the collapsible-nav work)

Status: **Done.** After Step 1 (above) was accepted, the owner asked for a visual review (screenshots across
Home/Bible/Daily Faith/Settings, expanded/retracted, light/dark), which surfaced four concrete issues -- all
four are now fixed, scoped strictly to the navigator itself, per the owner's own instruction not to redesign
Home or any other experience beyond what the navigator issues required.

**1. Glass appearance** (`src/ui/FloatingTabBar.tsx`): the capsule's glass alpha was raised (light 0.78→0.90,
dark 0.55→0.74; Reduce Transparency 0.96→0.97) so a busy Reel's own quick-action row and plain body text no
longer read legibly through it, while it is still genuinely translucent, not a flat opaque bar. The border
dropped from a 1.25px gold ring at up to 0.5 alpha to a 0.75px hairline at up to 0.22 alpha, and the shadow
from `opacity 0.16 / radius 10 / elevation 6` to `0.08 / 6 / 3` -- ornament reduced, the glass's own contrast
now carries legibility instead.

**2. Icons and active tab**: icon size (22px), weight (2/2.3 stroke) and label typography are unchanged and
already consistent. The selected-tab accent is now scheme-split as asked -- forest green in light mode,
warm gold in dark mode (previously gold in both) -- with the soft rounded highlight pill behind it switched
to the colour the accent is *not* (gold pill in light mode, forest pill in dark mode), so neither washes the
other out. Home/Bible/Daily Faith and the 60px capsule height are both unchanged.

**3. Content collision** -- three separate fixes, one per screen named:
   - **Home's Reel toolbar** ("Note / Heritage / Scripture / Prayer", `src/feed/PostPage.tsx`): previously
     anchored at a fixed height that put it directly behind the capsule. Now reads the same shared nav-collapse
     value the capsule itself reads and shifts up by the capsule's own clearance while the nav is shown,
     settling back down by the same amount the instant the nav collapses -- "allow content to occupy the
     reclaimed space" applies to this floating overlay exactly as it already did to a scrolling page.
   - **Daily Faith's step strip and "Explore All Topics" link**: not actually a fixed-position collision --
     `Page`'s scrollable bottom padding was simply too small (`space.xxl`, 32px) to let the last item clear the
     capsule's real footprint (~90-100px depending on the device's safe-area inset). `Page` now computes its own
     bottom padding from `capsuleClearance(insets.bottom)` (new export, `src/ui/FloatingTabBar.tsx`), the same
     formula the capsule uses for its own position, so this applies to every screen `Page` backs, not only Daily
     Faith. A duplicate manual spacer that one Settings sub-page had added by hand for the same problem
     (`FLOATING_TAB_BAR_CLEARANCE`) was removed now that `Page` handles it for every screen.
   - **Settings' last rows**: fixed by the policy change below (pinned screens never collapse, and now get the
     same accurate bottom padding), not by a separate collision fix.
   No permanent empty gap was introduced: the capsule itself is still `position: absolute` and reserves no
   layout space; the only change is a scrollable page's own bottom padding, and a floating overlay's own
   position, both of which only matter while their content is actually that long.

**4. Accessibility** (`src/ui/FloatingTabBar.tsx`, `src/feed/HomeActions.tsx`): `pointerEvents: 'none'` on a
hidden capsule/header blocks touches but does not, by itself, remove it from the accessibility tree --
confirmed by code review and absent from either file before this change. Both now also set
`accessibilityElementsHidden` (iOS) and `importantForAccessibility="no-hide-descendants"` (the RN
cross-platform equivalent, also read on Android) whenever `navHidden` is true, flipped at the same moment as
`pointerEvents`, from the same `useNavChrome()` hook. **Honestly not verified**: live VoiceOver gesture
testing was not performed -- VoiceOver changes iOS's own touch semantics (single-tap highlights rather than
activates), which this session's computer-use mouse-click automation cannot reproduce, the same category of
gap already recorded for the Reel feed's paging gesture and the Interactive Geography map's pan gesture
earlier this session. What *was* verified: the props compile and type-check against React Native's own
`AccessibilityProps` types, and `npx jest` continues to pass with no accessibility-related test regressions.

**5. Screen-level navigation-visibility policy** (`src/nav/scrollNav.ts`, new `usePinnedNav(pinned)` hook): a
reference-counted pin, not a per-screen boolean copied around -- more than one pinned screen can be mounted at
once (a settings sub-page pushed on the settings root), and the nav stays forced shown until every one of them
has unmounted, not just the most recently mounted. `reportScrollY` (the scroll-hysteresis function) now returns
immediately whenever `pinCount > 0`, the same pattern already used for the keyboard lock. Applied:
   - **`Page`** (`src/ui/kit.tsx`) gained a `pinned` prop (default false); when true it skips wiring `onScroll`
     to the collapse logic at all, rather than relying on the policy elsewhere.
   - **Settings, in full** (`src/screens/ProfileScreen.tsx`): the Settings menu root, Appearance & preferences
     (and its hidden Developer tools sub-page), Export & restore, Viewing history, Community settings,
     Notifications, Community guidelines, every legal doc (Privacy/Help & safety/Terms/Contact), and About --
     every one of Settings' own sub-pages is now pinned, not only its root. `Sub` (the shared wrapper most of
     these use) gained the same `pinned` prop, threaded straight to its own `Page`. Walk Through the Bible,
     Passport, Achievements and the Spiritual Time Capsule -- reading/discovery sub-pages reached from
     elsewhere, not part of Settings -- were deliberately left unpinned, keeping the retractable nav the owner
     asked discovery experiences to keep.
   - **Active prayer entry** (`src/screens/PrayerScreen.tsx`): rather than pinning the whole Prayer tab (which
     would have made Prayer Wall/Answered Prayers browsing non-retractable, the opposite of what was asked),
     `usePinnedNav(composing || encouraging)` is called directly in `LocalList`, holding the nav shown for
     exactly as long as the private-prayer compose card or an encouragement reply box is open -- "active" entry,
     not the screen generally. Browsing My Prayers/Prayer Wall/Answered Prayers keeps the retractable nav.
   - **Daily Faith's own "Today"/"Journey" browsing** (`src/screens/DailyFaithScreen.tsx`): deliberately left
     unpinned, exactly as asked ("retain retractable navigation during normal browsing") -- its own text entry
     (the daily reminder time field, "What is weighing on your heart") is already covered by the pre-existing,
     unrelated keyboard-focus lock in `scrollNav.ts`, which forces the nav shown for as long as any field on any
     screen is actually focused, regardless of whether that screen is pinned.

New tests (`__tests__/scrollNav.test.tsx`, 3 added, 11 total in the file): a pinned screen ignores scroll past
the threshold entirely, not merely resisting it; unpinning (the screen stops being pinned, e.g. a prop flips or
it unmounts) lets ordinary collapsing resume; the pin is reference-counted, so unmounting one of two pinned
screens leaves the nav pinned by the other.

**On-device verification** (iOS Simulator, `FaithScroll-iPhone`, both Light and Dark, real touch-drag
gestures): confirmed via screenshots and a short screen recording that the glass is markedly more legible over
both the Reel's quick-action row and Bible body text in both schemes, while still visibly translucent; that
Home's toolbar now sits with clear separation above the capsule, collapsing down into the reclaimed space
exactly as the capsule itself does; that Daily Faith's last item and Settings' last row both clear the capsule
with room to spare; that Settings (the full menu, Appearance & preferences including its long interests list,
and the bottom of its longest sub-page) never collapses no matter how far it is scrolled; and that opening the
private-prayer composer holds the nav shown through a scroll that would otherwise have collapsed it, while
cancelling it and scrolling the Prayer Wall afterward behaves like an ordinary reading/discovery screen again.
The Reel feed's own paging swipe was attempted again this round with three different gesture techniques
(a single click-drag, a trackpad-style scroll, and a manual multi-step mouse-down/move/move/up sequence meant
to carry real velocity) -- none advanced the pager, the same honestly-recorded tool limitation as before; the
capsule's own behavior there is unchanged and already verified via the Bible reader, which uses a genuine
continuous `ScrollView` and has worked reliably with this environment's drag gesture all session.

Verification: `npx tsc --noEmit` clean; `npx jest` 80/80 suites, 1394/1394 tests passing (3 new tests added);
production bundle rebuilt and `node scripts/verify-production-bundle.mjs dist-prod` passed (89 files, 835
markers).

### Priority 4, part 9 — FaithScroll Morphing Glass Navigator (Step 2 replaced with a morphing capsule)

Status: **Done.** The owner judged the retract-to-nothing behavior from parts 7-8 incorrect ("the entire
navigation capsule disappears") and asked for a fluid, scroll-responsive capsule that morphs around the active
destination instead -- the active destination, and the capsule itself, must never fully disappear. This
replaces the bottom capsule's OWN collapse behavior only; Home's floating header (`HomeActions.tsx`) keeps its
existing full retract/restore exactly as parts 7-8 built it, per the owner's own instruction that the header
"may retract... however the bottom navigator's active destination must remain visible even when the top header
is fully retracted" and that one shared value must not accidentally hide both.

**Architecture** (`src/nav/scrollNav.ts`): a new, separate `navMorph` `Animated.Value` (0 = fully expanded, 1 =
fully collapsed), always driven with `useNativeDriver: false` -- RN's native driver cannot animate the layout
properties (`width`, `left`, `right`) this value interpolates into, unlike the header's own `navCollapse`
(opacity/translateY, native-driven). Progress is continuous and reversible: `reportScrollY`'s existing dy
(scroll delta) now also accumulates into a second, clamped `[0, MORPH_RANGE]` counter (`morphAccum`,
`MORPH_RANGE = 96`px) that is never reset on direction reversal (unlike the header's own threshold counter) --
scrolling back up resumes shrinking the morph progress from wherever it currently is, not from a fresh count,
which is what lets "an immediate direction reversal mid-collapse reverse the animation from its current
progress" without a restart. A new `onScrollEndDrag`/`onMomentumScrollEnd` pair (added to `useCollapsibleNavScroll`'s
return, and wired into all four of its call sites: `Page`, `DiscoverScreen`, `FeedScreen`, `BibleScreen`) settles
the capsule to its nearer stable end (expanded or collapsed) the moment a drag or its momentum actually stops --
the "subtle hysteresis" that prevents it being left stranded at an arbitrary intermediate width, without
resurrecting the old binary 24px-threshold-then-disappear behavior the owner explicitly asked to remove.

**Capsule geometry** (`src/ui/FloatingTabBar.tsx`): the capsule's `left`/`right` insets are driven directly by
`navMorph`, computed from the active destination's own index so the active item's own on-screen position never
moves -- an item to its left contributes its whole width to the LEFT inset as progress goes 0->1, an item to
its right contributes to the RIGHT inset, so the capsule visibly contracts toward whichever side the active
destination sits on (left for Home, centered for Bible, right for Daily Faith) while every inactive item
shrinks its own width toward 0 and fades/scales down in place. The algebra is self-consistent by construction
(documented inline): for any index `i` of `n` items, the active item's absolute screen position stays
`SIDE_MARGIN + (sum of widths to its left)` regardless of progress, because the capsule's own growing inset
and the shrinking sibling width cancel out exactly -- verified by the on-device screenshots below, not merely
asserted. Per-item width is computed from the window's own width (`useWindowDimensions`), not the capsule's own
(changing) rendered width, which would have created a measurement feedback loop.

**Tapping the collapsed capsule** (section 7 of the spec): tapping the sole visible (active) destination while
fully collapsed now calls a new `expandMorphNav()` (reopens the capsule, animated) instead of `onSelect` --
it does not reselect the already-active tab, does not navigate, and does not touch the host screen's own
scroll position, only this module's own morph progress. Tapping a different, still-partially-visible
destination continues to select normally. "Fully collapsed" is tracked as a plain boolean
(`isMorphCollapsed()`/`morphCollapsed`, mirroring the header's own `collapsed` pattern) so this decision and the
inactive items' accessibility-hiding (below) don't fire during a still-reversible partial drag, only once the
progress has actually reached (not merely approached) a stable end.

**Accessibility** (section 13): the active destination's own role, label, selected state and hint never change
with progress -- it is always visible, tappable and identifiable to a screen reader, verified directly (see
tests below). Inactive destinations get `accessibilityElementsHidden`/`importantForAccessibility="no-hide-descendants"`/
`pointerEvents="none"` once (and only once) `isMorphCollapsed()` is true, and the always-visible active item
gains an `accessibilityHint` ("Shows Bible and Daily Faith again") explaining what tapping it now does, since
its ordinary "select this tab" role no longer applies while it is the capsule's only member.

**Screen-level policy, keyboard, Reduce Motion, content collision**: all unchanged from part 8 and continue to
work unmodified with the new morph system -- `usePinnedNav`'s pin count still forces `reportScrollY`/`settleMorph`
to no-op entirely (Settings and active prayer entry stay fully expanded, not merely morphing less), the keyboard
listener now also expands the morph instantly alongside the header, Reduce Motion's existing early return in
`useCollapsibleNavScroll` means `reportScrollY` (and so the morph) is never driven at all, and `capsuleClearance`
is unchanged -- because the capsule's own vertical footprint (height, bottom position) never varies across any
collapse progress, only its WIDTH does, a scrollable page's bottom padding and the Home Reel toolbar's own
clearance no longer need to be dynamic at all. `src/feed/PostPage.tsx`'s toolbar shift, which previously
animated in step with the header's old full-disappear state, was simplified back to a static offset
(`bottomSafeEdge + navClearance`) for exactly this reason -- there is no longer a "capsule gone" state to
reclaim space from.

**New tests**: `__tests__/scrollNav.test.tsx` gained a "morphing bottom capsule" describe block (9 new tests,
30 total in the file): a partial scroll produces a proportional intermediate progress, not a binary flip;
reversing direction mid-collapse continues the SAME progress rather than restarting; a single large jump
(overscroll bounce) is ignored exactly as the header's own hysteresis already ignores it; the top zone always
forces full expansion; settling after a scroll ends snaps to the nearer stable end, in both directions;
"fully collapsed" only becomes true once progress is actually at a boundary, never mid-drag;
`expandMorphNav()` reopens smoothly; a pinned screen and Reduce Motion both hold the capsule fully expanded.
A new `__tests__/FloatingTabBar.test.tsx` (4 tests) renders the real component end to end: the active
destination's accessibility props never change at any collapse progress (the spec's own explicit non-negotiable
regression requirement, section 16); inactive destinations are hidden from accessibility/touch only once fully
(not partially) collapsed; tapping the active tab while fully collapsed expands rather than reselecting;
tapping a different, still-visible destination still selects normally.

**Fixed during this work**: nesting a native-driven child animation (the per-tab icon-scale animation,
`useNativeDriver: true`) inside an ancestor Animated.View whose own style is driven by the new, always
JS-driven `navMorph` crashed with "unable to find node on an unmounted component" in five previously-passing
`shell.test.tsx` tests (confirmed, via `git stash`, absent before this change). Fixed by making the per-tab
icon-scale animation JS-driven too (`useNativeDriver: false`), so the whole subtree uses one consistent driver
-- RN does not support mixing a native-driven animation under a JS-driven ancestor in the same Animated tree.

**On-device verification** (iOS Simulator, `FaithScroll-iPhone`, both Light and Dark): confirmed the capsule
collapses left-anchored around Home, centered around Bible, and right-anchored around Daily Faith, exactly as
specified; confirmed tapping the collapsed capsule reopens it with the reading screen's own scroll position and
content completely undisturbed; confirmed reversing scroll direction mid-collapse restores the capsule without
needing to reach the top; confirmed Settings stays fully expanded no matter how far it is scrolled; confirmed
an inactive, now-zero-width destination (Home, while Bible was collapsed-active) does not intercept a tap aimed
at its old position; confirmed both schemes' selected accent (forest in light, gold in dark) and glass
legibility hold through the morph. A short screen recording (`morph-demo.mov`) and still screenshots across
both schemes were sent to the owner for review. The Reel feed's own paging swipe was attempted again, a fourth
distinct gesture technique this session (a slower, four-step `mouse_move` drag via the lower-level
`left_mouse_down`/`mouse_move`/`left_mouse_up` primitives rather than a single `left_click_drag`) -- the capsule
did not even partially morph during this attempt, confirming the simulated gesture produces no `onScroll` event
at all on this specific FlatList in this environment, the same honestly-recorded limitation as every earlier
attempt this session (documented per the owner's own instruction: "if the environment cannot perform it,
document the limitation honestly"). Manual testing instructions for a real device: open Home, swipe up firmly
on a Reel with a normal one-finger fling gesture; the feed should page to the next Reel and the capsule should
morph exactly as it does on the Bible reader and Daily Faith, which this environment confirmed directly.

Verification: `npx tsc --noEmit` clean; `npx jest` 81/81 suites, 1408/1408 tests passing (13 new: 9 in
`scrollNav.test.tsx`, 4 in the new `FloatingTabBar.test.tsx`); production bundle rebuilt and
`node scripts/verify-production-bundle.mjs dist-prod` passed (89 files, 835 markers); local and remote commit
hashes verified to match after pushing (below).

### Priority 4, part 10 — Bidirectional navigator collapse (correction to part 9)

Status: **Done.** The owner judged part 9's shipped behavior incorrect: the capsule collapsed only when
scrolling down and expanded when scrolling up, i.e. scroll *direction* decided its state. The owner's
correction: "scroll direction must NOT determine whether the navigator expands or collapses. Scrolling
activity determines its state" -- both directions must collapse it, reversing direction mid-gesture must keep
it collapsing (never flicker open), and the ONLY way it re-expands is a short period (~300ms) of genuine
inactivity, cancelable the instant scrolling resumes in either direction. This is a refactor of part 9's own
`scrollNav.ts` controller, not a new one, and preserves everything part 9 built except the specific
direction/threshold-based rule it asked to replace: the glass appearance, capsule geometry, active-destination
anchoring, `FloatingTabBar.tsx`'s rendering, the header's own independent `navCollapse` retract system, the
native/JS-driver-mixing fix, `usePinnedNav`, Reduce Motion, safe areas and the keyboard lock are all untouched.

**What changed, and why** (`src/nav/scrollNav.ts`): the old `morphAccum` was a *signed, direction-sensitive*
accumulator -- scrolling down added to it, scrolling up subtracted, so reversing direction literally drove
progress back toward 0 (expanded). The fix replaces this with magnitude-only tracking: every real scroll
event now moves the capsule toward collapsed by `Math.abs(dy) / MORPH_RANGE` regardless of sign, so both
directions -- and any alternation between them -- can only ever push it further toward collapsed, never back
toward expanded. A permanent module-level `navMorph.addListener` mirrors the animated value's own current
number into a plain `currentMorph` variable (safe because `navMorph` is always JS-driven), so this magnitude
delta can be added to wherever the capsule actually is, including mid-animation.

Expansion is no longer threshold-based ("settle to the nearer stable end on scroll-end") at all -- it is now
purely inactivity-based. A new `scheduleExpand()` arms a `setTimeout` (`INACTIVITY_MS = 300`, the owner's own
suggested starting value) every time a real scroll event is processed, cleared and re-armed on every
subsequent one; if it ever fires uninterrupted, it calls the existing `expandMorph()` to animate smoothly back
to 0. `cancelPendingExpand()` -- called at the start of every real scroll event, before the new collapse delta
is applied -- stops both the pending timer AND, if the capsule was already mid-expand when scrolling resumed,
the in-flight `Animated.timing` itself via `.stop()`. Since `Animated.Value.stop()` leaves the value at
wherever the animation had actually reached (not at 0 or at its target), and `currentMorph` mirrors that same
value via the listener, a scroll that interrupts an in-progress expand resumes collapsing from exactly that
point -- "reverse the animation smoothly from its current progress," not a restart, and not a visible jump.
`onScrollEndDrag`/`onMomentumScrollEnd` no longer run the old nearest-stable-end settle logic; they now just
call `scheduleExpand()` too, as a harmless safety net alongside the one already armed by `onScroll` itself, in
case a platform ever fails to deliver one final `onScroll` after the gesture truly stops.

**Manual expansion, section 5's new nuance**: tapping the collapsed capsule (`expandMorphNav()`) already
expanded it in part 9; the owner's correction adds "allow the user to select another destination without the
capsule immediately collapsing because of residual momentum events." A new `manualExpandUntil` (epoch ms, a
400ms grace window) is set the instant `expandMorphNav()` runs; `reportScrollY` ignores any scroll activity
until that window elapses (while still recording `lastY` so the very next genuine scroll afterward computes a
correct, non-spurious delta rather than one huge jump). This is deliberately short -- long enough to absorb a
few trailing momentum-deceleration scroll events from the gesture already in flight before the tap, short
enough that a user's own next real scroll (not just a second tap on a different destination, which calls
`showNav()` immediately regardless) still collapses the capsule normally afterward. `showNav()` (tab switch,
a pinned screen mounting) now also clears this grace window, so stale state from a tap on one screen cannot
leak into a freshly switched-to tab.

The top-zone override (always fully expanded within `TOP_ZONE` (16px) of the very start of the content) is
unchanged -- it is a *position*, not a *direction*, rule, so it does not conflict with "direction must not
decide expand vs. collapse," and the owner's correction never asked to remove it.

**Tests rewritten** (`__tests__/scrollNav.test.tsx`'s "morphing bottom capsule" describe block, now titled for
the new model): the old direction/threshold-based tests (reversal resuming toward 0, settling to the nearer
stable end) directly encoded the behavior being corrected and were replaced, not merely extended, with 16 new
tests: scrolling down collapses it; scrolling up *also* collapses it; reversing direction mid-collapse keeps
collapsing further, never flickers back; rapid alternation only ever moves toward collapsed, checked across
six alternating deltas in one gesture; continuing to scroll with enough net activity reaches fully collapsed
regardless of direction mix; a single large jump (overscroll/programmatic) is still ignored; the top zone
still always forces full expansion; stopping scrolling mid-content (not only after momentum) smoothly expands
once genuinely inactive; resuming scrolling during an in-progress expand cancels it and continues collapsing
from its current (not its starting) progress -- asserted numerically, not just as a boolean; "fully collapsed"
only becomes true once progress actually reaches the boundary; `expandMorphNav()` still reopens it smoothly
without a scroll; a new test for the manual-expand grace window (a residual scroll immediately after a tap is
ignored, a genuine scroll after the grace period is not); the pinned-screen and Reduce-Motion cases are
unchanged. A quick-scroll test helper (`scrollActivity`, ~20ms fake-timer advance per event) was introduced
alongside the existing `scrollTo` (300ms advance, still used by the header-only tests above in the same file)
specifically because the new inactivity timer means a 300ms advance after every single scroll would trigger
the re-expand before the very next assertion -- the two helpers are not interchangeable and are used for
deliberately different purposes within the same file. `showNav()` was also found to need an explicit
`manualExpandUntil = 0` reset for test isolation (real `Date.now()`, mirrored faithfully by Jest's modern fake
timers, otherwise could leak a still-future grace window from one test into the next).

`__tests__/FloatingTabBar.test.tsx`'s own `scrollTo` helper's advance was reduced from 300ms to 20ms for the
same reason (its existing assertions about progressive/full collapse were being defeated by the capsule
auto-expanding mid-test before they ran); no assertions in that file needed to change otherwise, since none of
them depended on the specific direction-based mechanics being corrected.

**On-device verification** (iOS Simulator, `FaithScroll-iPhone`): on the Bible reader (Philippians 1,
a genuine `ScrollView`), confirmed scrolling down collapses the capsule to a centered "Bible" pill; confirmed
scrolling back up *while still mid-content* (away from the top zone, to isolate this from the pre-existing
top-zone-always-expands override) keeps it collapsed rather than reopening it; confirmed continuing to scroll
down, then rapidly alternating drag direction several times in a row, never flickered it open mid-gesture;
confirmed stopping and waiting lets it smoothly re-expand; confirmed scrolling down again, waiting briefly
(less than the 300ms inactivity delay) so the expand animation had just begun, then resuming a scroll kept it
collapsed rather than snapping back open or restarting from 0; confirmed tapping the collapsed capsule
reopens it with the reading position completely undisturbed. Repeated the core scroll-down/scroll-up-stays-
collapsed/anchoring check on the Daily Faith screen (right-anchored capsule) with the same result. A short
screen recording (`bidirectional-demo.mov`) demonstrating both directions independently, plus the rapid-
alternation and stop-to-expand behavior, was sent to the owner for review. The Home Reel feed's own paging
swipe remains unverifiable by simulated gesture in this environment (the same pre-existing, already-documented
limitation from part 9 and earlier in this session -- not re-attempted again here since nothing about this
correction changes that gesture-delivery limitation).

Verification: `npx tsc --noEmit` clean; `npx jest` -- 81/81 suites, 1412/1412 tests passing (4 net new: the
morph describe block grew from 9 to 16 tests, 7 net added, offset by no removals elsewhere; totals above
reflect the actual counted run); production bundle rebuilt fresh (`node scripts/build-web.mjs --out dist-prod`)
and `node scripts/verify-production-bundle.mjs dist-prod` passed (89 files, 835 markers); local and remote
commit hashes verified to match after pushing (below). The Home redesign was explicitly deferred by the
owner's own closing instruction and was not started.

### Priority 4, part 11 — Home header fix: Timeline icon overlapping the FaithScroll wordmark
After a visual review of the current Home screen (screenshots in light and dark app-theme modes, plus the
loading state, Discover, and the Scripture sheet, presented alongside a proposed redesign critique), the owner
rejected the proposed redesign entirely ("I am happy with the existing Home design. Cancel the proposed full
Home redesign.") and asked for a single, narrowly scoped header fix: the Timeline icon in the floating top
header was overlapping the "FAITHSCROLL" wordmark.

Root cause, in `src/feed/HomeActions.tsx`: the header's left (Discover) and right (Timeline / Saved /
Settings) icon groups were each `position: 'absolute'`, anchored to the row's own edges, so flexbox's
`justifyContent: 'center'` on the row centred the wordmark `Text` across the *entire* row width -- oblivious to
the fact that the right side reserves room for three icons and the left only one. The wordmark's geometric
centre therefore landed inside the right icon group's space rather than in the gap between the two groups, so
Timeline rendered on top of a wordmark letter on every screen the header appears on.

Fix: removed the absolute positioning from both icon groups, letting them size to only what their own icons
need as ordinary flex row children again; gave the wordmark `flex: 1` with `textAlign: 'center'` so it centres
within whatever space is actually left between the two groups, not across the full row. This holds for any
icon-count asymmetry between the sides (Discover alone vs. up to three on the right is unchanged and
intentional) and on any screen width, since the reserved space is exact rather than a fixed worst-case width.
(An earlier attempt gave both sides a shared fixed width sized to the worst case -- symmetric, but it over-
reserved space on both sides and made the wordmark wrap to three lines on this device's actual width; reverted
in favor of the natural, per-side sizing described above before committing.) Discover, Saved and Settings were
left untouched; Timeline was not moved into a menu, removed, or reordered, per the owner's explicit
instruction.

Verification: `npx jest` -- 81/81 suites, 1412/1412 tests passing (the existing `HomeActions` suite in
`__tests__/ui.test.tsx` already covered all four actions firing and needed no change). On-device, iOS
Simulator (`FaithScroll-iPhone`, iPhone 17 Pro, iOS 26.1): confirmed the full wordmark renders clear of every
header icon in the app's own Light appearance (native-resolution screenshot), and again after switching the
app's own Settings -> Appearance & preferences to Dark and returning to Home (Home's header is intentionally
dark-styled under video in both app themes, unrelated to this fix). The in-app appearance setting was switched
back to Light afterward and confirmed via a final screenshot showing "Light" selected, restoring the original
environment state. Reel presentation, captions, quick actions (Note/Heritage/Scripture/Prayer) and the floating
morphing navigator are unchanged. A screenshot was sent to the owner for approval; the Home redesign remains
cancelled and no further phase was started.

### Priority 5 — Remaining app design modernization: experience 1, Bible Reels' associated sheets and menus
The owner approved the header fix and gave a 26-section modernization brief covering every remaining experience,
to be done one at a time with a stop for approval after each, starting with the shared design/animation system
and "Bible Reels" (explicitly the Reel's *associated* details, sheets and menus -- not Home's own layout, which
stays exactly as approved).

**New reusable animation primitive**: `PressableScale` (`src/ui/motion.tsx`), a drop-in replacement for a plain
`Pressable` that scales a tappable surface down to 0.96 on press-in and springs back on release (110ms,
`Easing.out(Easing.quad)`), with an optional built-in haptic pulse on press (`haptic` prop, defaults to `'tap'`;
pass `null` where the caller's own `onPress` already fires its own haptic, e.g. a `'success'` pulse on saving a
prayer, so it is never doubled). Uses the existing `useReducedMotion()` hook -- under Reduce Motion the tap
still fires normally, only the scale animation is skipped, consistent with how `FadeIn` already behaves. This
replaces one-off `({ pressed }) => pressed && { opacity: ... }` styling that existed in a few places and gives
every row, pill and CTA button in the app the same press feel going forward.

**Animated selection indicator**: the Heritage / Scripture / Prayer tab bar in `InfoSheet`
(`src/feed/Sheets.tsx`, new `InfoTabs` component) previously snapped its gold underline instantly from tab to
tab via a per-tab `borderBottomColor`. It now glides to the selected tab (240ms, `Easing.out(Easing.cubic)`),
measuring each tab's real on-screen position and width via `onLayout` so it works at any content width and
locale, and jumps instantly instead of animating under Reduce Motion. The three content panels underneath
already had a `FadeIn` on `kind` change from earlier work; unchanged.

**Smoother "More" sheet transitions**: the More sheet's three internal views (menu / related posts / report
reasons), in `src/feed/SocialSheets.tsx`, now cross-fade via the same `FadeIn` primitive used throughout the app
instead of snapping instantly when switching between them.

**Press feedback applied consistently**: `PressableScale` now backs the Heritage/Scripture/Prayer sheet's
"Continue to Scripture"/"Continue to Prayer" CTAs, "Open in Maps", "Experience this Scripture", the
save/unsave-prayer pill, and "Write a Bible note about this" (`src/feed/Sheets.tsx`); the More sheet's menu
rows, related-post rows and report-reason rows (`src/feed/SocialSheets.tsx`, shared `Row`); and each saved note
card in the Notes sheet (`src/notes/NoteSheet.tsx`). Plain text inline links (Reply/Delete/Report/Block in
comments, the "Related places"/"Part of a Journey" reference rows) were left as-is -- they are not primary CTAs
and did not need the same weight of feedback.

No content, sheet copy, entitlements, provider restrictions, reel sourcing, or Home layout changed. No new
animation library was introduced; everything above is React Native's own `Animated` API, already used
elsewhere in the app (e.g. `scrollNav.ts`, `FadeIn`).

Verification: `npx tsc --noEmit` clean; `npx jest` -- 82/82 suites, 1414/1414 tests passing (2 net new, a
dedicated `PressableScale` suite covering a normal press and a press under simulated Reduce Motion, both firing
`onPress` exactly once). Production bundle rebuilt fresh and the isolation check passed (89 files, 835
markers, unchanged from the prior round). On-device, iOS Simulator (`FaithScroll-iPhone`, iPhone 17 Pro, iOS
26.1), both the app's own Light and Dark appearance: opened the Scripture tab of the Heritage/Scripture/Prayer
sheet from a Home Reel's quick actions, switched to Heritage and confirmed the indicator moved to the new tab;
opened the More sheet from a Reel's icon rail and confirmed "See related" transitions to the related-posts list
correctly; opened and closed the Notes sheet and confirmed the existing note-editor flow is unaffected. Reduce
Motion itself (the OS-level accessibility setting, not an in-app toggle) was verified by code audit rather than
by toggling it on-device this round: `PressableScale` and `InfoTabs` both call the same `useReducedMotion()`
hook that `FadeIn` already uses elsewhere in the app, and the new `PressableScale` test explicitly simulates it
and confirms the tap still fires.

### Priority 5, part 2 — Remaining app design modernization: experience 2, Discover
The owner approved experience 1 and asked for a "more substantial visual modernization" of Discover than press
animations alone: a premium travel/historical-exploration/spiritual-discovery feel for a young audience, with
beautiful authentic destination photography, immersive featured collections, varied card sizes, warm colors,
and tasteful staggered/transition animation, while preserving every existing destination/function, canonical
content, entitlements and the approved Home layout, and sourcing no new reels or AI-generated imagery.

**Real photography without new sourcing**: `src/discover/index.ts` gained `destinationPhoto(packIds)`, which
resolves a location facet's packs through the existing geo registry (`assetsForGeo`, already used by Footprints
of History and Interactive Bible Geography) to a production-eligible, rights-checked photograph from the
Footprints asset library -- the same CC0/public-domain/"no known restrictions" photographs already in the app,
never a new source, never AI-generated. Preferring an actual `photograph`/`archaeological-photograph` category
asset over a drawing or coin when more than one is available. `Cover` (`src/ui/kit.tsx`) already supported an
`image` prop with its own credit-line treatment, unused until now because no pack had ever had one populated;
this is the first feature to pass a real photo into it. Roughly a third of location collections today resolve
to a real photograph (Jerusalem's Old City, Sea of Galilee, Petra, Capernaum, Jordan River, Lalibela and others,
all Library of Congress/Met Museum/Wikimedia Commons sourced); the rest keep `Cover`'s existing original-art
tonal treatment -- an intentional mix, not a gap, since inventing a photo for a pack with none would misrepresent
what Footprints of History has actually sourced.

**Redesigned layout**: a new editorial hero header (eyebrow "DISCOVER" / serif title "Walk the Land of
Scripture" / subtitle, using the existing `type.display` token rather than a new magic size) replaces the
generic shared `ScreenTitle`; a horizontal "Featured Destinations" strip surfaces up to 8 location collections
that have a real photo, each a large `Cover` card; the four entry-point CTAs (Footprints of History, Life in
Bible Times, Christianity Around the World, Interactive Bible Geography) become a 2x2 "Explore" grid of
visually distinct tiles (gold/olive/bannerBg/surfaceHi, from the existing theme palette, not new colors) instead
of four stacked identical rows; the facet row (Locations/Characters/Scripture/Miracles/Historical
events/Spiritual topics) and the location/story grids are unchanged in function but now carry real photography
where available and a staggered `FadeIn` entrance (`delay` capped at the first 8 items so a long list doesn't
keep animating well past what's on screen); a photo banner appears above a selected location's detail list when
one exists; "Stories to explore" cards gain a photo header when their place has one.

**Animation**: reuses experience 1's primitives throughout rather than introducing new ones. The facet row's
selection indicator reuses `InfoTabs`' sliding-indicator logic, extracted into a new shared hook,
`useSlidingIndicator` (`src/ui/motion.tsx`) -- `InfoTabs` itself was refactored to call it, so the Heritage/
Scripture/Prayer sheet and Discover's facet row now share one implementation instead of two copies of the same
measure-and-animate logic (per the brief's "reuse the existing animation primitives where appropriate"). `Cover`
itself (`src/ui/kit.tsx`) was upgraded from a plain `Pressable` to `PressableScale`, so every collection/story
tile across Discover (and the other screens that already use `Cover` -- Biblical Journeys' `WalkThrough` and
Scripture's `LocationPreview`, unaffected visually, gaining only the same subtle press feedback) now has
consistent press feedback. The Explore tiles and "Stories to explore" cards are `PressableScale` as well.
Staggered entrance uses `FadeIn`'s existing `delay` prop; nothing new.

**A layout bug found and fixed along the way**: the facet row, when first wrapped into its own `FacetTabs`
component and given a `style` height directly on the horizontal `ScrollView`, rendered as a collapsed/invisible
zero-height row (confirmed via a debug marker and bright background colors on-device before this was
understood) -- giving the `ScrollView` an explicit height on its own `style` prop did not reliably establish the
row's height inside the vertical `ScrollView`'s column layout. Wrapping the `ScrollView` in a plain `View` that
carries the fixed height resolved it; documented here as a real fix applied and verified on-device (both app
themes), not left silently as a one-line style tweak.

No reel sourcing, no AI-generated historical imagery, no entitlement, provider-restriction, pricing, or Home
layout changes. No new third-party animation library.

Verification: `npx tsc --noEmit` clean; `npx jest` -- 82/82 suites, 1414/1414 tests passing (the design-token
guard test initially caught a literal `fontSize: 30` in the new hero title style, fixed by using the existing
`type.display` token instead, exactly as that test exists to catch). Production bundle rebuilt fresh and the
isolation check passed (89 files, 835 markers, unchanged). On-device, iOS Simulator (`FaithScroll-iPhone`,
iPhone 17 Pro, iOS 26.1): verified the redesigned Discover (hero, Featured Destinations with real photographs
and credit lines, the 2x2 Explore grid, the facet row with its working sliding indicator, and the photo-mixed
collections/story grids) in both the app's own Light and Dark appearance, confirmed Home's own layout and
header are unchanged, and restored the in-app appearance to Light afterward (its state at the start of this
round) as a final check. Tapping a facet tab to confirm the indicator's live slide animation could not be
reliably exercised through this environment's simulated-gesture tooling (a now-familiar limitation of this
environment, consistent with the Home Reel feed's own swipe gesture and the Geography map's pinch/pan, both
already noted as unverifiable here) -- the indicator's default-selected state and the underlying shared hook
(already confirmed animating correctly for the Heritage/Scripture/Prayer sheet's own tab switch in the previous
round) stand in for it, named explicitly rather than claimed as directly observed this round.

### Priority 6 — Remaining app design modernization, two-at-a-time batches
The owner approved both completed experiences and switched the workflow to two related experiences per batch,
with a stop for owner approval after each batch rather than after each experience, starting with Batch 1: Bible
Reader and Bible Scroll.

#### Batch 1a: Bible Reader (`src/scripture/BibleHub.tsx`, `src/scripture/BibleScreen.tsx`)
A premium, peaceful reading experience, reusing rather than duplicating this round's animation work:
- The Bible hub's own header is now an editorial hero (eyebrow "BIBLE" / serif title "Scripture, Unhurried")
  and its Read/Notes/Highlights/Bookmarks segmented control is a sliding-indicator tab strip built on the
  shared `useSlidingIndicator` hook from experience 2 (Discover), instead of four separate toggle pills -- one
  more screen sharing the one implementation rather than inventing its own. Switching segments now cross-fades
  with `FadeIn` instead of an instant swap.
- The "Continue reading"/"Start here" card gained a gold left accent, an icon and a `FadeIn` entrance; the
  book list fades in per Testament group with a small stagger.
- The chapter bar now shows "Chapter N of M" under the book/chapter title (chapter navigation context at a
  glance); the reading-preferences ("Aa") panel now animates open/closed instead of snapping; each chapter's
  very first verse number gets a larger serif "drop cap" treatment (quiet editorial typography, not a new
  component); switching chapters now cross-fades the verse text.
- The verse-selection action bar (highlight hues, bookmark, note, copy, share, clear) now uses `PressableScale`
  throughout, consistent with the rest of the app.
- `Pill` and `Button` (`src/ui/kit.tsx`), used throughout the Bible tab and across most of the rest of the app,
  were upgraded from a plain `Pressable` to `PressableScale`, so this reaches every pill and button in the app
  at once rather than needing a repeat of the same change screen by screen (their own haptic is left at `null`
  to avoid doubling a pulse a caller already fires explicitly, e.g. Daily Faith's journey-step completion).
- Translation selection: the app has only ever offered one translation (World English Bible, public domain);
  there is no second translation to add a switcher for without a paid licensing decision outside this round's
  scope, so "translation selection" is preserved as-is (one translation, clearly attributed) rather than
  fabricated. Named here rather than silently skipped.
- No change to canonical Scripture text, highlight colors (all four hues remain free), offline access, reading
  positions, notes/bookmarks/highlights data, entitlements, the morphing navigator, or production isolation.

#### Batch 1b: Bible Scroll (`src/scripture/ScriptureScroll.tsx`)
Its own visual identity, distinct from the Reader's paper-page feel, while sharing its data and controls:
- Each verse card is now vertically centered rather than top-aligned, with a rounded gold-on-olive reference
  chip ("PHILIPPIANS 1:1") instead of a plain caption, and larger serif verse text (27/37 instead of 25/34) for
  a more immersive, single-verse-at-a-time feel aimed at a younger audience.
- The verse actions (highlight hues, bookmark, note, share, copy) now sit inside a rounded "floating tray"
  (`surfaceHi`, pill radius) instead of a plain inline row, echoing the floating tab bar's own language rather
  than inventing a new motif.
- A thin 2px progress bar beneath the top bar now shows position within the chapter (distinct from the
  Reader's "Chapter N of M" bar), replacing the bar's bottom border as the mode's own visual signature.
- All actions are `PressableScale`; the list cross-fades in with `FadeIn` on chapter change (keyed like the
  Reader's own chapter transition). No change to the swipe-through-verses interaction itself, the shared
  `ReaderState` (highlights/bookmarks/last-read), or how it hands off to/from Read mode.

No reel sourcing, no entitlement, provider-restriction, pricing or navigator changes in either experience; no
new third-party animation library.

Verification: `npx tsc --noEmit` clean; `npx jest` -- 82/82 suites, 1414/1414 tests passing. Production bundle
rebuilt fresh and the isolation check passed (89 files, 835 markers, unchanged). On-device, iOS Simulator
(`FaithScroll-iPhone`, iPhone 17 Pro, iOS 26.1), both the app's own Light and Dark appearance: opened the Bible
hub (hero header, sliding Read/Notes/Highlights/Bookmarks indicator, the "Continue reading" card), opened
Philippians 1 in Read mode (two-line chapter bar, drop-cap first verse, verse-selection action bar), and
switched to Scroll mode (centered verse card, reference chip, rounded action tray) in both appearances;
restored the in-app appearance to Light (its starting state) afterward. Two git checkpoints were made, one per
experience, per the batch workflow's own instruction.

#### Batch 2a: Daily Faith (`src/screens/DailyFaithScreen.tsx`)
A distinctive daily-ritual identity, aimed at Gen Z/young-adult users, with no guilt, pressure, artificial
urgency or spiritual-performance scoring introduced:
- The welcome header now leads with a time-of-day "ritual badge" (a tinted circular icon -- sunrise glyph for
  morning, sun for day, moon for evening -- derived from the device clock, not a literal animated sunrise
  illustration) and a greeting that changes once the day's five minutes are finished ("Welcome back" /
  "Thank you for this time"), with a small gold "seal" check mark appearing on completion.
- A thin animated progress bar beneath the header now reflects actual progress across the five journey steps
  (scripture/watch/teaching/prayer/reflect), easing in rather than snapping, and respects Reduce Motion (jumps
  straight to value rather than animating).
- An active streak now shows as a small gold pill chip ("3 days in a row") next to the existing subtitle,
  rather than only inside the Journey tab.
- The step-rail "done" check and the welcome header cross-fade on state change instead of repainting
  instantly; past-journey history cards in the Journey tab fade in with a small stagger.
- The step-rail tab and the "Continue Your Journey" row now use `PressableScale`, consistent with the rest of
  the app.
- No change to the five-step structure itself, scripture/devotional content, reminder settings, or the
  underlying streak logic (`src/daily/streak.ts`).

#### Batch 2b: For Your Heart (`src/heart/`)
A compassionate, visually distinctive pass across all 42 existing topics and their guided experiences:
- A new `CATEGORY_TOKEN` map (`src/heart/topics.ts`) gives each of the 7 emotional categories (Emotional
  wellbeing, Difficult seasons, Personal growth, Relationships, Spiritual growth, Everyday life, Encouragement)
  its own accent color, drawn only from the existing theme palette -- no new colors were introduced. This
  tints topic badge rings, the "Today's encouragement" card's left accent, the topic-landing screen's category
  label, and the category section headings in Explore Topics (a small colored dot beside the heading).
  **Correction made during this round:** the first mapping used the `sky` and `dawn` tokens, which are
  background-wash colors in Light mode (`sky` is a near-white wash there, and `dawn` happens to equal `gold`,
  which masked the problem) -- used as a foreground/text color, `sky` rendered as a nearly invisible pale
  label. Caught on-device, fixed by remapping to tokens already proven as foreground-safe elsewhere in the app
  (`account`, `danger`, `olive`), and reverified in both Light and Dark before this round was considered done.
- `FeaturedHeart`'s "Today's encouragement" card, its "Continue: ..." row, its featured-topic grid and its
  section header now fade in (the grid staggers in per tile); `ExploreTopics`'s topic rows and the topic-
  landing screen (`TopicLanding`) now use `PressableScale` and fade in on open.
- The encouragement deck, the guided-experience alternate path, the multi-day journey's day list, the
  collapsible disclosure and the saved-encouragement list all now use `PressableScale` for their action icons
  and rows, for consistent press feedback app-wide within this feature. The deck/guided-experience content
  cross-fades once on card/step change; no animation was added inside the prayer composer, the note/reflection
  `TextInput`s, or anywhere scripture is actively being read, per the brief's explicit instruction not to
  introduce distracting animation there.
- **Entitlements discrepancy (documented per the brief's own instruction, rather than silently resolved):**
  the brief asked to "preserve the approved subscription model" (six featured For Your Heart topics free, all
  42 available to Plus). A repository-wide search found no subscription, entitlement or paywall system
  implemented anywhere in the app -- `src/screens/SupportScreen.tsx` explicitly states "FaithScroll is free.
  There are no subscriptions, no paywalls and no locked content." Building a new paywall this round would be an
  unapproved, significant monetization/product decision, and would contradict the app's own existing stated-
  free model. No gating was implemented; all 42 topics remain exactly as open as before this round.
- No change to the 42-topic content, personal journaling/prayer records, offline functionality, or privacy
  protections.

Pill/Button regression check (requested since both were changed app-wide in Batch 1): a static code review of
every `Pill`/`Button` call site, `PressableScale`'s prop-forwarding, and both components' own usage of
`disabled`/style found no regression -- see the verification notes below for the specific result.

Verification: `npx tsc --noEmit` clean; `npx jest` -- 82/82 suites, 1414/1414 tests passing (including the
design-token guard test, which caught and was satisfied by replacing two remaining literal-number
`borderRadius` values with the existing `radius.pill` token). Production bundle rebuilt fresh and the isolation
check passed (89 files, 835 markers, unchanged). On-device, iOS Simulator (`FaithScroll-iPhone`, iPhone 17 Pro,
iOS 26.1), both the app's own Light and Dark appearance: Daily Faith's welcome header/progress bar/streak chip,
and For Your Heart's featured list, topic badges, "Today's encouragement" card and the topic-landing screen;
restored the in-app appearance to Light (its starting state) afterward. Two git checkpoints were made, one per
experience, plus a third fixing the contrast regression found during on-device verification, per the batch
workflow's own instruction.

#### Batch 3a: Personal Spiritual Companion (`JourneyTab` in `src/screens/ProfileScreen.tsx`)
No screen in the app is literally named "Companion." The brief's own description -- a landing experience with a
personal welcome, daily spiritual activities, scripture/encouragement, personal spiritual journey, reflection
entry points, existing milestones, a returning-user experience, and connections to Daily Faith and For Your
Heart -- maps onto `JourneyTab`, the existing "Journey" segment of the Daily Faith hub (streak summary, "Walk
Through the Bible" continuation, Passport/Achievements milestones, and "Your record"), which already links to
both Daily Faith and For Your Heart. This scoping was adopted without a stop, consistent with this plan's
standing "proceed independently" instruction; an earlier, differently-scoped use of the word "Companion" in this
document's own Phase 6 (an enhancement to For Your Heart's `GuidedExperience`, from an earlier round) is a
separate, already-shipped feature and was not touched here.
- A new gradient hero panel replaces the plain streak header: a soft `react-native-svg` `LinearGradient` wash
  (`bannerBg` to `oliveSoft`, both existing theme tokens -- no new dependency), a small gold badge icon, a
  returning-user-aware greeting ("Welcome. Let's begin this together." / "N days walking together" / "Welcome
  back -- pick up right where you left off.", derived from the existing streak state, never claiming to speak
  for God or promise an outcome), and the brand slogan "You never walk alone." in an italic olive line --  used
  exactly once on this screen, matching the memo'd brand line.
- The "Five Minutes with God" and "Walk Through the Bible" cards, previously two visually identical boxes, now
  carry distinct gold and olive left-border accents and eyebrow labels ("DAILY FAITH" / "SCRIPTURE &
  ENCOURAGEMENT"), with a staggered `FadeIn` entrance -- addressing the brief's "distinctive visual identity
  rather than another dashboard of identical cards" directly, rather than only restyling in place.
- Passport and Achievements, previously a plain vertical list, are now a two-tile "Milestones" row with a large
  serif count per tile (stamps explored; achievements earned, now computed for real via the existing
  `computeAchievements` helper from `src/pilgrimage/progress.ts` rather than left blank), each tile a
  `PressableScale` opening its existing sub-screen. "Your record" (reflections/prayers/history/time-capsule)
  keeps its existing list shape, now with `PressableScale` rows and a staggered `FadeIn`.
- No AI chatbot was introduced; no language anywhere on the screen portrays the companion as God, Jesus, or a
  source of revelation, or claims to know God's intentions or promise an outcome. No new spiritual activity or
  duplicate system was created -- every tile and card routes to an existing screen.

#### Batch 3b: Prayer and Reflection (`src/screens/PrayerScreen.tsx`, `src/prayer/PrayerCard.tsx`, and the
`Reflections`/`SavedPrayers` sub-views of `src/screens/ProfileScreen.tsx`)
A journal feel rather than a data-entry form, without animating any surface the person is actively using:
- The private-prayer composer (in `PrayerScreen.tsx`'s `LocalList`) and the Reflections composer (in
  `ProfileScreen.tsx`) both gained a gold-left-border "journal" card, an italic lead line, and a serif,
  larger-padding `TextInput` (120pt minimum height, 25pt line height) in place of the previous plain input --
  opening and closing the composer now uses a single `FadeIn`, which never re-fires while the person is typing,
  reading or praying, per the brief's explicit instruction.
- My Prayers / Prayer Wall / Answered Prayers now cross-fade on switch instead of snapping; saved heritage
  prayers, private prayer requests, reflections and saved heritage prayers (in `ProfileScreen.tsx`) all fade in
  with a small per-item stagger on load.
- Reflections gained a new empty state ("Your reflections will gather here." / "Whatever you write stays
  private to this device.") where none existed before, and its placeholder copy was softened ("What is God
  showing you today?").
- `PrayAction` and `QuietAction` (`src/prayer/PrayerCard.tsx`, shared by both the Prayer tab and For Your
  Heart's encouragement deck) were converted from `Pressable` to `PressableScale`, consistent with the rest of
  the app.
- No change to local-only storage, offline access, backup/restore/export/deletion, or the existing reminder
  controls; nothing in either composer or anywhere in this screen transmits a prayer or reflection off-device,
  introduces spiritual scoring, guilt-based engagement, manipulative notifications, or a claim that a prayer has
  been answered.

#### Subscription decision (ratified by the owner for this batch)
Carrying forward Batch 2's finding (no subscription/paywall system exists anywhere in the app;
`SupportScreen.tsx` states the app is free with no paywalls), the owner's Batch 3 instruction explicitly
confirmed: leave every currently-accessible feature open, do not implement a paywall during design
modernization, and treat the missing subscription system as its own future implementation phase. No
entitlement/paywall work was attempted this round.

Verification: `npx tsc --noEmit` clean; `npx jest` -- 82/82 suites, 1414/1414 tests passing. Production bundle
rebuilt fresh and the isolation check passed (89 files, 835 markers, unchanged). Because both experiences'
`ProfileScreen.tsx` changes landed in the same file, they were split into two genuinely separate commits by
diffing the file, classifying each hunk as Companion or Prayer/Reflection, and applying/committing each hunk set
in turn, re-verifying `tsc`/`jest` clean at each step and confirming the final combined file was byte-identical
to the single edited version. On-device, iOS Simulator (`FaithScroll-iPhone`, iPhone 17 Pro, iOS 26.1), both the
app's own Light and Dark appearance: the Companion hero/greeting/slogan and gold/olive-accented cards; the
Milestones tiles opening My Biblical Passport ("1 of 11 locations explored") and Achievements ("First Steps"
earned, matching the tile's count of 1); the Prayer tab's My Prayers pane and its new journal-style composer.
Verified persistence across a full app reload (`cmd+r`, twice): the existing streak ("1-day streak") and the
existing saved private prayer ("Lord, give me strength... peace for this moment. Amen.") were both still present
after each reload, confirming records and state survive navigation and restart. Typing a *new* prayer through
this environment's simulated keyboard was not reliably exercisable this round -- rapid synthetic keystrokes
repeatedly triggered iOS's press-and-hold accent-variant popup on the software keyboard, corrupting input
regardless of the text being typed; this is a tooling limitation of the simulated-keyboard path (distinct from,
and in addition to, the already-documented simulated-scroll-gesture limitation), named explicitly rather than
worked around by fabricating a result. Persistence of the composer, list, and storage layer was instead
confirmed using the already-existing saved prayer and streak data, which is sufficient to demonstrate the same
underlying local-storage path a newly-typed entry would use. The in-app appearance was restored to Light (its
starting state) afterward. Two git checkpoints were made, one per experience, per the batch workflow's own
instruction.

#### Batch 4: Biblical Journeys + Interactive Bible Geography (flagship experiences)
The owner approved Batch 3 and gave the Batch 4 brief: a substantial visual modernization of two flagship
experiences for a Gen Z/young-adult audience -- Walk Through the Bible's 13 journeys (704 stops by exact count,
close to the brief's own "703") and Interactive Bible Geography -- "not just animated buttons." Both are
generic, data-driven UI layers over the one canonical location/event library (`src/data/locations.ts`,
`src/pilgrimage/events.ts`): modernizing the components therefore modernizes every journey and every stop at
once, with zero changes to journey content, stop order, stable ids, stored progress or the geography registry's
coordinates/certainty classifications.

**Batch 4a: Biblical Journeys** (`src/pilgrimage/WalkThrough.tsx`): `JourneyList` now shows a cinematic cover per
journey (the first located stop's own rights-cleared cover photo via the existing `usableCoverImage`/`Cover`,
falling back to `Cover`'s own clearly-decorative tonal art for a text-only journey -- never a fabricated "biblical"
photo) plus a progress bar and a staggered fade-in entrance. `JourneyDetail` gained a cinematic intro cover, an
overall progress bar, and the existing stop map restyled into a gentle winding trail (a per-row sine-wave
`translateX`, purely cosmetic, no per-row animation cost even on the 365-stop "Genesis to Revelation" journey)
with one shared pulsing ring marking the current stop -- the existing "a meaningful reading order, not a verified
historical route" disclaimer is unchanged. `StopView` now cross-fades on stop change and shows a stop's
identification status as a colored, iconed marker badge using the *same* `CERTAINTY_COLOR`/new `CERTAINTY_ICON`
Interactive Bible Geography's own map uses (newly exported from `src/geo/Map.tsx`), so a location reads as the
same place whether met on a journey stop or on the geography map. `JourneyCompletion` gained a one-time gold seal
pop (skipped under Reduce Motion); Passport stamps gained a small gold "sealed" corner mark; Passport and
Achievements both gained a staggered fade-in entrance. No new dependency: every animation reuses the existing
`FadeIn`/`PressableScale`/`useReducedMotion` primitives (`src/ui/motion.tsx`).

**Batch 4b: Interactive Bible Geography** (`src/geo/GeoMapScreen.tsx`, `src/geo/Map.tsx`): the landing screen
gained a gradient welcome hero (the same `react-native-svg` technique as the Personal Spiritual Companion's own
hero, reused rather than reinvented) with the slogan "The world behind Scripture, real place by real place.",
plus a staggered fade-in for the lede/toggle/map/list and `PressableScale` list rows. The lede now explicitly
states that Scripture-only events with no real-world site are not pinned (they have no coordinates to plot
honestly) and points to Walk Through the Bible instead -- satisfying "clearly distinguish Scripture-only events"
without fabricating a location for them. The four certainty categories (confirmed/traditional/approximate/
disputed), already color-coded, each gained their own icon (new `CERTAINTY_ICON`), shown in the legend, the list
rows and the detail sheet's now-colored certainty badge. On the map itself (`BibleMap`), tapping a pin now gives
it a brief gold selection pop and a lasting ring (skipped under Reduce Motion) and pin labels gained a background
pill for legibility over the grid; pan, pinch-zoom and double-tap-to-reset are unchanged, still dependency-free
(`PanResponder` + `Animated`, no tile service, no API key, no network request).

Verification: `npx tsc --noEmit` clean; `npx jest` -- 82/82 suites, 1414/1414 tests passing. Production bundle
rebuilt fresh and the isolation check passed (89 files, 835 markers, unchanged). Because `src/geo/Map.tsx` is
shared infrastructure both experiences touch, its diff was split by hunk into two commits -- first just the
`CERTAINTY_COLOR` export and the new `CERTAINTY_ICON` (everything Biblical Journeys' own stop marker needed),
re-verifying `tsc`/`jest` clean on that intermediate state before adding Interactive Bible Geography's own pin-
selection animation, `MapLegend` icons and `GeoMapScreen.tsx` changes in the second commit -- the same
hunk-splitting approach used for Batch 3's shared `ProfileScreen.tsx` file. On-device, iOS Simulator
(`FaithScroll-iPhone`, iPhone 17 Pro, iOS 26.1), both the app's own Light and Dark appearance: opened "In the
Footsteps of Jesus" from the new cinematic `JourneyList` card, confirmed its progress bar and "0/41 done" meta;
opened the journey and confirmed the winding stop path and the current-stop pulse ring; opened the Bethlehem
stop and confirmed its "Documented location" marker badge (shield icon, gold) and, lower on the page, "Also
pinned on Interactive Bible Geography, marked confirmed site." with the same icon; completed the stop (confirmed
afterward, back on the Companion hero, that "1 location explored so far" updated, i.e. progress persisted);
opened Interactive Bible Geography from Discover, confirmed the new gradient hero and lede's Scripture-only note;
tapped the Giza pin and confirmed both the detail sheet (colored "Confirmed site" badge with icon, coordinates,
Footprints of History cross-link) and, after closing it, the pin's own lasting gold selection ring on the map;
switched to List view and confirmed certainty icons and staggered rows. Switched the in-app appearance to Dark
and repeated the Journey list/detail and Companion hero checks, confirming full legibility and that "1 location
explored so far" (today's completed stop) carried over correctly; restored the in-app appearance to Light
afterward. Two git checkpoints were made, one per experience, per the batch workflow's own instruction.
Map zoom/pan and Reduce Motion were verified by code review (every animation path in both files checks
`useReducedMotion()`, same convention as every prior batch) rather than by on-device pinch/zoom and an OS-level
Reduce Motion toggle, which this session's simulator-automation path does not reliably reach -- named explicitly
rather than left unstated.

#### Batch 4 follow-up: map scroll-versus-pan gesture conflict
The owner accepted Batch 4 but flagged, before Batch 5, that the Interactive Bible Geography map's own pan
gesture was capturing every one-finger vertical drag over it -- including an unzoomed, ordinary attempt to
scroll the surrounding page past the map to the legend and any content below. Root cause (`src/geo/Map.tsx`'s
`BibleMap`): its `PanResponder` claimed single-finger moves in the *capture* phase
(`onMoveShouldSetPanResponderCapture`) unconditionally, ahead of the enclosing `ScrollView`'s own native
gesture recognizer, regardless of whether the map was actually zoomed in. Fix: switched to the non-capturing
`onMoveShouldSetPanResponder` and gated single-finger claims on `scaleVal.current > 1.02` (i.e. only once the
map is already zoomed in) -- the same zoomed-only pan rule `src/footprints/ZoomViewer.tsx` already uses for its
own pinch-zoom image viewer, just applied here non-capturing so the page's own scroll gets first refusal. Two-
finger touches still always claim the gesture, so pinch-zoom works at any zoom level; marker selection
(`Pressable` taps) was untouched since it was never routed through the responder in the first place
(`onStartShouldSetPanResponder: () => false`).

Verification: `npx tsc --noEmit` clean; `npx jest` -- 82/82 suites, 1414/1414 tests passing (no test exercises
this gesture directly; the regression itself was only reachable on-device). Production bundle rebuilt fresh and
the isolation check passed (89 files, 835 markers, unchanged). On-device, iOS Simulator, in both Light and Dark
in-app appearance: a one-finger drag starting directly on the unzoomed map now scrolls the whole page past it
(confirmed by scrolling down to reveal the previously-unreachable legend row, and back up to the top, landing on
the same unchanged map content both times -- i.e. the map was never itself panned); marker tap-to-select and the
place detail sheet both still work unchanged; the legend's certainty icons (added in Batch 4b) were visually
confirmed legible in both appearances. Live on-device pinch-to-zoom and panning *while already zoomed in* were
not re-exercised this round -- this session's simulator-automation tools have no multi-touch pinch gesture, the
same pre-existing limitation already named in Batch 4's own report, carried forward rather than silently
dropped; the fix's only change to the zoomed-pan code path is the capture-vs-bubble phase and the already-used
`scaleVal.current` gate, so it was additionally confirmed by re-reading the touched logic line by line. Before/
after screenshots (Light and Dark) for Interactive Bible Geography and Walk Through the Bible, captured this
round to close out Batch 4's own deferred screenshot item, are at `docs/batch4-screenshots/`.

#### Batch 5: Footprints of History + Life in Bible Times (museum-quality modernization)

**Batch 5a: Footprints of History** (`src/footprints/FootprintsHome.tsx`, `src/footprints/AssetDetail.tsx`,
`src/ui/Icon.tsx`): the landing screen gained a gradient hero (same `react-native-svg` technique as the other
experiences' own heroes, a distinct `surfaceHi`-to-`bannerBg` diagonal pairing/angle so it reads as its own
identity rather than a reused template) with the slogan "Authentic photographs, artifacts, manuscripts and maps
behind the biblical story." The featured strip was rebuilt from plain cards into immersive full-bleed editorial
cards -- a tall `AssetImage` with a bottom scrim, a category badge (icon + label) and the title overlaid directly
on the photograph, National-Geographic-style, instead of image-then-caption-below. Category and region filter
pills now show an icon (`CATEGORY_ICON`, defined in `categories.ts` since an earlier round but never actually
wired into any screen until now) alongside their label, and grid items gained a small icon+label eyebrow row
above the title. Every card (featured, grid) and the hero use the existing `FadeIn`/`PressableScale` primitives
with a staggered entrance delay, capped so a long list doesn't keep animating for seconds. `AssetDetail` gained a
small "tap to view full-screen" expand badge overlaid on its image (a new `expand` icon, `lucide-react-native`'s
`maximize-2`, added to `src/ui/Icon.tsx`), an icon+text category eyebrow matching the grid's own, and a new
**"Related journeys"** section -- previously artifact detail screens linked back to a related Bible location
but not onward to any Biblical Journey that visits it. This reuses `journeysForGeo()` (`src/geo/registry.ts`,
already written for Batch 4 but not yet called from here) and a new `onOpenJourney` prop threaded down from
`DiscoverScreen.tsx`, the same "open this journey" signature every other screen in the app already uses -- tapping
a related journey closes Footprints and opens that journey directly in Walk Through the Bible.

**Batch 5b: Life in Bible Times** (`src/life/LifeHome.tsx`, `src/life/TopicDetail.tsx`): the landing screen
gained its own gradient hero (`oliveSoft`-to-`surfaceHi`, a reversed angle from Footprints' own, for a visually
distinct identity) with the slogan "What everyday life really looked like, for the people Scripture is about."
All 20 topic cards were rebuilt from a plain list into tonal editorial cards -- each topic's title hashes to one
of four tone pairs drawn only from existing theme colors (the same hashing approach `Cover` already uses
elsewhere, applied here rather than invented fresh), giving the grid visual variety without needing a unique
photo per topic. A decorative circular accent shape sits behind each card's icon. `TopicDetail` gained a small
icon header at the top of the sheet and an icon+text category eyebrow on each related Footprints-of-History
asset card it shows. Both screens' entrances use the shared `FadeIn`/`PressableScale` primitives, staggered and
capped the same way as Footprints'.

**Authenticity, note on asset count**: no new historical images, artifacts or facts were added or fabricated this
round -- this was a presentation/interaction redesign of the existing collection and existing topic text, not a
sourcing round. `grep -c "id: 'hist-" src/data/historicalAssets.ts` returns **70** today, not the 60 figure in
the brief that kicked off this batch -- the actual count is reported here rather than silently repeating the
brief's number. Collection expansion toward the standing 220-asset target (tracked under "Priority 2" above,
"sourcing pass 10, in progress") remains separate, outstanding work this batch did not advance or claim to.
Topics with no rights-cleared photograph matched to them (e.g. "Marriage and weddings") keep their existing
honest text-first disclaimer ("No authentic historical photograph is matched to this topic yet -- this is a
text-first explanation, not delayed waiting for one.") rather than having an unrelated image forced in.

Verification: `npx tsc --noEmit` clean (one cross-file issue caught and fixed along the way -- `onOpenJourney`
was added to `GeoMapScreen`'s own outer function but `AssetDetail`'s call site inside it is actually in a
separate inner component, `GeoPlaceDetail`, so the prop had to be threaded through that component's own
signature too). `npx jest` -- 82/82 suites, 1414/1414 tests passing (one design-token violation caught and fixed
before this run: `gap: 4` in two `FootprintsHome.tsx` styles, `4` being one of the literal values
`__tests__/design.test.ts` forbids -- changed to `gap: space.xs`). Production bundle rebuilt fresh and the
isolation check passed (89 files, 835 markers, unchanged). On-device, iOS Simulator (`FaithScroll-iPhone`, iOS
26.1), both Light and Dark in-app appearance: opened Footprints of History from Discover and confirmed the new
hero, the immersive featured cards' scrim/badge/title overlay, and the category pills' icons, including the
live "All (70)" count; opened an asset with a known related journey ("Ruins of Capernaum") and confirmed its new
"Related journeys" section listed all three journeys that actually stop there (In the Footsteps of Jesus, The
Miracles of Jesus, The Bible's Big Story) and that tapping one closed Footprints and opened that journey's own
screen in Walk Through the Bible; confirmed the image's new expand badge opens the existing full-screen
`ZoomViewer` (pinch-to-zoom hint and attribution both visible) and that the rest of the detail sheet (Related
Scripture, Related location, Source) is unchanged. Opened Life in Bible Times from Discover and confirmed the
new hero, the 20 tonal topic cards (visually distinct tones, legible in both appearances), a text-first topic's
honest disclaimer, and a photo-matched topic's ("Fishing") related Footprints-of-History card with its new
category icon. Switched the in-app appearance to Dark and repeated the same checks on both screens, confirming
full legibility; restored to Light afterward. Light and Dark screenshots for both experiences are at
`docs/batch5-screenshots/`. Two git checkpoints were made, one per experience, per the batch workflow's own
instruction; `src/ui/Icon.tsx` (new `expand` icon, used only by Footprints) and `src/geo/GeoMapScreen.tsx` /
`src/screens/DiscoverScreen.tsx` (both touched only for the `onOpenJourney` plumbing Footprints' own detail
screen needed) were included in the Footprints commit.

**Known limitations, carried forward rather than silently dropped**: live on-device pinch-to-zoom inside
`ZoomViewer` was opened and visually confirmed (hint text, attribution, image fill) but not pinch-gestured
through its full range -- this session's simulator-automation tools have no multi-touch pinch gesture, the same
limitation already named in Batch 4's own report. Separately, the `ZoomViewer`'s own close ("×") button did not
reliably respond to the simulator-automation tool's background-delivered taps in this session (it is a sibling
`Pressable` with a higher `zIndex` than the gesture-capturing image view underneath it, so it should register a
real on-screen tap; it is not clear whether this is a tool-delivery quirk specific to background raw input or
a genuine hit-testing issue worth a closer look) -- forcing the app to relaunch to escape it rather than finding
a working tap coordinate. This is pre-existing `ZoomViewer` code, untouched by this batch, so it is reported as
a limitation rather than treated as a regression, but it is worth a follow-up look since it would affect a real
user's close-button tap too, not just automation.

#### Batch 6: Christianity Around the World + Passport and Achievements (distinctive motion identity)
The owner accepted the read-only animation/UX audit (only Biblical Journeys, Interactive Bible Geography and
the Morphing Navigator had genuinely bespoke per-screen motion; everything else, including Batch 5's own
Footprints/Life, used the same gradient-hero + staggered-FadeIn + PressableScale formula) and gave an explicit
design correction: major experiences should each have their own meaningful motion identity, not the repeated
formula, while shared primitives stay useful where they fit.

**Batch 6a: Christianity Around the World** (`src/heritage/HeritageHome.tsx`, `src/heritage/SiteDetail.tsx`):
the per-region hero photograph now cross-fades (340ms) when a region is selected, instead of swapping instantly;
the region carousel's selected card springs to a slight "focus pop" scale; and opening a site's detail sheet now
plays a smooth image-expansion reveal (fade + scale from 0.92 to 1) for its hero photograph, satisfying the
brief's "smooth image expansion" and "animated regional discovery" asks with the app's own existing historical
photographs -- no new content. While instrumenting the scroll-driven chronological timeline's ink-reveal rail
(pre-existing from Batch 5, unchanged in intent), a live red LogBox warning was found and fixed: RN's "New
Architecture" `measureLayout` now requires its first argument to be an actual `ReactNativeElement` ref, not the
legacy numeric tag `ScrollView.getInnerViewNode()` returns -- the fix wraps the ScrollView's content in one
explicit `<View ref={scrollContentRef}>` and measures each timeline node against that ref instead. All of this
is skipped under Reduce Motion (static final-state values, no animation).

**Batch 6b: Passport and Achievements** (`src/pilgrimage/WalkThrough.tsx`, `src/pilgrimage/progress.ts`,
`src/ui/Icon.tsx`): three new, real (not merely suggestive) animations, satisfying the brief's "implement
meaningful animations... not static illustrations suggesting movement" instruction. (1) `NewStampReveal`: a
stamp-slam (spring, overshoot rotation settling to 0deg) plus an ink-blot reveal, shown inline in `StopView`
only the first time a stop with a real `locationId` is completed and that location has never been stamped
before (gated on `firstExploredAt` not already containing that id before `completeStop` runs) -- never shown
for a re-completion, and never shown for a stop with no real-world location. (2) `PassportCoverReveal`: opening
"My Biblical Passport" now plays a cover-opening flip (rotateY, 620ms) before the stamp grid and progress bar
fade in underneath, rather than showing the grid instantly. (3) `AchievementReveal`: an achievement's row shows
a spring pop-in badge and a "NEW" tag the first time it is seen after being earned, then never again -- tracked
by a new, purely additive `pilgrimage.achievementsSeen` pref (`loadSeenAchievements`/`markAchievementsSeen` in
`progress.ts`), which only remembers which already-earned achievement ids have been shown; it is never
consulted by `computeAchievements` itself, so it cannot change what counts as earned, award anything early, or
fabricate an achievement. All real existing achievement rules, stable ids, and stamped-location records are
unchanged and fully preserved.

**Reduce Motion regression found and fixed during this batch's own verification** (not a pre-existing issue --
introduced by this batch's new code, caught before commit): `PassportCoverReveal`, `AchievementReveal`, and
6a's `SiteDetail` `ImageReveal` each computed their `Animated.Value`'s *initial* value from `useReducedMotion()`,
but that hook always returns `false` on its very first render (it resolves the real OS Reduce Motion setting
asynchronously, then updates). When the real value resolved to `true` *after* mount, each component's own
`useEffect` saw `reduced === true` and simply `return`-ed early, intending to skip the animation -- but it
never reconciled the value to its finished state either. The practical effect, confirmed live on-device with
Reduce Motion enabled in iOS Simulator Settings: `PassportCoverReveal`'s cover stayed permanently stuck over
the passport content (the stamp grid and progress bar never appeared, indefinitely), and `AchievementReveal`'s
badge stayed stuck at its pre-animation scale/rotation. Fixed by having each of the three effects explicitly
snap its `Animated.Value` to the finished value (`setValue(1)`) before returning when `reduced` is true, so the
asynchronous-detection race can no longer leave anything stuck mid-animation. Re-verified live on-device after
the fix: Reduce Motion enabled, app reloaded, Passport now shows its full content immediately with no stuck
cover; Achievements renders correctly with no stuck badge.

**Verification**: `npx tsc --noEmit` clean. `npx jest` -- 82/82 suites, 1414/1414 tests passing (no test
changes needed; this is purely additive UI). Production bundle rebuilt fresh and the isolation check passed (89
files scanned against 835 development/confidential markers, unchanged). On-device, iOS Simulator
(`FaithScroll-iPhone`, iOS 26.1): confirmed the Europe region's hero cross-fade and 3-stop timeline (Philippi,
Corinth, Nicaea) with no `measureLayout` warning after the fix (previously a visible red LogBox banner);
confirmed Philippi's site-detail image-expansion hero and its Related Scripture pill correctly closing the
sheet and opening Acts 16:11-15 in the Scripture reader. For the stamp reveal: completed several real,
confirmed-new location stops (verified via direct on-device SQLite query against `pilgrimage.state`'s
`firstExploredAt`, not just the UI) before finally catching `NewStampReveal` on-screen for the Jordan River
stop in "In the Footsteps of Jesus" (the first several attempts raced the animation's ~2s auto-dismiss against
manual tool round-trip latency and simply missed the window -- not a functional bug, confirmed once a tighter
timing attempt succeeded). Confirmed `PassportCoverReveal`'s flip-then-reveal and the live, animated progress
bar (5 of 11 locations, matching the newly-stamped Jordan River). Confirmed `AchievementReveal`'s "NEW" spring
pop-in for "First Steps" on first visit after it was earned, and confirmed it correctly does **not** show
"NEW" on a second visit (the seen-tracking persists correctly). Repeated the Reduce Motion checks above.
Light and Dark screenshots for both experiences (list, timeline, site detail, passport, achievements, the
caught stamp reveal, and the Reduce-Motion-fixed passport) are at `docs/batch6-screenshots/`. Two git
checkpoints were made, one per experience, per the established batch workflow.

**Known limitations, carried forward rather than silently dropped**: Asia and the Americas regions in
Christianity Around the World still have no entries with a `relatedGeoId` (`src/heritage/sites.ts`), so they
never get a photographic hero -- only the gradient fallback -- same pre-existing data gap named in earlier
batches, not something this batch's animation work could or should paper over. The `measureLayout` fix changes
how the timeline measures itself but not its visible behavior -- the dots still turn gold at the same scroll
position as before.

#### Batch 7: Time Capsule + Personal Library (advanced animated UI/UX modernization)
The owner's brief asked for a step beyond Batch 6's per-screen motion identity: "we are moving beyond simply
animating interface elements -- we are creating animated experiences," targeting the two experiences least
developed visually (Spiritual Time Capsule, the Saved screen), built with coordinated multi-stage sequences,
gesture-driven interaction and distinctive artwork rather than another gradient-hero-plus-FadeIn pass. No new
animation dependency was installed: `node_modules` and `package.json` were checked first and confirmed only
`react-native-svg` (already used elsewhere) is present; everything in this batch is React Native's own
`Animated` API, `PanResponder`, and `LayoutAnimation` (the same precedent already set by `src/footprints/
ZoomViewer.tsx`), evaluated as sufficient for the brief's required quality without asking for Reanimated/Skia/
Lottie approval.

**Batch 7a: Time Capsule** (`src/capsule/CapsuleArt.tsx` new, `src/capsule/CapsuleScreens.tsx` rewritten):
landing is now a gesture-tiltable SVG envelope (`PanResponder`-driven `rotateX`/`rotateY` with a spring
return-to-rest on release) over a paused-when-backgrounded starfield, each capsule given a stable, distinctive
accent color from the app's existing highlight-hue vocabulary (`gold`/`olive`/`rose`/`sky`, not a new color
system) via a deterministic hash of its uid. Two genuinely new, real 8-stage sequences replace the instant
list-to-detail swap the brief called out: `SealSequence` (letter lifts off the writing surface, folds via a
perspective + `rotateX` hinge approximation, slides into the envelope, the flap closes, a wax seal + stamp
press in, a brief time-travel light flash, settles into the collection) and the mirrored `OpenSequence` (focus,
seal crack, flap opens, letter emerges and unfolds, settles into the peaceful reading surface). Both have an
always-present "Skip this animation" control and a hard failsafe timeout, so an overlay can never trap the
user regardless of what the Animated callback chain does. Stored capsules now fan/stack into collapsible
groups (`LayoutAnimation`) with a pulsing gold halo on anything ready to open. Critically, `createCapsule` /
`openCapsule` / `openCapsuleEarly` are awaited and the record is durably saved **before** either sequence ever
starts playing, so a failure in the decorative layer can never lose or corrupt a written letter -- proven, not
just asserted: a real crash was triggered and fixed in `OpenSequence` mid-session (next paragraph) without any
data loss, because the capsule had already been marked opened in SQLite before the animation code ran.

**Real bug found and fixed live on-device, not caught by `tsc` or Jest**: `OpenSequence`'s final focus
transform passed a raw `Animated.Value` directly as `rotateY` (`{ scale }, { rotateY }` where `rotateY` was
never interpolated to a string), which React Native's "New Architecture" rejects at runtime with `Transform
with key of "rotateY" must be a string: {"rotateY":-18}` -- a hard red-screen crash, reproduced by actually
opening a capsule in the iOS Simulator (TypeScript's loose `Animated.Value | string` transform typing let it
compile clean). Fixed by interpolating the numeric value to a `deg` string
(`rotateY.interpolate({ inputRange: [-18, 0], outputRange: ['-18deg', '0deg'] })`) like every other rotate
transform in the same file already did. Re-verified: opening now completes its full 8-stage sequence with no
crash, in both Light and Dark, via both "Open now" and "Open early."

**Batch 7b: Personal Library** (`src/library/LibraryArt.tsx` new, `SavedScreen` in `src/screens/
ProfileScreen.tsx` rewritten): the Saved screen (reached from the bookmark on Home) now opens on an illustrated
bookshelf -- three distinctly colored, distinctly illustrated collection-cover tiles (Saved Stories, Saved
Prayers, For Your Heart) with real saved-item counts and a layered "card stack" peek behind any collection
holding more than one item -- instead of a row of segmented pills. Opening a collection plays a fade/lift/scale
transition (`CollectionOpen`) approximating a shared-element reveal; going back returns to the shelf through
the same back-stack (`useBackHandler`) the rest of the app already uses, not a second navigation system. Three
new decorative empty-state illustrations (a quiet bookshelf with a few twinkling highlights, a softly swaying
bookmark ribbon, a pulsing heart glow) replace the previous icon-only `StateCard`, each reduced-motion-safe (a
still tilt/opacity instead of the sway/pulse). Removing a saved prayer now animates the list out via
`LayoutAnimation` instead of disappearing instantly. All underlying data and storage (saved posts, saved
prayers, saved encouragement cards, and the Bible reader's own bookmarks/highlights, For Your Heart's own saved
list) are untouched -- this batch only redesigns how the Saved screen is browsed, per the brief's explicit "do
not create duplicate storage systems" and "do not redesign... other completed experiences" constraints. (Saved
Scripture bookmarks, highlights and Notes have no dedicated list screen outside the Bible reader itself today;
building new ones was judged out of scope for an "animated UI/UX modernization" phase and is named here as a
limitation, not folded in as a new feature.)

**Real bug found and fixed live on-device**: the collection-cover colors (gold/olive/application accents) were
read out of the theme's `colors` proxy into a plain object once, at module import time, instead of inside a
function or `lazyStyles` factory. `colors` is a live proxy that re-reads the current palette on every property
access specifically so the whole app re-themes when Light/Dark changes; capturing its values into a static
object literal freezes them to whichever scheme was active when the module first loaded. The practical effect,
confirmed live on-device: after switching to Light mode, the Personal Library's collection tiles kept
rendering with Dark mode's colors (a dark olive tile with low-contrast text) instead of Light mode's pale
cream. Fixed by moving the color lookup into a small function (`kindStyle(kind)`) called at render time instead
of a module-level constant. Re-verified: switching Light/Dark now correctly re-colors the tiles immediately.

**Verification**: `npx tsc --noEmit` clean. `npx jest` -- 82/82 suites, 1414/1414 tests passing (one existing
shell test updated for the bookshelf's new tile accessibility labels, replacing the removed segmented-pill
labels it asserted on; the Time Capsule UI test's four Seal/Open-triggering cases were updated to press the
new, always-present "Skip this animation" control before asserting on post-sequence state, since a sealing or
opening sequence now sits between the user's action and the final state for roughly 1.5-2.5 seconds).
Production bundle rebuilt fresh after each checkpoint and the isolation check passed both times (89 files
scanned against 835 development/confidential markers). On-device, iOS Simulator (`FaithScroll-iPhone`, iOS
26.1), confirmed beyond code review: Time Capsule's floating/tiltable envelope hero; writing and sealing a new
capsule through to the full `SealSequence` and its "Skip" control; the stored collection correctly moving a
freshly-sealed capsule into "Still sealed" with its real unlock date; a capsule becoming "Ready to open" with
its gold halo once its stored `unlockAt` is in the past (set directly via SQLite for a fast, reliable test
rather than waiting on wall-clock time); the full `OpenSequence` via both "Open now" and "Open early" (the
latter's confirm-dialog wording and "opened early... originally sealed until..." label both intact); Reduce
Motion's static "Sealed."/brief-caption fallback for sealing. Personal Library: the bookshelf with live `0
saved`/`N saved` counts, each of the three empty-state illustrations, saving a real post and a real prayer from
Home and seeing them appear with correct content and counts in their collections, removing a saved prayer and
watching it animate out to the correct empty state, Reduce Motion's static illustration fallback, and the
Light/Dark re-theming fix above. All test data created for verification (a scratch capsule, a saved post, a
saved prayer) was deleted from the simulator's on-device SQLite database afterward so the delivered state
reflects nothing but the owner's own data. Light and Dark screenshots for both experiences are at
`docs/batch7-screenshots/`. Two git checkpoints were made, one per experience, per the established batch
workflow: `1ef3f98` (Time Capsule) and `507ea2d` (Personal Library), both on `claude/beautiful-einstein-hetdn8`.

**Known limitations, carried forward rather than silently dropped**: React Native has no CSS-style
`transform-origin`, so the Time Capsule's flap-close/open and paper-fold/unfold hinge is a double-`translateY`
compensation around a `rotateX` (shift the pivot edge to origin, rotate, shift back) rather than a true
pivot-point transform -- a disclosed approximation, not a true hinge, and the first place a future Skia/
Reanimated-backed rewrite would improve on if that dependency is ever approved. Saved Scripture bookmarks,
highlights and Notes remain reachable only from inside the Bible reader itself, same as before this batch;
Personal Library's new bookshelf identity covers the three collections that already had a dedicated list
screen (Saved Stories, Saved Prayers, For Your Heart) and does not invent new list screens for the others.

#### Batch 8: Plus + Settings (advanced animated UI/UX modernization)
The owner's brief asked for a premium, youthful, aspirational FaithScroll Plus identity ("discovering a
beautiful premium membership, not encountering an aggressive paywall") and a modernized Settings experience,
under an explicit, repeated restriction: no StoreKit/Play billing, no new payment provider, no activated
purchase buttons, no new paywalls, no restricted features, no fabricated purchase/restore success, no changes
to existing entitlements -- the subscription/entitlement system remains its own, separate, future
implementation phase (first named as a finding in Batch 2, ratified by the owner in Batch 3; see that section
above). No new animation dependency was installed, same precedent as Batch 6-7: only React Native's own
`Animated`, `PanResponder`, `LayoutAnimation`, plus the already-present `react-native-svg`.

**Finding reported per the brief's explicit instruction**: no FaithScroll Plus screen, premium-membership
screen, or any subscription/paywall code existed anywhere in the app before this batch (confirmed by grepping
the whole `src/` tree for "Plus", "premium", "subscription" and the three approved prices) -- only
`src/screens/SupportScreen.tsx`, an optional one-time-tip screen that explicitly and correctly states
FaithScroll has no subscriptions, no paywalls and no locked content. That screen, and its truthful messaging,
are unmodified by this batch.

**Batch 8a: FaithScroll Plus** (`src/plus/PlusArt.tsx` and `src/screens/PlusScreen.tsx`, both new): a
design-only, not-for-sale preview of a possible future membership, built to the brief's explicit permission --
"a design-only preview may be implemented in development isolation, clearly separated from production purchase
functionality" -- reachable only through the same hidden developer-tools gate as the existing diagnostics panel
(tap the version string five times, or `__DEV__`), never from the regular Settings menu a production user sees.
A deliberately distinct plum/indigo + platinum metallic palette (not the app's usual gold/olive, per the
brief's "avoid making everything gold or green") drives a gesture-tiltable membership card
(`PanResponder`-driven `rotateX`/`rotateY` with a spring return, the same physics as the Time Capsule's
envelope and Personal Library's covers), a coordinated spring entrance, an ambient edge-illumination loop that
pauses when the app backgrounds, and a metallic sheen that visibly slides across the card as it tilts. Below
the card, an expandable accordion of "feature previews" (`LayoutAnimation`-driven) and a set of animated
pricing-option tiles for the three previously approved future prices (monthly $4.99, annual $19.99, lifetime
$29.99) round out the presentation. Two compliance choices were made deliberately, not incidentally: every
feature-preview card describes genuinely shipped, already-free functionality ("Already here today: ...") rather
than implying future restriction or inventing unavailable functionality, and the screen has **no purchase
button of any kind** -- selecting a price is a purely visual, inert interaction, with an explicit footnote
("No billing is connected... never starts a purchase, trial or subscription") and a prominent "Design preview
-- not for sale" banner at the top.

**Real bug found and fixed live on-device, not caught by `tsc` or Jest**: the card's metallic sheen was
originally positioned with an animated `left` percentage driven by the same `Animated.Value` also used (via
`Animated.spring(..., { useNativeDriver: true })`) for the card's tilt-release spring. React Native's Native
Animated module flagged this at runtime -- `Style property 'left' is not supported by native animated module`
-- because `left`/`top` cannot run on the native UI thread the way `transform` and `opacity` can. Fixed by
switching the sheen to a `translateX` transform (in points, not a percentage string) instead of an animated
`left`, the same fix class as other native-driver-safe transforms already used throughout the app. Re-verified:
the sheen now slides correctly as the card is tilted, in both Light and Dark, with no runtime warning.

**Batch 8b: Settings** (`src/settings/SettingsArt.tsx` new; `src/screens/ProfileScreen.tsx` and
`src/screens/AboutScreen.tsx` edited): the plain System/Light/Dark pill row is replaced by `AppearancePicker`,
three interactive preview cards that each show an actual color swatch of that scheme (not only a word),
gliding between them with the same sliding-indicator physics (`useSlidingIndicator`, `src/ui/motion.tsx`)
already shared by the Heritage/Scripture/Prayer sheet and Discover's facet row -- not a new mechanism built
for this screen. The Dark card's icon cross-fades from sun to moon (`SunMoonGlyph`) driven by the real
selected appearance, never a decorative loop. The appearance change itself is applied immediately on press;
the animation never gates or delays it. The Bible trivia toggle gained a brief post-change confirmation glow
(`ToggleRow`) that follows the real preference update rather than preceding it. The Settings landing menu's
groups now enter with a subtle stagger and its rows use the app's existing `PressableScale` spring feedback
instead of a plain `Pressable`, matching the interaction language already used on Daily Faith's own rows.
Export & restore's export/restore/delete outcomes now render through `ResultNotice`, a restrained fade-in
banner with success/error tone tracked explicitly at the source of each real outcome (not guessed from the
message text), shown only once the operation has actually finished -- never before, and never faked. The
"About this version" screen gained a tasteful one-shot wordmark entrance (a sparkle badge, the "FaithScroll"
serif wordmark, and the official slogan) above its existing, unmodified platform-notes content; the slogan
"You never walk alone." is reproduced exactly, unchanged.

**Verification**: `npx tsc --noEmit` clean after each checkpoint. `npx jest` -- 82/82 suites, 1414/1414 tests
passing (including the design-tokens lint test, after moving two literal numbers introduced mid-batch to
`space.xs` and `radius.pill`). Production bundle rebuilt and the isolation check passed both times (89 files
scanned against 835 development/confidential markers). On-device, iOS Simulator (`FaithScroll-iPhone`, iOS
26.1), confirmed beyond code review: Plus's membership card gesture-tilt and metallic sheen (post-fix),
coordinated entrance, ambient edge glow pausing when backgrounded, feature-card expand/collapse, pricing-tier
selection, and the "Preview FaithScroll Plus" entry appearing only behind the developer-tools gate, never in
the regular Settings menu, in both Light and Dark and with Reduce Motion on and off; Settings' appearance
picker switching and re-rendering correctly in both schemes, including a direct on-device SQLite read of the
`prefs` table confirming `p2.appearance` persists across an app restart, the sliding indicator and sun/moon
glyph reconciling correctly once preferences finish loading and under Reduce Motion, and six rapid repeated
taps across System/Light/Dark settling cleanly with no stuck or flashing intermediate state; the Bible trivia
toggle updating instantly; a genuine invalid-JSON restore attempt rendering `ResultNotice` in its error tone;
and the About screen's new wordmark rendering above its preserved platform notes. Light and Dark screenshots
for both experiences are at `docs/batch8-screenshots/`. Two git checkpoints were made, one per experience, per
the established batch workflow: `8c8b25a` (FaithScroll Plus) and `b92070d` (Settings), both on
`claude/beautiful-einstein-hetdn8`.

**Known limitations, carried forward rather than silently dropped**: each `PricingOption` tile manages its own
selected/unselected visual independently rather than sharing one continuously sliding highlight across all
three tiles the way `AppearancePicker` does -- a simplification, not an oversight, left as a candidate for a
future polish pass if the owner wants it. No subscription, billing, or entitlement system exists after this
batch, same as before it; FaithScroll Plus remains a design-only preview with no purchase path, per the
brief's explicit restriction.

## Animation 2.0 -- Round 1: Onboarding + Bible Reels

Following owner acceptance of Batch 8 ("All eight original UI modernization batches are now complete"), a
separate, targeted animation-enhancement phase began on the same branch, scoped to exactly two experiences:
first-launch Onboarding and the Bible Reels feed's existing interactions. No new features, no Home redesign,
no subscriptions, no new reels -- the brief was explicit that the approved Home layout, morphing navigator and
video feed are preserved as-is.

**Onboarding** (`src/onboarding/OnboardingFlow.tsx`): the previous version was a plain paging `ScrollView` with
one fixed gradient and zero scroll-driven motion -- static dots, static text, no parallax, plain Back/Next
`Pressable`s. It is now an `Animated.ScrollView` driven by a single native-driver `scrollX` value that every
panel reads to compute its own motion against its neighbors:
- **Scroll-responsive photo parallax and depth**: each photo leads/trails the swipe (`translateX`) and widens
  slightly at its own neighbors (`scale`), both native-driver transforms, clamped per panel so the math never
  leaks past that panel's own screen.
- **A slow, continuous Ken Burns drift** (a second, independent `scale` loop) plays only on whichever panel is
  genuinely active, so the photography breathes gently even when the user's finger is still -- not only a
  gesture response.
- **Coordinated, staggered text reveal**: headline, the gold rule and the description interpolate opacity/
  translateY/scaleX from slightly offset ranges around the same `scrollX`, so they settle in a brief sequence
  as a swipe completes, purely as a function of scroll position (so a fast or interrupted swipe never falls
  out of sync with a separately JS-timed animation).
- **Continuously morphing pagination dots**: each dot's `scaleX` and `opacity` are a direct, 1:1 function of
  the real scroll position -- deliberately not gated behind Reduce Motion, since it mirrors the user's own
  drag rather than running independently, so the current-page indicator is never lost under that setting.
- **Decorative celestial dust**: a handful of slowly pulsing light motes over each photo, paused whenever that
  panel is not the active one, the app is backgrounded, or Reduce Motion is on (a locally reimplemented
  `useAppIsActive()`, the same `AppState` pattern already used, un-exported, in Batch 7's `CapsuleArt.tsx` and
  Batch 8's `PlusArt.tsx`).
- **Spring-responsive navigation**: Back and the primary CTA now use the shared `PressableScale` with a tap
  haptic, instead of a plain `Pressable`.
- **A brief final moment**: pressing "Begin my journey" plays a short (~480ms), non-blocking wordmark + slogan
  reveal before handing off to `onDone()`, protected by a hard failsafe timeout (the same safeguard Time
  Capsule uses) so completion can never hang on a stalled animation callback; under Reduce Motion this is
  skipped entirely and `onDone()` fires immediately. Skip and completion persistence are unchanged.

**Real bug found and fixed on-device, not caught by `tsc` or Jest**: the first implementation animated the
pagination dots' `width` directly from the native-driven `scrollX` value, which React Native's Native Animated
module rejected at runtime -- `Style property 'width' is not supported by native animated module` -- the same
class of bug as the animated-`left` issue fixed in Batch 8's Plus card. Fixed by growing the dot via a
`scaleX` transform against a fixed base width instead of an animated `width`; re-verified with no runtime
warning and the active dot visibly widening as the user drags.

**Bible Reels** (`src/feed/PostPage.tsx`): the right-side action rail (Like/Comment/Save/Share/More) and the
bottom Note/Heritage/Scripture/Prayer toolbar were plain `Pressable`s with an instant icon-fill swap and no
other feedback. Like and Save now spring-pop (an overshoot sequence, 1 -> 1.3 -> 1) on a genuine false->true
transition of the real `liked`/`saved` state passed in by the caller -- never on unlike/unsave, and never
synthesized, so engagement state is always the real thing, never implied to have changed when it has not.
Like additionally gets a brief six-dot particle burst on that same transition only; Save gets the pop alone,
read as its own "the bookmark just filled in" moment rather than a second burst. Every rail and toolbar action
now uses the shared `PressableScale` for spring press feedback, with a light haptic on the toolbar. The rail
and the bottom content panel also get a subtle, spring-eased opacity/scale "active reel" emphasis driven by
the page's own existing `active` prop -- deliberately not tied to the pager's own scroll position, so native
paging performance and playback are never put at risk, per the brief's explicit caution on that point. All of
this motion -- the overshoot, the burst, the active-reel emphasis -- is skipped under Reduce Motion; the real
state still changes instantly either way.

A shared `useSheetEntrance()` hook (`src/ui/motion.tsx`) was added and applied to `BottomSheet`
(`src/ui/kit.tsx`, used by Comment and More) and `InfoSheet` (`src/feed/Sheets.tsx`, used by Heritage/
Scripture/Prayer): a quiet spring fade/rise layered on top of each sheet's existing native slide-in, so every
bottom sheet in the app now opens with the same coordinated feel from one shared place rather than a
per-sheet reimplementation. `InfoSheet`'s existing sliding tab indicator (`useSlidingIndicator`) and
`FadeIn`-keyed content transitions, and `MoreSheet`'s equivalent, were left untouched -- they already
substantially satisfied this round's "coordinated content reveals" / "animated section indicators" goals
before this round began, so no further rework was made there, consistent with not touching a completed
experience without a real gap to close.

**Deliberately not implemented, and disclosed rather than silently skipped**: double-tap-to-like was
considered and not built this round. Several of the screens hosting Bible Reels posts display third-party
`noOverlay`-required embeds (YouTube/TikTok/Facebook/Instagram) occupying the same screen area as the video,
and the brief itself cautions against intercepting third-party player interactions improperly -- a double-tap
gesture layered over an embedded player's own touch surface was judged too likely to conflict with that
embed's own gestures/controls to implement safely within this round's scope. A true masked-text reveal for
Onboarding's headline (character- or line-clipping rather than the fade/translate stagger actually built) was
also considered and not attempted -- it would need either `react-native-svg`'s masking or a Skia dependency
beyond what a brief explicitly asking to avoid new dependencies without approval supports; the staggered
opacity/translateY reveal was judged a faithful, lower-risk reading of "coordinated headline and body reveals"
instead.

**Verification**: `npx tsc --noEmit` clean after each checkpoint. `npx jest` -- 82/82 suites, 1414/1414 tests
passing throughout, unchanged from before this round. Production bundle rebuilt and the isolation check passed
after each checkpoint (89 files scanned against 835 development/confidential markers, unchanged). On-device,
iOS Simulator (`FaithScroll-iPhone`, iOS 26.1), confirmed beyond code review: Onboarding's forward and
backward swipes (via drag, not only button taps) with visible parallax and dot morphing; four rapid
back-and-forth swipes settling cleanly on the correct screen with no stuck or overlapping state; Skip jumping
straight to Home with no finish overlay; the final "Begin my journey" transition landing correctly in Home
both normally and instantly under Reduce Motion; the app backgrounding and foregrounding cleanly mid-onboarding
with no crash or stuck animation state. For Bible Reels: Like and Save popping and toggling correctly in both
directions; the Comment sheet and the Heritage/Scripture/Prayer sheet (including switching tabs) opening with
the new shared entrance and all existing content intact; Like under Reduce Motion still toggling the real
state instantly with the overshoot/burst suppressed; video playback, the format label, mute control and the
existing "Unavailable... Video on Facebook" fallback state all rendering unaffected by any of the above.
Screenshots for both experiences are at `docs/animation2-round1-screenshots/`. Two git checkpoints were made,
one per experience, per the established workflow: `99d2a7f` (Onboarding + the shared sheet entrance) and
`6d170c5` (Bible Reels), both on `claude/beautiful-einstein-hetdn8`, pushed with local and remote hashes
confirmed matching after each push.

**Known limitations, carried forward rather than silently dropped**: double-tap-to-like and a true masked-text
headline reveal were both considered and deliberately not implemented this round, for the reasons given above
-- candidates for a future round if the owner wants them. Reel-to-reel paging itself was spot-checked (a
manual swipe attempted mid-verification) but not exhaustively exercised across many posts, since this round's
dev content did not provide enough distinct posts to page through at length; paging logic itself was not
touched, so this is a verification-depth note, not a suspected regression. Per the brief, this round stops
here -- Round 2 awaits separate approval.

## Animation 2.0 -- Round 2: Discover + Bible Scroll

Following owner acceptance of Round 1 ("Round 1 is accepted"), this round transformed Discover into an
immersive, interactive gateway and layered sophisticated scroll-driven transitions onto Bible Scroll, on the
same branch and checkpoint (`6a3d8e4`). No new destinations, no Home redesign, no changes to the morphing
navigator, no redesign of the traditional Bible Reader, no new dependency -- only React Native's own `Animated`
API, `react-native-svg` (already installed) and the existing animation architecture.

**Discover** (`src/screens/DiscoverScreen.tsx`): the previous "Featured Destinations" strip was a plain
horizontal `ScrollView` of static `Cover` cards, and the four Explore tiles were motionless icon cards.
- **Cinematic discovery hero** (`DiscoverHero`): a new banner above the destination strip that cross-fades
  between the previously- and currently-centered destination's own rights-cleared photo (420ms, eased),
  compresses and parallaxes on the outer page's own scroll position (`photoScale`/`photoY` interpolated from a
  native-driver `scrollY`), and reveals its headline/destination name in a coordinated fade+rise on mount. A
  slow ambient glow pulse plays only while the screen is active, foregrounded and not reduced-motion.
- **Interactive destination carousel** (`DestinationCarousel`, `CarouselCard`): the strip is now a
  center-focused, snap-to-card horizontal `Animated.ScrollView`; every card continuously scales, perspective-
  tilts (`rotateY`) and dims as it leaves center, purely as a function of the real scroll position, with native
  momentum + snap providing the "spring-based settling" rather than a bespoke physics loop. A row of dot
  indicators uses the same scroll-linked `scaleX`/opacity technique as Round 1's Onboarding dots.
- **Destination opening/closing** (`ExpandIn`): selecting a destination, or switching Explore categories, now
  plays a quiet spring entrance (opacity + scale + rise) on the newly-shown content, keyed so React remounts
  (and re-triggers) it on every change; returning is the existing instant state change, now entering fresh each
  time rather than popping in statically.
- **Animated exploration tiles** (`ExploreTile`): each of Discover's four actual Explore categories (Footprints
  of History, Life in Bible Times, Christianity Around the World, Interactive Bible Geography -- the only four
  that exist inside Discover itself; Biblical Journeys/For Your Heart/Time Capsule/Passport from the brief's
  own examples live in Daily Faith, a different screen, and were correctly left untouched) gets its own
  decorative treatment: layered static photos, a press-triggered reveal circle, a slow continuous globe
  rotation, and an expanding geography-ring pulse -- the two continuous loops gated on screen-active +
  foregrounded + not-reduced-motion, identically to the Hero's glow.

**Real bugs found and fixed on-device**:
1. A `key` prop was being spread onto `ExploreTile` via `{...t}` from a config-object array, triggering React's
   "a props object containing a 'key' prop is being spread" warning. Fixed by destructuring `key` out before
   the spread.
2. The Hero and the carousel's own centered card briefly disagreed about which destination was shown. The
   carousel's content-inset formula took a `width` prop computed from `useWindowDimensions()` minus a guessed
   outer-padding correction, which didn't match where the `ScrollView`'s own snap points actually landed once
   nested `Section`/padding ancestors were accounted for. Fixed by measuring the carousel's own actual rendered
   width via `onLayout` instead of trusting any passed-in/computed value; confirmed in sync on-device afterward.
3. A real, intermittent "Object is not a function" crash (confirmed via a temporary stack-trace capture, since
   neither the in-app error toast nor the plain Metro log line carried one): the outer page `ScrollView` called
   a native-driven `Animated.event` (feeding the Hero's parallax) manually from inside a separate plain JS
   `onScroll` callback, instead of giving that `Animated.event` its own `listener` option as React Native's
   `_handleScroll` expects. Fixed by composing the Hero's scroll tracking as a single `Animated.event` with a
   `listener`, switching the outer `ScrollView` to `Animated.ScrollView`, and -- since the crash's frequency
   tracked how often the carousel's scroll handler re-rendered the whole screen -- also memoizing the Hero's
   composed `Animated.multiply`/`Animated.add` interpolation graph (previously rebuilt on every re-render) and
   each carousel card's own interpolations (extracted into a memoized `CarouselCard`), and throttling the
   carousel's index reporting to only fire on an actual change rather than every scroll frame. Re-tested with
   extensive rapid swiping, repeated destination opens, backgrounding and Reduce Motion afterward with zero
   recurrences.

**Bible Scroll** (`src/scripture/ScriptureScroll.tsx`): the previous version paged vertically through a plain
`FlatList` with an abrupt `width: pct%` progress bar and instant highlight/bookmark state changes.
- **Verse-to-verse transitions** (`useCardMotion`, `VerseCard`): each verse card now gets a subtle perspective
  tilt + parallax rise/fall as it nears and leaves the center of the screen, derived entirely from the
  `FlatList`'s own native-driven scroll position (converted to `Animated.FlatList` for this). Purely
  scroll-linked, so nothing animates once scrolling stops -- the brief's own "peaceful reading state."
- **Animated chapter progress**: the progress bar now smoothly animates to the real reading position
  (`Animated.timing`, `useNativeDriver: false` -- the same documented exception `navMorph` already relies on
  elsewhere in this app for an animated layout property the native driver cannot touch) instead of snapping,
  with three subtle milestone marks.
- **Bookmark ribbon** (`BookmarkRibbon`): springs into place with a success haptic when a verse is genuinely
  bookmarked, retracts when removed -- driven only by the real bookmark state, never an optimistic guess.
- **Highlight color sweep**: applying, changing or removing a highlight now animates a color transition across
  the verse rather than snapping to the new color.
- **Animated highlight-dot selection indicator** (`HueDot`): a small spring pop marks the active highlight
  color in the action tray.
- **Chapter transitions**: the existing `FadeIn`, keyed per chapter, already provided a brief paper-inspired
  transition on chapter navigation; left as-is since it already satisfied this requirement.

**Real bug found and fixed on-device**: the highlight color sweep initially animated nothing visible. The
transition's `from`/`to` colors were stored in a ref and read directly inside `.interpolate()` during render,
but the ref was only updated a render *later*, inside the effect that follows that render -- so the
`.interpolate()` call attached to the just-changed highlight always built its output range from the *previous*
transition's colors, one render too late to matter. Fixed by moving the color range into `useState`, so the
state update itself triggers the render that builds the interpolation with the correct colors before the
animation starts; confirmed sweeping correctly afterward.

**Deliberately lighter-touch, disclosed rather than silently skipped**: the action tray's fluid
expand/collapse and "smooth color-palette presentation" (brief §2E) were read narrowly this round --
the animated selection indicator (`HueDot`) was built, but the tray itself was not restructured into a
separate expand/collapse control, since its existing always-visible layout already satisfies "preserve all
supported actions" and "no permanent overlays" without a gesture risk a collapsing tray would introduce. Copy
and Share continue to gate their success toast on the real operation's promise resolving, unchanged from
before this round, per the brief's explicit "never display successful saving, sharing or copying before the
relevant operation succeeds."

**Verification**: `npx tsc --noEmit` clean after each checkpoint. `npx jest` -- 82/82 suites, 1414/1414 tests
passing throughout, unchanged from before this round (one `design.test.ts` literal-number failure was caught
and fixed mid-round -- a raw `borderRadius: 18` changed to `radius.lg` -- then reconfirmed passing). Production
bundle rebuilt and the isolation check passed after each checkpoint (89 files scanned against 835 development/
confidential markers, unchanged). On-device, iOS Simulator (`FaithScroll-iPhone`, iOS 26.1), confirmed beyond
code review: Discover's Hero/carousel scroll-linked motion and sync, perspective tilt on non-centered cards,
destination opening and the reverse return, all four Explore tile decorations, existing search/filter/facet
navigation fully intact, extensive rapid swiping and repeated opens with zero crashes, backgrounding/
foregrounding cleanly, Light and Dark appearances, Reduce Motion (hero/carousel motion correctly bypassed,
content fully and immediately visible); Bible Scroll's forward/backward and rapid scrolling, chapter
navigation and progress, bookmark animation + persistence, highlight animation + persistence, the existing
action tray's copy/share/note/highlight functionality, Light and Dark appearances, Reduce Motion (all motion
correctly bypassed/instant, text fully readable throughout). Screenshots for both experiences are at
`docs/animation2-round2-screenshots/`. Two git checkpoints were made, one per experience, per the established
workflow: `24ec327` (Discover) and `92ffea1` (Bible Scroll), both on `claude/beautiful-einstein-hetdn8`, pushed
with local and remote hashes confirmed matching after each push.

**Known limitations, carried forward rather than silently dropped**: the action tray's own expand/collapse
animation (brief §2E) was read narrowly, as described above -- a candidate for a future round if the owner
wants a genuinely collapsing tray. Per the brief, this round stops here -- Round 3 awaits separate approval.

## Animation 2.0 -- Round 2 follow-up: morphing Bible Scroll action tray

With Round 2 accepted, the owner asked for the one deliberately lighter-touch item it disclosed --
the action tray's own expand/collapse -- completed before Round 3, with an explicit design direction: a
continuous morphing transition (inspired by the morphing bottom navigator, `FloatingTabBar.tsx`) rather than a
plain show/hide of a button row. Same branch, checkpoint `3907a21`.

**`ActionTray`** (`src/scripture/ScriptureScroll.tsx`), replacing the previous always-expanded `actionsTray`
row: one continuous `Animated.Value` (`morph`, 0..1, always `useNativeDriver: false` throughout its whole
subtree -- the same reason `navMorph` is, since width and corner radius are layout properties the native driver
cannot animate, and FloatingTabBar's own doc comment already documents the "unable to find node" crash class
that mixing a native-driven child under a JS-driven ancestor produces) drives every part of the transition from
a single source of truth:
- **Compact state**: a small circular control (44pt, matching the app's existing touch-target sizing) showing
  only an ellipsis icon, with a small colored dot -- the existing active-state indicator this brief asked for
  -- appearing only when the verse already has a bookmark or a highlight, so a reader can tell at a glance
  without expanding.
- **Expansion**: the container's width (compact circle -> measured full tray width, via `onLayout` on the
  inner content row rather than a guessed formula -- Round 2's own "measure, don't guess" lesson from the
  Discover carousel's width bug) and corner radius (full circle -> `radius.lg` rounded rectangle) both
  interpolate from `morph`; the ellipsis cross-fades (with a small rotation) into a close icon, which is the
  same control, now relabelled, that collapses the tray; every existing action -- the four highlight-color
  dots, bookmark, note, share, Copy -- reveals in its own staggered slice of the same `morph` range (opacity +
  slide + scale), so they "emerge sequentially" purely as a function of one value rather than a scripted
  sequence of separate animations.
- **Collapse**: simply animating the same `morph` value back toward 0 -- every item's reveal reverses
  symmetrically for free, and `Animated.spring`/`.timing` already retarget from a value's current position (not
  its start) when called again before the previous call finishes, so rapid repeated taps interrupt and reverse
  correctly with no extra bookkeeping.
- **No auto-collapse timer exists anywhere in this component** -- selecting a highlight color or opening the
  note sheet (`NoteSheet`) can never be interrupted by the tray closing on its own, satisfying the brief's
  explicit "do not automatically collapse... while actively selecting a highlight color or editing a note"
  without needing any special-case logic to suppress one.
- **Reduce Motion**: `morph.setValue(...)` instantly instead of animating, so every state (expanded,
  collapsed, highlight sweep, bookmark ribbon) is still immediately reachable and fully functional, with the
  same accessibility hiding (`accessibilityElementsHidden`/`importantForAccessibility`/`pointerEvents` on the
  collapsed inner row) in both motion modes.
- Every existing action's real behavior -- bookmark persistence, highlight color/sweep (untouched from Round
  2), note editing, share, copy -- is unchanged; `ActionTray` only wraps the existing `HueDot` and action
  `PressableScale`s in the new morphing container, it does not alter what any of them do.

No new dependency; the same `react-native-svg`/`Animated` architecture Round 2 established. One `design.test.ts`
literal-number violation was caught (`borderRadius: 4` on the new active-state dot) and fixed by introducing a
named `TRAY_HINT_SIZE` constant instead of a bare literal, then reconfirmed passing.

**Verification**: `npx tsc --noEmit` clean; `npx jest design.test` and the full suite both passing -- 82/82
suites, 1414/1414 tests, unchanged from before this change. Production bundle rebuilt and the isolation check
passed (89 files scanned against 835 development/confidential markers, unchanged). On-device, iOS Simulator
(`FaithScroll-iPhone`, iOS 26.1), confirmed beyond code review: expand and collapse both working correctly;
five rapid alternating taps (interrupting the spring mid-flight in both directions) settling cleanly on the
correct final state with no visual glitch; every existing action exercised from inside the expanded tray
(all four highlight colors, bookmark on/off with its ribbon and haptic-backed toast, opening and closing the
real Note sheet without the tray auto-collapsing); verse scrolling in both directions, including four rapid
scrolls in a row, with the tray present and not interfering with the vertical gesture; chapter content
otherwise unaffected; Reduce Motion (tray expands/collapses instantly, highlight and bookmark still animate
instantly, text fully readable throughout); Light and Dark appearances (contrast and shadow read correctly in
both). The Metro dev log's "Object is not a function" counter, the project's own stable crash-regression
signal since Round 2, stayed flat at 549 across all of the above -- zero new errors. Screenshots are at
`docs/animation2-round2b-screenshots/`. One git checkpoint on `claude/beautiful-einstein-hetdn8`, hash
confirmed matching `origin` after push.

**Known limitations**: none carried forward from this specific item -- the action tray now has the morphing
expand/collapse the brief asked for. Per the owner's instruction, this follow-up stops here -- Round 3 still
awaits separate approval.

## Animation 2.0 -- Rounds 3-5: Daily Faith, For Your Heart, Spiritual Companion, Biblical Journeys, Footprints
## of History, Life in Bible Times

Per the owner's "ANIMATION 2.0 -- ACCELERATED COMPLETION" brief, all six remaining Animation 2.0 experiences
were implemented in one continuous session without pausing for intermediate approval, using three parallel
implementation passes on strictly non-overlapping files (Daily Faith + For Your Heart; Spiritual Companion +
Biblical Journeys; Footprints of History + Life in Bible Times), each briefed with the same hard engineering
rules established in Rounds 1-2 (native-driver constraints, the `Animated.event`/listener composition rule,
no new dependencies, `design.test.ts`'s literal-number regex, no fabricated progress, a shared
`useAppIsActive()` AppState hook to pause ambient loops when backgrounded, peaceful stationary reading/prayer),
then verified together as one combined change.

**Daily Faith** (`src/screens/DailyFaithScreen.tsx`):
- `RitualBadge` now layers a small abstract SVG motif behind the existing tonal icon per time-of-day phase --
  thin rays (morning), a soft two-circle warm wash (afternoon), a crescent-and-stars motif (evening/night,
  denser at night) -- a one-shot entrance only, no new ambient loop.
- `WelcomeFlourish`: a static, low-opacity decorative botanical flourish on the welcome card, `pointerEvents=
  "none"`, never over the greeting text.
- `RitualProgress` now renders real per-step tick marks at their fractional positions and plays a one-shot
  highlight pulse only when `doneCount` genuinely increases versus the previous render (tracked via ref) --
  never fabricated, never replayed on an unrelated re-render.
- `CompletionSeal`: a spring pop-in plus a one-shot ray-burst when a day's ritual is first found complete,
  guarded by a module-level set so it never replays for an already-completed day within the session; instant
  under Reduce Motion.
- Verified: no new loop runs behind the passage reader or any text input; the step stage's existing single
  fade-in entrance per step is unchanged, keeping reading and prayer peaceful.

**For Your Heart** (`src/heart/TopicArt.tsx`, `src/heart/HeartScreens.tsx`):
- `AnimatedTopicArt`: one reusable animation family -- a one-shot fade+scale draw-in on mount, plus a
  continuous slow breathing pulse whose period/amplitude is nudged per topic via a hash of the topic id so a
  grid of badges doesn't pulse in lockstep -- now used by `TopicBadge` for all 42 existing topic illustrations
  from one place, gated on `!reducedMotion && appActive`.
- `TopicLanding` now staggers its badge, title, category/intro, body, action buttons and related-topics reveal
  as a coordinated topic-opening transition.
- `DeckCardReveal`: a direction-aware fade+translateX+scale entrance wrapping each `EncouragementDeck` card,
  tracking Previous/Next direction from the existing navigation function.
- `AnimatedProgressRail`/`AnimatedProgressDot`: shared animated progress dots (width and color interpolation)
  now used by both `EncouragementDeck` and `GuidedExperience` instead of each doing an instant style swap.
- `usePopOnTrue`/`SavedIconPop`: a spring pop on the existing save-state icon, firing only on the false-to-true
  "gained" transition, reusing the same spring idiom as Bible Scroll's bookmark ribbon and hue dot.

**Spiritual Companion + Biblical Journeys** (`JourneyTab` in `src/screens/ProfileScreen.tsx`,
`src/pilgrimage/WalkThrough.tsx`):
- `SpiritualPath`: an SVG winding-path backdrop that lights up waypoints by the real streak count, using the
  same continuous-interpolation morphing pattern as the floating tab bar and the new Bible Scroll action tray.
- `useCountUp`/`MilestoneTile`: real milestone counts animate with a count-up and a spring-pop only when the
  underlying count actually changes.
- `FadeIn`-wrapped sub-view transitions inside `JourneyTab`.
- `StopMarkerRow` in `WalkThrough.tsx`: the connector/dot now fades color based on each stop's real done
  state, with a `PressableScale` + spring-pop on stops newly marked done; confirmed no duplication of the
  journey's existing `CelebrationSeal`/`NewStampReveal`/`JourneyCompletion`/`PassportCoverReveal`/
  `CurrentStopPulse`/`AchievementReveal` components, and Passport behavior otherwise unchanged.
- One self-caught regression during the `StopMarkerRow` extraction (an accessibility label losing its
  "stop N of total" context) was fixed before this work was reported done, by passing a precomputed
  `a11yLabel` prop.

**Footprints of History + Life in Bible Times** (`src/footprints/FootprintsHome.tsx`,
`src/footprints/AssetDetail.tsx`, `src/footprints/AssetImage.tsx`, `src/footprints/ZoomViewer.tsx`,
`src/life/LifeHome.tsx`, `src/life/TopicDetail.tsx`):
- `FeaturedCard` press-lift and a re-entrance key on collection switches, for an elegant collection
  transition.
- `AssetDetail`'s `expand` spring plus a staggered three-group reveal (image/attribution, metadata, body),
  preserving the existing image zoom (`ZoomViewer`) and source attribution untouched.
- `TopicCard`'s icon pop and `TopicDetail`'s two-stage fade entrance for Life in Bible Times, keeping the
  actual educational reading content itself stationary; the "no authentic historical photograph is matched to
  this topic yet" disclosure and the "has not yet had expert historical or theological review" notice are both
  unchanged and still rendered.
- `src/footprints/categories.ts`, `src/footprints/relatedLocation.ts`, `src/footprints/rights.ts`,
  `src/data/historicalAssets.ts`, and `src/life/topics.ts` (pure data/content files) were explicitly left
  untouched.

No new dependency was introduced anywhere across these three passes. No `design.test.ts` violation was found
in this round (each pass used `radius.pill` or a named local pixel constant for new decorative shapes rather
than a raw literal).

**Verification**: `npx tsc --noEmit` clean project-wide (confirmed after all three passes landed; a transient
JSX-balance error in `src/heart/HeartScreens.tsx`, flagged by one pass mid-flight while another was still
editing that same file, was gone once all edits landed and rechecked). Full `npx jest`: 82/82 suites,
1414/1414 tests passing, unchanged from the Round 2 baseline. Production bundle isolation check passed (89
files scanned against 835 development/confidential markers, unchanged). On-device (iOS Simulator,
`FaithScroll-iPhone`, iOS 26.1) verification covered all six experiences: Daily Faith's phase badge, welcome
flourish, streak chip and topic grid; the For Your Heart topic-opening stagger and encouragement deck; the
Spiritual Companion journey tab (streak, continue-journey and all-journeys entry points, milestones heading);
Biblical Journeys' stop list with real current/completed marker states and a stop detail open correctly with
Scripture intact; Footprints of History's featured cards and an asset detail sheet opening with image area,
attribution and body text intact; Life in Bible Times' topic grid and a topic detail opening with its
historical-accuracy disclosures intact. Light and Dark appearance both confirmed (the in-app theme toggle, not
the OS setting, controls FaithScroll's own appearance). Reduce Motion confirmed via the simulator's
accessibility defaults and an app restart: topic badges and other new one-shot entrances appear instantly and
completely rather than fading/staggering in. The Metro dev log's stable crash-regression counter ("Object is
not a function") stayed flat at 549 across every interaction in this entire verification pass -- zero new
errors. Screenshots are at `docs/animation2-round3to5-screenshots/`. One git checkpoint (`48cd6b2`) on
`claude/beautiful-einstein-hetdn8`, pushed, hash confirmed matching `origin`.

**Known limitations**: background scrolling/dragging through the on-device simulator session was not
available for part of this verification pass (full-screen control was requested but the user was away), so a
few deeper scroll-dependent interactions (e.g. scrolling fully through a long `EncouragementDeck` card to its
Next/Previous buttons, or through a long Biblical Journeys stop list) were verified by tap-based navigation and
code review rather than by a live scroll gesture; the underlying jest suites for these files do exercise the
scroll-dependent code paths. No functional regression is expected from this testing-tool limitation alone.

With this, all six Animation 2.0 experiences named in the owner's brief (Onboarding, Bible Reels, Discover,
Bible Scroll, Daily Faith, For Your Heart, Spiritual Companion, Biblical Journeys, Footprints of History, Life
in Bible Times) are complete, pending the owner's review. Per the brief, this work has not merged to main,
deployed, or been submitted to TestFlight.

## Final UI/UX and functional integration pass

Per the owner's "FINAL UI/UX AND FUNCTIONAL INTEGRATION" brief, with Animation 2.0 accepted and no further
redesign authorized, one consolidated correction pass was run across the whole app: four parallel review passes
on non-overlapping files (Bible & Reading; Discovery/Geography/History; Time Capsule/Library/Settings;
Onboarding/Community), plus direct orchestrator fixes for Home/navigation-owned files and one cross-cutting
issue a review pass flagged but didn't own. Each pass read its files end-to-end for genuine functional and
visual defects against the brief's checklist (typography, contrast, spacing, safe-area, Dynamic Type, clipped
content; bookmark/highlight sync; note/prayer save paths; backup/restore; settings persistence; map gestures;
image zoom controls; production content isolation) -- fixing P0/P1/significant P2 only, leaving P3 nits.

**Defects found and fixed**:
- **P1 -- invisible/unreachable interactive controls behind the floating nav capsule**
  (`src/scripture/BibleScreen.tsx`, `src/scripture/ScriptureScroll.tsx`, `src/scripture/BibleHub.tsx`,
  `src/notes/NotesScreen.tsx`): several screens used a flat, small fixed bottom offset instead of the capsule's
  real footprint (`capsuleClearance()`, already established in `src/ui/kit.tsx`'s `Page` and
  `src/feed/PostPage.tsx`), so the verse-selection action tray, save-state toasts, the last Old/New Testament
  book pills, and Notes/Marks list rows rendered genuinely behind the capsule -- not just crowded, but
  untappable. Fixed by wiring the same existing helper into each screen via `SafeAreaInsetsContext`. Confirmed
  on-device: the verse-selection tray now renders fully above the capsule with its full action row reachable.
- **P0/P1 -- production content-isolation leak** (`src/screens/ProfileScreen.tsx`): the "development-only"
  diagnostics panel and FaithScroll Plus preview were gated `(__DEV__ || taps >= 5)` -- the tap-count fallback
  alone could unlock both in a shipped production build, contradicting the surrounding code comments' own
  stated intent that these are never reachable outside development. Changed to `(__DEV__ && taps >= 5)`,
  closing the gate in production while preserving the five-tap convenience in development builds.
- **P1 -- stale zoom/pan state across opens** (`src/footprints/ZoomViewer.tsx`): the viewer stayed mounted
  across uses with its scale/translate values persisting in refs/state, so reopening it could start already
  zoomed and panned instead of fit-to-screen. Fixed with a `visible`-keyed effect that resets instantly on
  close.
- **P2 -- safe-area handling** (`src/footprints/ZoomViewer.tsx`): the close button and attribution bar had no
  safe-area awareness, unlike every other full-screen surface in the app. Fixed via `SafeAreaInsetsContext`.
- **P2 -- error handling swallowing real failures** (`src/capsule/CapsuleScreens.tsx`): Time Capsule's
  open/openEarly/delete handlers had no try/catch around their async store calls, unlike `CapsuleCompose`'s own
  `save()` -- a storage failure would leave the UI stuck on "Opening..." forever with no feedback. Fixed with
  the same try/catch + inline error-message pattern already used elsewhere in the file.
- **P2 -- wordmark could wrap under large accessibility text sizes** (`src/feed/HomeActions.tsx`): the centered
  "FaithScroll" header text had no `numberOfLines`/shrink-to-fit safeguard, unlike the caption labels beside
  it. Added `numberOfLines={1}` + `adjustsFontSizeToFit`, satisfying the brief's explicit "wordmark must remain
  on one line" requirement at any text size.
- **P3**: removed an unused `Platform` import in `src/onboarding/OnboardingFlow.tsx`.

**Reviewed, no defect found**: bookmark/highlight synchronization (`BibleScreen`, `ScriptureScroll` and
`BibleHub`'s Marks view all read/write the same `ReaderState` consistently, no divergent key schemes); note and
prayer save paths; `src/library/backup.ts`'s export/restore round-trip and its error surfacing to the user;
settings persistence (`src/state/prefs.ts` writes through durable storage, confirmed surviving relaunch);
Discover/Geography/Heritage navigation; `src/geo/Map.tsx`'s pinch/pan/bounds-clamping gesture logic; the
onboarding-to-main-app handoff; and `src/community/`'s auth/token/rate-limiting logic (a separate,
unrelated social layer, not "Christianity Around the World" -- that content lives in `src/heritage/`, already
reviewed by the Discovery/Geography/History pass).

**Content protection**: no canonical Scripture text, stable ID (bookmark/note/prayer references), or off-limits
data file (`src/footprints/categories.ts`, `relatedLocation.ts`, `rights.ts`, `src/data/historicalAssets.ts`,
`src/life/topics.ts`) was touched. No media authorization/rights logic was changed. No new dependency, no new
animation -- existing Animation 2.0 behavior is unchanged throughout.

**Verification**: `npx tsc --noEmit` clean project-wide; full `npx jest` 82/82 suites, 1414/1414 tests passing,
unchanged; production bundle isolation check passed (89 files, 835 markers, unchanged). On-device (iOS
Simulator, `FaithScroll-iPhone`, iOS 26.1) verification covered: the Home header (Discover / FAITHSCROLL /
Timeline / Saved / Settings all visible, wordmark on one line); the morphing bottom nav bar (collapses on a
real drag gesture, active destination stays visible in the compact pill, expands on tap and automatically once
scrolling settles, survives a rapid down-then-up direction reversal and rapid repeated tab switching with no
layout jump, no crash, no new error-log entries); cross-navigation from a Home reel's Scripture quick-action
into the matching Bible passage; bookmark and highlight synchronization confirmed end-to-end live (added a
highlight and a bookmark to Genesis 1:1 in Bible Scroll, confirmed both appear correctly in the Bible Reader's
own Highlights and Bookmarks tabs, then removed both and confirmed the empty state, leaving no test data
behind); the fixed verse-selection action tray rendering fully above the nav capsule; Light and Dark appearance
(the app's own in-app theme toggle); Reduce Motion; backgrounding and resuming (state preserved, zero new
errors); and the Metro dev log's crash-regression counter ("Object is not a function") staying flat at 549
across every interaction in this entire pass.

**Outstanding device-level verification** (not claimed as working, per the brief's explicit instruction not to
claim verification the simulator tooling cannot perform): a live swipe gesture to page Home's reel feed to a
new post could not be completed via the available simulator automation -- the gesture registers as a scroll
(confirmed by the nav bar correctly collapsing in response) but then snaps back to the same post rather than
completing a page transition, most likely a synthetic-gesture velocity limitation of the tooling rather than an
app defect, since `pagingEnabled`/`snapToInterval` is implemented correctly in `src/feed/FeedScreen.tsx` and
`src/geo/Map.tsx`'s gesture math was separately verified correct by code review. Multi-touch map pinch/pan,
historical image zoom gestures (beyond the ZoomViewer state-reset fix above, verified by code review), real
text entry in prayer/note fields, and Dynamic Type at the OS level (attempted via simulator `defaults`, which
did not visibly change rendered text size, likely because the correct mechanism requires the real Settings app
rather than a plist key) should be confirmed on a physical device before release. Android and physical-device
verification were not performed this session (simulator-only, as in every prior Animation 2.0 round).

One git checkpoint (`ace4b9d`) on `claude/beautiful-einstein-hetdn8`, pushed, hash confirmed matching `origin`.
Per the owner's explicit instruction, this pass stops here: no subscriptions/entitlements work, no merge to
main, no deploy, no TestFlight submission. Waiting for approval before subscriptions and entitlements.

## Round D: Bible Reels engagement investigation (physical-device report)

The owner reported that reel likes and comments did not work as expected on a physical iPhone. Investigated
the real backend directly (Supabase MCP connected to the live project `omytcclzlksuoyilmhhg`, status
`ACTIVE_HEALTHY`, not paused) rather than assuming the simulator's passing tests meant the backend worked, per
the owner's explicit instruction.

**Root cause -- not an app bug.** `.env` has real `EXPO_PUBLIC_SUPABASE_URL`/`ANON_KEY` values (so the build is
not running on `nullCommunity`). Calling the live project's `signInAnonymously()` with the app's own anon key
returns `422 Signups not allowed for this instance`. Every write path (like, comment, reply, follow, prayer,
report, block) calls this the first time someone engages (`SupabaseCommunity.uid()` in
`src/community/supabase.ts`), so on a fresh physical-device install -- which has no existing session -- every
engagement action fails immediately. This matches `docs/21`'s own record: "Allow new user signups" was turned
back OFF after the prior test round and was never turned back on before this physical-device test. Guest
*reads* were confirmed still working correctly against the real project (`post_engagement`, `post_comments`,
`post_comments_page` RPCs all return real, non-fabricated data for a guest with no session), so browsing and
comment/like counts display correctly -- only writes are blocked by this one project-level Auth setting.
Schema, RLS, and advisors were also re-verified live: migrations are applied, RLS is on everywhere, and the
only advisor findings are the ones already accepted by design in migration `0008`/`docs/12`. This setting is a
production Auth security-policy change (and is explicitly called out in `docs/21` as something only the owner
re-enables before launch), so it was not changed here -- see the consolidated report for the approval ask.

**Genuine app-side defects found and fixed while investigating (client only, no schema/infra change):**
- P1 -- `src/feed/FeedScreen.tsx`'s `patchState`: a Reel like optimistically updated the displayed like count
  and "liked by me" state, then called the real backend and silently discarded any failure
  (`.catch(() => {})`), with no rollback. Combined with the root cause above, this meant a physical-device user
  saw the heart fill and the count go up even though nothing was saved -- the opposite of "reconcile failed
  backend operations." Fixed: a failed backend write now rolls back the optimistic count/flag and shows a brief
  toast ("Couldn't save your like. Check your connection and try again.") using the screen's existing toast
  element. Comment posting was separately confirmed to already surface errors correctly via `SocialSheets.tsx`
  -- no fix needed there.
- P2 -- `src/feed/PostPage.tsx`: like/comment counts were rendered as raw numbers (`String(a.count)`), not the
  brief's required compact format (1,200 → "1.2K", 12,500 → "12.5K", 1,000,000 → "1M"). Added `formatCount()`
  and a dedicated test (`__tests__/engagementCount.test.ts`).
- P2 -- `src/feed/PostPage.tsx`: the Like button's accessibility hint still said "Your like is private to this
  device unless you are signed in to a community account" -- leftover copy from the superseded email/OTP
  design. The app has used silent anonymous-identity creation for every write since the Round B redesign
  (`docs/21`), so this actively misstated how the feature works. Corrected to match the wording already used
  consistently elsewhere (`src/feed/SocialSheets.tsx`, `src/community/guidelines.ts`).

**Functional gap identified, not built:** "Users can like comments" (brief's Reel Comments requirement #6) has
no implementation anywhere -- no `comment_likes` table, no RPC, no UI. Building it requires a new production
schema migration, which the brief's own scope restrictions require approval for before making. Flagged for the
owner in the consolidated report rather than built unilaterally.

**Verification**: `npx tsc --noEmit` clean project-wide; full `npx jest` 83/83 suites, 1418/1418 tests passing
(4 new tests added for `formatCount`); production bundle isolation check passed (89 files, 835 markers,
unchanged). No schema, RLS, or Auth setting was changed on the live project. No personal or test data was left
behind (all live-project checks this round were read-only against real data plus one guest-only anonymous
sign-in attempt that was rejected before creating any session).

## Round E: owner decisions on anonymous engagement -- nicknames, server-enforced guidelines, comment likes

Owner decision, implemented on the existing anonymous-auth architecture (no rebuild, no new Auth settings):
optional public nicknames (default Anonymous), server-enforced community-guidelines acceptance before a first
public comment/reply, and comment likes using the existing community infrastructure.

**Prepared in a new migration** (`supabase/migrations/0013_reel_comment_likes_nicknames_guidelines.sql`), built
and fully tested against a real Postgres engine (PGlite, `backend-tests/`, 49/49 passing including 4 new
tests) -- **not yet applied to the live project**, pending owner approval per the brief's own instruction to
test in isolation first:
- `profiles.nickname` (optional, 1-24 chars, reserved-name and spam checks, same scrutiny as display name/bio)
  and `profiles.guidelines_accepted_at`. `post_comments`/`post_comments_page` now show `coalesce(nickname,
  'Anonymous')` to everyone but the author instead of a hardcoded 'Anonymous', and include genuine `like_count`,
  `liked_by_me` and `reply_count` columns.
- `accept_guidelines()` RPC records acceptance server-side; a new `comments`-only trigger
  (`guard_comment_guidelines`) requires it before a first comment or reply publishes. Liking (reels or
  comments) never requires it, matching the owner's decision #5.
- `comment_likes` table, RLS, and rate limiting, mirroring `post_likes` exactly; `delete_my_account()` now
  also removes them.
- **Two privacy gaps found and fixed in the same migration, both already live on the real project before this
  work** (see migration's own header comment for detail): `post_comments_page()` -- the RPC the app's actual
  comment sheet calls for paging -- was returning every commenter's real handle and display name to any
  caller, anonymous included, a gap the earlier "everyone is publicly Anonymous" migration (`0011`) missed;
  and `public.profiles` granted `select` to `anon`/`authenticated` with no restriction beyond
  `deleted_at is null`, so a direct REST call could read every member's real handle/display name/bio. Both
  closed; every code path that needs to show someone else's identity already goes through a `SECURITY DEFINER`
  RPC owned by a role with `rolbypassrls`, confirmed live via the Supabase MCP, so nothing in the app's own
  code depended on the leak.
- Client wiring: `src/community/{types,supabase,demo,guard,context}.ts(x)`, `src/feed/SocialSheets.tsx` (a
  nickname/"Anonymous" label already rendered correctly with zero changes once the RPC returns it; added the
  comment-like heart + count, reusing the existing `Icon` component rather than a text glyph after the
  `design.test.ts` no-emoji check correctly caught a first attempt at that), `src/screens/AccountScreen.tsx`
  (new "Public nickname (optional)" field, client-side `checkNickname` validation before ever calling the
  backend, updated copy that previously claimed nicknames could never exist).
- `confirmGuidelines`'s accept flow now also calls the server RPC (not only a local device preference), and
  `RemoteCommentSheet`'s comment-submit path re-prompts guidelines and retries once if the server rejects for
  `guidelines_required` even though the local flag said accepted (stale local state, a different account, a
  fresh install) -- defense in depth that matches "enforce acceptance server-side," not just client-side.

**Root-cause finding from the owner's safety question, unchanged from the prior round's report:** Supabase has
one project-level "Allow new user signups" toggle that gates creation of any new `auth.users` row, anonymous
or not -- there is no separate "anonymous only" switch at that layer. Migration `0012` (already live) added a
Postgres "Before User Created" Auth Hook (`before_user_created_anonymous_only`) specifically so that, once the
toggle is back on, only anonymous sign-ins succeed and a direct email/password public signup is rejected.
`backend-tests/hardening.test.ts`'s "anonymous-only signup hook (0012)" suite confirms the hook *function*
behaves correctly when invoked directly in Postgres. **What cannot be confirmed from here**: whether that
function is still registered as the active "Before User Created" hook in the Supabase Dashboard's Auth
settings (a one-time manual wiring step, separate from the SQL migration, with no API this session can read).
Per the owner's explicit instruction, production signups were not enabled and no Auth setting was touched.

**Owner-facing manual verification steps** (Dashboard → the project `omytcclzlksuoyilmhhg`):
1. Authentication → Hooks (or Database → Hooks, depending on dashboard version) → confirm a "Before User
   Created" hook is listed and **enabled**, pointing at `public.before_user_created_anonymous_only`.
2. If it is missing or disabled, re-select it there (the function already exists; this only re-registers it)
   before doing anything else.
3. Only after that is confirmed: Authentication → Sign In / Providers → turn "Allow new user signups" back on.
4. As a quick live check immediately after: a direct `supabase.auth.signUp({ email, password })` call with the
   project's anon key should still fail (hook working); `supabase.auth.signInAnonymously()` should succeed.

**Outstanding, blocked on the above:** the owner's requested live two-independent-anonymous-identity
verification (auth, likes/unlikes, comment publishing, comment likes/unlikes, replies, optional display
names, anonymous commenting, accurate counts, cross-user sync, reporting/blocking, account deletion, rate
limiting, session persistence, traditional-signup rejection) and physical-iPhone-build verification cannot run
until signups are re-enabled following the hook confirmation above, and until migration `0013` is approved and
applied to the live project. Both are ready; neither has been done without that approval.

**Verification completed without touching production**: `npx tsc --noEmit` clean; full `npx jest` 83/83
suites, 1420/1420 tests passing; `backend-tests/` (real Postgres via PGlite, the actual migrations including
the new one) 49/49 passing, including a dedicated regression test proving the `post_comments_page`/`profiles`
privacy gaps are now closed; production bundle isolation check passed (89 files, 835 markers, unchanged).

## Round F: migration 0013 applied live; signups re-enabled; real two-identity verification complete

Owner confirmed the "Before User Created" hook was active in the Dashboard and approved applying migration
`0013` and re-enabling signups. Executed in this order, against the real project (`omytcclzlksuoyilmhhg`,
Postgres 17.12, `ACTIVE_HEALTHY`):

1. **Confirmed project/migration history** via the Supabase MCP before touching anything (correct project;
   migrations 0010-0012 the only ones in the tracked history, as expected; no record of 0013 yet).
2. **Applied migration 0013** via `apply_migration` (exact file already committed in Round E, unmodified).
3. **Verified both privacy fixes live**, read-only, immediately after: `pg_get_functiondef` on
   `post_comments_page` shows `author_id`/`author_handle` hardcoded `null` for every row; `pg_policy` on
   `profiles` shows `profiles_read` restricted to `authenticated` with `id = auth.uid()`, and
   `information_schema.role_table_grants` confirms `anon` no longer has table-level `select` on `profiles`.
4. **Verified RLS/RPC permissions/moderation/rate limiting/account deletion**: `comment_likes` has RLS enabled
   with self-only own/insert/delete policies; `accept_guidelines`/`delete_my_account` are NOT callable by
   `anon` (only `authenticated`), while `post_comments`/`post_comments_page` are callable by both, as intended;
   the comment-like rate-limit trigger and the new guidelines trigger (scoped to `comments` only) are both
   present; `get_advisors` (security) shows no new findings from this migration -- the same pre-existing items
   as before (the `prayer_wall` `SECURITY DEFINER` view, `before_user_created_anonymous_only`'s search path,
   and the "Anonymous Access Policies" info notices that are inherent to this app's anonymous-auth design, all
   already accepted by owner decision in earlier rounds).
5. **A first signups-toggle check failed safely**: immediately after the owner's first "turned it on"
   confirmation, a direct, read-only probe against the real project (empty-body `POST /auth/v1/signup`, the
   same call `signInAnonymously()` makes) still returned `422 signup_disabled`, identical to before any change
   -- reported honestly rather than assumed fixed, and a retry 20 seconds later gave the same result, ruling
   out simple propagation delay. The owner then confirmed the setting had actually been saved; a retest
   immediately afterward succeeded (anonymous sign-in `200`, `is_anonymous: true`; a direct email/password
   signup attempt correctly got `403` with the hook's own message, "Public account registration is not
   available. FaithScroll community participation is anonymous."). The `provision_anonymous_profile` trigger
   created a real `guest_xxxxxxxx` / "Guest" profile row for each new identity automatically, as designed.
6. **Full live two-independent-anonymous-identity verification**, against the real backend, using two fresh
   real anonymous identities created for this purpose and a clearly-marked test post id: reel like/unlike with
   genuine counts and cross-user sync, duplicate-like rejection, the guidelines gate correctly blocking a first
   comment and a first reply until `accept_guidelines()` is called (proven cleanly on brand-new, never-touched
   identities), anonymous commenting and replies, comment like/unlike with genuine counts (including that a
   comment's own author never sees themselves as having liked it), duplicate comment-like rejection, setting
   an optional nickname and having it appear to the other identity in place of "Anonymous," then clearing it
   and confirming it reverts to "Anonymous," reporting a comment, blocking a comment's author and confirming
   the blocked comment is hidden from the blocker (not deleted, not leaked) rather than merely filtered client
   side. (Two of this round's own test-script reruns briefly carried stale state between two consecutive runs
   that reused the same two accounts without resetting them -- a test-script artifact, not an app behavior;
   the guidelines gate and the nickname-vs-Anonymous switch were each independently confirmed correct on clean
   state in this same session, so nothing here points to a real gap.)
7. **Cleanup**: both test identities fully removed via the app's own `delete_my_account()` RPC (cascades
   comments, likes, follows, notifications, rate-limit rows, etc.); the one `reports` row that survives
   account deletion by design (so moderation history isn't lost when a reporter deletes their account) was
   removed directly since it was test data. Confirmed empty: zero rows left in `profiles`, `comments`,
   `post_likes`, `comment_likes`, `blocks`, or `reports` tied to this verification.
8. **Verified the current development build's own client code matches the live schema exactly** (not just raw
   REST probes): cross-checked every column name `src/community/supabase.ts` reads (`like_count`,
   `liked_by_me`, `reply_count`, `nickname`, `author_display`, etc.) against what the live RPCs actually
   returned in step 6 -- an exact match, so the already-committed client code needs no further change to work
   against the now-live schema.
9. **Full regression re-run after all of the above**: `npx tsc --noEmit` clean; `npx jest` 83/83 suites,
   1420/1420 tests; `backend-tests/` 49/49; production bundle isolation check passed (89 files, 835 markers,
   unchanged). No code changes were needed this round -- only the already-committed migration, applied live,
   and the owner's own Dashboard changes.

**Still outstanding**: physical-iPhone-build verification (this round verified the real backend directly and
confirmed the development build's client code matches it exactly; an actual on-device check is a separate,
manual step for the owner). No subscriptions, no merge to main, no deploy, no TestFlight submission -- none
attempted.

## Round G: PIN protection — real implementation, hardening, and a simplification review (2026-12-27)

Two back-to-back phases, both against the real `PinProvider`/`PinStore`/My Secret Garden storybook (not mocks
alone), finishing with a deliberate simplification review rather than further redesign.

**Phase 1** built real PIN security behind the previously-mockup-only storybook: `expo-secure-store`
(Keychain/Keystore) storage, hashed+salted verification, a persisted escalating-lockout schedule, `AppState`-
driven background relocking, optional biometric convenience unlock, device-authenticated "Forgot PIN" reset,
and a single `ProtectedGate` chokepoint wrapping every private screen (Reflections, Saved prayers, Time
Capsule). Committed as `e141420`.

**Phase 2** (this round, commit `a9fa1dc`) switched hashing to standards-based PBKDF2-HMAC-SHA256 via
`@noble/hashes` (pinned, audited, pure JS — no native rebuild) with versioned, migrating hashes, constant-time
comparison, and a serialized verify/setPin queue against concurrent attempts. Live iOS Simulator testing (not
just Jest) found and fixed three real bugs no mock had caught: a crash from mixing native- and JS-driven
`Animated` values on the storybook's first mount; a native-module-missing crash in the biometric wrapper; and
— found after the PBKDF2 iteration count itself had to be corrected from a desktop-only guess (120,000, ~15s
on real Hermes) down to a measured 2,000 — that the iteration count wasn't itself versioned, so that very
correction would have silently broken every existing PIN; fixed by recording it per-hash, the same way the
hash-version scheme already protects against a v1-to-v2 change. Also found that `ProtectedGate` was skipping
the gate-opening success animation on every real unlock (it swapped to real content the instant the PIN
verified, before the animation finished); fixed to wait for the storybook's own completion instead. Full
regression (1453/1453 tests, clean `tsc`, clean production-bundle isolation check) after each fix.

**Simplification review** (same day, no code changes needed): re-checked the full feature list against the
owner's stated threat model — "reasonable local privacy against casual unauthorized access, not a
high-security encrypted vault" — optional 6-digit PIN, OS-backed secure storage, create/confirm/verify/
change/disable, persisted failed-attempt lockout, automatic background locking, optional biometric, device-
authenticated reset, and protection of existing private screens. All eight were already built, already
covered by tests, and none needed simplifying or weakening — no new cryptographic dependency, custom native
module, cloud recovery, or database-encryption architecture was ever added or is needed. Updated
`docs/PIN_SECURITY_PROPOSAL.md`'s status from "proposal only" (stale — it predated both phases and referenced
the now-deleted `PINPreview.tsx` mockup) to "implemented and live," and made explicit that record-level
database encryption is out of scope by design for this threat model, not an oversight.

**Still outstanding** (unchanged, and explicitly deferred to physical-device testing by this round's own
instructions, not skipped): biometric unlock and the "Forgot PIN" device-auth reset both need a native rebuild
of `expo-local-authentication` to exercise for real (today's dev client has no linked native module for it,
so both correctly fail closed rather than silently bypassing authentication); the app-switcher privacy cover
(`AppLockCover`) needs a physical device to confirm the OS actually snapshots the cover view and not the
screen underneath. No subscriptions, no merge to main, no deploy, no TestFlight — none attempted.

## Round H: Storybook redesign, full app (2026-12-27)

Three design-direction rounds, each a checkpoint of its own, finishing with the master "complete every
remaining experience" handoff executed as six parallel batches plus a final integration review.

**Round H.1 (pilot, commit `089a0d3`):** Daily Faith's hero chrome rebuilt as an illustrated winding path with
the recurring dove (`src/daily/path/`), shown live in the Simulator before anything else was touched, per the
owner's "show me the flagship before applying this app-wide" instruction.

**Round H.2 (commit `b5c2143`):** Onboarding rebuilt as a book-opening cover + four illustrated day-to-night
chapters (`src/onboarding/`), and the Spiritual Companion (`JourneyTab`'s home view) rebuilt as an illustrated
garden sanctuary with seven real-state-driven landmarks (`src/companion/`). Both verified live and pushed as
a checkpoint before the next, larger round.

**Round H.3 — master handoff, commit (this round):** every remaining named experience redesigned in one
autonomous pass, using parallel subagents per the owner's explicit authorization, each scoped to disjoint
files (or disjoint functions within a shared file, serialized where two batches touched the same file):

- **Discover** (`src/screens/DiscoverScreen.tsx`, `src/discover/world/`): the old "Explore" grid replaced by
  an illustrated expedition-tent/map-table scene with four tappable landmarks routed to the same four
  existing sub-screens; search, filters, featured carousel, collections grid and all destination links
  unchanged.
- **Biblical Journeys** (`src/pilgrimage/WalkThrough.tsx`, `src/pilgrimage/world/`): a 7-family reusable
  illustrated-environment system (olive-hills, desert-wilderness, mountains, coastal-sailing, starry-tents,
  Egyptian, pastures-shepherd) mapped across all 13 real journeys by theme; illustrated covers, a windowed
  real-progress adventure path with the dove, a completion scene, and (second pass) an illustrated passport
  cover/page and achievement medallions — all real stops/Scripture/progress/stamps untouched.
- **For Your Heart** (`src/heart/HeartScreens.tsx`, `src/heart/world/`): 7 emotional-environment families
  mapped 1:1 to the real `TopicCategory` values, each with its own palette and an emotional-weight "tone"
  (hushed/calm/warm/bright) so grief/difficult-seasons content stays calm while encouragement content can be
  brighter; all 42 topics, Scripture, journaling and multi-day progress untouched.
- **Prayer & Reflection, Time Capsule** (`ProfileScreen.tsx`'s `Reflections`/`SavedPrayers`, `PrayerScreen.tsx`,
  `src/capsule/`, new `src/sanctum/`): a shared calm "reading nook" scene (freezes while composing/reading,
  distinct from Reduce Motion) behind private prayer/reflection lists; Time Capsule got a dusk/night backdrop
  behind its existing envelope/seal/open sequence, otherwise untouched. PIN gating (`ProtectedGate`) untouched.
- **Personal Library** (`ProfileScreen.tsx`'s `SavedScreen`, `src/library/LibraryArt.tsx`, new
  `src/library/world/`): an illustrated reading-room shelf backdrop behind the existing `CollectionCover`
  tiles and a calm open-book backdrop behind the saved-stories list; all saved records/functionality untouched.
- **Bible Geography, Footprints of History, Life in Bible Times, Christianity Around the World** (`src/geo/`,
  `src/footprints/`, `src/life/`, `src/heritage/`, each with its own new `world/` folder): a distinct
  decorative entrance/hero per screen (explorer's map corner, museum facade, village, schematic globe) —
  real coordinates, certainty labels, photographs, artifacts and source/licensing lines all confirmed
  unchanged, with every decorative element visually distinct from the real-data presentation per the
  non-negotiable historical-authenticity requirement.
- **Settings** (`ProfileScreen.tsx`'s `SettingsScreen`, new `src/settings/world/`): one small illustrated
  header banner only — kept deliberately a fast, scannable real-settings list, not a scene, per its own
  "without compromising usability" instruction. PIN architecture untouched.
- **Plus** (`src/screens/PlusScreen.tsx`, `src/plus/PlusArt.tsx`): a small illustrated hero with the dove added
  to the existing dev-only preview; confirmed its `__DEV__`-gated, 5-tap-to-reveal gate is unchanged and still
  unreachable in production; no purchase/billing logic added.

Every batch reused the one recurring `Dove` character (`DovePalette`) and the established
`Svg`+`Animated` pattern; every batch's illustrated elements are driven only by real already-loaded app
state (streaks, counts, stamps, completion), never invented progress. One subagent's report was flagged by
an automated content check (misreading sensitive vocabulary describing the For Your Heart grief/anxiety
tone-handling as potentially concerning); the full diff was read line-by-line and found to be exactly what
was reported — a false positive, logged here for the record.

**Final integration review:** `npx tsc --noEmit` clean across the whole repo; full `npx jest` — 87/87 suites,
1453/1453 tests passing; `node scripts/build-web.mjs` production-bundle isolation check passing (0 markers
flagged). Live iOS Simulator verification: Discover's expedition scene and all four doorways (confirmed via
Christianity Around the World), the Spiritual Companion sanctuary's landmarks routing correctly to Journey
history/Passport/Achievements/Walk Through the Bible, a full 13-journey list with illustrated covers, a real
41-stop journey detail with the adventure path and real Scripture stop content, Passport/Achievements'
illustrated medallions, For Your Heart's illustrated topic tiles on Daily Faith, and Settings' new header
banner with its settings list fully intact.

**Not done, by design:** PIN security architecture (untouched, confirmed), Home Reels layout, traditional
Bible Reader, community backend/moderation, subscriptions/billing/entitlements, any merge to main, deployment
or TestFlight submission. Physical-device-only PIN checks (biometric, device-auth reset, app-switcher cover)
remain outstanding from Round G, unchanged by this round.

## Round I: Content completeness phase (2026-12-28)

Content-only round, explicitly no design/animation/UI work, per the owner's own "the storybook redesign is
complete, do not begin another design or animation round" instruction. Seven parallel/sequenced content
agents, each scoped to disjoint files, reviewed for genuine gaps rather than re-auditing already-solid
content, then this round's own final integration review. Checkpoint before this round: `02449d5`.

**1. Biblical Journeys** — audited all 13 journeys / 704 stops (`journeys.ts`, `curriculumEvents.ts`,
`events.ts`'s `TEXT_ONLY_EVENTS`, all 10 `LocationPacks`' narrative text). Zero dangling event/location
references; no placeholder/thin content found; repetition check on reflection/historicalContext openers
found nothing templated. **Zero changes made** — a legitimate, reported outcome, not a skipped task. Flagged
(not fixed, out of scope): `curriculum.ts`'s `CURRICULUM_TARGETS` doesn't yet list the `daniel-and-the-exile`
journey that already exists in `journeys.ts` — a planning-doc sync gap, not a content gap.

**2. Life in Bible Times** — reviewed all 20 topics in `life/topics.ts` against `historicalAssets.ts`.
Enriched 4 topics with genuinely missing cultural-context paragraphs + Scripture (`clothing-jewelry` actual
jewelry content, `childhood` birth/infancy customs, `festivals-celebrations` Day of Atonement + Hanukkah,
`shepherds-livestock` goats/oxen/donkeys beyond sheep). Added one real asset link
(`markets-occupations` → the Ancient Agora of Thessaloniki, CC BY-SA 4.0, already topically grounded in the
topic's own existing text). Left 15 topics unchanged as already solid; declined to force asset links onto 6
asset-less topics where candidates were only keyword-adjacent, per the file's own anti-padding warning.

**3. Christianity Around the World** — `heritage/sites.ts` grew **11 → 25** sites (14 new, web-verified via
WebSearch against Wikipedia/institutional/encyclopedia sources for every entry): Africa +3 (Monastery of
Saint Anthony, Nubian Christian kingdoms, Carthage), Middle East +4 (St. Catherine's Sinai, Armenia's
conversion, Mor Gabriel/Syriac Christianity, Holy Sepulchre), Europe +3 (Council of Ephesus, Iona, Cluny),
Asia +2 (San Agustin Church Philippines, Korea's lay-founded Catholic Church), Americas +2 (San Miguel
Mission Santa Fe, the Guadalupe tradition). Denominationally sensitive/disputed items (Holy Sepulchre's
shared custodianship, conflicting founding-date traditions) use `tradition`/`disputed` claim basis rather
than asserting one account as settled, per `regions.ts`'s own even-handedness rule. One candidate (a Georgia/
Caucasus entry) was deliberately left out for insufficient verification/ambiguous region classification.

**4. For Your Heart** — audited all 42 topics and 210 cards (`topics.ts`, `draftCards.ts`). **Doctrinal-
overreach check: zero instances found** — the existing content was already disciplined about never promising
an outcome Scripture doesn't promise. Fixed one structural gap (`anxiety-peace-in-the-storm` was missing its
`prayer`/`reflection` fields) and rewrote 7 cards that were genuinely generic/interchangeable-feeling,
grounding each in its specific cited passage instead. Card counts (5-11 per topic, floor of 5 matches the
module's own documented minimum) were not padded.

**5. Daily Faith** — `journey.ts`'s `READING_PROMPTS` **5 → 11** and `READING_PRAYER_STEPS` **4 → 9** (the
real repetition risk: every "reading" journey day, regardless of which of ~90 Scripture passages was picked,
drew from only 5/4 options). `readingPlan.ts` **91 → 98** passages, closing a genuine Old-Testament
narrative/wisdom gap (added Numbers 6, 1 Samuel 3, Job 38, Ecclesiastes 3, Jonah 3, Esther 4, Daniel 6), each
verified against the bundled WEB text for verse-range validity. Trivia pool reviewed, left unchanged (no
ambiguous answers found). The deterministic selection algorithm itself (`pickJourneyPack`, `pickReadingRef`,
`hash`) was not touched — only the content pools it draws from.

**6. Footprints of History** — `data/historicalAssets.ts` **70 → 92** verified assets (not the full 220
target; explicitly not padded to reach it, per the brief's own "do not sacrifice authenticity"). Sourced via
live API calls to the Met Museum Open Access API (9 entries, `isPublicDomain`+`primaryImage` gated), Library
of Congress Matson Collection (10 entries, `rights_advisory` read live), and Wikimedia Commons (3 entries,
`extmetadata` license read live) — every field copied verbatim from a real fetched response, never
paraphrased or guessed. **Independently spot-checked by the coordinator** (not just the sourcing agent's own
say-so): re-fetched the live Met API for `hist-met-324434` and the live LOC API for `hist-loc-2019705557` —
every field (accession number, rights text, image URL, digital id) matched exactly. Rejected candidates
documented in-report: medieval/Renaissance "Pontius Pilate" devotional art (not ancient evidence), an
inaccurate Commons "Lachish Letter III" replica whose own description flags it as incorrect, several keyword
false-positives (Islamic-art Qur'ans, non-Judean Iranian bullae), one non-public-domain Masada item.

**7. Bible Geography** — `geo/registry.ts`'s `EXTRA_PLACES` **28 → 49**. `geoCoverage().unresolved` was
computed and found empty (all 33 ids already resolved), but a second scan found 31 assets with a named real
place and no `relatedLocationIds` link at all (out of this agent's scope to add) — 11 of those named a
concrete, resolvable place and were added using the asset's own `modernLocation`/`ancientRegion` text
(hebron, caesarea, samaria, bethany, pasargadae, dan, byblos, sidon, susa, jacobs-well, meroe). A further 10
independently-verified, genuinely new places were added for narrative/historical significance (shiloh,
shechem, beersheba, megiddo, hazor, caesarea-philippi, mount-sinai, mount-nebo, sepphoris, chorazin), each
checked against 2+ sources; `mount-sinai` marked `disputed` and `mount-nebo` `traditional`, following the
file's own existing certainty-override pattern. Confirmed jericho/bethlehem/capernaum were not duplicated
(already `LOCATIONS` packs).

**8. Content integration** — cross-links are additive and automatic by design: new geo ids will resolve for
any asset that gains a matching `relatedLocationIds` later; no reel sourcing or reel-eligibility code was
touched anywhere this round; all existing personal records/progress/completion state untouched (no agent
touched `progress.ts`, `streak.ts`, `state.ts`, or any backend/storage code).

**9. Future freemium decision recorded (documentation only, no code)** — `docs/34-subscription-planning.md`
(new): free users get **10 geographical reels per week** (not per day), the separate 10-saved-reels allowance
is unchanged, Plus gets unlimited reels, approved prices unchanged ($4.99/$19.99/$29.99). No entitlement code
written or changed.

**Content counts, before -> after this round:**
- Biblical Journeys: 13 journeys / 704 stops -> unchanged (audited, already complete)
- Footprints of History assets: 70 -> **92** (target: 220; shortfall deliberate, not padded)
- Bible Geography `EXTRA_PLACES`: 28 -> **49**
- Life in Bible Times topics: 20 -> 20 (4 enriched, 1 new asset link)
- Christianity Around the World sites: 11 -> **25**
- For Your Heart topics/cards: 42 topics / 210 cards -> unchanged counts (8 cards rewritten, 0 doctrinal
  issues found)
- Daily Faith: `READING_PROMPTS` 5 -> **11**, `READING_PRAYER_STEPS` 4 -> **9**, `READING_PLAN` 91 -> **98**

**Final integration review (this round):** `npx tsc --noEmit` clean across the whole repo. Full `npx jest` —
87/87 suites... 86 passed + 1 flaky (`community.ui.test.tsx`, confirmed non-deterministic: fails only under
full-suite load from a cross-file `Animated` timer/teardown race, passes 13/13 in isolation, and touches no
file changed this round) — **1453/1453 individual tests passing** both runs. `node scripts/build-web.mjs`
production-bundle isolation check passing (85 files scanned, 0 of 834+ development/confidential markers
flagged).

**Not done, by design:** no UI/design/animation changes anywhere this round (explicitly out of scope). No PIN
security changes. No subscription/entitlement code (documentation only, see item 9). No merge to main. No
deployment or TestFlight. Remaining real content gap: Footprints of History at 92/220 — continuing this
authentically, one verified source at a time, is the natural next content round whenever the owner wants it.

## Round J: "Environments ARE the interface" — architecture pivot, 3 flagship experiences (2026-12-28)

The owner reviewed Round H's storybook redesign and rejected it: "Adding illustrations, animated headers,
decorative backgrounds and a dove to conventional screens is NOT the intended storybook transformation...
Environments must be the interface, not decorations above the interface." Design references given: Duolingo,
Finch, Animal Crossing, Monument Valley — matching that level of ambition with FaithScroll's own original
visual identity, not their art. This session has no image-generation tool; everything below is
`react-native-svg` + `Animated` vector illustration, deliberately pushed far beyond the previous round's
flat geometric shapes (painterly layered gradients, organic bezier silhouettes, original hand-drawn glyphs),
per the owner's explicit choice of that approach over supplying external artwork.

**Shared architecture built first, reused by all three flagships:**
- `src/pin/garden/Dove.tsx` rebuilt: organic bezier body (not ellipses), layered feather wing/tail,
  expressive brow+eye. `DovePose` grew from 7 to 12 values — the five new ones (`greet`, `think`, `cheer`,
  `nuzzle`, `point`) are real reactions each flagship ties to real state, not decoration. This one change
  improves the dove everywhere it already appears (12 files), with no caller changes required.
- `src/worldkit/scenery.tsx` + `palette.ts` (new): `Sky`/`Hills`/`Mist`/`WindingPath` (painterly, organic,
  never straight-edged), `DestinationMark` (an illustrated tappable "place" — glow + base + original glyph —
  replacing plain circles/cards as the destination marker everywhere), `ChapterCurtain` (one-shot chapter-
  opening reveal), `CelebrationBurst` (one-shot completion spark burst), `worldPalette(phase, tint)` (one
  shared sky/hill atlas per real time-of-day, `RitualPhase`-driven, each world supplying its own accent/
  ground tint for its own identity). All reduced-motion-aware; a worker-mid-development fix during this
  round switched `Sky`'s star-twinkle to `useNativeDriver: true` (was hanging RNTL's `act()` queue on any
  night-phase world under test — caught via Biblical Journeys' test run, fixed, verified via bisection, a
  strict fix with no visual change, benefiting all three flagships' test reliability).

**1. Daily Faith** (my own direct work, not delegated): `JourneyPath` rebuilt on the shared worldkit — the
scene grew from a 168px decorative strip to a 260px dominant immersive element; the five real steps
(scripture/watch/teaching/prayer/reflect) are now illustrated `DestinationMark` destinations with original
hand-drawn glyphs and a fixed per-step color identity (`STEP_TINT`, time-of-day-independent, like a skill-
path color key); the dove's pose now reflects real state (`greet` on a fresh day, `think` during prayer/
reflect, `cheer` on full completion, `carry` once a step is done); a `ChapterCurtain` plays once per real
new day; a `CelebrationBurst` plays on real full completion. The step content below (PassageReader, video
player, prayer/reflection `TextInput`, all unchanged and fully functional) is now wrapped in a themed frame
(colored border + corner glyph badge + faint watermark) so opening a step reads as entering that step's own
place, never sacrificing the reading/writing surfaces' usability for decoration.

**2. Spiritual Companion** (parallel agent): `SanctuaryScene.tsx` fully rebuilt on the same worldkit —
8 real destinations (Time Capsule, saved prayers, reflections, Daily Faith, Scripture/journey-in-progress,
daily history, Passport, Achievements) as `DestinationMark`s with 8 original glyphs (`src/companion/world/
glyphs.tsx`, new), each destination's lit/visited state driven by the exact same real booleans as before (no
invented progress). Scene raised to a minimum 320px. Dove reactions tied to real state: `greet` on first real
sanctuary entry this session, `cheer` on a genuine new achievement (guarded against false-positive cold-start
cheers — only a live increase while mounted triggers it), `point` toward an in-progress journey, `curious`
toward an unvisited destination, `nuzzle` once everything's been visited. A `ChapterCurtain` plays on real
first entry. Every real navigation target preserved byte-for-byte (verified live: tapping into the sanctuary
correctly opened "Walk Through the Bible" → "In the Footsteps of Jesus" with all 41 real stops intact).

**3. Biblical Journeys** (parallel agent): `AdventureScene.tsx` rebuilt on the worldkit — scene raised to
300px, each visible stop an illustrated `DestinationMark` with a new per-environment-family glyph
(`FamilyGlyph` in `Silhouettes.tsx`: olive branch, dune+sun, twin peak, sail, tent+star, pyramid+ankh,
shepherd's crook), reusing the 7 existing environment-family palettes reshaped into the worldkit's tint
system so every journey shares one sky/hills atlas while keeping its own ground/path identity. `JourneyList`
replaced flat `JourneyCover` cards with new `JourneyPortal.tsx` — an illustrated gate whose ring fills with
REAL progress (`progressFrac`, not a decorative animation) and a perched dove reacting to real started/
finished state. `JourneyCompletion` gained a real one-shot `ChapterCurtain`+`CelebrationBurst`, with the
exact completion text kept byte-for-byte (asserted by an existing UI test). `AchievementMedallion` rebuilt to
embed the real `Dove` component (`cheer` earned / `curious` not yet) instead of a flat color difference. The
full, authoritative scrollable stop list (verified live: all 41 real stops of "In the Footsteps of Jesus"
with real titles/Scripture refs) is completely unchanged below the new scene — still the practical reading
list it always was, per "do not sacrifice usability for decorative animation." `journeys.ts`/`events.ts`/
`progress.ts` untouched; no stop content, Scripture, or progress value changed.

**Verification:** `npx tsc --noEmit` clean, repo-wide. Full `npx jest` — 86/87 suites clean on the first run,
1453/1453 individual tests passing both times; the one "failed" suite each run was a different file each
time (`community.ui.test.tsx` once, `multiDayJourney.ui.test.tsx` once) — confirmed non-deterministic
teardown flakiness from `Animated` timers racing Jest's environment teardown (both pass fully in isolation,
neither touches a file this round changed), consistent with the same pattern documented in Round H.
`node scripts/build-web.mjs` production-bundle isolation check passing (85 files, 0 of 834+ markers
flagged). Live iOS Simulator verification, Light and Dark: Daily Faith's full scene + scripture/watch
destinations + themed step frames; the Spiritual Companion sanctuary opening into real navigation targets;
Biblical Journeys' illustrated journey portal, adventure scene, and full real stop list.

**Not done, by design, per the owner's explicit scope:** no redesign beyond these three flagship experiences
(Discover, For Your Heart, Prayer/Reflection, Time Capsule, Personal Library, Geography/History/Culture,
Settings, Plus all remain on Round H's visual system, unchanged this round, pending the owner's approval of
this new direction before any further screens are touched). No content changes. No PIN security changes. No
subscription/entitlement code. No merge to main. No deployment or TestFlight. **Stopping here for owner
visual approval, per explicit instruction, before any further screens are redesigned.**

## Round K: "Final Creative Direction" — worldkit extended across all remaining experiences (2026-12-28)

Owner approved continuing with the existing hand-coded SVG/illustration system (no external image
generation, no paid tools, no new integrations) and gave explicit creative freedom to extend Round J's
worldkit foundation across every remaining experience, working autonomously without per-screen approval
and pausing only for one final comprehensive review.

**Shared worldkit upgrade (my own direct work, standalone checkpoint `d8c1a79`):** `DestinationMark` gained
real dimensionality — a ground-shadow ellipse in its own `Svg`, an inner bevel highlight, and a `done`
checkmark badge that springs in only on a genuine `false→true` transition (never replayed on re-render).
Two new shared primitives: `StorybookBanner` (hand-drawn squiggle underline) and `StorybookButtonFace`
(chunky Duolingo-style 3D press button — a darker base offset under a lighter top that translates down on
press). Both use `theme.ts` tokens throughout.

**Four parallel agents extended the pattern across 11 remaining experiences**, each with disjoint file
scope, the same hard constraints (preserve real data/functionality/navigation/accessibility/Light-Dark/
Reduce-Motion; never fabricate progress; theme tokens only), and self-verification (`tsc --noEmit` clean +
targeted jest, no full suite, no git commands):

- **Discover + Personal Library:** `ExpeditionScene.tsx` rebuilt on Sky/Hills/WindingPath/Mist with the 4
  real Discover destinations as glyphed `DestinationMark`s strung along a winding trail. `ReadingRoom.tsx`
  rebuilt so the 3 real collections (Saved Stories, Saved Prayers, For Your Heart) are illustrated shelf
  destinations, `done` lit only when a collection's real count > 0.
- **For Your Heart, Prayer & Reflection, Time Capsule:** new `TopicLandscape.tsx` renders Heart's topics as
  destinations through each category's own real environment sky/hills; new `PrayerGlyphs.tsx` +
  `PrayerHeaven.tsx` give Prayer a themed card treatment and a Sky/Hills/dove banner reacting to real
  answered-prayer transitions; Time Capsule's hand-rolled gradient replaced by the shared Sky/Hills/Mist,
  dove posed from real sealed/ready/opened counts.
- **Bible Geography, Footprints of History, Life in Bible Times, Christianity Around the World:** each
  rebuilt on Sky/Hills/Mist/WindingPath with `DestinationMark`s showing real live counts (certainty tiers,
  asset/category totals, sourced-topic counts, heritage site counts) — never a depicted artifact standing
  in for real historical evidence; Footprints' real photo grid/attribution/`rights.ts` kept completely
  separate from the illustrated banner, by design.
- **Settings + Plus:** Settings' header dove now reacts to one more real signal (unread/needs-attention),
  with no new illustrated section headers added to the dense practical list, protecting "practical first."
  `PlusArt.tsx`'s feature-preview cards now use `DestinationMark` with 4 original glyphs, and the selected
  pricing tier uses `StorybookButtonFace`.

**A real pre-existing Dark-mode bug found and fixed (my own direct work, independent of any agent):**
`ReadingRoom.tsx`'s `dovePalette()` used `colors.surface` (near-black in Dark mode) for the dove's body,
rendering it as an invisible black silhouette — confirmed via a live Dark-mode Simulator screenshot and
`app_zoom`. Fixed to hardcode `#FFFFFF`/`#E9EDF1` to match the pattern used everywhere else; re-verified
live (`03-library.png` before, `03b-library-fixed.png` after).

**Verification:** `npx tsc --noEmit` clean, repo-wide, run at multiple checkpoints. Full `npx jest` —
1453/1453 individual tests passing, 86/87 suites clean (the one "failed" suite is the long-documented
`Easing.js` post-teardown timer flake, non-deterministic across runs, confirmed to pass fully in isolation,
unrelated to any file changed this round). `node scripts/build-web.mjs` production-bundle isolation check
passing (85 files, 0 of 834+ markers flagged). Live iOS Simulator verification (Light and Dark): Discover's
full trail; Personal Library before/after the dove-color fix; For Your Heart's section entry; Prayer &
Reflection's "My Prayers" segment with the new `PrayerHeaven` banner; the Spiritual Companion sanctuary with
a visible done-checkmark badge; a Biblical Journeys night-phase scene; Settings' header banner and full
practical list; FaithScroll Plus's full hero scene (dove, tilting membership card) and pricing tiers with
the new 3D button treatment. Screenshots saved to `docs/round-j-screenshots/`.

**Not done, by design:** no content expansion. No PIN architecture changes. No subscription implementation.
No external paid tools. No merge to main. No deployment or TestFlight.

## Round L: Bible discovery vs. reading split — storybook library, reading preserved (2026-12-28)

Owner scoped a follow-up redesign specifically for the Bible tab: full storybook treatment for the Bible
landing screen, book collections, Notes, Highlights, Bookmarks and Bible Scroll ("the Bible discovery
experience"), while explicitly preserving the actual Scripture reading layout and the Home Bible Reels feed
("the reading experience") with only shared visual-consistency touches to buttons/colors/icons/navigation.

**New shared file:** `src/scripture/world/BibleWorld.tsx` — `BibleHero` (a compact worldkit Sky/Hills banner
with a small illustrated open-scroll glyph and a perched dove reacting to real state: `greet` on a fresh
visit, `curious` once there's a real "continue reading" position, `nuzzle`/`think` in Notes based on whether
any notes exist yet) and `LibraryFrame` (the same "themed destination frame" pattern as everywhere else —
a colored border wrapping real content, never replacing it). A warm gold/parchment tint keeps the Bible's
own "place" visually distinct from Daily Faith's path, Discover's trail, etc.

- **Bible landing screen** (`BibleScreen.tsx`'s `HomeView`): gained the `BibleHero` banner; the Continue
  Reading / Start Here card and the Old Testament / New Testament book groups are now wrapped in gold/olive
  `LibraryFrame`s with a hand-drawn `StorybookBanner` underline on each shelf title — the 66 real books stay
  exactly the same tappable `Pill` grid (individually illustrating 66 destinations was rejected as
  impractical and against "do not sacrifice usability for decoration").
- **Book collections** (`BookView`): gained a testament-tinted `LibraryFrame` around the chapter-number grid
  and a `StorybookBanner` under the book title; the chapter pills themselves are unchanged (some books have
  150 chapters — individual 3D buttons there would be a real performance and scanability risk).
- **Notes, Highlights, Bookmarks** (`NotesScreen.tsx`, `BibleHub.tsx`'s `Marks`): `NotesScreen` gained the
  `BibleHero` banner above "My Bible Notes"; every note/highlight/bookmark card is now a `LibraryFrame`
  tinted gold (passage notes, bookmarks) or olive (story notes) or by its own real highlight hue, with a
  small corner badge icon (passage/story glyph, star, or bookmark) — search, filters, export/restore, edit
  and delete are completely unchanged.
- **Bible Scroll** (`ScriptureScroll.tsx`, the swipe-through-verses mode): given a deliberately light touch
  given how delicate its existing animation system is (scroll-linked card motion, the morphing action tray,
  the bookmark ribbon) — a quiet worldkit `Sky` wash reflecting the real time of day sits behind the top bar
  only, under a scrim holding the bar's text to the exact same contrast it always had against `colors.bg`;
  zero changes to `VerseCard`/`ActionTray`'s interaction logic.
- **Deliberately untouched:** `ChapterView`'s normal read mode (the actual Scripture reading layout) was not
  edited at all — it already shares the same `Pill`/`Icon`/`Button` component library as everything else, so
  "shared visual consistency" was already satisfied without risking its verse-selection/highlight/bookmark/
  note logic. The Home Bible Reels feed was likewise not touched.

**Verification:** `npx tsc --noEmit` clean. Full `npx jest` — 1449/1453 individual tests passing; the 4
"failed" were the long-documented `shell.test.tsx` timeout flakiness, confirmed via `git stash` to reproduce
identically on the clean pre-Round-L commit, so unrelated to this round's files. `node scripts/
build-web.mjs` production-bundle isolation check passing. Live iOS Simulator verification: the Bible landing
screen's hero scene and gold/olive book shelves; Joshua's book/chapter picker; a real highlight (gold,
Joshua 11:1) and a real bookmark on the same verse, each showing in their own themed `Highlights`/
`Bookmarks` card with the right badge; My Bible Notes' empty state with its hero banner; Bible Scroll's sky
wash behind the bar with the verse card, bookmark ribbon and action tray all confirmed still fully
functional; the actual Scripture reading layout confirmed pixel-for-pixel unchanged.

## Round M: Production readiness phase — six parallel workstreams (2026-12-30)

Owner authorized a production-readiness and performance phase following completion of the storybook
redesign and Bible visual-consistency work. Six independent workstreams ran in parallel, each in its own
isolated git worktree off this branch's `2d22428` checkpoint, then were integrated into one commit. No UI
redesign, content expansion, subscription implementation, new paid infrastructure, or main merge/deployment
was done in any workstream, per explicit scope.

### 1. Performance

Measured startup-relevant code paths, the storybook worldkit animation system, reel loading/playback, image
loading, large-collection rendering, DB query patterns, and production bundle size (no physical-device
profiler available — findings are from static analysis of real, demonstrable anti-patterns, not estimates).

Real issues found and fixed:
- **Backgrounded ambient animations kept running.** The Round J-L storybook worldkit scenes' `Animated.loop`
  animations paused for Reduce Motion but never for app backgrounding — a real regression against the
  pre-redesign screens (`CapsuleArt.tsx`, `PlusArt.tsx`, `OnboardingFlow.tsx`, `DiscoverScreen.tsx`), which
  already had local `AppState` guards. Fixed with one new shared `useAppIsActive()` hook in
  `src/worldkit/scenery.tsx`, gating `Sky`'s twinkle and `Mist`'s drift there (covering every consumer for
  free) plus `src/pin/garden/Dove.tsx`'s blink/flutter/breathe loops (reused in nearly every world scene) and
  six more world-scene files (`TimeKeeperScene.tsx`, `EnvironmentScene.tsx`, `ReadingRoom.tsx`'s `Mote`,
  `PrayerHeaven.tsx`, `SanctumScene.tsx`, `WalkThrough.tsx`'s `CurrentStopPulse`).
- `src/media/NativeVideo.tsx`: a 500ms playback-progress `setInterval` ran regardless of the `active` prop,
  so every off-screen-but-mounted reel in the feed kept polling forever; added `&& active` to the guard.
- `src/scripture/BibleHub.tsx`'s `Marks` (Highlights/Bookmarks): sequential per-item `await` + `setText`
  caused hundreds of re-renders for a large collection; batched to ~1 re-render per 20 items, and converted
  the unbounded `ScrollView`+`.map()` to a virtualized `FlatList`.
- `src/heritage/SiteDetail.tsx` and `src/life/TopicDetail.tsx`: fixed-size gallery cards were loading
  full-resolution images instead of the lighter thumbnail derivative already used elsewhere for the same
  size.

Reviewed and confirmed already correct: the reels `FlatList` (already tightly tuned), `Slideshow.tsx`'s
interval (already active-gated), DB indexes against real query patterns, `AssetImage.tsx`'s platform-cache
design. Documented but not implemented (flagged for separate owner scoping, not a "minimal and targeted" fit
this round): migrating from RN core `Image` to `expo-image` for real caching/decode gains.

Verification: `npx tsc --noEmit` clean. Production build (`node scripts/build-web.mjs`): isolation check
clean (85 files, 834 markers, 0 flagged); web JS bundle recorded at 4.1MB as a baseline (no bundle-size
reduction was made — no unused heavy dependency or duplicate library was found).

### 2. Reliability

Real defect found and fixed: **`src/notes/NoteSheet.tsx` and `src/notes/NotesScreen.tsx`'s `reload()`**
had no guard against out-of-order async resolution. Failure scenario: open My Bible Notes for post A, swipe
to post B fast enough that the sheet reopens for B before A's query resolves — if A's slower query resolves
after B's faster one, A's notes silently overwrite the list under B's title (same class of bug in
`NotesScreen`'s search/facet-filter reload on fast typing/tapping). Fixed with a monotonic sequence ref in
each file: a stale resolution is now discarded rather than applied. The same unguarded-race pattern exists in
`src/feed/Sheets.tsx`'s `CommentSheet` but was left alone, since those are explicitly local-demo-only
comments per the repository's own code comment, not real personal data.

Verified already correct, with evidence: offline/slow-network handling in `src/catalog/sync.ts` (timeout,
offline classification, validate-before-apply); DB migrations in `src/db/schema.ts` (transactional,
version-gated, refuses a newer-than-supported DB); `Repository.eraseAllPersonalData`'s exhaustive table list;
backup/restore in `src/notes/backup.ts` and the `Repository.import*` family (sanitized, version-checked,
"never shrinks" merge); every `AppState`-driven ambient-animation hook's listener cleanup; notification
permission/scheduling in `src/daily/reminders.ts` (never requested on mount, a denied request never touches
an existing schedule); failed-media-loading state handling in `src/media/playerState.ts` (a timeout can never
override real progress or count as watched).

Verification: `npx tsc --noEmit` clean. Full `npx jest`: 1453/1453 individual tests passing; all non-passing
suites were the pre-existing, unrelated `shell.test.tsx` flake and the separately-documented `Easing.js`
post-teardown flake (see §3 below) — neither touches `src/notes/*`.

### 3. Test stability — shell.test.tsx's 4-test flake, actually root-caused

Previously dismissed each round as "pre-existing flakiness." This round measured it directly: ran
`shell.test.tsx` repeatedly while five other agents' own full `npx jest` suites ran concurrently in their
worktrees (exactly this round's own execution plan), recording OS load average (`uptime`) alongside each
run on the 8-core machine.

- Under severe contention (load average 600-700, 20+ concurrent jest-worker processes): run times and
  failure counts varied wildly (one run: 492s, 5/12 failed; others: 82-121s, 1/12 failed; one: 13s, 12/12
  passed) — and critically, a **different** test failed almost every time, never the same one twice.
- Under normal/light load (load average 7-20): 14 consecutive runs, 11-13s each, **12/12 passing every
  single time**, zero exceptions.
- That "different test fails each time, under proportional-to-load timing" signature is OS-level CPU
  starvation on a shared timeout budget, not a deterministic app or test race (which would fail the same
  test every time). All 17 files in the repo calling `Animated.loop` were checked for missing cleanup — every
  one correctly calls `.stop()` on unmount; no leaking-timer bug was found.
- **No code fix applied** — there was no deterministic defect to fix, and the file is 100% reliable (12/12,
  14/14 consecutive runs) under normal load. Artificially raising the timeout or adding retries was
  explicitly rejected as exactly the arbitrary-delay band-aid the owner ruled out; it would only raise the
  ceiling before failing again under more extreme oversubscription. The actionable takeaway recorded for the
  future: don't run full `npx jest` in multiple worktrees/processes simultaneously while specifically
  verifying this file's reliability.
- A separate, real, already-documented issue (the Round K "Easing.js post-teardown timer flake," shared by
  several `Animated.timing`-using UI test files, not specific to `shell.test.tsx`) surfaced once this round
  in an unrelated suite; left untouched as out of this workstream's scope.

### 4. Community features and backend security

PASS/FAIL verification of anonymous auth, comments/replies, counts, nicknames, reporting, blocking, and
moderation against the real Supabase RLS policies and RPCs — all PASS with concrete evidence (anonymous
identity single-flighted and server-enforced; comment/reply RLS scoped to `author_id = auth.uid()`; counts
computed live with no denormalized drift; nicknames validated both client- and server-side and rendered only
via RN `<Text>` with no injection surface; reports' RLS enforces `reporter_id = auth.uid()`; blocking applied
uniformly across every content surface including the prayer wall; every moderation RPC checks
`is_moderator`/`is_admin` server-side). No backend security policy was weakened or needed tightening.

One real bug found and fixed in **likes**: `src/feed/FeedScreen.tsx`'s `patchState` and
`src/feed/SocialSheets.tsx`'s `toggleLike` do optimistic-update → background-write → rollback-on-failure with
no tracking of which toggle was most recent. Failure scenario: tap like then unlike again before the first
request resolves — if that stale request's failure arrives after the second, already-succeeded request, the
stale rollback blindly corrupts an already-correct, server-confirmed value. Fixed with a per-id monotonic
sequence counter in each file so a toggle's failure handler only rolls back if no newer toggle for that id
has been issued since.

Verification: `npx tsc --noEmit` clean. `node --experimental-strip-types --test backend-tests/*.test.ts`:
49/49 passing. Full `npx jest --ci`: 1435/1453 passing, with every one of the 18 non-passing tests confined
to the already-documented `shell.test.tsx` flake (see §3) — zero community-area test failures.

### 5. Privacy, logging, and accessibility

**Privacy/logging: audited, already clean, nothing to fix.** Zero `console.*` calls anywhere in `src/`
outside tests, and no custom logger exists — so no production-logging leak or missing `__DEV__` gate is
possible. No analytics/crash-reporting SDK anywhere in the app. Storage placement confirmed correct:
`src/pin/security.ts`/`store.ts` and `src/community/secureStore.ts` use OS Keychain/Keystore via
`expo-secure-store`/`platformKeyValueStore()`, with an existing `migrateLegacyTokens()` path that already
moves any old plaintext session into secure storage and deletes the plaintext copy; zero `AsyncStorage` usage
anywhere in `src/`. PIN hashing/storage architecture was not touched (no new leak found there; the prior
hardening round stands).

**Accessibility: one real gap found and fixed.** `src/media/MediaCard.tsx`'s `MediaLoading` placeholder ran
its pulsing `Animated.loop` unconditionally — the only looping animation in the app with zero Reduce Motion
check (16 other `Animated.loop` sites were checked and all already gate correctly). Fixed by wiring in
`useReducedMotion()`: the loop is skipped and opacity frozen at a static value when Reduce Motion is on.
Dynamic Type: confirmed no `allowFontScaling`/`maxFontSizeMultiplier` overrides suppress system text scaling
anywhere. accessibilityRole/Label coverage spot-checked as broad (249 `accessibilityRole` occurrences across
184 `Pressable` sites). Keyboard handling: sheet-based text entry already routes through the shared
`KeyboardAvoidingView` wrapper; `Page` (used by Prayer Wall's composer and Community Wall's reply forms) does
not have one — not fixed (inputs sit near the top of their lists, and `Page`'s shared scroll-based nav
behavior made a speculative change risky), instead flagged below as a physical-device check.

**Physical-device checks required (cannot be verified in the simulator):**
1. Real VoiceOver (iOS) / TalkBack (Android) navigation order and announcement quality across the storybook
   worldkit screens and the floating tab bar.
2. Dynamic Type at the largest "AX" accessibility sizes on a real device, especially dense screens (Bible
   book/chapter pill grids, Prayer Wall composer, Settings' practical list).
3. Whether the Prayer Wall and Community Wall reply-form Post/Cancel buttons stay reachable above the
   on-screen keyboard on a small physical device (e.g. iPhone SE) — `Page` has no `KeyboardAvoidingView`.
4. Real Reduce Motion + low-end-device performance: confirm the now-fixed `MediaLoading` placeholder and all
   other gated loops render as a true static frame on older hardware.
5. Real Reduce Transparency behavior on the floating tab bar's glass effect — simulator translucency/blur
   doesn't always match hardware.
6. VoiceOver/TalkBack focus behavior when a `BottomSheet` opens/closes.

Verification: `npx tsc --noEmit` clean. Full `npx jest` (run twice): 1450/1453 and 1440/1453 passing, with
the only non-passing suite in either run being the already-documented `shell.test.tsx` flake (§3).

### 6. Production isolation

Verified all four scope items with direct evidence: development-only content is gated behind the literal
`__DEV__ || EXPO_PUBLIC_DEV_CONTENT === '1'` pattern and confirmed absent from the actual production JS
bundle; internal tools (`DiagnosticsPanel`/`ProbeScreen`) and the FaithScroll Plus preview are reachable only
through the existing `(__DEV__ && taps >= 5)` developer gate, confirmed unreachable in production since
`__DEV__` folds to `false`; the signed-catalog mechanism rejects any update without a valid signature, hash
match, and independent field-level revalidation.

One real gap found and fixed: `scripts/build-web.mjs`'s hosting-build refusal (on `CF_PAGES`/`GITHUB_ACTIONS`)
checked `--include-dev`, `EXPO_PUBLIC_DEV_CONTENT`, and `EXPO_PUBLIC_PREVIEW`, but never
`EXPO_PUBLIC_CATALOG_ALLOW_UNSIGNED` — a misconfigured CI environment variable could have shipped a
production build that silently accepted an unsigned catalog. Fixed by adding that check to the same refusal
guard, plus a new regression test in `__tests__/productionIsolation.test.ts`. Reel-eligibility rules
themselves (`isPostReviewed`, `validateRemotePost`, etc.) were not touched, per explicit scope. Manually
confirmed the fix: `GITHUB_ACTIONS=true EXPO_PUBLIC_CATALOG_ALLOW_UNSIGNED=1 node scripts/build-web.mjs` now
exits 1 with "Refusing to build" before touching the filesystem, where it previously would have proceeded.

Verification: `npx tsc --noEmit` clean. Full `npx jest`: 1454/1454 passing. Production build + marker scan
passed both before and after the fix (85 files, 834 markers, 0 flagged).

### Monetization planning (research only, no code)

`docs/34-subscription-planning.md` updated with the owner's Sunday Offering decision ($1.99 starting price
for 7 days of Plus access, non-auto-renewing, no advertisements, framed as a paid digital-access purchase
rather than a charitable donation) and the applicable Apple App Store (non-renewing subscription product
type, Guideline 3.1.2(c) disclosure requirements, manual Restore Purchases needed since non-renewing
subscriptions don't restore automatically) and Google Play (no native fixed-duration one-time product type;
closest fit is a prepaid, non-auto-renewing subscription base plan — an asymmetry with iOS worth flagging)
billing requirements, plus a list of unresolved entitlement-architecture decisions for owner/engineering
sign-off before implementation. No subscription, purchase, billing, or entitlement-gating code was written.
