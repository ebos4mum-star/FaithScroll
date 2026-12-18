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
    stops: [
      { locationId: 'bethlehem' },
      { locationId: 'jordan' },
      { locationId: 'galilee' },
      { locationId: 'capernaum' },
      { locationId: 'feeding5000' },
      { locationId: 'beatitudes' },
      { locationId: 'cana' },
      { locationId: 'jericho' },
      // A genuine text-only lesson (item 6): Luke's travel narrative places this parable during the journey toward
      // Jerusalem, and the parable itself names no real-world setting ("a certain man had two sons") — there is no
      // location to film or identify, so this stop has no locationId at all and is Scripture/teaching only.
      { eventId: 'prodigal-son' },
      { locationId: 'jerusalem' },
      { locationId: 'gethsemane' },
    ],
  },
  // Prepared, not yet published: no approved stops with a catalog reel exist for these places yet.
  { id: 'moses-and-the-exodus', title: 'Moses and the Exodus', intro: 'Egypt, the Red Sea crossing and the wilderness years toward Sinai.', estMinutes: 30, geographicalOverview: 'Egypt, the Sinai Peninsula and the wilderness between Egypt and Canaan.', published: false, stops: [] },
  { id: 'journey-of-abraham', title: 'The Journey of Abraham', intro: 'From Ur and Haran to Canaan, a life of promises and journeys.', estMinutes: 25, geographicalOverview: 'Mesopotamia (Ur, Haran) south-west into Canaan.', published: false, stops: [] },
  { id: 'pauls-missionary-journeys', title: "The Missionary Journeys of Paul", intro: 'Antioch, Ephesus, Corinth, Rome: the spread of the early church across the Roman world.', estMinutes: 40, geographicalOverview: 'The eastern and central Mediterranean: Asia Minor, Greece and Italy.', published: false, stops: [] },
  { id: 'kingdom-of-david', title: 'The Kingdom of David', intro: "From the fields of Bethlehem to the throne in Jerusalem.", estMinutes: 20, geographicalOverview: 'Judea, centred on Bethlehem and Jerusalem.', published: false, stops: [] },
  { id: 'seven-churches-of-revelation', title: 'The Seven Churches of Revelation', intro: 'Ephesus, Smyrna, Pergamum, Thyatira, Sardis, Philadelphia and Laodicea.', estMinutes: 30, geographicalOverview: 'Western Asia Minor (modern western Türkiye).', published: false, stops: [] },
  { id: 'women-of-the-bible', title: 'Women of the Bible', intro: 'The places where Ruth, Mary, Mary Magdalene and others lived out their part of the story.', estMinutes: 25, geographicalOverview: 'Spans Judea and Galilee.', published: false, stops: [] },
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
    ],
  },
  { id: 'genesis-to-revelation', title: 'From Genesis to Revelation', intro: 'A long-form journey across the whole biblical story, place by place.', estMinutes: 90, geographicalOverview: 'The whole biblical world, Mesopotamia to Rome.', published: false, stops: [] },
  { id: 'bibles-big-story', title: "The Bible's Big Story", intro: 'A shorter walk through the whole biblical narrative, one major place at a time.', estMinutes: 45, geographicalOverview: 'The whole biblical world, at a higher level than Genesis to Revelation.', published: false, stops: [] },
  { id: 'journey-of-joseph', title: 'The Journey of Joseph', intro: 'From a Canaanite pit to the courts of Egypt.', estMinutes: 15, geographicalOverview: 'Canaan to Egypt.', published: false, stops: [] },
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
];

/**
 * Item 7 — "ensure unapproved material cannot appear in production": every journey's stops reuse src/data/
 * locations.ts content and/or TEXT_ONLY_EVENTS, and BOTH files state plainly they have not had named theological/
 * biblical review (docs/15; src/pilgrimage/events.ts CanonicalEvent.reviewStatus is 'draft' for every event today).
 * `published: true` on a JourneyDef therefore only ever means "demo-ready in a development build" — never
 * "approved for real app users" — exactly like src/data/posts.ts's own dev/production split. A build with neither
 * `__DEV__` nor EXPO_PUBLIC_DEV_CONTENT=1 (a genuine production/TestFlight build) sees NO journeys at all, which is
 * the honest state: nothing has been reviewed yet. The moment any event/journey earns a real review, this is where
 * that becomes a visible production journey — by filtering on `reviewStatus`, not by removing this gate.
 */
const DEV_CONTENT_ENABLED = __DEV__ || process.env.EXPO_PUBLIC_DEV_CONTENT === '1';
export const PUBLISHED_JOURNEYS = DEV_CONTENT_ENABLED ? JOURNEYS.filter((j) => j.published) : [];
export const journeyById = (id: string): JourneyDef | undefined => JOURNEYS.find((j) => j.id === id);
