import { LOCATIONS } from '../data/locations';
import { eraById, type Era } from './eras';
import { CURRICULUM_EVENTS, CURRICULUM_EVENT_SEQUENCE, CURRICULUM_PRIMARY_SCRIPTURE_COUNT } from './curriculumEvents';
import { isEventApproved, isPackReviewed } from '../content/review';
import type { EventReview } from '../types';

/**
 * A biblical event is not the same as a location (item 1/§1 of the Walk Through the Bible spec): one place can hold
 * several distinct events (Capernaum: teaching in the synagogue, healing the paralysed man, healing the
 * centurion's servant), and a journey/lesson/Reel should be able to reference the event, not just the place.
 *
 * Still derived entirely from existing approved content, never a duplicate of it (§5: "do not duplicate video
 * files, Bible text, geographical records or historical descriptions; use stable identifiers and reusable
 * references"). Each location's own `scripture` list already is, in effect, a list of its distinct events — a
 * reference plus an original summary of what happens there — so every scripture entry becomes part of a
 * CanonicalEvent, with no new text authored here.
 *
 * Event identity (item 3 — durable, semantic, order-independent ids):
 * - A scripture entry's OWN `eventId` (src/types.ts ScriptureRef.eventId, set in src/data/locations.ts) is the
 *   event's real id when present — a stable, human-readable slug (e.g. "capernaum.paralytic") that survives the
 *   entries being reordered or another inserted between them, unlike a positional id.
 * - Entries that SHARE an `eventId` describe the SAME historical event (e.g. parallel Gospel accounts of one
 *   moment, or a narrative event plus a thematic/supporting reflection on it) and are merged into ONE
 *   CanonicalEvent with multiple `scriptureRefs` — never split into separate events just because they are
 *   separate verses (item 3: "do not assume every Scripture reference represents a different historical event").
 * - An entry with no `eventId` falls back to `${locationId}#${index}` EXCEPT the location's first entry, which
 *   always resolves to the bare location id itself. That is deliberate backward compatibility: every existing
 *   `eventById(locationId)` / `journeysForEvent(locationId)` caller, and all progress already stored keyed by
 *   location id, keep resolving to exactly the same event they always did.
 *
 * `locationIds` is an array so an event can reference 0 locations (a text-only lesson, item 6) or more than 1
 * (an event spanning two places) without a shape change.
 */
export type ChronologyConfidence =
  /** Narrated in Scripture's own sequence (e.g. one Gospel's ordered account); not a claim about calendar dates. */
  | 'scriptural-order'
  /** Placement is widely supported by historical/archaeological scholarship, independent of the narrative order alone. */
  | 'historically-supported'
  /** A reasonable but not firmly established placement (e.g. relative ordering inferred, not directly stated). */
  | 'approximate'
  /** Real scholarly disagreement exists about when/where this belongs in the timeline. */
  | 'uncertain';
export interface CanonicalEvent {
  id: string;
  /** Other ids this event has been known by (e.g. an old positional id like "capernaum#1"). `eventById` resolves
   * these too, so progress already stored under a legacy id keeps working even after the id scheme changes. */
  legacyIds: string[];
  title: string;
  era: Era | undefined;
  /** This event's own, explicitly authored position within its era (EVENT_SEQUENCE) — never derived from any
   * journey's stop order. A journey's stop order is free to differ from this; it never feeds back into it. */
  sequence: number;
  /** Global position across the whole 12-era timeline: era.order then `sequence`. Ties keep scripture/source order. */
  order: number;
  locationIds: string[];
  scriptureRefs: string[];
  /** How many of `scriptureRefs` are the primary account(s) (index 0..primaryCount-1); the rest are supporting/
   * thematic references (item 5's "primary Scripture" vs "supporting Scripture" split). */
  primaryScriptureCount: number;
  /** Derived from `review` (text-only/curriculum events) or from the underlying LocationPack's own `review`
   * (located events, which carry no separate teaching text of their own) via content/review.ts's isEventApproved/
   * isPackReviewed — never set directly, and never anything a code path can flip on its own (CT-01). 'draft'
   * for every event today, since none has a complete sign-off yet. Independent per event, so one reviewer
   * approving one lesson never implies anything about any other. */
  reviewStatus: 'draft' | 'reviewed';
  /** A named human's biblical/historical/theological sign-off for a text-only or curriculum lesson (item 3: the
   * same reviewed-content gate LocationPack and EncouragementCard already have). Absent = draft. Never set by a
   * located event, whose teaching text belongs to its LocationPack and is reviewed there instead. */
  review?: EventReview;
  /** An original one-line summary of the event's teaching/content, in the same voice as a location's own scripture
   * summaries — used by a text-only lesson (item 6, `locationIds: []`) in place of a LocationPack's story/reflection,
   * since there is no pack to supply that text. Optional for a located event, which already has pack.story etc. */
  summary?: string;
  /** An original reflection question for a text-only lesson (item 6), in place of a LocationPack's `reflection`. */
  reflection?: string;
  /** Original historical/cultural background for a text-only lesson, in place of a LocationPack's own
   * `historicalContext` claims — so missing video footage never blocks this part of a lesson either. */
  historicalContext?: string;
  /** Original geographical association for a text-only lesson (e.g. a real place the narrative names, even
   * with no approved footage of it), in place of a LocationPack's `modernSetting`/`region`. Absent when the
   * lesson genuinely has no real-world geography of its own (most parables). */
  geography?: string;
  /**
   * How confidently this event's PLACE in the chronology is known — a distinct judgment from how confidently its
   * GEOGRAPHICAL site is identified (see `locationConfidence`). A well-attested site can still have an uncertain
   * chronological position (e.g. the general order of Gospel episodes is debated among harmonies even where the
   * site itself is well attested), and a disputed site can belong to a chronologically certain event (Scripture
   * states the sequence plainly even if the exact spot is contested). Item 4: "do not use a site's identification
   * status as a substitute for chronological confidence."
   */
  chronologyConfidence: ChronologyConfidence;
  /** How confidently each of `locationIds` is actually the real modern site — reused directly from that location's
   * own `identificationStatus` editorial field (never a new, separately invented judgment). Empty for a location-less event. */
  locationConfidence: ('documented' | 'traditional' | 'disputed' | 'unknown')[];
}

