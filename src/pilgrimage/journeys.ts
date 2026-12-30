/**
 * Guided journey definitions: an ordered sequence of existing locations (src/data/locations.ts), each with existing
 * catalog reels and Scripture. No new editorial content, no new videos: a journey is an ordered view onto the one
 * canonical location/Scripture library, so Home, Bible, Discover and a journey stop always agree.
 *
 * IMPORTANT — `published: true` here means only "visible in this development build using the location/Scripture
 * content in src/data/locations.ts", which that file's own header states plainly has NOT had human theological,
 * biblical or scholarly review: it is development content until named reviewers are recorded (docs/15). It does
 * NOT mean "editorially approved production content" and it does NOT publish anything to the live signed catalog
 * (src/catalog) or to real app users, which is gated entirely separately by the private editorial review workflow
 * (docs/28). Treat `published` here as "structurally complete enough to demo in dev", nothing more.
 *
 * `published: false` journeys are prepared (title, intro, stop order) but hold no stops yet or reuse locations that
 * have no approved catalog post — they are never shown even in this dev build until an editorial workflow approves
 * real stops, per "do not publish incomplete or unapproved journeys". See src/pilgrimage/curriculum.ts for the
 * editorial planning outline (targets vs. what already has reusable content) behind these placeholders.
 */
/** `eventId` is optional and additive: omitted, a stop is "the whole location" (its general canonical event, same
 * as before this field existed — every existing stop and all stored progress keyed by locationId are unaffected).
 * Set it to point a stop at one specific canonical sub-event when a location holds more than one (src/pilgrimage/events.ts).
 *
 * `locationId` is itself optional (item 6): a stop with no locationId at all is a genuine text-only lesson — no
 * geographical site, no video, Scripture and teaching only (e.g. a parable with no real-world setting) — and MUST
 * then set `eventId` to one of src/pilgrimage/events.ts's location-less canonical events, which is how it is
 * identified and how its completion is tracked; such a stop never earns a Passport stamp (src/pilgrimage/progress.ts). */
// eventById only — never anything journeys.ts would need to re-export back to events.ts (which must not import
// from here, or the two files would import each other).
import { eventById, type CanonicalEvent } from './events';

export interface JourneyStop { locationId?: string; eventId?: string }
/** A stop's identity for progress/completion: its specific event when set, else its whole location — so two stops
 * at the same location but different events (e.g. two Capernaum events) are tracked, and completed, independently.
 * Every stop has at least one of the two (enforced by how stops are authored below), so this is never undefined. */
export const stopId = (stop: JourneyStop): string => (stop.eventId ?? stop.locationId)!;
export interface JourneyDef {
  id: string; title: string; intro: string; estMinutes: number;
  geographicalOverview: string;
  stops: JourneyStop[];
  published: boolean;
}

