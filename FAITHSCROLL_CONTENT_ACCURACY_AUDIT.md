# FaithScroll — Biblical Content Accuracy Audit

Baseline: commit `9df6696`. Audit only; no content was edited.

**Reviewer limits, stated plainly.** I read every claim in `src/data/locations.ts` (10 packs), skimmed `src/data/depth.ts` (stories, applications, prayers), read all 20 trivia items in `src/data/trivia.ts`, the 14 bundled posts in `src/data/posts.ts`, and the validators. I checked claims against my own knowledge of the Gospels and of the archaeology of the Holy Land; I had no web research in scope and **I am not a substitute for a qualified biblical scholar, archaeologist or pastor**. Items marked *sound* mean "I found nothing wrong", not "reviewed and approved". The single most important finding is that nobody else has either (CT-01).

Evidence tags: `[RAN]` executed; `[READ]` read from content/code.

## 1. Findings

### CT-01 · P0 · No human theological, historical or editorial review has occurred `[READ]`
- `src/data/locations.ts:10` — "content was drafted by an AI assistant and has NOT had theological or scholarly review". `src/data/depth.ts:3` — "AI-drafted; pending theological review". `docs/05-known-limitations.md` repeats it and adds: "Third-party video content was not watched or vetted … a video could contradict our panels or contain unsuitable material."
- The bundled feed contains 14 third-party embeds, including personal TikTok accounts (`@artzabox`, `@sonjabeason`, `@cheeseballchick`), a news broadcaster (`i24NEWS English`) for the Jordan post, and Facebook pages. `verification.status = 'oembed-verified'` (`src/data/posts.ts:55-61`) only means the provider's oEmbed endpoint returned HTTP 200 on 2026-12-15; it says nothing about the content, the creator's consent or suitability for a Christian audience.
- Why P0: a faith product whose catalogue has never been reviewed by a person of faith, and which republishes unreviewed strangers' videos beside "Historical evidence" panels, carries reputational, doctrinal and moderation risk that no test can reduce. Because `content/entries.json` is empty, the bundled sample set *is* the V1 catalogue today.

### CT-02 · P1 · Disputed archaeological interpretations are filed as "Historical evidence", and the Phase 5 validator cannot catch it `[READ]` `[RAN]`
`src/content/validate.ts:55` rejects an `evidence` claim only if it matches `HEDGE_STRONG = /\b(disputed|contested|debated|uncertain|alleged(ly)?|unproven)\b/i` (`validate.ts:38`). Wording such as "debate", "disagree", "no consensus", "interpretation", "may belong" passes. Examples currently labelled `evidence`:
| Where | Claim (abridged) | Why it is a disputed/uncertain interpretation |
|---|---|---|
| `locations.ts:27` (Capernaum) | "Earlier black basalt foundations … may belong to a first-century synagogue, though scholars debate this." | The text itself says scholars debate it. |
| `locations.ts:28` (Capernaum) | "…many link it to Peter’s house; the identification remains an interpretation." | The text itself says it is an interpretation. |
| `locations.ts:202` (Jericho) | "Archaeologists disagree about whether the excavated Bronze Age walls relate to Joshua’s account … no scholarly consensus." | The canonical "disputed archaeology" example. |
| `locations.ts:101-103,127` (Gethsemane, Bethlehem) | "historically plausible", "probably not first-century trees", "cave-stable setting is plausible, though archaeology cannot confirm" | Plausibility statements, not evidence of the specific event. |
| `locations.ts` Jerusalem | "The Pool of Siloam, the Pilate inscription (Caesarea) and the Caiaphas family tomb are examples of finds that connect the New Testament world to physical remains." | The Pilate stone and Siloam pool are widely accepted; the identification of the Caiaphas ossuary/tomb is argued by some scholars. Bundling all three as unqualified "evidence" over-states certainty. |
The Cana pack was already corrected in Phase 5 (Khirbet Qana vs Kafr Kanna is now `disputed`). The same treatment should be applied to the rows above, and the validator's strong-hedge list should be extended (`debate`, `disagree`, `no (scholarly )?consensus`, `interpretation`, `identification`, `plausible`, `may belong`, `probably`). The tests pass today because they never run such a rule against the bundled packs.

### CT-03 · P2 · Overconfident or unflagged statements `[READ]`
- Gethsemane scripture summary "An angel strengthens Jesus; his sweat is like drops of blood" (`Luke 22:39-46`): verses 43–44 are absent from some early manuscripts and are footnoted/bracketed in most modern translations. Not mentioned; a note would be expected in a product that separates account/tradition/evidence.
- Sea of Galilee: "Josephus and archaeological remains of harbours and fish-salting sites **confirm** it" — evidence supports a fishing economy; "confirm" is stronger than needed (and `CERTAINTY` words are only policed for `disputed` claims).
- Bethlehem: Constantine's basilica "consecrated around 339" (traditional dating, sound) but "After damage in the 6th century, Justinian’s builders replaced it" compresses a debated sequence (the older view of a Samaritan-revolt destruction is itself questioned).
- Jerusalem: Golgotha/tomb "consistent with the Gospel setting" for the Holy Sepulchre quarry-and-tombs evidence is a fair summary but belongs near a hedge ("many scholars consider").
- Capernaum story (`depth.ts`) compresses events from different days into "that evening / later"; acceptable as narrative retelling, but the panel does not say it is a harmonised retelling.

