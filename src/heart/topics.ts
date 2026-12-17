import type { IconName } from '../ui/Icon';

export type TopicCategory = 'Emotional wellbeing' | 'Difficult seasons' | 'Personal growth' | 'Relationships' | 'Spiritual growth' | 'Everyday life' | 'Encouragement';
export const CATEGORIES: TopicCategory[] = ['Emotional wellbeing', 'Difficult seasons', 'Personal growth', 'Relationships', 'Spiritual growth', 'Everyday life', 'Encouragement'];

export interface Topic {
  id: string;
  title: string;
  category: TopicCategory;
  icon: IconName;
  /** Compassionate one-line intro, used on the topic landing screen. Only present for topics with approved cards — see CARDS in ./cards. */
  intro?: string;
  /** Search aliases beyond the title itself, e.g. "scared" -> fear. */
  aliases: string[];
  relatedTopicIds: string[];
}

/** The complete 42-topic library (FaithScroll V1 — For Your Heart §5). Stable ids; not all topics have approved encouragement cards yet — see cards.ts. */
export const TOPICS: Topic[] = [
  // Emotional wellbeing
  { id: 'fear', title: 'Fear', category: 'Emotional wellbeing', icon: 'shield', intro: 'Courage for whatever has you afraid.', aliases: ['scared', 'afraid', 'terrified'], relatedTopicIds: ['courage', 'trust', 'peace'] },
  { id: 'anxiety', title: 'Anxiety', category: 'Emotional wellbeing', icon: 'wind', intro: 'Finding peace when life feels overwhelming.', aliases: ['stressed', 'overwhelmed', 'panic', 'worried'], relatedTopicIds: ['worry', 'peace', 'rest'] },
  { id: 'loneliness', title: 'Loneliness', category: 'Emotional wellbeing', icon: 'link2', aliases: ['alone', 'isolated', 'missing someone'], relatedTopicIds: ['comfort', 'friendship'] },
  { id: 'sadness', title: 'Sadness', category: 'Emotional wellbeing', icon: 'cloudRain', aliases: ['down', 'blue', 'unhappy'], relatedTopicIds: ['comfort', 'hope', 'grief'] },
  { id: 'anger', title: 'Anger', category: 'Emotional wellbeing', icon: 'cloudLightning', aliases: ['frustrated', 'furious', 'resentment'], relatedTopicIds: ['forgiveness', 'patience'] },
  { id: 'worry', title: 'Worry', category: 'Emotional wellbeing', icon: 'cloudDrizzle', aliases: ['stressed', 'cant sleep', "can't sleep"], relatedTopicIds: ['anxiety', 'trust', 'rest'] },

  // Difficult seasons
  { id: 'grief', title: 'Grief', category: 'Difficult seasons', icon: 'heartCrack', intro: 'Comfort for your sorrow.', aliases: ['loss', 'mourning', 'missing someone', 'death of a loved one'], relatedTopicIds: ['comfort', 'hope', 'healing'] },
  { id: 'heartbreak', title: 'Heartbreak', category: 'Difficult seasons', icon: 'heartCrack', aliases: ['breakup', 'broken heart'], relatedTopicIds: ['healing', 'hope', 'comfort'] },
  { id: 'rejection', title: 'Rejection', category: 'Difficult seasons', icon: 'doorClosed', aliases: ['unwanted', 'left out'], relatedTopicIds: ['love', 'comfort'] },
  { id: 'disappointment', title: 'Disappointment', category: 'Difficult seasons', icon: 'cloudDrizzle', aliases: ['let down'], relatedTopicIds: ['hope', 'perseverance'] },
  { id: 'uncertainty', title: 'Uncertainty', category: 'Difficult seasons', icon: 'help' as IconName, aliases: ['feeling lost', 'dont know what to do'], relatedTopicIds: ['faith', 'wisdom', 'purpose'] },
  { id: 'healing', title: 'Healing', category: 'Difficult seasons', icon: 'leaf', aliases: ['recovery', 'sick', 'illness'], relatedTopicIds: ['hope', 'strength', 'rest'] },

  // Personal growth
  { id: 'courage', title: 'Courage', category: 'Personal growth', icon: 'footprints', aliases: ['bravery', 'brave'], relatedTopicIds: ['fear', 'strength', 'faith'] },
  { id: 'patience', title: 'Patience', category: 'Personal growth', icon: 'hourglass', aliases: ['waiting'], relatedTopicIds: ['perseverance', 'trust'] },
  { id: 'wisdom', title: 'Wisdom', category: 'Personal growth', icon: 'lightbulb', aliases: ['need direction', 'guidance'], relatedTopicIds: ['decisions', 'purpose'] },
  { id: 'discipline', title: 'Discipline', category: 'Personal growth', icon: 'target', aliases: ['self control'], relatedTopicIds: ['perseverance', 'purpose'] },
  { id: 'confidence', title: 'Confidence', category: 'Personal growth', icon: 'star', aliases: ['self esteem', 'insecure'], relatedTopicIds: ['love', 'purpose'] },
  { id: 'perseverance', title: 'Perseverance', category: 'Personal growth', icon: 'route', aliases: ['persistence', 'dont give up'], relatedTopicIds: ['patience', 'strength', 'hope'] },

  // Relationships
  { id: 'marriage', title: 'Marriage', category: 'Relationships', icon: 'infinity', aliases: ['husband', 'wife', 'spouse'], relatedTopicIds: ['love', 'forgiveness', 'family'] },
  { id: 'family', title: 'Family', category: 'Relationships', icon: 'usersRound' as IconName, aliases: [], relatedTopicIds: ['love', 'forgiveness'] },
  { id: 'friendship', title: 'Friendship', category: 'Relationships', icon: 'handshake', aliases: [], relatedTopicIds: ['loneliness', 'love'] },
  { id: 'forgiveness', title: 'Forgiveness', category: 'Relationships', icon: 'prayer', aliases: ['forgive', 'betrayed'], relatedTopicIds: ['anger', 'love', 'repentance'] },
  { id: 'love', title: 'Love', category: 'Relationships', icon: 'like' as IconName, intro: 'Loved beyond your circumstances.', aliases: ['unloved', 'feeling unloved'], relatedTopicIds: ['compassion', 'marriage', 'family'] },
  { id: 'compassion', title: 'Compassion', category: 'Relationships', icon: 'heartHandshake', aliases: ['kindness', 'empathy'], relatedTopicIds: ['love', 'forgiveness'] },

  // Spiritual growth
  { id: 'faith', title: 'Faith', category: 'Spiritual growth', icon: 'sprout', aliases: ['believing', 'feeling lost'], relatedTopicIds: ['doubt', 'trust', 'purpose'] },
  { id: 'doubt', title: 'Doubt', category: 'Spiritual growth', icon: 'scale', aliases: ['questioning'], relatedTopicIds: ['faith', 'trust'] },
  { id: 'prayer', title: 'Prayer', category: 'Spiritual growth', icon: 'pray' as IconName, aliases: [], relatedTopicIds: ['faith', 'peace'] },
  { id: 'trust', title: 'Trust', category: 'Spiritual growth', icon: 'anchor', aliases: ['surrender'], relatedTopicIds: ['faith', 'fear', 'worry'] },
  { id: 'repentance', title: 'Repentance', category: 'Spiritual growth', icon: 'refresh', aliases: ['confession'], relatedTopicIds: ['forgiveness', 'spiritual-renewal'] },
  { id: 'spiritual-renewal', title: 'Spiritual renewal', category: 'Spiritual growth', icon: 'droplet', aliases: ['feeling distant from God'], relatedTopicIds: ['faith', 'repentance'] },

  // Everyday life
  { id: 'work', title: 'Work', category: 'Everyday life', icon: 'briefcase', aliases: ['job', 'career', 'lost my job'], relatedTopicIds: ['purpose', 'finances'] },
  { id: 'finances', title: 'Finances', category: 'Everyday life', icon: 'coins', aliases: ['money problems', 'debt'], relatedTopicIds: ['trust', 'wisdom'] },
  { id: 'decisions', title: 'Decisions', category: 'Everyday life', icon: 'signpost', aliases: ['need direction'], relatedTopicIds: ['wisdom', 'purpose'] },
  { id: 'purpose', title: 'Purpose', category: 'Everyday life', icon: 'discover' as IconName, aliases: ['feeling lost', 'meaning'], relatedTopicIds: ['decisions', 'faith'] },
  { id: 'temptation', title: 'Temptation', category: 'Everyday life', icon: 'alert', aliases: [], relatedTopicIds: ['discipline', 'repentance'] },
  { id: 'rest', title: 'Rest', category: 'Everyday life', icon: 'moon' as IconName, aliases: ["can't sleep", 'tired', 'burned out'], relatedTopicIds: ['peace', 'anxiety'] },

  // Encouragement
  { id: 'hope', title: 'Hope', category: 'Encouragement', icon: 'daily' as IconName, intro: 'There is room for hope.', aliases: ['hopeless', 'breakup'], relatedTopicIds: ['faith', 'joy', 'perseverance'] },
  { id: 'peace', title: 'Peace', category: 'Encouragement', icon: 'cloudSun', intro: 'A moment of stillness.', aliases: ['stressed', "can't sleep"], relatedTopicIds: ['anxiety', 'rest', 'trust'] },
  { id: 'strength', title: 'Strength', category: 'Encouragement', icon: 'mountain', intro: 'Strength for today.', aliases: ['weak', 'overwhelmed'], relatedTopicIds: ['perseverance', 'courage'] },
  { id: 'gratitude', title: 'Gratitude', category: 'Encouragement', icon: 'sun' as IconName, aliases: ['thankful', 'feeling thankful'], relatedTopicIds: ['joy', 'peace'] },
  { id: 'joy', title: 'Joy', category: 'Encouragement', icon: 'sparkle' as IconName, aliases: ['happiness'], relatedTopicIds: ['gratitude', 'hope'] },
  { id: 'comfort', title: 'Comfort', category: 'Encouragement', icon: 'umbrella', aliases: ['missing someone', 'grief'], relatedTopicIds: ['grief', 'loneliness', 'hope'] },
];