export const JOURNEYS: JourneyDef[] = [
  {
    id: 'footsteps-of-jesus',
    title: 'In the Footsteps of Jesus',
    intro: 'From his birth in Bethlehem to the empty tomb in Jerusalem: walk through the real places of the Gospels, each with its own Scripture, reel and history.',
    estMinutes: 35,
    geographicalOverview: 'Judea and Galilee, roughly south to north and back: Bethlehem and Jerusalem in the Judean hill country, the Jordan Valley, then the towns and shoreline around the Sea of Galilee, returning to Jerusalem for the passion and resurrection.',
    published: true,
    // Expanded from the original 11 located stops (item 1: reconciling the private curriculum repo's
    // already-drafted, already-reviewed-as-draft lessons against the approved assignment for this journey,
    // "in-the-footsteps-of-jesus.json" + the subset of already-public events tagged for it) into a full
    // birth-to-ascension sequence. Several new stops are genuine text-only lessons (item 6: no location, no
    // video — John the Baptist's ministry, the temptation, the choosing of the Twelve, the Transfiguration,
    // Lazarus raised, the Last Supper, Peter's denial, the crucifixion, the road to Emmaus, the Great
    // Commission/ascension) so missing footage never blocks them — Scripture, history and reflection only.
    // The former bare `{ locationId: 'jericho' }` stop was a pre-existing mismatch (that bare event is Joshua's
    // conquest, a Promised-Land-era event — see EVENT_ERA_OVERRIDES in events.ts — not a Jesus-era story) and
    // is replaced here by its two real Jesus-era sub-events at the same place, Zacchaeus and Bartimaeus.
    stops: [
      { locationId: 'bethlehem' },
      { locationId: 'bethlehem', eventId: 'bethlehem.magi' },
      { eventId: 'flight-to-egypt' },
      { eventId: 'boy-jesus-in-temple' },
      { eventId: 'john-the-baptist.ministry' },
      { locationId: 'jordan' },
      { eventId: 'temptation-in-wilderness' },
      { eventId: 'samaritan-woman-jacobs-well' },
      { eventId: 'nazareth-rejection' },
      { eventId: 'call-of-first-disciples-lake' },
      { eventId: 'calling-of-matthew' },
      { eventId: 'calling-the-twelve' },
      { locationId: 'cana' },
      { locationId: 'capernaum' },
      { locationId: 'beatitudes' },
      { eventId: 'lords-prayer-taught' },
      { locationId: 'galilee' },
      { locationId: 'feeding5000' },
      { eventId: 'peters-confession-caesarea-philippi' },
      { eventId: 'first-passion-prediction' },
      { eventId: 'transfiguration' },
      { eventId: 'lazarus-raised' },
      // A genuine text-only lesson (item 6): Luke's travel narrative places this parable during the journey toward
      // Jerusalem, and the parable itself names no real-world setting ("a certain man had two sons") — there is no
      // location to film or identify, so this stop has no locationId at all and is Scripture/teaching only.
      { eventId: 'prodigal-son' },
      { locationId: 'jericho', eventId: 'jericho.zacchaeus' },
      { locationId: 'jericho', eventId: 'jericho.bartimaeus' },
      { eventId: 'jesus-weeps-over-jerusalem' },
      { eventId: 'triumphal-entry-jerusalem' },
      { eventId: 'cleansing-the-temple' },
      { eventId: 'olivet-discourse' },
      { locationId: 'jerusalem' },
      { eventId: 'washing-of-disciples-feet' },
      { eventId: 'last-supper' },
      { locationId: 'gethsemane' },
      { eventId: 'peters-denial' },
      { eventId: 'jesus-before-pilate-and-herod' },
      { eventId: 'crucifixion' },
      { locationId: 'jerusalem', eventId: 'jerusalem.empty-tomb' },
      { eventId: 'emmaus-road' },
      { eventId: 'doubting-thomas' },
      { eventId: 'peters-restoration-by-the-sea' },
      { eventId: 'great-commission-ascension' },
    ],
  },
  // Item 1 — newly published from the private curriculum repo's already-drafted, approved-assignment lessons
  // (content/curriculum/genesis-to-revelation/*.json): every stop below is a genuine text-only canonical event
  // (src/pilgrimage/events.ts CURRICULUM_EVENTS), Scripture/history/reflection only, no location, no video, and
  // missing footage never blocks any of them (item 2). Each is still a draft (reviewStatus), per item 7/docs/28 —
  // `published: true` here means only "demo-ready in this dev build", exactly as the header above states.
  {
    id: 'moses-and-the-exodus', title: 'Moses and the Exodus',
    intro: 'A people enslaved for generations, a reluctant leader, and a God who hears: from the Nile to the Red Sea to the mountain where a law and a covenant are given.', estMinutes: 30,
    geographicalOverview: 'Egypt, the Sinai Peninsula and the wilderness between Egypt and Canaan.',
    published: true,
    stops: [
      { eventId: 'moses.birth-rescue' }, { eventId: 'moses.flees-midian' }, { eventId: 'moses.burning-bush' },
      { eventId: 'moses.confronts-pharaoh' }, { eventId: 'plagues.part1' }, { eventId: 'plagues.part2' },
      { eventId: 'plagues.part3' }, { eventId: 'passover.tenth-plague' }, { eventId: 'exodus.begins' },
      { eventId: 'red-sea.crossing' }, { eventId: 'song-of-moses-miriam' }, { eventId: 'manna-and-quail' },
      { eventId: 'water-from-rock-rephidim' }, { eventId: 'battle-with-amalek' }, { eventId: 'jethros-advice' },
      { eventId: 'sinai.ten-commandments' }, { eventId: 'golden-calf' }, { eventId: 'moses-intercedes-tablets-renewed' },
      { eventId: 'tabernacle-built' }, { eventId: 'day-of-atonement' }, { eventId: 'twelve-spies' },
      { eventId: 'korahs-rebellion' }, { eventId: 'moses-strikes-rock' }, { eventId: 'bronze-serpent' },
      { eventId: 'balaam-donkey' }, { eventId: 'moses-final-words' }, { eventId: 'aarons-staff-buds' },
      { eventId: 'moses-commissions-joshua' }, { eventId: 'song-of-moses-deut32' }, { eventId: 'moses-death-nebo' },
    ],
  },
  {
    id: 'journey-of-abraham', title: 'The Journey of Abraham',
    intro: 'From Ur and Haran to Canaan, a life of promises and journeys.', estMinutes: 25,
    geographicalOverview: 'Mesopotamia (Ur, Haran) south-west into Canaan.',
    published: true,
    stops: [
      { eventId: 'abram.call' }, { eventId: 'abram.lot-separate' }, { eventId: 'abram.rescues-lot' },
      { eventId: 'abram.covenant-stars' }, { eventId: 'abram.hagar-ishmael' }, { eventId: 'abram.covenant-circumcision' },
      { eventId: 'abraham.three-visitors' }, { eventId: 'abraham.intercedes-sodom' }, { eventId: 'sodom.destruction' },
      { eventId: 'isaac.birth' }, { eventId: 'hagar-ishmael.sent-away' }, { eventId: 'isaac.binding' },
      { eventId: 'isaac.wife-rebekah' }, { eventId: 'abraham.death' },
      // Item 1 (2026 editorial-fit pass): a prior pass had extended this journey with Jacob/Esau stops to reach
      // its 21-lesson target — on review, Jacob's own story happens after Abraham's death and does not genuinely
      // belong in "The Journey of ABRAHAM" (see curriculum.ts's honest gap note: this journey's real, Abraham-
      // specific content stops at 14; the remaining 7 would need genuinely new lessons, not a generational stretch).
    ],
  },
  {
    id: 'pauls-missionary-journeys', title: "The Missionary Journeys of Paul",
    intro: 'Antioch, Ephesus, Corinth, Rome: the spread of the early church across the Roman world.', estMinutes: 40,
    geographicalOverview: 'The eastern and central Mediterranean: Asia Minor, Greece and Italy.',
    published: true,
    stops: [
      { eventId: 'paul.first-journey-begins' }, { eventId: 'paul.pisidian-antioch' }, { eventId: 'paul.stoned-lystra' },
      { eventId: 'jerusalem-council' }, { eventId: 'paul.philippian-jailer' }, { eventId: 'paul.athens-areopagus' },
      { eventId: 'paul.corinth' }, { eventId: 'paul.ephesus-riot' }, { eventId: 'eutychus-raised' },
      { eventId: 'paul.arrested-jerusalem' }, { eventId: 'paul.before-agrippa' }, { eventId: 'paul.shipwreck-malta' },
      { eventId: 'paul.in-rome' }, { eventId: 'romans.justification-by-faith' }, { eventId: 'romans.nothing-separates' },
      { eventId: 'ephesians.armor-of-god' }, { eventId: 'philippians.joy-in-chains' }, { eventId: '1corinthians.love-chapter' },
      { eventId: 'paul-timothy-joins-second-journey' }, { eventId: 'paul-thessalonica-berea' }, { eventId: 'paul-farewell-ephesian-elders' },
    ],
  },
  {
    id: 'kingdom-of-david', title: 'The Kingdom of David',
    intro: "From the fields of Bethlehem to the throne in Jerusalem.", estMinutes: 20,
    geographicalOverview: 'Judea, centred on Bethlehem and Jerusalem.',
    published: true,
    stops: [
      { eventId: 'hannahs-prayer' }, { eventId: 'samuel.called' }, { eventId: 'ark.captured-returned' },
      { eventId: 'israel.demands-king' }, { eventId: 'saul.anointed' }, { eventId: 'saul.rejected' },
      { eventId: 'david.anointed' }, { eventId: 'david.goliath' }, { eventId: 'david.jonathan-covenant' },
      { eventId: 'david.spares-saul' }, { eventId: 'death-of-saul-jonathan' }, { eventId: 'david.king-over-israel' },
      { eventId: 'david.captures-jerusalem' }, { eventId: 'ark.to-jerusalem' }, { eventId: 'davidic-covenant' },
      { eventId: 'david.bathsheba' }, { eventId: 'nathan.confronts-david' }, { eventId: 'absaloms-rebellion' },
      { eventId: 'davids.census' },
      // Item 1 (2026 editorial-fit pass): the earlier Solomon-succession reuse here did not genuinely belong to
      // "The Kingdom of DAVID" (it is the next king's reign, not David's own). Replaced with two of David's own
      // psalms, already drafted and already used elsewhere in the app — a genuine fit, no new content needed.
      { eventId: 'psalm23.shepherd' }, { eventId: 'psalm51.davids-repentance' },
    ],
  },
  {
    id: 'seven-churches-of-revelation', title: 'The Seven Churches of Revelation',
    intro: 'Seven real cities of Roman Asia Minor, each sent its own letter from the risen Christ — praised, corrected or warned by name, and still read as if written today.', estMinutes: 30,
    geographicalOverview: 'Western Asia Minor (modern western Türkiye).',
    published: true,
    stops: [
      { eventId: 'letter-to-ephesus' }, { eventId: 'letter-to-smyrna' }, { eventId: 'letter-to-pergamum' },
      { eventId: 'letter-to-thyatira' }, { eventId: 'letter-to-sardis' }, { eventId: 'letter-to-philadelphia' },
      { eventId: 'letter-to-laodicea' },
    ],
  },
  {
    id: 'women-of-the-bible', title: 'Women of the Bible',
    intro: 'The places where Ruth, Mary, Mary Magdalene and others lived out their part of the story.', estMinutes: 25,
    geographicalOverview: 'Spans Judea and Galilee.',
    published: true,
    // No single era file is dedicated to this theme (unlike the journeys above); these stops are hand-picked
    // across four already-drafted era files by woman/story, not mechanically reused — see docs/31.
    stops: [
      { eventId: 'abram.hagar-ishmael' }, { eventId: 'hagar-ishmael.sent-away' }, { eventId: 'judah-tamar' },
      { eventId: 'deborah-barak' }, { eventId: 'ruth.naomi' }, { eventId: 'ruth.gleaning-boaz' },
      { eventId: 'ruth.redeemer' }, { eventId: 'hannahs-prayer' }, { eventId: 'david.bathsheba' },
      { eventId: 'esther.becomes-queen' }, { eventId: 'hamans-plot' }, { eventId: 'esther.for-such-a-time' },
      { eventId: 'esther.banquet-reversal' }, { eventId: 'purim-established' },
      // Item 2: reuses already-drafted events not yet assigned to this journey (rahab-and-spies, elijah.ravens-widow,
      // song-of-moses-miriam, each already used elsewhere in the app) alongside genuinely new text-only lessons.
      { eventId: 'song-of-moses-miriam' }, { eventId: 'miriams-jealousy-leprosy' }, { eventId: 'rahab-and-spies' },
      { eventId: 'daughters-of-zelophehad' }, { eventId: 'mary.annunciation' }, { eventId: 'elizabeth.visitation' },
      { eventId: 'mary-magdalene.first-witness' }, { eventId: 'martha-and-mary-bethany' }, { eventId: 'sinful-woman-anoints-jesus' },
      { eventId: 'bleeding-woman-healed' }, { eventId: 'syrophoenician-womans-faith' }, { eventId: 'woman-bent-over-18-years-healed' },
      { eventId: 'widows-mite' }, { eventId: 'elijah.ravens-widow' }, { eventId: 'lydia-conversion-philippi' },
      { eventId: 'priscilla-and-aquila' },
    ],
  },
  {
    id: 'journey-of-joseph', title: 'The Journey of Joseph',
    intro: 'Sold by his own brothers into slavery, Joseph rises from a pit to Pharaoh\'s court without losing sight of the God who was with him the whole way — a story about betrayal, patience and the long reach of providence.', estMinutes: 15,
    geographicalOverview: 'Canaan to Egypt.',
    published: true,
    stops: [
      { eventId: 'joseph.dreams-sold' }, { eventId: 'judah-tamar' }, { eventId: 'joseph.potiphars-house' },
      { eventId: 'joseph.prison-dreams' }, { eventId: 'joseph.pharaohs-dreams' }, { eventId: 'joseph.brothers-first-egypt' },
      { eventId: 'joseph.benjamin-brought' }, { eventId: 'joseph.reveals-himself' }, { eventId: 'jacob.family-to-egypt' },
      { eventId: 'jacob.blesses-sons-dies' }, { eventId: 'joseph.death' },
      { eventId: 'joseph-manages-the-famine' }, { eventId: 'joseph-remembered-in-psalm105' }, { eventId: 'stephen-recounts-joseph' },
    ],
  },
  {
    id: 'miracles-of-jesus', title: 'The Miracles of Jesus',
    intro: 'The towns and shoreline where Jesus healed, fed and calmed storms — the same real places as "In the Footsteps of Jesus", gathered here around one theme.',
    estMinutes: 25, geographicalOverview: 'Mostly around the Sea of Galilee.',
    published: true,
    // Reuses the same approved locations as 'footsteps-of-jesus' (no new content, per spec §5 "the same location can
    // appear in multiple journeys"), ordered around their miracles field (src/data/depth.ts) rather than the
    // Gospel narrative's own order. Several stops point at one SPECIFIC canonical sub-event (src/pilgrimage/events.ts)
    // rather than a location's general event, since a few of these places hold more than one distinct miracle
    // (§1: "one location can contain multiple biblical events") — each eventId below is a different scripture entry
    // already on that same LocationPack, never new text.
    stops: [
      { locationId: 'cana' }, // water turned to wine (the location's general event)
      { locationId: 'cana', eventId: 'cana.officials-son' }, // the official's son healed
      { locationId: 'capernaum' }, // freeing the man in the synagogue
      { locationId: 'capernaum', eventId: 'capernaum.paralytic' }, // healing the paralysed man
      { locationId: 'capernaum', eventId: 'capernaum.centurion' }, // healing the centurion's servant
      { locationId: 'feeding5000' },
      { locationId: 'galilee' }, // calming the storm
      { locationId: 'galilee', eventId: 'galilee.walking-on-water' }, // walking on the water
      { locationId: 'galilee', eventId: 'galilee.miraculous-catch' }, // the miraculous catch of fish
      { locationId: 'jericho', eventId: 'jericho.bartimaeus' }, // healing of Bartimaeus
      // Item 2: 20 genuinely new text-only miracle lessons (no location footage required), closing this journey's
      // gap toward its approved 30-lesson target. Three (marked below) are shared with 'women-of-the-bible'.
      { eventId: 'healing-the-leper' }, { eventId: 'jesus-heals-many-at-evening' }, { eventId: 'healing-withered-hand-sabbath' },
      { eventId: 'gerasene-demoniac-healed' }, { eventId: 'raising-jairus-daughter' }, { eventId: 'bleeding-woman-healed' }, // shared
      { eventId: 'raising-widows-son-nain' }, { eventId: 'healing-paralytic-pool-bethesda' }, { eventId: 'syrophoenician-womans-faith' }, // shared
      { eventId: 'healing-deaf-mute-decapolis' }, { eventId: 'feeding-four-thousand' }, { eventId: 'healing-blind-man-bethsaida' },
      { eventId: 'healing-boy-demon-after-transfiguration' }, { eventId: 'woman-bent-over-18-years-healed' }, // shared
      { eventId: 'healing-dropsy-man-sabbath' }, { eventId: 'healing-ten-lepers' }, { eventId: 'two-blind-men-healed-matthew' },
      { eventId: 'healing-man-born-blind' }, { eventId: 'cursing-fig-tree' }, { eventId: 'miraculous-catch-after-resurrection' },
    ],
  },
  {
    id: 'genesis-to-revelation', title: 'From Genesis to Revelation',
    intro: 'The whole biblical story, place by place and event by event, from creation to the New Jerusalem — the longest journey in the app, meant to be walked over many sessions, not one sitting.',
    estMinutes: 350,
    geographicalOverview: 'The whole biblical world: Mesopotamia, Canaan, Egypt, the Sinai wilderness, Israel, Asia Minor and Rome.',
    published: true,
    // Item 2 (2026 consumer-development pass) — every one of CANONICAL_EVENTS's 365 events
    // (src/pilgrimage/events.ts timeline()), in chronological order, exactly once, reaching the approved
    // 365-lesson target exactly. Regenerate this list (see docs/31) whenever new events are integrated.
    stops: [
      { eventId: 'creation.light-sky-land' },
      { eventId: 'creation.sun-moon-creatures' },
      { eventId: 'creation.sabbath-rest' },
      { eventId: 'eden.garden-formed' },
      { eventId: 'eden.the-fall' },
      { eventId: 'cain-and-abel' },
      { eventId: 'enoch-walked-with-god' },
      { eventId: 'noah.called-and-ark' },
      { eventId: 'noah.the-flood' },
      { eventId: 'noah.covenant-rainbow' },
      { eventId: 'table-of-nations' },
      { eventId: 'tower-of-babel' },
      { eventId: 'abram.call' },
      { eventId: 'abram.lot-separate' },
      { eventId: 'abram.rescues-lot' },
      { eventId: 'abram.covenant-stars' },
      { eventId: 'abram.hagar-ishmael' },
      { eventId: 'abram.covenant-circumcision' },
      { eventId: 'abraham.three-visitors' },
      { eventId: 'abraham.intercedes-sodom' },
      { eventId: 'sodom.destruction' },
      { eventId: 'isaac.birth' },
      { eventId: 'hagar-ishmael.sent-away' },
      { eventId: 'isaac.binding' },
      { eventId: 'isaac.wife-rebekah' },
      { eventId: 'job.highlight' },
      { eventId: 'abraham.death' },
      { eventId: 'jacob-esau.birth-birthright' },
      { eventId: 'jacob.stolen-blessing' },
      { eventId: 'jacob.ladder-bethel' },
      { eventId: 'jacob.laban-leah-rachel' },
      { eventId: 'jacob.flees-laban' },
      { eventId: 'jacob.wrestles-renamed-israel' },
      { eventId: 'jacob-esau.reconciled' },
      { eventId: 'joseph.dreams-sold' },
      { eventId: 'joseph-manages-the-famine' },
      { eventId: 'judah-tamar' },
      { eventId: 'joseph-remembered-in-psalm105' },
      { eventId: 'joseph.potiphars-house' },
      { eventId: 'stephen-recounts-joseph' },
      { eventId: 'joseph.prison-dreams' },
      { eventId: 'job.whirlwind-response' },
      { eventId: 'joseph.pharaohs-dreams' },
      { eventId: 'joseph.brothers-first-egypt' },
      { eventId: 'joseph.benjamin-brought' },
      { eventId: 'joseph.reveals-himself' },
      { eventId: 'jacob.family-to-egypt' },
      { eventId: 'jacob.blesses-sons-dies' },
      { eventId: 'joseph.death' },
      { eventId: 'moses.birth-rescue' },
      { eventId: 'moses.flees-midian' },
      { eventId: 'moses.burning-bush' },
      { eventId: 'moses.confronts-pharaoh' },
      { eventId: 'plagues.part1' },
      { eventId: 'plagues.part2' },
      { eventId: 'plagues.part3' },
      { eventId: 'passover.tenth-plague' },
      { eventId: 'exodus.begins' },
      { eventId: 'red-sea.crossing' },
      { eventId: 'song-of-moses-miriam' },
      { eventId: 'manna-and-quail' },
      { eventId: 'water-from-rock-rephidim' },
      { eventId: 'battle-with-amalek' },
      { eventId: 'jethros-advice' },
      { eventId: 'sinai.ten-commandments' },
      { eventId: 'golden-calf' },
      { eventId: 'moses-intercedes-tablets-renewed' },
      { eventId: 'tabernacle-built' },
      { eventId: 'day-of-atonement' },
      { eventId: 'twelve-spies' },
      { eventId: 'korahs-rebellion' },
      { eventId: 'moses-strikes-rock' },
      { eventId: 'bronze-serpent' },
      { eventId: 'balaam-donkey' },
      { eventId: 'moses-final-words' },
      { eventId: 'moses-death-nebo' },
      { eventId: 'aarons-staff-buds' },
      { eventId: 'moses-commissions-joshua' },
      { eventId: 'song-of-moses-deut32' },
      { eventId: 'daughters-of-zelophehad' },
      { eventId: 'miriams-jealousy-leprosy' },
      { eventId: 'jordan.crossing' },
      { eventId: 'jericho' },
      { eventId: 'joshua.commissioned' },
      { eventId: 'rahab-and-spies' },
      { eventId: 'achans-sin' },
      { eventId: 'gibeonites-deception' },
      { eventId: 'sun-stands-still' },
      { eventId: 'joshua.farewell-shechem' },
      { eventId: 'judges.cycle-othniel' },
      { eventId: 'ehud' },
      { eventId: 'deborah-barak' },
      { eventId: 'gideon.call-fleece' },
      { eventId: 'gideon.three-hundred' },
      { eventId: 'jephthahs-vow' },
      { eventId: 'samson.birth' },
      { eventId: 'samson.riddle-and-strength' },
      { eventId: 'samson.delilah' },
      { eventId: 'judges.closing-chaos' },
      { eventId: 'ruth.naomi' },
      { eventId: 'ruth.gleaning-boaz' },
      { eventId: 'ruth.redeemer' },
      { eventId: 'hannahs-prayer' },
      { eventId: 'samuel.called' },
      { eventId: 'ark.captured-returned' },
      { eventId: 'israel.demands-king' },
      { eventId: 'saul.anointed' },
      { eventId: 'saul.rejected' },
      { eventId: 'david.anointed' },
      { eventId: 'david.goliath' },
      { eventId: 'david.jonathan-covenant' },
      { eventId: 'david.spares-saul' },
      { eventId: 'death-of-saul-jonathan' },
      { eventId: 'david.king-over-israel' },
      { eventId: 'david.captures-jerusalem' },
      { eventId: 'ark.to-jerusalem' },
      { eventId: 'davidic-covenant' },
      { eventId: 'david.bathsheba' },
      { eventId: 'nathan.confronts-david' },
      { eventId: 'absaloms-rebellion' },
      { eventId: 'davids.census' },
      { eventId: '1chronicles.highlight' },
      { eventId: 'psalm23.shepherd' },
      { eventId: 'psalm51.davids-repentance' },
      { eventId: 'psalm139.fearfully-made' },
      { eventId: 'psalm1.two-ways' },
      { eventId: 'psalm91.refuge' },
      { eventId: 'jordan.naaman' },
      { eventId: 'solomon.wisdom-request' },
      { eventId: 'song-of-solomon.highlight' },
      { eventId: 'proverbs.highlight' },
      { eventId: 'solomon.two-mothers' },
      { eventId: 'solomon.temple-built' },
      { eventId: 'solomon.queen-of-sheba' },
      { eventId: 'solomon.downfall' },
      { eventId: 'ecclesiastes.highlight' },
      { eventId: 'kingdom.divided' },
      { eventId: 'jeroboams-golden-calves' },
      { eventId: 'elijah.ravens-widow' },
      { eventId: 'elijah.mount-carmel' },
      { eventId: 'elijah.still-small-voice' },
      { eventId: 'naboths-vineyard' },
      { eventId: 'elijah.taken-up' },
      { eventId: 'fall-of-northern-kingdom' },
      { eventId: 'joel.highlight' },
      { eventId: 'amos.highlight' },
      { eventId: 'obadiah.highlight' },
      { eventId: 'jonah.highlight' },
      { eventId: 'isaiah.called' },
      { eventId: 'isaiah.suffering-servant' },
      { eventId: 'nahum.highlight' },
      { eventId: 'habakkuk.highlight' },
      { eventId: 'hezekiah.sennacherib' },
      { eventId: 'zephaniah.highlight' },
      { eventId: 'josiahs-reform' },
      { eventId: 'jeremiah.called' },
      { eventId: 'jeremiah.new-covenant' },
      { eventId: 'fall-of-jerusalem-babylon' },
      { eventId: 'lamentations.highlight' },
      { eventId: 'isaiah.immanuel-prophecy' },
      { eventId: 'micah.bethlehem-prophecy' },
      { eventId: 'elijah.mantle-to-elisha' },
      { eventId: 'elisha.multiplies-oil' },
      { eventId: 'elisha.raises-shunammites-son' },
      { eventId: 'proverbs.noble-wife' },
      { eventId: 'ezekiel.highlight' },
      { eventId: 'daniel.resolve' },
      { eventId: 'nebuchadnezzars-dream' },
      { eventId: 'fiery-furnace' },
      { eventId: 'nebuchadnezzars-humbling' },
      { eventId: 'writing-on-wall' },
      { eventId: 'daniel.lions-den' },
      { eventId: 'daniels-son-of-man-vision' },
      { eventId: 'esther.becomes-queen' },
      { eventId: 'hamans-plot' },
      { eventId: 'esther.for-such-a-time' },
      { eventId: 'esther.banquet-reversal' },
      { eventId: 'purim-established' },
      { eventId: 'cyrus-decree-return' },
      { eventId: 'temple-rebuilding' },
      { eventId: 'haggai.highlight' },
      { eventId: 'zechariah.highlight' },
      { eventId: 'ezra.teaches-law' },
      { eventId: 'ezra.confronts-intermarriage' },
      { eventId: 'nehemiahs-burden' },
      { eventId: 'nehemiah.rebuilds-wall' },
      { eventId: 'nehemiah.law-read-aloud' },
      { eventId: 'malachi.messenger-prophecy' },
      { eventId: 'alexanders-conquest' },
      { eventId: 'maccabean-revolt' },
      { eventId: 'herod-the-great' },
      { eventId: 'four-hundred-silent-years' },
      { eventId: 'bethlehem' },
      { eventId: 'bethlehem.magi' },
      { eventId: 'jordan' },
      { eventId: 'galilee.miraculous-catch' },
      { eventId: 'cana' },
      { eventId: 'cana.officials-son' },
      { eventId: 'capernaum' },
      { eventId: 'capernaum.centurion' },
      { eventId: 'capernaum.paralytic' },
      { eventId: 'capernaum.warning' },
      { eventId: 'beatitudes' },
      { eventId: 'beatitudes.salt-and-light' },
      { eventId: 'beatitudes.lords-prayer' },
      { eventId: 'beatitudes.rock-and-sand' },
      { eventId: 'parable-sower' },
      { eventId: 'parable-mustard-seed' },
      { eventId: 'galilee' },
      { eventId: 'feeding5000' },
      { eventId: 'feeding5000.bread-of-life' },
      { eventId: 'galilee.walking-on-water' },
      { eventId: 'parable-lost-sheep' },
      { eventId: 'parable-lost-coin' },
      { eventId: 'prodigal-son' },
      { eventId: 'parable-good-samaritan' },
      { eventId: 'parable-unforgiving-servant' },
      { eventId: 'parable-workers-vineyard' },
      { eventId: 'parable-rich-fool' },
      { eventId: 'parable-pharisee-tax-collector' },
      { eventId: 'parable-persistent-widow' },
      { eventId: 'jericho.zacchaeus' },
      { eventId: 'jericho.bartimaeus' },
      { eventId: 'jerusalem' },
      { eventId: 'parable-wedding-banquet' },
      { eventId: 'parable-ten-virgins' },
      { eventId: 'parable-talents' },
      { eventId: 'gethsemane' },
      { eventId: 'jerusalem.empty-tomb' },
      { eventId: 'galilee.breakfast' },
      { eventId: 'parable-two-sons' },
      { eventId: 'parable-wicked-tenants' },
      { eventId: 'parable-barren-fig-tree' },
      { eventId: 'parable-growing-seed' },
      { eventId: 'parable-weeds' },
      { eventId: 'parable-hidden-treasure' },
      { eventId: 'parable-pearl' },
      { eventId: 'parable-net' },
      { eventId: 'parable-new-wine-old-wineskins' },
      { eventId: 'parable-lamp-on-a-stand' },
      { eventId: 'parable-friend-at-midnight' },
      { eventId: 'parable-two-debtors' },
      { eventId: 'parable-shrewd-manager' },
      { eventId: 'parable-rich-man-and-lazarus' },
      { eventId: 'parable-faithful-servant' },
      { eventId: 'parable-sheep-and-goats' },
      { eventId: 'john-the-baptist.ministry' },
      { eventId: 'temptation-in-wilderness' },
      { eventId: 'samaritan-woman-jacobs-well' },
      { eventId: 'calling-the-twelve' },
      { eventId: 'transfiguration' },
      { eventId: 'lazarus-raised' },
      { eventId: 'last-supper' },
      { eventId: 'peters-denial' },
      { eventId: 'crucifixion' },
      { eventId: 'emmaus-road' },
      { eventId: 'great-commission-ascension' },
      { eventId: 'flight-to-egypt' },
      { eventId: 'boy-jesus-in-temple' },
      { eventId: 'nazareth-rejection' },
      { eventId: 'call-of-first-disciples-lake' },
      { eventId: 'calling-of-matthew' },
      { eventId: 'healing-the-leper' },
      { eventId: 'jesus-heals-many-at-evening' },
      { eventId: 'healing-withered-hand-sabbath' },
      { eventId: 'lords-prayer-taught' },
      { eventId: 'gerasene-demoniac-healed' },
      { eventId: 'raising-jairus-daughter' },
      { eventId: 'bleeding-woman-healed' },
      { eventId: 'raising-widows-son-nain' },
      { eventId: 'sinful-woman-anoints-jesus' },
      { eventId: 'syrophoenician-womans-faith' },
      { eventId: 'healing-deaf-mute-decapolis' },
      { eventId: 'feeding-four-thousand' },
      { eventId: 'healing-blind-man-bethsaida' },
      { eventId: 'peters-confession-caesarea-philippi' },
      { eventId: 'first-passion-prediction' },
      { eventId: 'healing-paralytic-pool-bethesda' },
      { eventId: 'healing-man-born-blind' },
      { eventId: 'martha-and-mary-bethany' },
      { eventId: 'woman-bent-over-18-years-healed' },
      { eventId: 'healing-dropsy-man-sabbath' },
      { eventId: 'healing-ten-lepers' },
      { eventId: 'two-blind-men-healed-matthew' },
      { eventId: 'healing-boy-demon-after-transfiguration' },
      { eventId: 'widows-mite' },
      { eventId: 'jesus-weeps-over-jerusalem' },
      { eventId: 'triumphal-entry-jerusalem' },
      { eventId: 'cleansing-the-temple' },
      { eventId: 'olivet-discourse' },
      { eventId: 'washing-of-disciples-feet' },
      { eventId: 'jesus-before-pilate-and-herod' },
      { eventId: 'doubting-thomas' },
      { eventId: 'peters-restoration-by-the-sea' },
      { eventId: 'miraculous-catch-after-resurrection' },
      { eventId: 'cursing-fig-tree' },
      { eventId: 'mary.annunciation' },
      { eventId: 'elizabeth.visitation' },
      { eventId: 'mary-magdalene.first-witness' },
      { eventId: 'jerusalem.pentecost' },
      { eventId: 'peter-heals-lame-man' },
      { eventId: 'peter-john-sanhedrin' },
      { eventId: 'ananias-sapphira' },
      { eventId: 'apostles-persecuted-released' },
      { eventId: 'appointing-seven-deacons' },
      { eventId: 'stephens-martyrdom' },
      { eventId: 'philip-ethiopian-eunuch' },
      { eventId: 'sauls-conversion' },
      { eventId: 'peter-cornelius' },
      { eventId: 'peter-delivered-from-prison' },
      { eventId: 'paul.first-journey-begins' },
      { eventId: 'paul.pisidian-antioch' },
      { eventId: 'paul.stoned-lystra' },
      { eventId: 'jerusalem-council' },
      { eventId: 'paul.philippian-jailer' },
      { eventId: 'paul.athens-areopagus' },
      { eventId: 'paul.corinth' },
      { eventId: 'paul.ephesus-riot' },
      { eventId: 'eutychus-raised' },
      { eventId: 'paul.arrested-jerusalem' },
      { eventId: 'paul.before-agrippa' },
      { eventId: 'paul.shipwreck-malta' },
      { eventId: 'paul.in-rome' },
      { eventId: 'romans.justification-by-faith' },
      { eventId: 'romans.nothing-separates' },
      { eventId: 'ephesians.armor-of-god' },
      { eventId: 'philippians.joy-in-chains' },
      { eventId: '1corinthians.love-chapter' },
      { eventId: 'colossians.highlight' },
      { eventId: 'paul-timothy-joins-second-journey' },
      { eventId: '1thessalonians.highlight' },
      { eventId: 'paul-thessalonica-berea' },
      { eventId: '2thessalonians.highlight' },
      { eventId: 'paul-farewell-ephesian-elders' },
      { eventId: '1timothy.highlight' },
      { eventId: 'lydia-conversion-philippi' },
      { eventId: '2timothy.highlight' },
      { eventId: 'priscilla-and-aquila' },
      { eventId: 'titus.highlight' },
      { eventId: 'philemon.highlight' },
      { eventId: 'john.patmos-vision' },
      { eventId: 'letter-to-ephesus' },
      { eventId: 'letter-to-smyrna' },
      { eventId: 'letter-to-pergamum' },
      { eventId: 'letter-to-thyatira' },
      { eventId: 'letter-to-sardis' },
      { eventId: 'letter-to-philadelphia' },
      { eventId: 'letter-to-laodicea' },
      { eventId: '2john.highlight' },
      { eventId: '3john.highlight' },
      { eventId: 'throne-room-vision' },
      { eventId: 'lamb-opens-scroll' },
      { eventId: 'seals-opened' },
      { eventId: '144000-great-multitude' },
      { eventId: 'trumpets-sounded' },
      { eventId: 'two-witnesses' },
      { eventId: 'woman-and-dragon' },
      { eventId: 'beast-from-sea-and-earth' },
      { eventId: 'fall-of-babylon' },
      { eventId: 'marriage-supper-lamb' },
      { eventId: 'christ-returns' },
      { eventId: 'final-judgment' },
      { eventId: 'new-heaven-new-earth' },
      { eventId: 'new-jerusalem' },
      { eventId: 'river-of-life' },
      { eventId: 'come-lord-jesus' },
    ],
  },
  {
    id: 'bibles-big-story', title: "The Bible's Big Story",
    intro: 'A shorter walk through the whole biblical narrative, one major turning point at a time, across all 12 eras — creation to new creation in 90 stops instead of 272.',
    estMinutes: 120,
    geographicalOverview: 'The whole biblical world, at a higher level than Genesis to Revelation: the same span, fewer stops.',
    published: true,
    // Item 2 — a deliberate curation across all 12 eras (the private repo's own journey-assembly.json explicitly
    // left this journey unassigned, calling for "a deliberate curation pass... not a mechanical rule"). 90 stops,
    // matching the approved target exactly, drawn only from events already integrated elsewhere in the app — no
    // new drafting, and every id also appears in 'genesis-to-revelation' or another journey, so nothing here is
    // exclusive content a reviewer would need to approve twice under a different name.
    stops: [
      { eventId: 'creation.light-sky-land' },
      { eventId: 'creation.sun-moon-creatures' },
      { eventId: 'eden.garden-formed' },
      { eventId: 'eden.the-fall' },
      { eventId: 'noah.the-flood' },
      { eventId: 'tower-of-babel' },
      { eventId: 'abram.call' },
      { eventId: 'abram.covenant-stars' },
      { eventId: 'abraham.three-visitors' },
      { eventId: 'isaac.binding' },
      { eventId: 'jacob.ladder-bethel' },
      { eventId: 'jacob.wrestles-renamed-israel' },
      { eventId: 'joseph.dreams-sold' },
      { eventId: 'joseph.pharaohs-dreams' },
      { eventId: 'joseph.reveals-himself' },
      { eventId: 'jacob.family-to-egypt' },
      { eventId: 'moses.burning-bush' },
      { eventId: 'moses.confronts-pharaoh' },
      { eventId: 'passover.tenth-plague' },
      { eventId: 'red-sea.crossing' },
      { eventId: 'manna-and-quail' },
      { eventId: 'sinai.ten-commandments' },
      { eventId: 'golden-calf' },
      { eventId: 'tabernacle-built' },
      { eventId: 'twelve-spies' },
      { eventId: 'moses-death-nebo' },
      { locationId: 'jordan', eventId: 'jordan.crossing' },
      { locationId: 'jericho' },
      { eventId: 'gideon.call-fleece' },
      { eventId: 'samson.delilah' },
      { eventId: 'ruth.naomi' },
      { eventId: 'ruth.redeemer' },
      { eventId: 'hannahs-prayer' },
      { eventId: 'israel.demands-king' },
      { eventId: 'david.anointed' },
      { eventId: 'david.goliath' },
      { eventId: 'david.king-over-israel' },
      { eventId: 'david.captures-jerusalem' },
      { eventId: 'davidic-covenant' },
      { eventId: 'david.bathsheba' },
      { eventId: 'solomon.wisdom-request' },
      { eventId: 'solomon.temple-built' },
      { eventId: 'kingdom.divided' },
      { eventId: 'elijah.mount-carmel' },
      { eventId: 'elijah.taken-up' },
      { eventId: 'isaiah.suffering-servant' },
      { eventId: 'jeremiah.new-covenant' },
      { eventId: 'fall-of-jerusalem-babylon' },
      { eventId: 'daniel.lions-den' },
      { eventId: 'esther.for-such-a-time' },
      { eventId: 'esther.banquet-reversal' },
      { eventId: 'cyrus-decree-return' },
      { eventId: 'nehemiah.rebuilds-wall' },
      { eventId: 'nehemiah.law-read-aloud' },
      { eventId: 'herod-the-great' },
      { eventId: 'four-hundred-silent-years' },
      { locationId: 'bethlehem' },
      { locationId: 'bethlehem', eventId: 'bethlehem.magi' },
      { locationId: 'jordan' },
      { locationId: 'capernaum' },
      { locationId: 'beatitudes' },
      { locationId: 'feeding5000' },
      { eventId: 'prodigal-son' },
      { locationId: 'jerusalem' },
      { locationId: 'jerusalem', eventId: 'jerusalem.empty-tomb' },
      { eventId: 'john-the-baptist.ministry' },
      { eventId: 'temptation-in-wilderness' },
      { eventId: 'transfiguration' },
      { eventId: 'lazarus-raised' },
      { eventId: 'last-supper' },
      { eventId: 'crucifixion' },
      { eventId: 'great-commission-ascension' },
      { locationId: 'jerusalem', eventId: 'jerusalem.pentecost' },
      { eventId: 'stephens-martyrdom' },
      { eventId: 'philip-ethiopian-eunuch' },
      { eventId: 'sauls-conversion' },
      { eventId: 'peter-cornelius' },
      { eventId: 'peter-delivered-from-prison' },
      { eventId: 'paul.first-journey-begins' },
      { eventId: 'paul.athens-areopagus' },
      { eventId: 'paul.ephesus-riot' },
      { eventId: 'paul.shipwreck-malta' },
      { eventId: 'paul.in-rome' },
      { eventId: 'romans.justification-by-faith' },
      { eventId: 'john.patmos-vision' },
      { eventId: 'letter-to-ephesus' },
      { eventId: 'throne-room-vision' },
      { eventId: 'christ-returns' },
      { eventId: 'new-jerusalem' },
      { eventId: 'come-lord-jesus' },
    ],
  },
  {
    id: 'parables-of-jesus', title: 'Parables of Jesus',
    intro: "Jesus's best-known stories, told in everyday scenes a crowd would recognise — a farmer, a shepherd, a king's feast — with Scripture and reflection for each, and no location to visit, since the parables themselves name none.",
    estMinutes: 25,
    geographicalOverview: "Jesus taught these somewhere in Galilee or on the road to Jerusalem, but the parables themselves describe no real place — every stop here is text-only, with nothing to identify or film.",
    published: true,
    // All 30 of the targeted parables (item 2), each a genuine text-only canonical event (src/pilgrimage/events.ts
    // TEXT_ONLY_EVENTS) — no location, no video, Scripture and reflection only. First batch (14), then the
    // second batch (16) that completes the target.
    stops: [
      { eventId: 'parable-sower' },
      { eventId: 'parable-mustard-seed' },
      { eventId: 'parable-lost-sheep' },
      { eventId: 'parable-lost-coin' },
      { eventId: 'prodigal-son' },
      { eventId: 'parable-good-samaritan' },
      { eventId: 'parable-workers-vineyard' },
      { eventId: 'parable-unforgiving-servant' },
      { eventId: 'parable-rich-fool' },
      { eventId: 'parable-wedding-banquet' },
      { eventId: 'parable-ten-virgins' },
      { eventId: 'parable-talents' },
      { eventId: 'parable-pharisee-tax-collector' },
      { eventId: 'parable-persistent-widow' },
      { eventId: 'parable-two-sons' },
      { eventId: 'parable-wicked-tenants' },
      { eventId: 'parable-barren-fig-tree' },
      { eventId: 'parable-growing-seed' },
      { eventId: 'parable-weeds' },
      { eventId: 'parable-hidden-treasure' },
      { eventId: 'parable-pearl' },
      { eventId: 'parable-net' },
      { eventId: 'parable-new-wine-old-wineskins' },
      { eventId: 'parable-lamp-on-a-stand' },
      { eventId: 'parable-friend-at-midnight' },
      { eventId: 'parable-two-debtors' },
      { eventId: 'parable-shrewd-manager' },
      { eventId: 'parable-rich-man-and-lazarus' },
      { eventId: 'parable-faithful-servant' },
      { eventId: 'parable-sheep-and-goats' },
    ],
  },
  {
    // Owner-approved 13th journey (docs/32 Phase 4 §7, decided 2026-12-24): "Daniel and the Exile" as an
    // additional journey, built entirely from events already integrated elsewhere (every id below also
    // appears in 'genesis-to-revelation' and/or "The Bible's Big Story" -- see those journeys' own notes
    // on why that matters: no exclusive content a reviewer would need to approve twice under a different
    // name, and no competing journey system). Text-only throughout (locationIds: [] on every event), which
    // is accurate, not a placeholder: Babylon and Susa have no FaithScroll LOCATIONS narrative pack today
    // (src/data/locations.ts's 10 base packs are all Gospel-era Judea/Galilee sites), so this journey does
    // not invent an identified modern site or route for any of these events -- it follows Scripture's own
    // text, with Daniel 1-7's historical setting described only as "documented history", never asserting a
    // specific excavated location the way a located journey stop would.
    id: 'daniel-and-the-exile', title: 'Daniel and the Exile',
    intro: 'Faithfulness in exile: a young man taken captive to Babylon who kept his convictions through the reign of one empire and into the next, framed by the exile that sent him there and the decree that let his people go home.',
    estMinutes: 30,
    geographicalOverview: 'Babylon, then Persia (Susa) -- in what is now Iraq and Iran. No specific modern archaeological site is identified for Daniel\u2019s own story here; this journey follows the biblical account\u2019s own text, clearly distinguishing it from the separately documented historical fact of the Babylonian exile and the Persian empire\u2019s rule, rather than claiming to locate Daniel\u2019s own actions at an identified dig site.',
    published: true,
    stops: [
      { eventId: 'fall-of-jerusalem-babylon' },
      { eventId: 'daniel.resolve' },
      { eventId: 'nebuchadnezzars-dream' },
      { eventId: 'fiery-furnace' },
      { eventId: 'nebuchadnezzars-humbling' },
      { eventId: 'writing-on-wall' },
      { eventId: 'daniel.lions-den' },
      { eventId: 'daniels-son-of-man-vision' },
      { eventId: 'cyrus-decree-return' },
    ],
  },
];