/**
 * Per-event era override, for the (today, rare) case where a location's events span more than one era — e.g.
 * Jordan River carries both Joshua's Promised-Land-era crossing and Jesus's own baptism. Absent = the location's
 * single dominant era (`LOCATION_ERA`); only listed here when that single-era assumption would be wrong.
 */
const EVENT_ERA_OVERRIDES: Record<string, string> = {
  'jordan.crossing': 'promised-land',
  'jordan.naaman': 'kingdom-divided',
  jericho: 'promised-land', // the wall-collapse event (Joshua) — Zacchaeus/Bartimaeus below are separately ided and stay in 'jesus'
  'jerusalem.pentecost': 'early-church',
};
/** The era every event at a location belongs to, unless EVENT_ERA_OVERRIDES says otherwise for that specific event id. */
const LOCATION_ERA: Record<string, string> = Object.fromEntries(Object.keys(LOCATIONS).map((id) => [id, 'jesus']));

/**
 * Each event's chronology-confidence judgment, by event id. Absent = 'approximate' (the honest default: placed in
 * a meaningful reading order, not asserted as historically fixed). Scriptural-narrative events that a single
 * Gospel/book states in direct sequence get 'scriptural-order'; the few points real scholarship actively disputes
 * get 'uncertain'. This is a distinct, separately maintained judgment from locationConfidence (item 4).
 */
/**
 * How many of a merged event's scriptureRefs are primary narrative account(s) vs. supporting/thematic references
 * (item 5). Absent = every ref is primary (true for synoptic-parallel merges where each account narrates the same
 * event directly, e.g. the Feeding of the 5,000's three Gospel accounts).
 */
const PRIMARY_SCRIPTURE_COUNT: Record<string, number> = {
  gethsemane: 2, // Matthew + Luke's prayer accounts are primary; Hebrews and the Psalm are supporting reflection
  bethlehem: 1, // Luke's birth narrative is primary; Micah's prophecy and John 1:14 are supporting
  jordan: 1, // Matthew's baptism account is primary; John's testimony is a supporting witness to the same event
  cana: 1, // John's wine-miracle account is primary; Isaiah and Revelation are supporting thematic echoes
  ...CURRICULUM_PRIMARY_SCRIPTURE_COUNT,
};
/**
 * Each event's explicit position within its own era (item 1 — "independently authored chronological ordering
 * key"), in a reasonable harmonized reading order. This is authored editorial judgment, not a claim of exact
 * calendar sequence — see `chronologyConfidence` for how firmly each placement is held. It is NEVER derived from
 * any journey's stop list, so a journey's own stop order can freely differ (e.g. for a themed, non-chronological
 * walk) without changing any event's real place in the timeline.
 */
const EVENT_SEQUENCE: Record<string, number> = {
  // promised-land era
  'jordan.crossing': 1, jericho: 2,
  // kingdom-divided era
  'jordan.naaman': 1,
  // early-church era
  'jerusalem.pentecost': 1,
  // jesus era: birth and infancy, then baptism and the start of ministry, through to the resurrection
  bethlehem: 1, 'bethlehem.magi': 2, jordan: 3,
  'galilee.miraculous-catch': 4, cana: 5, 'cana.officials-son': 6,
  capernaum: 7, 'capernaum.centurion': 8, 'capernaum.paralytic': 9, 'capernaum.warning': 10,
  beatitudes: 11, 'beatitudes.salt-and-light': 12, 'beatitudes.lords-prayer': 13, 'beatitudes.rock-and-sand': 14,
  'parable-sower': 15, 'parable-mustard-seed': 16,
  galilee: 17, feeding5000: 18, 'feeding5000.bread-of-life': 19, 'galilee.walking-on-water': 20,
  'parable-lost-sheep': 21, 'parable-lost-coin': 22, 'prodigal-son': 23, 'parable-good-samaritan': 24,
  'parable-unforgiving-servant': 25, 'parable-workers-vineyard': 26, 'parable-rich-fool': 27,
  'parable-pharisee-tax-collector': 28, 'parable-persistent-widow': 29,
  'jericho.zacchaeus': 30, 'jericho.bartimaeus': 31,
  jerusalem: 32, 'parable-wedding-banquet': 33, 'parable-ten-virgins': 34, 'parable-talents': 35,
  gethsemane: 36, 'jerusalem.empty-tomb': 37, 'galilee.breakfast': 38, // post-resurrection, after the empty tomb
  // Second batch toward "Parables of Jesus" (30/30): appended after the first batch rather than interleaved,
  // so none of the sequence numbers above (1-38, already relied on by other events) have to change.
  'parable-two-sons': 39, 'parable-wicked-tenants': 40, 'parable-barren-fig-tree': 41, 'parable-growing-seed': 42,
  'parable-weeds': 43, 'parable-hidden-treasure': 44, 'parable-pearl': 45, 'parable-net': 46,
  'parable-new-wine-old-wineskins': 47, 'parable-lamp-on-a-stand': 48, 'parable-friend-at-midnight': 49,
  'parable-two-debtors': 50, 'parable-shrewd-manager': 51, 'parable-rich-man-and-lazarus': 52,
  'parable-faithful-servant': 53, 'parable-sheep-and-goats': 54,
  // The private curriculum repository's 219 newly-integrated lessons (src/pilgrimage/curriculumEvents.ts) —
  // each already placed within its own era, continuing after every number above rather than colliding with it.
  ...CURRICULUM_EVENT_SEQUENCE,
};
/** An event with no explicit EVENT_SEQUENCE entry (none today) would sort after every placed event in its era,
 * rather than colliding with #1 — honest "not yet sequenced" rather than a silent wrong placement. */