export const topicById = (id: string): Topic | null => TOPICS.find((t) => t.id === id) ?? null;

/** Default featured topics for the Daily Faith → Today section (§3), in display order. Users may customize this list. */
export const DEFAULT_FEATURED: string[] = ['peace', 'strength', 'hope', 'anxiety', 'fear', 'love'];

/** Curated natural-language search aliases that span topics (§7), merged with each topic's own `aliases` at search time. */
export const SEARCH_ALIASES: { phrase: string; topicIds: string[] }[] = [
  { phrase: 'scared', topicIds: ['fear'] },
  { phrase: 'stressed', topicIds: ['anxiety', 'worry', 'peace'] },
  { phrase: 'missing someone', topicIds: ['grief', 'loneliness', 'comfort'] },
  { phrase: 'money problems', topicIds: ['finances', 'trust', 'wisdom'] },
  { phrase: 'breakup', topicIds: ['heartbreak', 'healing', 'hope'] },
  { phrase: 'feeling lost', topicIds: ['purpose', 'decisions', 'faith'] },
  { phrase: "can't sleep", topicIds: ['rest', 'peace', 'worry'] },
  { phrase: 'cant sleep', topicIds: ['rest', 'peace', 'worry'] },
  { phrase: 'feeling unloved', topicIds: ['love', 'loneliness', 'rejection'] },
  { phrase: 'lost my job', topicIds: ['work', 'uncertainty', 'hope'] },
  { phrase: 'feeling overwhelmed', topicIds: ['anxiety', 'rest', 'strength'] },
  { phrase: 'need direction', topicIds: ['wisdom', 'decisions', 'purpose'] },
  { phrase: 'feeling thankful', topicIds: ['gratitude', 'joy'] },
];