/**
 * Item 1 — progressive publication. `published: true` on a JourneyDef is only ever a development-build switch (see
 * the file header above) — it was never itself an approval of any lesson's content. The real per-lesson gate is
 * each stop's own CanonicalEvent.reviewStatus (src/pilgrimage/events.ts), derived only from a named human sign-off
 * that no code path can set (CT-01, content/review.ts). A stop whose event/location has not been signed off is
 * "planned", not hidden: it keeps its real place in the biblical narrative and renders as "Coming soon" (UI,
 * WalkThrough.tsx), so the sequence is never reordered or gapped just because some stops aren't reviewed yet. A
 * journey can therefore go live the moment it has its first reviewed lesson, without waiting for every planned
 * lesson, and without a new native app release when the next one is approved (item 3) — the opposite of the old
 * all-or-nothing gate, which hid an entire journey until `__DEV__`/EXPO_PUBLIC_DEV_CONTENT made every stop visible
 * at once regardless of review.
 *
 * In a development build every stop of a `published: true` journey stays available regardless of reviewStatus,
 * exactly as before this change, so existing dev/demo behaviour and the test suite are unaffected, and the
 * simulator can exercise every stop end to end (item 5). Only a genuine production build enforces the real
 * per-stop gate — "do not expose unreviewed content in production" (item 1).
 */