const UNSEQUENCED = Number.MAX_SAFE_INTEGER;

const EVENT_CHRONOLOGY: Record<string, ChronologyConfidence> = {
  bethlehem: 'scriptural-order', 'bethlehem.magi': 'uncertain', // traditional timing of the Magi's visit relative to the birth is genuinely debated
  jordan: 'scriptural-order', 'jordan.crossing': 'scriptural-order', 'jordan.naaman': 'scriptural-order',
  galilee: 'approximate', 'galilee.walking-on-water': 'approximate', 'galilee.miraculous-catch': 'uncertain', 'galilee.breakfast': 'scriptural-order', // Luke places the catch early, John's post-resurrection catch later — harmonies disagree whether these are even the same event
  capernaum: 'approximate', 'capernaum.paralytic': 'approximate', 'capernaum.centurion': 'approximate', 'capernaum.warning': 'approximate',
  feeding5000: 'scriptural-order', 'feeding5000.bread-of-life': 'scriptural-order',
  beatitudes: 'uncertain', // Matthew's Sermon on the Mount and Luke's Sermon on the Plain may be the same or two different occasions — disputed
  jericho: 'scriptural-order', 'jericho.zacchaeus': 'approximate', 'jericho.bartimaeus': 'approximate',
  jerusalem: 'scriptural-order', 'jerusalem.pentecost': 'scriptural-order',
  cana: 'scriptural-order', 'cana.officials-son': 'approximate',
};

/**
 * Hand-authored canonical events with NO geographical location at all (item 6: "support events without a
 * location" — a real teaching with no real-world setting to film or identify, not a placeholder). Each
 * `summary` is original, one line, in the same voice as a location's own scripture summaries — never a
 * quotation of any translation.
 */