### CT-04 · P2 · Verbatim Bible wording appears without translation attribution, contradicting the file's own claim `[READ]`
`locations.ts:5` states scripture entries are "references plus an original summary, not quotations of any translation". Yet: `"not my will, but yours"` (Gethsemane, `locations.ts` heritage), `"You give them something to eat."` (`depth.ts`, feeding story), `"Peace! Be still!"` and `"This is my beloved Son."` (trivia explanations), `Blessed are the peacemakers, for they will be called…` (trivia `bea-1` question). The wording matches commonly licensed modern translations (NIV/ESV families). Short phrases are low risk, but (a) the claim in the header is untrue, and (b) the Phase 5 rule that only licensed, attributed passages (WEB/KJV/ASV or documented permission) may be quoted (`src/scripture/license.ts`) is not applied to these strings because they are not in `passage` fields. Either paraphrase, or attribute and license-check them.

### CT-05 · P3 · Trivia accuracy `[READ]` — 20 questions, 2 per pack
Spot-verified against the Gospels/OT as sound: cap-1, cap-2, fee-1, fee-2, gal-1, gal-2, get-1, get-2, bet-1, bet-2, jor-1, jor-2, bea-2, jer-1, jer-2, jrs-1, jrs-2, can-1, can-2. Issues:
- `fee-1` explanation: "twelve baskets … **one for each disciple** who had distributed the food" — a common homiletic reading, not stated in the text; present as interpretation.
- `bea-1` ("…will be called ___": *Children of God*) is translation-dependent (ESV "sons of God"); a user with a different translation may consider the answer wrong. Prefer a non-verbatim question.
- Volume: 20 questions is thin for a feature surfaced in the feed; repetition will be noticeable within days.
- `gal-1` expects "Rebuked the wind and the sea" — correct for Mark 4:39; quoting "Peace! Be still!" is a specific translation.

### CT-06 · P3 · Scripture reference validation is coarse by design `[RAN]`
`parseRef` (`src/scripture/ref.ts`) validates book names and chapter ranges against the 66-book table (sum 1,189 chapters, correct) but has no per-chapter verse counts (deliberately: no Bible data). Results from my probe: `John 3:999` and `Psalm 119:9999` rejected (global verse cap); **`Jude 1:50-99` accepted** (Jude has 25 verses); `Obadiah 2` rejected (parsed as chapter 2 of a one-chapter book, whereas authors commonly write "Obadiah 2" for verse 2; `Jude 5`/`3 John 4` similar); `Matthew 5-7` and `Song of Solomon 8:14` accepted. Typos like `Mark 1:99` cannot be detected before publication. Single-chapter books need special handling.

### CT-07 · P2 · Attribution and licensing semantics `[READ]`
Creators are credited by name and profile URL on each post and links go through `safeExternalUrl`. Titles are original wording (good). But: creator consent is never recorded (AD-05); bundled sample posts have no rights confirmation at all (the `ownerConfirmedEmbedRights` rule applies only to owner entries); `docs/02` still lists commercial embedding rights as unresolved; the YouTube embed identifies the app as `https://faithscroll.app` (`src/media/common.ts:6`), a domain the owner may not control. These are `[LEGAL]` items.

### CT-08 · P2 · Scripture-to-Experience coverage and relationship quality `[READ]`
- Direct connections come from each pack's own `scripture[]` (40 references across 12 books) and editor `scriptureLinks` (none exist; and they would be dropped on the bundled path, PR-01). Anything outside those 12 books produces the empty state — which is correct behaviour, but the feature will feel hollow until the catalog grows.
- Thematic connections are derived from shared person/miracle/event tags between packs and a directly connected pack (`src/scripture/index.ts`). I did not find a semantic check that the reason text is accurate; with 10 packs it is manageable by hand, with hundreds it needs the editor-authored `thematic` + note path. Tagging quality (e.g. whether "Peter" appears in the right packs) is unreviewed.
- Direct vs thematic is labelled in the UI with the reason shown for thematic; this satisfies the distinction requirement.