const DEV_CONTENT_ENABLED = __DEV__ || process.env.EXPO_PUBLIC_DEV_CONTENT === '1';

/** Whether one stop may be shown as interactive/completable right now. */
export function stopAvailable(stop: JourneyStop): boolean {
  if (DEV_CONTENT_ENABLED) return true;
  return eventById(stopId(stop))?.reviewStatus === 'reviewed';
}

/** One journey's stops in their original order, each annotated with whether it's available now or still "Coming
 * soon" — nothing reordered or dropped, so the UI can show available and planned lessons separately while keeping
 * the biblical sequence intact. */
export interface JourneyStopView { stop: JourneyStop; index: number; available: boolean }
export function journeyStopViews(journey: JourneyDef): JourneyStopView[] {
  return journey.stops.map((stop, index) => ({ stop, index, available: stopAvailable(stop) }));
}

/** A `published: true` journey is shown once it has at least one available stop — it need not wait for every
 * planned lesson to be reviewed. A journey with no available stops yet (nothing reviewed) stays hidden, which is
 * the honest state when nothing has been reviewed. */
export const PUBLISHED_JOURNEYS = JOURNEYS.filter((j) => j.published && j.stops.some(stopAvailable));
export const journeyById = (id: string): JourneyDef | undefined => JOURNEYS.find((j) => j.id === id);

/** The chronological sequence of events within one journey, in stop order — the basis for "previous/next event".
 * Moved from events.ts (item 1): this needs PUBLISHED_JOURNEYS/JourneyDef, and events.ts must not import from here
 * (it would make the two files import each other), so these three live here instead and import eventById. */
export function eventsForJourney(journey: JourneyDef): CanonicalEvent[] {
  return journey.stops.map((s) => eventById(stopId(s))).filter((e): e is CanonicalEvent => !!e);
}

export function adjacentEvents(journey: JourneyDef, eventId: string): { previous: CanonicalEvent | null; next: CanonicalEvent | null } {
  const seq = eventsForJourney(journey);
  const i = seq.findIndex((e) => e.id === eventId);
  if (i < 0) return { previous: null, next: null };
  return { previous: seq[i - 1] ?? null, next: seq[i + 1] ?? null };
}

/** Every published journey that includes this event (by event id) or, for a bare location id, its general event —
 * so a shared event (§5, §12) can list its other journeys. */
export function journeysForEvent(eventId: string): JourneyDef[] {
  return PUBLISHED_JOURNEYS.filter((j) => j.stops.some((s) => stopId(s) === eventId));
}