const TEXT_ONLY_EVENTS: Omit<CanonicalEvent, 'order' | 'legacyIds' | 'sequence' | 'primaryScriptureCount' | 'reviewStatus'>[] = [
  {
    id: 'prodigal-son',
    title: 'The Parable of the Lost Son',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Luke 15:11-32'],
    summary: 'A father runs to welcome home the younger son who squandered his inheritance, and pleads with the elder son to join the celebration — a parable with no named place, told somewhere along the road toward Jerusalem.',
    reflection: 'Which son in the parable do you find it easier to recognise in yourself right now: the one who ran away, or the one who stayed but grew resentful?',
    historicalContext: "A younger son demanding his inheritance share while the father was still living was a serious social insult in this culture, effectively treating the father as though he were already dead. Being reduced to feeding pigs would have signalled a uniquely low depth of degradation to a Jewish audience specifically, since pigs were a ritually unclean animal under Mosaic law -- the detail is not incidental. The father running to meet his son was itself notable: men of social standing in this culture did not run in public, since it was considered undignified, which marks the father's response as a deliberate departure from expected norms, not merely an emotional detail.",
    chronologyConfidence: 'uncertain', // Luke's travel narrative gives no fixed point for when, only that it was on the way to Jerusalem
    locationConfidence: [],
  },
  // A first batch toward "Parables of Jesus" (item 2): each is told with no real-world setting to film or
  // identify, so none of these ever needs a location. Where Gospels give parallel accounts of the SAME parable,
  // they are merged into one event with multiple scriptureRefs (item 3), never split one-event-per-verse.
  {
    id: 'parable-sower',
    title: 'The Parable of the Sower',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Matthew 13:3-9', 'Mark 4:3-9', 'Luke 8:5-8'],
    summary: 'A farmer scatters seed on path, rocky ground, thorns and good soil — the same word received differently depending on the condition of the heart that hears it.',
    reflection: 'Which of the four soils most honestly describes how you have been receiving what you hear or read right now?',
    historicalContext: 'First-century Galilean sowing typically preceded plowing: a farmer broadcast seed by hand over unplowed ground, which was only afterward turned under -- explaining why seed could land on a hard footpath cutting across the field, on patches where limestone bedrock sat just under a thin layer of soil, or among thorn roots left in the ground, all realities any Galilean farmer or villager in the audience would recognize on sight, not an invented scenario.',
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-mustard-seed',
    title: 'The Parable of the Mustard Seed',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Matthew 13:31-32', 'Mark 4:30-32', 'Luke 13:18-19'],
    summary: 'The smallest of seeds grows into a tree large enough for birds to nest in its branches — a small, hidden beginning becoming something that shelters others.',
    reflection: 'Where in your life might God be growing something small into something that will one day shelter others?',
    historicalContext: "Black mustard was a real, commonly grown Galilean crop, and rabbinic sources of the period discuss it specifically because of how disproportionately and uncontrollably it spread from such tiny seed -- some rulings even warned against planting it in a garden alongside other vegetables for exactly this reason. It grew as a large annual shrub, not a true tree, so 'birds nesting in its branches' is the parable's own hyperbole built on a real, familiar plant rather than an invented one.",
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-good-samaritan',
    title: 'The Parable of the Good Samaritan',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Luke 10:30-37'],
    summary: 'A traveller is beaten and left for dead; a priest and a Levite pass by, but a Samaritan — someone his hearers would not expect to care — stops, tends his wounds and pays for his care.',
    reflection: 'Who is someone it would surprise you to be shown compassion by, or to be asked to show compassion to?',
    historicalContext: "The road from Jerusalem to Jericho drops roughly 1,000 meters over about 27 kilometers through exposed, rocky Judean wilderness, and was proverbially dangerous for ambush by bandits. Priests and Levites served temple duty on rotation, and contact with a corpse brought ritual impurity that could disqualify a priest from his temple service until purified -- a plausible, often-cited (though not certain from the text itself) reason the parable gives no other explanation for their passing by. Jews and Samaritans of this period were in a long-standing religious and ethnic rift (the Samaritans kept a rival temple on Mount Gerizim and were avoided by many Jews), which is what makes a Samaritan being the one who stops the story's deliberate reversal of the audience's expectations.",
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-lost-sheep',
    title: 'The Parable of the Lost Sheep',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Luke 15:3-7', 'Matthew 18:12-14'],
    summary: 'A shepherd with a hundred sheep leaves the ninety-nine to search for the one that is lost, and rejoices more over finding it than over the ninety-nine who never wandered.',
    reflection: 'Does it change how you see God to imagine him actively searching, rather than waiting?',
    historicalContext: 'Shepherding was an ordinary Galilean village occupation, and a flock of a hundred sheep was a realistic size for a working shepherd, not an exaggerated number. Carrying an exhausted or injured sheep across the shoulders was standard shepherding practice, and village life in this period was communal enough that a shared celebration over a recovered animal, as the parable describes, reflects a real social pattern rather than only a literary device.',
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-lost-coin',
    title: 'The Parable of the Lost Coin',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Luke 15:8-10'],
    summary: 'A woman who has lost one of ten silver coins lights a lamp, sweeps the house and searches carefully until she finds it, then calls her friends to celebrate.',
    reflection: 'What would it look like to search as carefully for what matters to God as this woman searched for her coin?',
    historicalContext: 'Ten silver coins represented meaningful savings for an ordinary household. Houses of the poor in Galilee at this time were frequently single-room, windowless or nearly so, with a dirt floor -- which is why the woman needs to light a lamp and sweep carefully to find one small coin, a believable domestic scene rather than an invented detail for effect.',
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-workers-vineyard',
    title: 'The Parable of the Workers in the Vineyard',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Matthew 20:1-16'],
    summary: 'A landowner hires workers at different hours of the day, then pays everyone the same wage — generosity that the first-hired resent, though they received exactly what was agreed.',
    reflection: 'Have you ever resented someone else receiving grace, even though nothing was actually taken from you?',
    historicalContext: "Day laborers were hired each morning at a town's marketplace, and the parable's hours (early morning, nine, noon, three, and five) match the standard Roman daytime hour divisions used across the region. A denarius was the standard daily wage for a laborer, enough to support a family for that day -- making the men still 'standing idle' late in the day a recognizable picture of real economic vulnerability (unchosen, unpaid labor, not leisure) for anyone in the original audience.",
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-unforgiving-servant',
    title: 'The Parable of the Unforgiving Servant',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Matthew 18:21-35'],
    summary: 'A servant forgiven an enormous debt then refuses to forgive a much smaller debt owed to him — and is handed over to be punished until he pays everything back.',
    reflection: 'Is there a debt — something owed to you — that you are holding onto more tightly than you have received forgiveness yourself?',
    historicalContext: "A talent was an enormous unit of money (roughly twenty years' wages for a laborer), so 'ten thousand talents' is a deliberately absurd, hyperbolic sum -- larger than the annual tax revenue of an entire province -- that no servant could ever realistically repay. It is set against 'a hundred denarii', a real but comparatively small debt (about a hundred days' wages). Imprisoning debtors, and even selling a debtor's family to recover value, were documented practices in the wider Greco-Roman world of the period, which is what makes the second servant's harshness recognizable rather than invented for shock alone.",
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-ten-virgins',
    title: 'The Parable of the Ten Virgins',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Matthew 25:1-13'],
    summary: 'Ten bridesmaids wait for a bridegroom; five bring extra oil for their lamps and five do not, and when he arrives at midnight the unprepared five are shut out.',
    reflection: 'What would it mean, practically, for you to be "prepared" rather than merely "waiting"?',
    historicalContext: "Jewish wedding custom of this period involved a bridegroom's procession to collect the bride, and the exact timing could be delayed by negotiations at the groom's family home -- so a late-night arrival, as in the parable, reflects a real and recognized possibility rather than an arbitrary plot device. Lamps were necessary for anyone joining a procession or feast after dark, and a banquet's doors being secured once the feast began was a normal practical measure, not an invented detail of exclusion.",
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-talents',
    title: 'The Parable of the Talents',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Matthew 25:14-30'],
    summary: 'A master entrusts three servants with different sums before a journey; two invest and double what they were given, but the third buries his out of fear and is rebuked for it.',
    reflection: 'What has been entrusted to you that fear might be tempting you to simply bury rather than risk using?',
    historicalContext: "A talent was an exceptionally large unit of money (about twenty years' wages for a laborer), so even the servant given only 'one talent' received a substantial sum -- the inequality in the story is one of degree among already-large amounts, not between wealth and poverty. Burying money in the ground was a real, legally recognized way to safeguard valuables in the absence of banks, and rabbinic discussions of the period treat burial as diligent, responsible custody -- which sharpens, rather than excuses, the third servant's fault: his excuse was a plausible one in that culture, which is exactly why the parable holds him responsible for his fear rather than his method.",
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-rich-fool',
    title: 'The Parable of the Rich Fool',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Luke 12:16-21'],
    summary: 'A wealthy farmer plans to tear down his barns and build bigger ones to store a bumper harvest, confident of years of ease ahead — the same night, his life is required of him.',
    reflection: 'What are you storing up that you are more sure of than you are of tomorrow itself?',
    historicalContext: 'Storehouses (barns) for surplus grain marked a genuinely successful landowner in this agrarian economy, and building larger ones after an unusually good harvest reflects real agricultural economics, not an invented extravagance. Jewish wisdom tradition of the period (echoing Ecclesiastes) commonly warned against treating accumulated wealth as security against mortality, a theme this parable draws on rather than introduces.',
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-pharisee-tax-collector',
    title: 'The Parable of the Pharisee and the Tax Collector',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Luke 18:9-14'],
    summary: 'Two men pray in the temple: one lists his own righteousness aloud, the other will not even lift his eyes, asking only for mercy — and it is the second, Jesus says, who goes home justified.',
    reflection: 'When you picture yourself praying, whose posture is closer to your own — the Pharisee\'s or the tax collector\'s?',
    historicalContext: "Pharisees were a respected lay movement known for careful observance of tithing and ritual purity, broadly regarded as devout. Tax collectors worked within the Roman provincial tax system, commonly extracting more than was owed for personal profit, and were widely regarded by fellow Jews as collaborators with the occupying power and, correspondingly, as sinners by religious reputation. That social and religious contrast -- not merely a difference in personality -- is what makes the parable's reversal of who 'goes home justified' land as a genuine shock to its original hearers.",
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-wedding-banquet',
    title: 'The Parable of the Wedding Banquet',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Matthew 22:1-14', 'Luke 14:16-24'],
    summary: 'A king invites guests to his son\'s wedding feast, but the invited guests make excuses and refuse to come, so he sends his servants to bring in anyone they can find from the streets.',
    reflection: 'What excuse might you be making right now for not accepting an invitation that matters?',
    historicalContext: "A wedding banquet was a major social obligation in this culture, and declining an invitation already accepted (implied by 'those who had been invited') was a serious social insult to the host. Sending servants out to fill the hall from the streets reflects the real social pressure on a host to have a well-attended feast, since an empty or sparsely filled banquet would publicly shame the family hosting it.",
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-persistent-widow',
    title: 'The Parable of the Persistent Widow',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Luke 18:1-8'],
    summary: 'A widow keeps coming before an unjust judge demanding justice until, worn down, he finally grants it — Luke frames it as a story about the need to pray always and not lose heart.',
    reflection: 'What is something you have stopped asking God for, that this parable might invite you to keep bringing?',
    historicalContext: "Widows in this period had no independent legal standing of their own and depended on male relatives, or on the court system itself, for legal protection -- a real and documented vulnerability, not only a rhetorical stand-in for persistence. Local judges of the period were not immune to bribery or simple indifference, which is consistent with how this judge describes himself ('I neither fear God nor care what people think'), rather than being an invented caricature.",
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  // Second batch toward "Parables of Jesus" (item 2): the remaining 16 of the 30 targeted parables, drafted the
  // same way as the first batch above — no location, original one-line summary, a reflection question, 'draft'
  // review status like every event in this file. Parallel Gospel accounts of the same parable are merged into one
  // event with multiple scriptureRefs (item 3), never split one-event-per-verse.
  {
    id: 'parable-two-sons',
    title: 'The Parable of the Two Sons',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Matthew 21:28-32'],
    summary: 'A father asks two sons to work in his vineyard: one refuses, then goes anyway; the other agrees, then never goes — and it is the one who actually went who did his father\'s will.',
    reflection: 'Where might your actions tell a truer story than your words do right now?',
    historicalContext: "The vineyard setting reflects one of the two leading agricultural products of the region (alongside grain), and vineyard labor as a family obligation was an ordinary feature of household economy. Israel itself is repeatedly pictured as God's vineyard elsewhere in Jewish Scripture and tradition, a familiar image this parable's setting draws on rather than invents.",
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-wicked-tenants',
    title: 'The Parable of the Wicked Tenants',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Matthew 21:33-46', 'Mark 12:1-12', 'Luke 20:9-19'],
    summary: 'Tenants given charge of a vineyard beat the owner\'s servants and finally kill his son, hoping to keep the inheritance for themselves, rather than give the owner what is rightfully his.',
    reflection: 'Is there something entrusted to you that you have quietly started treating as your own?',
    historicalContext: "Tenant farming -- an absentee landowner leasing land to farmers who owed a portion of the produce as rent -- was a documented arrangement in this period, and vineyard leases of exactly this kind appear in surviving contracts from the wider region. Real tensions between landowners and tenants, tied to increasingly concentrated land ownership in first-century Galilee, give the parable's violence a basis in genuine social strain, even though the specific killing of the son is the parable's own dramatic extreme, not a documented event.",
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-barren-fig-tree',
    title: 'The Parable of the Barren Fig Tree',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Luke 13:6-9'],
    summary: 'A fig tree that has borne no fruit for three years is given one more year, with extra care, before it would be cut down — patience with a condition, not a guarantee without end.',
    reflection: 'Where in your life is patience being extended to you right now, and how are you using it?',
    historicalContext: "Fig trees were commonly planted among vineyard rows, and a healthy fig tree was expected to bear fruit within about three years of maturity -- making 'three years' of barrenness a real, recognized horticultural threshold for giving up on a tree, not an arbitrary number. Digging around the roots and adding fertilizer (commonly manure) was a standard, documented intervention for a struggling fruit tree in this period.",
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-growing-seed',
    title: 'The Parable of the Growing Seed',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Mark 4:26-29'],
    summary: 'A man scatters seed and sleeps and rises day after day; the seed sprouts and grows he knows not how, until the harvest comes on its own.',
    reflection: 'What are you waiting on God to grow in a way you cannot see or control?',
    historicalContext: 'This parable rests on plain, familiar agricultural observation -- that a sown seed sprouts and grows through stages the farmer does not control or fully understand -- common to Galilean grain farming of the period, without requiring any specialized cultural or historical background beyond ordinary rural life.',
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-weeds',
    title: 'The Parable of the Weeds Among the Wheat',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Matthew 13:24-30', 'Matthew 13:36-43'],
    summary: 'An enemy sows weeds among a farmer\'s good wheat; rather than uproot the weeds right away and risk the wheat, the farmer lets both grow together until the harvest sorts them out.',
    reflection: 'Where are you tempted to pull up something now that might be better left for God to sort out in his own time?',
    historicalContext: 'The weed in view is almost certainly darnel (Lolium temulentum), whose young shoots are notoriously difficult to distinguish from wheat until the grain heads finally appear -- which is exactly why the parable has the farmhands unable to tell the two apart early on and advises waiting until harvest. Darnel was also mildly toxic if harvested and milled together with wheat, which is the real, practical stake behind the careful separation described at the harvest.',
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-hidden-treasure',
    title: 'The Parable of the Hidden Treasure',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Matthew 13:44'],
    summary: 'A man finds treasure buried in a field and, full of joy, sells everything he owns to buy that field.',
    reflection: 'What would it look like for you to hold everything else loosely for the sake of one thing worth everything?',
    historicalContext: 'In the absence of banks, burying valuables in the ground was a common and legally recognized way to secure wealth in the ancient Near East, and rabbinic legal discussion of the period addresses buried treasure found on purchased land specifically. Property law of the time generally held that whoever owned a field owned what was found in or on it, which is why the man in the parable must buy the field itself to rightfully claim what he found there, rather than simply take it.',
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-pearl',
    title: 'The Parable of the Pearl of Great Price',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Matthew 13:45-46'],
    summary: 'A merchant searching for fine pearls finds one of great value and sells everything he has to buy it.',
    reflection: 'Unlike the hidden treasure, this merchant was already searching — what are you searching for, and what would you give for it?',
    historicalContext: 'Pearls, often reaching the Mediterranean world through trade routes from the Persian Gulf and the Red Sea, were among the most highly prized luxury goods of the Greco-Roman world, ranked by some ancient writers above nearly every other gem. A merchant who specifically dealt in pearls, as in this parable, represents a real, specialized high-value trade of the period, not an invented profession.',
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-net',
    title: 'The Parable of the Net',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Matthew 13:47-50'],
    summary: 'A net cast into the sea gathers fish of every kind; only once it is full and hauled ashore are the good fish sorted from the bad.',
    reflection: 'Are you living more aware of the sorting still to come, or as if it will never arrive?',
    historicalContext: 'Dragnet fishing on the Sea of Galilee -- weighting one edge of a large net and floating the other, then hauling it by boat or from the shore -- caught whatever was in its path indiscriminately, which is precisely why the catch had to be sorted afterward on the shore, exactly as the parable describes. This was a documented, everyday method on that lake, not an invented image.',
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-new-wine-old-wineskins',
    title: 'The Parable of New Wine in Old Wineskins',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Matthew 9:16-17', 'Mark 2:21-22', 'Luke 5:36-39'],
    summary: 'No one pours new wine into old wineskins, or the skins burst and both are ruined; new wine calls for new wineskins that can stretch with it.',
    reflection: 'Is there an old, rigid way of holding your faith that something new God is doing keeps straining against?',
    historicalContext: 'Wine of this period was commonly stored and transported in skins (typically goat or sheepskin), which stretched as fermentation gases built up inside. A new skin retained enough elasticity to expand safely with still-fermenting wine, while an already-stretched old skin had lost that elasticity and would split under the same pressure -- a straightforward point of real winemaking practice that the original audience would have recognized as literally true advice, not only a metaphor.',
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-lamp-on-a-stand',
    title: 'The Parable of the Lamp on a Stand',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Mark 4:21-25', 'Luke 8:16-18'],
    summary: 'No one lights a lamp and hides it under a basket; it is put on a stand, where it gives light to everyone — nothing hidden that will not eventually come to light.',
    reflection: 'What are you keeping covered that this parable invites you to set where it can actually give light?',
    historicalContext: "Ordinary one-room homes of the period had little natural light, and a single small oil lamp was often a household's only light source after dark. Covering such a lamp with an upturned basket would not merely dim it but extinguish it for lack of air -- a small, mundane domestic action the original audience would instantly recognize as self-defeating, which is the force of the parable's comparison.",
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-friend-at-midnight',
    title: 'The Parable of the Friend at Midnight',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Luke 11:5-8'],
    summary: 'A man wakes a friend at midnight to ask for bread for an unexpected guest; the friend finally gets up and gives him what he needs, if only because of his bold persistence.',
    reflection: 'What is keeping you from the kind of bold, undignified persistence this parable commends in prayer?',
    historicalContext: 'Village houses of this period were often a single room where the whole family, and sometimes animals, slept together on or near a raised platform -- so waking the household to get up and open the door, as the reluctant friend protests, describes a real and recognizable disruption, not an exaggerated excuse. At the same time, strong local customs of hospitality placed real social obligation on a household to provide for an unexpected guest even at night, which is what makes the request itself, however inconvenient, not unreasonable by the standards of the culture.',
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-two-debtors',
    title: 'The Parable of the Two Debtors',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Luke 7:41-43'],
    summary: 'A moneylender cancels two debts, one ten times the other; Jesus asks a Pharisee which debtor will love him more, and draws the obvious answer out of him.',
    reflection: 'Does recognising the size of what you have been forgiven change the size of the love you offer back?',
    historicalContext: "A denarius was the standard daily wage for a laborer in this period, so the two debts in the parable (500 and 50 denarii) represent roughly a year and a half's wages against about seven weeks' wages -- real, proportionate amounts for its original hearers to weigh against each other, not abstract round numbers.",
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-shrewd-manager',
    title: 'The Parable of the Shrewd Manager',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Luke 16:1-13'],
    summary: 'A manager about to lose his position quietly reduces what others owe his master, buying himself friends for the future — commended not for his dishonesty, but for his shrewd foresight.',
    reflection: 'Are you using what is in your hands now with an eye toward what actually lasts?',
    historicalContext: "Estate managers of wealthy landowners in this period commonly had real authority to adjust accounts on the owner's behalf, and it is widely discussed among interpreters (though not certain from the text) that such managers often built an informal personal commission into the amounts recorded as owed. On that reading, reducing the debtors' bills may represent the manager forgoing his own commission rather than defrauding the master outright -- a plausible explanation for the master's otherwise surprising commendation, offered here as a live interpretive question, not a settled fact.",
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-rich-man-and-lazarus',
    title: 'The Parable of the Rich Man and Lazarus',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Luke 16:19-31'],
    summary: 'A rich man feasts every day while a poor man, Lazarus, lies at his gate; after death their positions are reversed, and the rich man learns too late that a great chasm now separates them.',
    reflection: 'Is there a "Lazarus at your gate" right now that comfort has made easy to walk past?',
    historicalContext: "Lying at a gate covered in sores and exposed to scavenging dogs reflects a real and recognized mark of extreme destitution in this society, not invented narrative color. The idea of the righteous dead resting at 'Abraham's side' (sometimes rendered 'Abraham's bosom') appears elsewhere in Jewish literature of the period, so the parable draws on an existing frame for the afterlife rather than introducing an entirely new one.",
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-faithful-servant',
    title: 'The Parable of the Faithful and Wise Servant',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Matthew 24:45-51', 'Luke 12:42-48'],
    summary: 'A master puts a servant in charge of his household while he is away; the servant is blessed if found faithfully doing his work when the master returns, and judged if he abuses the delay instead.',
    reflection: 'If your master returned today, unannounced, what would he find you doing with what he left in your care?',
    historicalContext: "Large households of the wealthy in this period commonly placed a senior, trusted servant in charge of the other household staff and provisions during an owner's absence -- a real, documented social role, which is why this parable specifically concerns a servant 'put in charge of the other servants' rather than an ordinary laborer.",
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
  {
    id: 'parable-sheep-and-goats',
    title: 'The Parable of the Sheep and the Goats',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Matthew 25:31-46'],
    summary: 'At the final judgment, the nations are separated like a shepherd separating sheep from goats, by whether they fed, clothed, welcomed and visited "the least of these" — and so, Jesus says, did it for him.',
    reflection: 'Who is "the least of these" in your actual, daily path, and how have you been treating them?',
    historicalContext: "Shepherds in this region commonly grazed mixed flocks of sheep and goats together by day, then separated them each evening, since goats generally needed different and often warmer night shelter in this climate than sheep did. This was a recognizable daily herding task for the original audience, giving the parable's image of 'separating' real, familiar force rather than only a figure of speech invented for the occasion.",
    chronologyConfidence: 'uncertain',
    locationConfidence: [],
  },
];

/** Known former ids for an event, by its current id — so progress or links saved under an old id still resolve. */
const LEGACY_IDS: Record<string, string[]> = {
  'capernaum.paralytic': ['capernaum#1'],
  'capernaum.centurion': ['capernaum#2'],
  'cana.officials-son': ['cana#1'],
  'galilee.walking-on-water': ['galilee#1'],
  'galilee.miraculous-catch': ['galilee#2'],
  'jericho.bartimaeus': ['jericho#2'],
};

export const CANONICAL_EVENTS: CanonicalEvent[] = [
  ...[...TEXT_ONLY_EVENTS, ...CURRICULUM_EVENTS].map((e) => {
    const sequence = EVENT_SEQUENCE[e.id] ?? UNSEQUENCED;
    return { ...e, legacyIds: LEGACY_IDS[e.id] ?? [], sequence, order: (e.era ? e.era.order : UNSEQUENCED) * 10_000 + sequence, primaryScriptureCount: PRIMARY_SCRIPTURE_COUNT[e.id] ?? e.scriptureRefs.length, reviewStatus: isEventApproved(e.review) ? 'reviewed' as const : 'draft' as const };
  }),
  ...Object.values(LOCATIONS).flatMap((pack) => {
  // Group this location's scripture entries by their resolved event id, so parallel accounts of one event share a
  // single CanonicalEvent with multiple scriptureRefs instead of being split one-event-per-verse.
  const groups = new Map<string, { title: string; refs: string[] }>();
  pack.scripture.forEach((s, n) => {
    const id = s.eventId ?? (n === 0 ? pack.id : `${pack.id}#${n}`);
    const g = groups.get(id);
    if (g) g.refs.push(s.reference);
    else groups.set(id, { title: n === 0 ? pack.name : s.summary, refs: [s.reference] });
  });
  return [...groups.entries()].map(([id, g]) => {
    const eraId = EVENT_ERA_OVERRIDES[id] ?? LOCATION_ERA[pack.id];
    const era = eraById(eraId);
    const sequence = EVENT_SEQUENCE[id] ?? UNSEQUENCED;
    return {
      id,
      legacyIds: LEGACY_IDS[id] ?? [],
      title: g.title,
      era,
      sequence,
      order: (era ? era.order : UNSEQUENCED) * 10_000 + sequence,
      locationIds: [pack.id],
      scriptureRefs: g.refs,
      primaryScriptureCount: PRIMARY_SCRIPTURE_COUNT[id] ?? g.refs.length,
      chronologyConfidence: EVENT_CHRONOLOGY[id] ?? 'approximate',
      locationConfidence: [pack.identificationStatus ?? 'unknown'],
      // A located event's teaching text belongs to its LocationPack (story/historicalContext/reflection), so its
      // review status is the pack's own review, not a separate per-event record.
      reviewStatus: isPackReviewed(pack) ? 'reviewed' as const : 'draft' as const,
    };
  });
  }),
];

/** Resolves a current OR legacy event id (e.g. an old positional id like "capernaum#1") to its canonical event. */
export const eventById = (id: string): CanonicalEvent | undefined => CANONICAL_EVENTS.find((e) => e.id === id || e.legacyIds.includes(id));

/**
 * Item 3 — applies catalog-delivered reviewer sign-offs (src/catalog/store.ts eventReviews(), synced via
 * src/catalog/sync.ts) so a lesson's review status can go live without a new native app release: the lesson
 * text itself already ships in every build (this file has no dev gate), so only its review status needs to
 * travel. Mutates the shared CANONICAL_EVENTS objects in place — every existing `eventById`/`timeline()`/
 * journey-stop consumer sees the change on its next read, with no new plumbing. Only ever applies a COMPLETE
 * sign-off (sync.ts's validateRemoteEventReview already re-checks isEventApproved before this is ever called,
 * so this function trusts its input the same way the rest of the app trusts a reviewer's own `review` field —
 * CT-01 still holds: nothing here fabricates a sign-off, it only relays one a human already made).
 * Never touches a located event (its review comes from its LocationPack instead, not from this overlay) or an
 * id this build does not recognize (an unknown id is silently ignored, never an error that could crash a sync).
 */
export function applyCatalogEventReviews(overlay: Record<string, EventReview>): void {
  for (const [id, review] of Object.entries(overlay)) {
    const e = CANONICAL_EVENTS.find((ev) => ev.id === id);
    if (!e || e.locationIds.length > 0) continue;
    e.review = review;
    e.reviewStatus = isEventApproved(review) ? 'reviewed' : 'draft';
  }
}

/** Every canonical event at a given location, in the location's own scripture order (its first is the "general" event). */
export function eventsForLocation(locationId: string): CanonicalEvent[] {
  return CANONICAL_EVENTS.filter((e) => e.locationIds.includes(locationId));
}

/**
 * The Reels that could illustrate an event (item 1: "zero, one or multiple associated Reels"; item 2: "do not
 * imply that footage of a location documents a specific biblical event") — every post at one of its `locationIds`.
 * A caller showing one of these for a SPECIFIC sub-event (e.g. Jericho's Zacchaeus story) must still present the
 * event's own title/Scripture distinctly, since the same footage is the real place, not footage OF that one
 * narrative — never assume a location's only Reel exclusively depicts whichever sub-event is being viewed.
 */
export function reelsForEvent<P extends { pack: { id: string } }>(event: CanonicalEvent, posts: P[]): P[] {
  return posts.filter((p) => event.locationIds.includes(p.pack.id));
}

/** Every canonical event in one biblical era, in global order — the basis for "era filtering" (item 4). */
export function eventsForEra(eraId: string): CanonicalEvent[] {
  return timeline().filter((e) => e.era?.id === eraId);
}

// eventsForJourney, adjacentEvents and journeysForEvent moved to ./journeys (item 1): they need PUBLISHED_JOURNEYS,
// and journeys.ts now needs eventById for progressive publication, so keeping them here would make the two files
// import each other. See journeys.ts for all three.

/**
 * The complete chronological timeline: every canonical event, in global `order`. This is the final approved
 * ordering architecture (replacing the earlier "fullest journey's stop order" heuristic, which is now just one
 * input into `order` for events that have no other chronological signal yet) — item 4.
 */
export function timeline(): CanonicalEvent[] {
  return [...CANONICAL_EVENTS].sort((a, b) => a.order - b.order);
}

/** A chronological ordering key for one post's location: its (general) event's global order, or null if it has none. */
export function chronologicalRank(locationId: string): { eraOrder: number; within: number } | null {
  const event = eventById(locationId);
  if (!event?.era) return null;
  return { eraOrder: event.era.order, within: event.order };
}

/**
 * Stable sort of posts into chronological order (§10 "Chronological Reel mode"); ties keep their relative order.
 * Posts whose location has no canonical event are NOT part of the chronological sequence — they are unclassified,
 * not merely "last in it" — so callers must render them as a clearly separate group (e.g. a divider), never as if
 * they were simply the end of the timeline. `chronologicalOrder` still places them last and never drops them, but
 * `isChronological` tells a caller which posts those are.
 */
export function isChronological<P extends { pack: { id: string } }>(post: P): boolean {
  return chronologicalRank(post.pack.id) !== null;
}
export function chronologicalOrder<P extends { pack: { id: string } }>(posts: P[]): P[] {
  return posts
    .map((post, i) => ({ post, i, rank: chronologicalRank(post.pack.id) }))
    .sort((a, b) => {
      if (!a.rank && !b.rank) return a.i - b.i;
      if (!a.rank) return 1;
      if (!b.rank) return -1;
      return a.rank.eraOrder - b.rank.eraOrder || a.rank.within - b.rank.within || a.i - b.i;
    })
    .map((x) => x.post);
}