### CT-09 · P2 · Prayers and reflections `[READ]`
Each pack has a first-person prayer, anchored by tests to story elements (`prayerAnchors`, e.g. Capernaum `roof`, `centurion`), plus a reflection prompt and reflection questions. Connection to each story is real, not generic. Concerns: (a) all ten prayers share a long, similar cadence; (b) theological register (e.g. "speak your word of forgiveness first, then your strength") reflects a particular tradition and should be checked against the owner's intended audience; (c) Marian/denominational neutrality is respected in what I read, but this is the owner's call. Needs pastoral review, not a code change.

### CT-10 · Confirmation — no complete Bible, Bible database, reader or API exists `[READ]` `[RAN]`
Checks performed:
1. **Largest tracked files** (non-lock, non-asset): `locations.ts` 24.6 KB, `0002_security.sql` 24.1 KB, `depth.ts` 23.0 KB. A full Bible is ≥ 4 MB; nothing of that size or shape is present. `content/entries.json` is `{"version":1,"entries":[]}`.
2. **Text search** for well-known verses (John 3:16, Psalm 23:1, Genesis 1:1, Psalm 119:105, 1 Cor 13:4) in `src/`, `content/`, `docs/`, `admin/`: no hits except a fixture string in `__tests__/admin.test.ts` used to test the licensed-passage validator.
3. **`src/scripture/books.ts`** is metadata only: 66 names, aliases, chapter counts. Its header says so.
4. **Network:** the only Bible-related outbound reference is `externalChapterUrl()` in `src/scripture/ref.ts` → `https://www.biblegateway.com/passage/?search=<Book Chapter>`, opened with `Linking.openURL` from an explicit "Read the full chapter (external site)" pill (`src/scripture/Explorer.tsx:29`). It sends no user data and no code calls any Bible API (`grep` for bible api hosts → none; `package.json` has no Bible/scripture dependency).
5. **No translation selector** exists; translation appears only as attribution on an optional per-post `passage` (allow-list WEB/KJV/ASV or recorded permission, ≤ 1,200 chars, verse/range only). **No passage is currently authored** (`grep "passage:" src/data` → none).
6. **No Bible tab or reader screen**: the five tabs are Home, Discover, Prayer, Daily Faith, Profile. "Browse by book" in Discover lists book names and chapter chips that lead to catalog posts, not text. One design nuance for the owner: chapter chips and the book list *look* like a Bible index; the explorer's banner "FaithScroll does not contain the Bible text" is the guard against it feeling like a reader.

## 2. Spot-verified as sound (no issue found)
Capernaum (Matt 4:13/9:1; Franciscan custody; 4th–5th-c. white synagogue); Tabgha (all-four-Gospels miracle; Luke/Bethsaida; Egeria; 5th-c. mosaic; 1982 church); Sea of Galilee (21 × 13 km; 1986 boat, not tied to Jesus); Gethsemane (Aramaic "oil press"; 2012 olive-tree testing ≈ 12th c.; 1924 basilica; Hebrews 4:15-16); Bethlehem (Micah 5:2; Justin Martyr's cave; Constantinian basilica; UNESCO 2012); Jordan (Qasr al-Yahud vs Al-Maghtas; UNESCO 2015; Naaman/Joshua); Beatitudes (Barluzzi 1937–38; Luke 6 "level place"); Jericho (Tell es-Sultan ~10,000 years, UNESCO 2023; Herodian NT Jericho; Rahab in Matthew 1:5; Zacchaeus/Bartimaeus/Good Samaritan setting); Jerusalem (Western Wall as Herodian retaining wall; AD 70; Arch of Titus; Holy Sepulchre site as 4th-c. veneration); Cana (John 2/4; Nathanael John 21:2; Wedding Church 19th c.; Khirbet Qana vs Kafr Kanna now `disputed`).

## 3. Disputed-interpretation handling — summary of the mechanism
- Five claim classes in `src/types.ts`/`theme.ts` with a distinct colour and the label "Disputed interpretation".
- Validator: `disputed` claims must contain a hedge word and must not contain a certainty word; `evidence` claims must not contain a strong-hedge word (`validate.ts:36-55`). **Gap:** the strong-hedge list is too narrow (CT-02); the check is also run only on owner entries and remote items, not on the bundled `LOCATIONS` unless a test happens to include them.
- There is no editorial "last reviewed by / on" field per claim, and no place to cite a source (book/article) for an `evidence` claim. For a product that asserts historical evidence this is the main structural gap; at minimum a `source` string per evidence claim would make review and correction practical.

## 4. Recommendations (detail and sequencing in the remediation plan)
1. Commission an actual review (scholar + pastor) of all packs, prayers and trivia before any public exposure; record reviewer and date per pack.
2. Re-classify the CT-02 rows; widen the validator; run the validator over bundled `LOCATIONS` in a test.
3. Replace or license-check verbatim quotations (CT-04).
4. Add per-claim `source` for evidence/disputed claims.
5. Decide whether the 14 sample embeds ship at all in V1; if they do, have a person watch each and record rights contact.
6. Grow the catalog and trivia before judging Scripture-to-Experience.
