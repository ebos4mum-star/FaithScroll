/**
 * Encouragement cards for For Your Heart (FaithScroll V1 §10). The 9 cards below are transcribed verbatim from the owner's
 * specification text as CONTENT EXAMPLES, not production editorial approval — they are published here provisionally, the same
 * way the rest of the app's content goes through review before publication (see ../content/review.ts and
 * content/library/packs.json, which stay "drafts, not reviewed" until a named reviewer signs off). Treat these 9 as a starting
 * draft set pending the same editorial review the rest of the catalog requires, not as finished, approved production copy.
 * The underlying Scripture quotation itself is never stored here: it is resolved at render time from the canonical WEB dataset
 * (see ../scripture/bible.ts getPassage), so the quoted text always matches the bundled dataset exactly.
 *
 * Only these topics/cards exist today. The other topics in ./topics.ts are real, navigable and searchable, but have zero cards
 * until more are drafted and reviewed — same "prepared, not yet published" pattern as the unpublished Walk Through the Bible
 * journeys. Draft, not-yet-reviewed expansion cards live in ./draftCards.ts, kept out of the live CARDS list below.
 */
export interface EncouragementCard {
  id: string;
  /** A card may belong to more than one topic (a single narrative can speak to several needs). */
  topicIds: string[];
  title: string;
  /** e.g. "1 Peter 5:7" or "Mark 4:35-41" — resolved live against the WEB dataset, never duplicated here. */
  scriptureRef: string;
  encouragement: string;
  context?: string;
  prayer?: string;
  reflection?: string;
  /** Existing catalog pack id (src/data/locations.ts) — only set when a real, already-published location genuinely matches. */
  relatedLocationId?: string;
  /** Existing journey id (src/pilgrimage/journeys.ts). */
  relatedJourneyId?: string;
}

export const CARDS: EncouragementCard[] = [
  {
    id: 'anxiety-carrying-alone',
    topicIds: ['anxiety'],
    title: 'You are not carrying this alone',
    scriptureRef: '1 Peter 5:7',
    encouragement: 'You do not have to carry every worry at once. This passage reminds us that we can bring our concerns before God. Take a moment to acknowledge what is weighing on you without feeling that you must solve everything immediately.',
    prayer: 'Lord, help me bring my worries before you. Give me peace for this moment, wisdom for the decisions ahead and courage to ask for help when I need it. Amen.',
    reflection: 'What is one concern you would like to bring before God today?',
  },
  {
    id: 'anxiety-peace-in-the-storm',
    topicIds: ['anxiety', 'peace'],
    title: 'Peace in the middle of the storm',
    scriptureRef: 'Mark 4:35-41',
    context: 'Jesus and his disciples encountered a storm while crossing the Sea of Galilee. The disciples were frightened, and the passage describes Jesus calming the wind and the sea.',
    encouragement: 'The disciples experienced fear even while Jesus was with them. Their experience reminds us that fear and faith can exist together. Difficult circumstances do not mean that you have failed spiritually.',
    relatedLocationId: 'galilee',
    relatedJourneyId: 'footsteps-of-jesus',
  },
  {
    id: 'anxiety-one-day-at-a-time',
    topicIds: ['anxiety'],
    title: 'One day at a time',
    scriptureRef: 'Matthew 6:25-34',
    encouragement: "You do not need to live through tomorrow's difficulties before tomorrow arrives. Consider what is within your reach today, and allow yourself to take one manageable step at a time.",
    prayer: 'Lord, help me focus on today. Give me patience with uncertainty and wisdom to respond to what is before me. Amen.',
    reflection: 'What is one small, practical step you can take today?',
  },
  {
    id: 'fear-courage-for-the-road-ahead',
    topicIds: ['fear'],
    title: 'Courage for the road ahead',
    scriptureRef: 'Psalm 56:3',
    encouragement: 'Feeling afraid does not mean you have failed. You can acknowledge your fear and still take the next step with courage. Scripture invites us to bring our fears before God rather than pretending they do not exist.',
    prayer: 'Lord, give me strength for what is ahead and peace for this moment. Amen.',
    reflection: 'What is one fear you would like to bring before God?',
  },
  {
    id: 'hope-there-is-room-for-hope',
    topicIds: ['hope'],
    title: 'There is room for hope',
    scriptureRef: 'Romans 12:12',
    encouragement: "A difficult season does not have to define your entire story. Take today one step at a time, leaving room for hope even when the future is uncertain.",
    prayer: 'Lord, renew my hope and give me patience for the journey ahead. Amen.',
    reflection: 'What is one thing you are looking forward to?',
  },
  {
    id: 'grief-comfort-in-your-sorrow',
    topicIds: ['grief'],
    title: 'Comfort in your sorrow',
    scriptureRef: 'Matthew 5:4',
    encouragement: 'There is no deadline for grief. Give yourself permission to remember, mourn and receive support from those around you. Your sorrow deserves compassion.',
    prayer: 'Lord, be near to me in my sorrow and help me receive comfort. Amen.',
    reflection: 'What memory would you like to hold close today?',
  },
  {
    id: 'peace-a-moment-of-stillness',
    topicIds: ['peace'],
    title: 'A moment of stillness',
    scriptureRef: 'John 14:27',
    encouragement: 'Even when life feels unsettled, you can make room for a quiet moment. You do not need to have every answer before allowing yourself to rest.',
    prayer: 'Lord, help me find stillness and peace today. Amen.',
    reflection: 'Where could you make a little room for peace today?',
  },
  {
    id: 'strength-for-today',
    topicIds: ['strength'],
    title: 'Strength for today',
    scriptureRef: 'Psalm 46:1',
    encouragement: 'Strength does not always mean pushing harder. Sometimes it means resting, accepting help and choosing to continue when you are ready.',
    prayer: 'Lord, give me strength, wisdom and patience for today. Amen.',
    reflection: 'What kind of support would help you today?',
  },
  {
    id: 'love-beyond-your-circumstances',
    topicIds: ['love'],
    title: 'Loved beyond your circumstances',
    scriptureRef: 'Romans 8:38-39',
    encouragement: "Your worth is not determined by another person's approval or by the difficulties you are experiencing. Reflect on the enduring love described in this passage.",
    prayer: 'Lord, help me receive your love and show compassion to myself and others. Amen.',
    reflection: 'How could you express love to someone today?',
  },
];

export const cardsForTopic = (topicId: string): EncouragementCard[] => CARDS.filter((c) => c.topicIds.includes(topicId));
export const cardById = (id: string): EncouragementCard | null => CARDS.find((c) => c.id === id) ?? null;
