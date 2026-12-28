import type { EncouragementCard } from './cards';

/**
 * DEVELOPMENT-ONLY encouragement-card drafts for For Your Heart. None of these has a `review` field — none is
 * approved. They exist so the full experience can be built, tested and screenshotted before a named human
 * reviewer signs off on specific cards (see ../content/review.ts isCardApproved). A copy of this same content is
 * kept in the private FaithScroll-content repository for the actual editorial-review record (reviewer names,
 * decisions, dates never belong in the public app repository).
 *
 * Nothing imports this module except ./cards.ts, which loads it only when development content is enabled (the
 * same __DEV__ / EXPO_PUBLIC_DEV_CONTENT gate as ../data/posts.ts), so a production bundle never includes it.
 *
 * At least 5 cards per topic, 210 total across the 42-topic library (FaithScroll V1 §5/§10). Each card's own
 * encouragement, context, prayer and reflection are original; only the Scripture reference is shared with the
 * canonical WEB text, resolved live and never duplicated here (see ../scripture/bible.ts getPassage).
 */
export const DRAFT_CARDS: EncouragementCard[] = [
  // ───────────────────────── Emotional wellbeing ─────────────────────────
  // Fear
  {
    id: 'fear-courage-for-the-road-ahead', topicIds: ['fear'], title: 'Courage for the road ahead', scriptureRef: 'Psalm 56:3',
    context: 'David wrote this while fleeing for his life among the Philistines, naming his fear openly in the very next breath before naming his trust.',
    encouragement: "David does not claim to feel fearless \u2014 he says plainly, \"when I am afraid,\" and then chooses where to place his trust anyway. The verse does not ask you to stop feeling afraid before you trust God; it assumes the fear is real and puts trust right alongside it.",
    prayer: 'Lord, I am afraid of what is ahead. I place my trust in you in the middle of that fear, not after it ends. Amen.',
    reflection: 'What is one fear you are carrying right now that you could name honestly to God, rather than trying to feel brave first?',
  },
  {
    id: 'fear-perfect-love-casts-out-fear', topicIds: ['fear', 'love'], title: 'Love that pushes fear out', scriptureRef: '1 John 4:18',
    encouragement: 'Much of our fear is really a fear of not being enough, or not being wanted. This verse answers that fear directly: a love that is already complete has no need to keep testing you. You are not being evaluated moment by moment. You are already held.',
    context: 'John writes to a community anxious about judgment, reminding them that a love without limits leaves no room for dread.',
    prayer: 'Lord, let your love settle the parts of me that are still afraid. Teach me to rest in being loved rather than earning it. Amen.',
    reflection: 'Where does fear feel more like a fear of not measuring up?',
  },
  {
    id: 'fear-do-not-be-afraid-i-am-with-you', topicIds: ['fear'], title: "I am with you", scriptureRef: 'Isaiah 41:10',
    encouragement: 'Notice what this promise does not say: it does not say the hard thing will disappear. It says you will not face it alone, and you will be strengthened and held up through it. Presence, not removal, is the promise.',
    prayer: 'God, when I cannot see a way through, remind me that you are already there ahead of me. Hold me up today. Amen.',
    reflection: 'What would change today if you truly believed you were not facing this alone?',
  },
  {
    id: 'fear-a-spirit-of-power-not-fear', topicIds: ['fear'], title: 'Not a spirit of fear', scriptureRef: '2 Timothy 1:7',
    encouragement: "If fear feels like it has moved in and taken over your thinking, this verse is a reminder of what has actually been given to you instead: power, love and a sound mind. Fear can visit, but it does not get to live there permanently.",
    context: 'Paul writes this to Timothy, a younger leader who seems to be struggling with timidity and pressure to shrink back.',
    prayer: 'Father, I don\u2019t want fear to have the final word over my mind today. Fill the space it has taken with your strength and a clear mind. Amen.',
    reflection: 'What would it look like to respond to today\u2019s fear with a "sound mind" instead of a racing one?',
  },
  {
    id: 'fear-strong-and-courageous', topicIds: ['fear', 'courage'], title: 'Strong and courageous', scriptureRef: 'Joshua 1:9',
    encouragement: 'Joshua was about to lead a nation into territory he had never crossed before, following a leader who had just died. God\u2019s charge to him was not "don\u2019t feel afraid" but "be strong and courageous" \u2014 a choice made in spite of the fear, resting on one promise: wherever you go, I am there.',
    context: 'Spoken to Joshua as he took over leadership of Israel after the death of Moses, facing the unknown of entering the promised land.',
    prayer: 'Lord, give me the kind of courage Joshua needed \u2014 not the absence of fear, but the confidence that you go with me into whatever is next. Amen.',
    reflection: "What 'unknown territory' are you being asked to step into right now?",
  },

  // Anxiety
  {
    id: 'anxiety-carrying-alone', topicIds: ['anxiety'], title: 'You are not carrying this alone', scriptureRef: '1 Peter 5:7',
    context: "Peter writes this to a scattered, suffering church, immediately after telling them to humble themselves under God's hand \u2014 casting anxiety is linked here to trusting someone else's care, not your own strength.",
    encouragement: "Peter's instruction assumes a reason behind it: cast your anxiety on him, because he cares for you. The casting is not a technique for calming down \u2014 it rests on a specific claim about God's actual care for you, not just a coping method.",
    prayer: 'Lord, I cast this anxiety on you now, trusting that you actually care, not just that you can fix it. Amen.',
    reflection: 'Does it change how you hold this worry to remember the reason given \u2014 that he genuinely cares for you?',
  },
  {
    id: 'anxiety-peace-in-the-storm', topicIds: ['anxiety', 'peace'], title: 'Peace in the middle of the storm', scriptureRef: 'Mark 4:35-41',
    context: 'Jesus and his disciples encountered a storm while crossing the Sea of Galilee. The disciples were frightened, and the passage describes Jesus calming the wind and the sea.',
    encouragement: 'The disciples experienced fear even while Jesus was with them. Their experience reminds us that fear and faith can exist together. Difficult circumstances do not mean that you have failed spiritually.',
    prayer: 'Lord, be present in the middle of my storm the way you were in the boat. Speak peace, and grow my trust even while the wind is still blowing. Amen.',
    reflection: 'What is one "storm" right now where you feel afraid even though you know God is present with you?',
    relatedLocationId: 'galilee',
    relatedJourneyId: 'footsteps-of-jesus',
  },
  {
    id: 'anxiety-one-day-at-a-time', topicIds: ['anxiety'], title: 'One day at a time', scriptureRef: 'Matthew 6:25-34',
    encouragement: "You do not need to live through tomorrow's difficulties before tomorrow arrives. Consider what is within your reach today, and allow yourself to take one manageable step at a time.",
    prayer: 'Lord, help me focus on today. Give me patience with uncertainty and wisdom to respond to what is before me. Amen.',
    reflection: 'What is one small, practical step you can take today?',
  },
  {
    id: 'anxiety-in-every-situation', topicIds: ['anxiety'], title: 'In every situation', scriptureRef: 'Philippians 4:6-7',
    encouragement: 'This verse does not say "be anxious about nothing except the big things." It says nothing \u2014 the small worries and the large ones alike can be handed over in prayer, with thanksgiving mixed in even before the answer comes. What is promised in return is not an explanation, but a peace that genuinely does not make logical sense given the circumstances.',
    context: 'Paul wrote this letter from prison, which makes his instruction about anxiety carry real weight: he was not speaking from a place of ease.',
    prayer: 'Lord, I bring you what I am anxious about right now, specifically, and I choose to thank you even before I see the outcome. Guard my heart and mind today. Amen.',
    reflection: 'Can you name, specifically, what you are anxious about right now, rather than letting it stay a vague cloud?',
  },
  {
    id: 'anxiety-cast-your-cares', topicIds: ['anxiety'], title: 'Cast your burden on him', scriptureRef: 'Psalm 55:22',
    encouragement: "The word pictured here is a deliberate throwing \u2014 not a gentle setting-down, but an active casting of weight onto someone able to bear it. You were not designed to sustain every burden by sheer willpower. The invitation is to actually let go, not just to stop thinking about it for a while.",
    prayer: 'Lord, I am tired of carrying this by myself. I cast it onto you now, trusting that you will sustain me. Amen.',
    reflection: 'What would it physically feel like to set this burden down today, even for an hour?',
  },

  // Loneliness
  {
    id: 'loneliness-never-alone', topicIds: ['loneliness'], title: 'He will not leave you', scriptureRef: 'Deuteronomy 31:6',
    encouragement: 'Loneliness can make the words "I am alone" feel like fact rather than feeling. This promise was given to a whole generation about to face something frightening and unfamiliar, and it is just as true for one person on an ordinary hard night: you will not be failed, and you will not be abandoned.',
    context: 'Moses speaks these words to Israel as Joshua prepares to lead them into the promised land, a moment of real uncertainty.',
    prayer: 'Lord, when the quiet feels heavy, remind me that you have not left. Make your presence real to me today. Amen.',
    reflection: 'What would help you feel God\u2019s presence today, even in a small way?',
  },
  {
    id: 'loneliness-a-friend-who-sticks-closer', topicIds: ['loneliness', 'friendship'], title: 'Closer than a brother', scriptureRef: 'Proverbs 18:24',
    encouragement: "Some friendships are wide but shallow. This proverb points to something deeper: a kind of closeness that does not depend on proximity or convenience. If people have let you down, it is worth remembering that one relationship was never meant to carry the whole weight of your need for connection.",
    prayer: 'Lord, be the closeness I am looking for, and also lead me toward the people who can walk with me too. Amen.',
    reflection: 'Is there a small step you could take this week toward one person, even a short message?',
  },
  {
    id: 'loneliness-god-sets-the-lonely-in-families', topicIds: ['loneliness', 'family'], title: 'A place in a family', scriptureRef: 'Psalm 68:6',
    encouragement: "This verse describes God as someone actively placing lonely people into belonging, not leaving that to chance. If your own family has not provided that, it does not mean this promise does not apply to you \u2014 God\u2019s people, the church, have always been described as a family that widens to include those without one.",
    prayer: 'Lord, you see those without a place to belong. Place me somewhere I can be known, and help me notice who else needs that too. Amen.',
    reflection: 'Where have you experienced belonging, even briefly, and could you return to it?',
  },
  {
    id: 'loneliness-with-you-always', topicIds: ['loneliness'], title: 'To the end of the age', scriptureRef: 'Matthew 28:20',
    encouragement: "This is the last thing Jesus says before ascending \u2014 not a plan, not instructions only, but a promise of presence that was meant to outlast his visible departure. It was given to a small, uncertain group of people who were about to feel very alone. It still holds.",
    prayer: 'Jesus, thank you that your presence does not depend on circumstances or company. Be near to me today. Amen.',
    reflection: 'What does it mean to you, practically, that this promise has no expiry date?',
  },
  {
    id: 'loneliness-spurring-one-another', topicIds: ['loneliness', 'friendship'], title: 'Not neglecting to meet together', scriptureRef: 'Hebrews 10:24-25',
    encouragement: "The writer assumes that some people were already starting to withdraw \u2014 skipping gathering with others \u2014 probably because it felt easier than showing up lonely among people who seemed to have it together. The instruction is gentle but clear: keep showing up anyway, and look for ways to encourage someone else while you are there.",
    prayer: 'Lord, give me the courage to show up even when I feel alone in the room. Help me also notice someone else who might feel the same. Amen.',
    reflection: 'Is there a gathering you have been avoiding that might actually help?',
  },

  // Sadness
  {
    id: 'sadness-weeping-for-a-night', topicIds: ['sadness'], title: 'Joy comes in the morning', scriptureRef: 'Psalm 30:5',
    encouragement: 'This verse does not minimize the night \u2014 it names weeping honestly, without rushing past it. What it offers is not denial of sadness but a horizon: nights end. Whatever season of sadness you are in has a morning somewhere ahead of it, even if you cannot see it from here.',
    prayer: 'Lord, be near to me in this night. I trust that morning is coming, even before I can feel it. Amen.',
    reflection: 'What would "morning" look like for you right now, even in a small way?',
  },
  {
    id: 'sadness-god-collects-your-tears', topicIds: ['sadness'], title: 'Your tears, kept', scriptureRef: 'Psalm 56:8',
    encouragement: "The image here is striking: tears collected in a bottle, sorrows recorded in a book, nothing wasted or ignored. Your sadness is not invisible to God, and it is not something to rush past so you can get back to being fine. It is seen, and it matters.",
    context: 'David wrote this during a time of being surrounded by enemies, feeling hunted and unseen by people \u2014 yet he writes with confidence that God notices.',
    prayer: 'Lord, thank you that nothing about my sorrow is wasted on you. Help me feel seen today. Amen.',
    reflection: 'What would it mean to you if your sadness were genuinely "recorded" and not overlooked?',
  },
  {
    id: 'sadness-the-god-of-all-comfort', topicIds: ['sadness', 'comfort'], title: 'The God of all comfort', scriptureRef: '2 Corinthians 1:3-4',
    encouragement: "Paul writes that comfort received is meant to become comfort given \u2014 but that only works in order. First, you are allowed to simply receive it. You do not owe anyone your strength right now. Let yourself be comforted before you think about who else you might comfort one day.",
    prayer: 'Father of mercies, comfort me in what I am carrying today. I\u2019m not ready to pour out yet \u2014 just fill me first. Amen.',
    reflection: 'Who has comforted you well in the past, and what did they actually do?',
  },
  {
    id: 'sadness-bring-beauty-from-ashes', topicIds: ['sadness', 'healing'], title: 'Beauty instead of ashes', scriptureRef: 'Isaiah 61:1-3',
    context: 'Isaiah describes a coming figure \u2014 which Jesus later reads aloud about himself in Luke 4 \u2014 whose mission includes binding up the brokenhearted and comforting those who mourn.',
    encouragement: "Notice the exchange described here: ashes traded for a crown, mourning for gladness, a heavy spirit for praise. This is not instant or forced; it is a slow exchange, and it is specifically for those who mourn, not for those who have already moved on.",
    prayer: 'Lord, I bring you the ashes of what has been hard this season. I don\u2019t ask you to rush the exchange, just to begin it. Amen.',
    reflection: 'What is one "ash" you would like to name honestly before God today?',
  },
  {
    id: 'sadness-hope-does-not-disappoint', topicIds: ['sadness', 'hope'], title: 'Hope that does not disappoint', scriptureRef: 'Romans 5:3-5',
    encouragement: "Paul traces a path from suffering to endurance to character to hope \u2014 not skipping the hard middle steps. Sadness is not a detour from that path; it can be part of it. The hope at the end of it is not wishful thinking, but something sturdier, built slowly.",
    prayer: 'Lord, I don\u2019t always see how this sadness could produce anything good. Build endurance and hope in me anyway, in your time. Amen.',
    reflection: 'Looking back, has an earlier hard season ever produced something you did not expect?',
  },

  // Anger
  {
    id: 'anger-quick-to-listen-slow-to-anger', topicIds: ['anger'], title: 'Quick to listen', scriptureRef: 'James 1:19-20',
    encouragement: "This instruction is ordered on purpose: listen first, speak second, and let anger come slowly if it comes at all. It is not a command to never feel angry \u2014 it is a warning that human anger, acted on quickly, rarely produces the righteousness we hope it will.",
    prayer: 'Lord, slow me down before I speak out of anger. Help me listen first, today, especially to the person I am most frustrated with. Amen.',
    reflection: 'Where in your life would "quick to listen" change the outcome today?',
  },
  {
    id: 'anger-do-not-let-the-sun-go-down', topicIds: ['anger'], title: 'Before the sun goes down', scriptureRef: 'Ephesians 4:26-27',
    encouragement: "Paul does not say anger itself is sin \u2014 he assumes you will feel it. What he warns against is letting it sit unresolved, where it quietly becomes a foothold for something worse. This is not about forcing a fake resolution before bed; it is about not letting anger calcify into bitterness overnight.",
    prayer: 'Lord, help me deal honestly with what I\u2019m angry about today rather than letting it harden overnight. Amen.',
    reflection: 'Is there anger from today, or longer ago, that has quietly hardened?',
  },
  {
    id: 'anger-better-than-the-mighty', topicIds: ['anger'], title: 'Ruling your own spirit', scriptureRef: 'Proverbs 16:32',
    encouragement: "This proverb compares two kinds of strength and says the quieter one is greater: not conquering a city, but ruling your own temper. That kind of strength does not look impressive from the outside, but it is harder won and worth more.",
    prayer: 'Lord, give me the slower, quieter strength of ruling my own spirit today, especially when I feel provoked. Amen.',
    reflection: 'What situation today will test whether you can "rule your own spirit"?',
  },
  {
    id: 'anger-a-gentle-answer', topicIds: ['anger'], title: 'A gentle answer', scriptureRef: 'Proverbs 15:1',
    encouragement: "This proverb names a small, repeatable choice: the same provocation can be met with words that stir up more anger or words that turn it away. You do not control what is said to you, but you often have more say than it feels like over what you say back.",
    prayer: 'Lord, give me a gentle answer ready for the next hard conversation, instead of a harsh one. Amen.',
    reflection: 'Who is one person you could practice a gentle answer with this week?',
  },
  {
    id: 'anger-put-away-bitterness', topicIds: ['anger', 'forgiveness'], title: 'Put away bitterness', scriptureRef: 'Ephesians 4:31-32',
    encouragement: "Paul lists bitterness, wrath, anger, clamor and slander together, then simply says: put it away. And he pairs the instruction with its replacement \u2014 kindness, tenderheartedness, forgiveness \u2014 because anger rarely leaves an empty space; something has to take its place.",
    prayer: 'Lord, help me put away what has hardened in me, and replace it with real kindness, not just silence. Amen.',
    reflection: 'What would you need to actively replace your anger with, not just suppress it?',
  },

  // Worry
  {
    id: 'worry-do-not-worry-about-tomorrow', topicIds: ['worry'], title: 'Today has enough', scriptureRef: 'Matthew 6:34',
    encouragement: "Jesus' logic here is almost blunt: today already has enough trouble of its own without borrowing tomorrow's in advance. Worry about the future rarely prepares you for it \u2014 it mostly just adds a second day's weight to the one you're actually living.",
    prayer: 'Lord, keep my attention on today. I release tomorrow\u2019s worries into your hands for now. Amen.',
    reflection: 'What worry about tomorrow could you consciously set down until tomorrow actually arrives?',
  },
  {
    id: 'worry-the-lord-is-near', topicIds: ['worry'], title: 'The Lord is near', scriptureRef: 'Philippians 4:5-6',
    encouragement: "Paul connects two ideas that might not seem related: God's nearness, and a gentleness toward others that doesn't need to grip and control every outcome. Worry often comes from feeling like everything depends on us alone. Nearness changes that math.",
    prayer: 'Lord, remind me that you are near, right now, in the middle of what I\u2019m worrying about. Amen.',
    reflection: 'Does worry make you grip tighter, toward people or outcomes? Where, specifically?',
  },
  {
    id: 'worry-consider-the-ravens', topicIds: ['worry'], title: 'Consider the ravens', scriptureRef: 'Luke 12:22-26',
    encouragement: "Jesus points to birds that do not store up grain and still get fed, then asks a pointed question: how much more valuable are you? Worry adds nothing to your lifespan or your resources \u2014 it just adds weight. The invitation is to notice provision already happening around you.",
    prayer: 'Lord, help me notice your provision today, the way the ravens are fed without striving. Amen.',
    reflection: 'Where have you actually been provided for recently, even in a small, easy-to-miss way?',
  },
  {
    id: 'worry-comfort-in-many-thoughts', topicIds: ['worry'], title: 'When thoughts multiply', scriptureRef: 'Psalm 94:19',
    encouragement: "This verse describes a very specific experience: anxious thoughts multiplying inside, one worry spawning three more. The comfort it names is not a technique for stopping the thoughts, but God's own consolation meeting you in the middle of them.",
    prayer: 'Lord, my thoughts feel like they are multiplying today. Let your comfort delight my soul in the middle of them. Amen.',
    reflection: 'Can you name the first worried thought, before it multiplied into the others?',
  },
  {
    id: 'worry-perfect-peace', topicIds: ['worry', 'peace'], title: 'Perfect peace, steadfast mind', scriptureRef: 'Isaiah 26:3',
    encouragement: "The peace promised here is tied directly to where the mind is kept, and to trust. It is not a peace that arrives only once every worry is resolved \u2014 it is available to a mind that is actively, repeatedly, turned back toward trusting God, even mid-worry.",
    prayer: 'Lord, keep my mind fixed on you today, even when it keeps drifting toward worry. I trust you. Amen.',
    reflection: 'What is one practical way you could turn your mind back to God the next time worry rises?',
  },

  // ───────────────────────── Difficult seasons ─────────────────────────
  // Grief
  {
    id: 'grief-comfort-in-your-sorrow', topicIds: ['grief'], title: 'Comfort in your sorrow', scriptureRef: 'Matthew 5:4',
    context: "This is one of the Beatitudes \u2014 Jesus' list of who is actually blessed, which pointedly includes those who mourn, not just those who have moved past mourning.",
    encouragement: "Jesus calls those who mourn blessed, which is a strange thing to say about grief unless comfort is genuinely coming to meet it, not just comfort owed to people who grieve well or quickly. Mourning itself, here, is not a detour from blessing \u2014 it is named as one of the places blessing actually reaches.",
    prayer: 'Lord, I am mourning. Meet me here with the comfort you promised, on your timeline, not a deadline I set for myself. Amen.',
    reflection: 'Where have you felt pressure to grieve on a schedule, rather than trusting this promise has no deadline attached?',
  },
  {
    id: 'grief-near-the-brokenhearted', topicIds: ['grief'], title: 'Near to the brokenhearted', scriptureRef: 'Psalm 34:18',
    encouragement: "This verse does not say God is near to those who have their grief figured out, or those who have stopped crying. It says he is near the brokenhearted and the crushed in spirit \u2014 which means your current state, exactly as it is, is where he meets you.",
    prayer: 'Lord, come close to me in this brokenness. I don\u2019t need to be composed first. Amen.',
    reflection: 'What would it mean to let God close to you exactly as you are right now, unfinished grief and all?',
  },
  {
    id: 'grief-jesus-wept', topicIds: ['grief'], title: 'Jesus wept', scriptureRef: 'John 11:32-36',
    context: 'At the tomb of his friend Lazarus, surrounded by mourners, Jesus himself wept \u2014 even though he already knew he was about to raise Lazarus from the dead.',
    encouragement: "Jesus knew the ending of this story and still wept at the loss in front of him. Grief was not skipped past because a better outcome was coming. If Jesus grieved with full knowledge of resurrection ahead, your own grief does not need to apologize for existing alongside hope.",
    prayer: 'Jesus, thank you that you grieve with me and do not rush me past this loss. Amen.',
    reflection: 'Who grieved alongside you, or could, the way Jesus wept alongside Mary and Martha?',
  },
  {
    id: 'grief-a-time-to-mourn', topicIds: ['grief'], title: 'A time to mourn', scriptureRef: 'Ecclesiastes 3:1-4',
    encouragement: "The Preacher names mourning as its own proper season, set alongside laughing and dancing, not beneath them. Grief is not a failure to move on quickly \u2014 it is a season with its own legitimate place and its own time.",
    prayer: 'Lord, give me permission to be fully in this season of mourning, without rushing toward the next one. Amen.',
    reflection: 'What would it look like to let this season of mourning be fully what it is, for now?',
  },
  {
    id: 'grief-not-as-those-without-hope', topicIds: ['grief', 'hope'], title: 'Grieving with hope', scriptureRef: '1 Thessalonians 4:13-14',
    encouragement: "Paul does not tell the Thessalonians not to grieve \u2014 he tells them not to grieve as those who have no hope. Hope does not cancel grief. It changes what grief feels like from the inside: real loss, held inside a larger story that is not finished.",
    prayer: 'Lord, let me grieve honestly, and let hope hold me while I do. Amen.',
    reflection: 'What is the difference, for you, between grieving without hope and grieving with it?',
  },

  // Heartbreak
  {
    id: 'heartbreak-he-heals-the-brokenhearted', topicIds: ['heartbreak', 'healing'], title: 'He heals the brokenhearted', scriptureRef: 'Psalm 147:3',
    encouragement: "This verse sits inside a psalm about God counting the stars and naming each one \u2014 vast, cosmic power \u2014 right next to this intimate detail: he heals the brokenhearted and binds up their wounds. The same hands that hold galaxies are described tending to your specific heartbreak.",
    prayer: 'Lord, bind up what is broken in my heart today. I trust your gentleness with something this tender. Amen.',
    reflection: 'What part of your heart feels like it most needs binding up right now?',
  },
  {
    id: 'heartbreak-beauty-for-ashes', topicIds: ['heartbreak'], title: 'A future exchange', scriptureRef: 'Isaiah 61:1-3',
    encouragement: "The exchange promised here \u2014 beauty for ashes, gladness for mourning \u2014 is not instant, and it does not erase that there were real ashes. But it names a direction: the ending of this story is not supposed to be the ashes themselves.",
    prayer: 'Lord, I don\u2019t need the exchange to happen today. I just want to trust it is coming. Amen.',
    reflection: 'What would "beauty" look like for you, specifically, out of this heartbreak?',
  },
  {
    id: 'heartbreak-a-future-and-a-hope', topicIds: ['heartbreak', 'hope'], title: 'Plans for a future', scriptureRef: 'Jeremiah 29:11',
    context: "This promise was given to people in exile, far from home, with no immediate path back \u2014 it was not a promise of comfort now, but of a future still being written.",
    encouragement: "This verse is often quoted lightly, but it was first spoken into genuine loss: a displaced, heartbroken people. God\u2019s plans for them did not mean an immediate fix. It meant their story was not over, even though it currently felt like it was.",
    prayer: 'Lord, I don\u2019t know what you\u2019re planning, but I trust it includes a future for me beyond this heartbreak. Amen.',
    reflection: 'What would it mean to trust that your story is not over, even today?',
  },
  {
    id: 'heartbreak-the-strength-of-my-heart', topicIds: ['heartbreak', 'strength'], title: 'The strength of my heart', scriptureRef: 'Psalm 73:26',
    encouragement: "The psalmist admits his flesh and heart may fail \u2014 an honest acknowledgment that this heartbreak might genuinely be too much for him alone. And then he names where strength will come from instead: not from himself, but from God, described as his portion forever.",
    prayer: 'Lord, my own heart feels like it is failing under this. Be my strength and my portion today. Amen.',
    reflection: 'What would it feel like to stop expecting your own heart to be enough right now?',
  },
  {
    id: 'heartbreak-love-that-never-fails', topicIds: ['heartbreak', 'love'], title: 'A love that does not fail', scriptureRef: '1 Corinthians 13:4-8',
    encouragement: "After heartbreak, it can help to return to what love is actually supposed to look like \u2014 patient, kind, not easily provoked, bearing and enduring. Not as a measuring stick for what went wrong, but as a reminder of the kind of love that is still real and still available to you.",
    prayer: 'Lord, let me heal without becoming cynical about love itself. Show me love that truly does not fail. Amen.',
    reflection: 'Which quality of love from this passage do you most need to receive right now?',
  },

  // Rejection
  {
    id: 'rejection-fearfully-and-wonderfully-made', topicIds: ['rejection'], title: 'Wonderfully made', scriptureRef: 'Psalm 139:13-14',
    encouragement: "Rejection can make it feel like your worth is up for a vote. This psalm describes you being formed with intention and care, long before anyone else had an opinion about you. Their rejection does not get the final say on your value \u2014 it never had the authority to.",
    prayer: 'Lord, thank you for forming me with care. Help me believe that before I believe anyone\u2019s rejection of me. Amen.',
    reflection: 'Whose opinion of you have you let outweigh how God made you?',
  },
  {
    id: 'rejection-chosen-by-god', topicIds: ['rejection'], title: 'A people once not a people', scriptureRef: '1 Peter 2:9-10',
    encouragement: "Peter writes to people who may well have experienced real rejection \u2014 outsiders, scattered, some once excluded entirely. His answer is not to minimize what they\u2019ve felt, but to rename them: chosen, a people who now belong, who have received mercy they did not have before.",
    prayer: 'Lord, thank you that you choose and claim people who have been rejected elsewhere. Let that be true for me today. Amen.',
    reflection: 'Where do you most need to hear the word "chosen" today?',
  },
  {
    id: 'rejection-the-stone-the-builders-rejected', topicIds: ['rejection'], title: 'The rejected stone', scriptureRef: 'Psalm 118:22',
    context: 'This verse is quoted repeatedly in the New Testament about Jesus himself \u2014 the one rejected by the very builders who should have recognized him, who became the cornerstone anyway.',
    encouragement: "Jesus himself was rejected, by religious leaders, by crowds, by people who should have known better. Rejection is not evidence that something is wrong with you \u2014 it was not even evidence of that for him. What others discard, God can still make central.",
    prayer: 'Lord, you know what rejection feels like. Let that nearness comfort me today. Amen.',
    reflection: 'How does it change things to know Jesus was genuinely rejected too?',
  },
  {
    id: 'rejection-god-draws-near', topicIds: ['rejection'], title: 'Draw near, and he draws near', scriptureRef: 'James 4:8',
    encouragement: "This is a promise with a simple shape: move toward God, and he moves toward you. Whatever distance rejection has put between you and feeling loved, it has not changed God's side of that promise \u2014 he is still willing to close the gap.",
    prayer: 'Lord, I draw near to you now, even feeling unwanted elsewhere. Meet me here. Amen.',
    reflection: 'What is one small way you could draw near to God today?',
  },
  {
    id: 'rejection-no-condemnation', topicIds: ['rejection'], title: 'No condemnation', scriptureRef: 'Romans 8:1',
    encouragement: "Rejection often comes with an undertone of judgment \u2014 you were weighed and found wanting. This verse answers that undertone directly: for those in Christ, there is no condemnation. Not reduced condemnation. None.",
    prayer: 'Lord, thank you that your verdict over me is not condemnation. Let that settle deeper than any rejection I\u2019ve felt. Amen.',
    reflection: 'What would change if you believed God\u2019s verdict over you outweighed anyone else\u2019s rejection?',
  },

  // Disappointment
  {
    id: 'disappointment-hope-deferred', topicIds: ['disappointment'], title: 'Hope deferred', scriptureRef: 'Proverbs 13:12',
    encouragement: "This proverb names something honest: delayed hope genuinely makes the heart sick. It does not scold you for feeling disappointed when what you hoped for didn\u2019t come. It simply acknowledges the ache, and promises that fulfilled desire is still a tree of life when it comes.",
    prayer: 'Lord, my heart is sick with this disappointment. Be near while I wait for what\u2019s still deferred. Amen.',
    reflection: 'What hope have you been carrying that keeps getting deferred?',
  },
  {
    id: 'disappointment-all-things-work-together', topicIds: ['disappointment'], title: 'All things working together', scriptureRef: 'Romans 8:28',
    encouragement: "This verse is often misquoted as 'everything happens for a good reason,' which isn't quite what it says. It says God works all things together for good for those who love him \u2014 a promise about God's active involvement, not a claim that every disappointment is secretly fine.",
    prayer: 'Lord, I don\u2019t see the good in this disappointment yet. I trust you are working, even now. Amen.',
    reflection: 'Has God ever worked a past disappointment into something good, even much later?',
  },
  {
    id: 'disappointment-plans-of-the-heart', topicIds: ['disappointment', 'decisions'], title: 'Many plans, one counsel', scriptureRef: 'Proverbs 19:21',
    encouragement: "This proverb is almost blunt: you can make many plans, but it is God's counsel that prevails. Disappointment often comes from a plan not working out the way you designed it. This doesn't dismiss your plan \u2014 it reframes the disappointment as part of a larger counsel still unfolding.",
    prayer: 'Lord, my plan didn\u2019t go the way I hoped. Help me trust your counsel over my own disappointment. Amen.',
    reflection: 'What plan of yours needs to be held a little more loosely?',
  },
  {
    id: 'disappointment-yet-i-will-rejoice', topicIds: ['disappointment', 'joy'], title: 'Yet I will rejoice', scriptureRef: 'Habakkuk 3:17-18',
    context: 'Habakkuk names total agricultural failure \u2014 no fruit, no crops, no flocks \u2014 the ancient equivalent of losing everything you depend on, before declaring his resolve to rejoice anyway.',
    encouragement: "This is not denial. Habakkuk names every specific disappointment in detail first \u2014 the fig tree, the vines, the fields, the flocks \u2014 and only then says 'yet I will rejoice.' Joy here is a decision made in full view of loss, not a refusal to see it.",
    prayer: 'Lord, like Habakkuk, I name what has disappointed me, and still choose to rejoice in you. Amen.',
    reflection: 'Can you, like Habakkuk, name your disappointment specifically and still choose joy in God underneath it?',
  },
  {
    id: 'disappointment-new-every-morning', topicIds: ['disappointment'], title: 'New every morning', scriptureRef: 'Lamentations 3:22-23',
    context: 'This hope appears in the middle of a book otherwise devoted almost entirely to grief and devastation over Jerusalem\u2019s destruction \u2014 hope found inside loss, not instead of it.',
    encouragement: "In the middle of one of the saddest books in Scripture, the writer pauses to recall one thing: God's compassion is new every morning. Yesterday's disappointment does not have to define today's mercy.",
    prayer: 'Lord, thank you that your compassion is not used up by yesterday\u2019s disappointment. I receive it fresh today. Amen.',
    reflection: 'What would it mean to receive today as genuinely new, not just a continuation of yesterday\u2019s letdown?',
  },

  // Uncertainty
  {
    id: 'uncertainty-trust-in-the-lord', topicIds: ['uncertainty'], title: 'Trust, not understanding', scriptureRef: 'Proverbs 3:5-6',
    encouragement: "This proverb does not ask you to understand your situation first and trust second. It asks for trust that doesn't lean on your own understanding at all, in all your ways \u2014 which is exactly what uncertainty requires, since understanding is often what's missing.",
    prayer: 'Lord, I don\u2019t understand what\u2019s ahead. I trust you with it anyway, in every area. Amen.',
    reflection: 'Where are you leaning on your own understanding instead of trusting?',
  },
  {
    id: 'uncertainty-a-lamp-to-my-feet', topicIds: ['uncertainty'], title: 'Light for one step', scriptureRef: 'Psalm 119:105',
    encouragement: "This verse describes a lamp for your feet, not a floodlight across the whole horizon. God's word is often promised to illuminate the next step, not the entire uncertain road. That is usually enough.",
    prayer: 'Lord, I don\u2019t need to see the whole path. Just light the next step, and I\u2019ll take it. Amen.',
    reflection: 'What is the one next step you can actually see clearly right now?',
  },
  {
    id: 'uncertainty-this-is-the-way-walk-in-it', topicIds: ['uncertainty'], title: 'This is the way', scriptureRef: 'Isaiah 30:21',
    encouragement: "This promise pictures a voice behind you, guiding as you go \u2014 not a map handed over in advance. Direction here is given in motion, step by step, which means uncertainty about the whole journey does not mean you lack guidance for the next part of it.",
    prayer: 'Lord, speak behind me today. Guide my next step even without the full map. Amen.',
    reflection: 'What would it feel like to move forward trusting guidance will come as you go?',
  },
  {
    id: 'uncertainty-god-directs-your-steps', topicIds: ['uncertainty', 'decisions'], title: 'The Lord directs the steps', scriptureRef: 'Proverbs 16:9',
    encouragement: "This proverb holds two things together without contradiction: you plan your course, and the Lord directs your steps. Your planning is not wasted or pointless \u2014 it is simply not the final word on where you end up. That can be a relief, not a discouragement.",
    prayer: 'Lord, I\u2019ve made my plans. I release the direction of my steps to you now. Amen.',
    reflection: 'What plan are you holding that you could release a little more into God\u2019s direction?',
  },
  {
    id: 'uncertainty-abraham-went-out-not-knowing', topicIds: ['uncertainty', 'faith'], title: 'Not knowing where he was going', scriptureRef: 'Hebrews 11:8',
    context: 'Abraham left his home in response to a call, with no map and no clear destination given to him in advance \u2014 only the call itself.',
    encouragement: "Abraham is remembered for faith defined by what he did not have: he did not know where he was going. Faith here is not certainty about the destination. It is obedience and trust in the middle of not knowing \u2014 which means your own uncertainty does not disqualify you from a life of real faith.",
    prayer: 'Lord, like Abraham, I go without knowing exactly where. I trust the one who called me. Amen.',
    reflection: 'What is God calling you toward, even without full clarity on where it leads?',
  },

  // Healing
  {
    id: 'healing-he-heals-all-your-diseases', topicIds: ['healing'], title: 'Who heals all your diseases', scriptureRef: 'Psalm 103:2-3',
    encouragement: "This psalm lists God's benefits together: forgiving sin and healing disease in the same breath, as if they belong to the same kind of care. Healing, whatever form it takes for you, is described as part of who God is, not an exception to his usual way of working.",
    prayer: 'Lord, you who heal, be at work in my body and spirit today. Amen.',
    reflection: 'What specifically are you asking God to heal right now?',
  },
  {
    id: 'healing-by-his-wounds', topicIds: ['healing'], title: 'By his wounds', scriptureRef: 'Isaiah 53:4-5',
    context: "This passage, written centuries before Jesus, describes a suffering servant whose wounds bring healing to others \u2014 words the New Testament applies directly to Jesus' suffering.",
    encouragement: "This is one of the oldest and strangest promises in Scripture: that healing would come through someone else's wounds, not the absence of suffering but suffering taken on for your sake. Whatever you are recovering from, it is not outside the reach of this kind of healing.",
    prayer: 'Lord Jesus, thank you that your wounds reach into mine. Bring your healing to what is broken in me. Amen.',
    reflection: 'What would it mean to you that healing came at a real cost, not a casual gesture?',
  },
  {
    id: 'healing-the-lord-who-heals-you', topicIds: ['healing'], title: 'I am the Lord who heals you', scriptureRef: 'Exodus 15:26',
    context: 'God reveals this name to Israel shortly after leading them out of slavery, right after they complained about bitter water that was then made drinkable.',
    encouragement: "This is one of the names God gives himself \u2014 not just something he does occasionally, but who he is. It was spoken right after a very practical, immediate need: bad water made good. Healing is not a distant, abstract concept to God; it shows up in specific, practical moments.",
    prayer: 'Lord who heals, meet me in the specific, practical place I need healing today. Amen.',
    reflection: 'Where, specifically and practically, do you need healing right now?',
  },
  {
    id: 'healing-the-prayer-of-faith', topicIds: ['healing', 'prayer'], title: 'The prayer of faith', scriptureRef: 'James 5:14-16',
    encouragement: "James describes a communal practice: calling others to pray over you, not healing attempted alone. If you are walking through something that needs healing, this passage suggests you were never meant to carry the praying for it by yourself.",
    prayer: 'Lord, I ask for healing, and I ask for the humility to invite others to pray with me for it. Amen.',
    reflection: 'Who could you ask to pray with you for healing, rather than praying alone?',
  },
  {
    id: 'healing-restore-my-soul', topicIds: ['healing', 'rest'], title: 'He restores my soul', scriptureRef: 'Psalm 23:1-3',
    encouragement: "This psalm pictures restoration happening in green pastures and beside still waters \u2014 not in the middle of striving, but in a place of rest the shepherd leads you to. Sometimes healing does not come from trying harder, but from being led somewhere quieter.",
    prayer: 'Shepherd, lead me to the rest I need for my soul to be restored. Amen.',
    reflection: 'What would "green pastures and still waters" look like for you this week?',
  },

  // ───────────────────────── Personal growth ─────────────────────────
  // Courage
  {
    id: 'courage-watch-stand-firm', topicIds: ['courage'], title: 'Stand firm, be courageous', scriptureRef: '1 Corinthians 16:13',
    encouragement: "Paul packs four short commands together: watch, stand firm, act courageously, be strong. Courage here is not a feeling you wait to arrive \u2014 it is something you do, a posture you take, even before it feels natural.",
    prayer: 'Lord, help me act courageously today, not wait until I feel brave first. Amen.',
    reflection: 'What is one courageous action you could take today, whether or not you feel ready?',
  },
  {
    id: 'courage-the-lord-is-my-light', topicIds: ['courage', 'fear'], title: 'Whom shall I fear?', scriptureRef: 'Psalm 27:1',
    encouragement: "David asks this almost rhetorically: if the Lord is his light, salvation and stronghold, who is left to be afraid of? It is not that nothing threatening exists \u2014 it is that the size of the threat is measured against the size of who is defending him.",
    prayer: 'Lord, you are my light and my stronghold. Let that be bigger today than what I\u2019m facing. Amen.',
    reflection: 'What are you afraid of that feels large right now, and how does it compare to who God is?',
  },
  {
    id: 'courage-take-courage-it-is-i', topicIds: ['courage', 'fear'], title: 'Take courage, it is I', scriptureRef: 'Matthew 14:27',
    context: 'The disciples were terrified, thinking they saw a ghost walking on the water toward their boat in the middle of a storm, before realizing it was Jesus.',
    encouragement: "What turned their terror into courage was not the storm calming first \u2014 it was recognizing who was walking toward them. Sometimes courage does not come from the circumstance changing, but from recognizing who is already present in it.",
    prayer: 'Jesus, help me recognize you in the middle of what feels frightening right now. Amen.',
    reflection: 'Where might Jesus be present in your current storm, even before it calms?',
  },
  {
    id: 'courage-facing-your-giant', topicIds: ['courage'], title: 'Facing a giant', scriptureRef: '1 Samuel 17:45-47',
    context: "David, a young shepherd, faced Goliath while the entire army of Israel had stayed afraid for forty days. He went out not with the biggest sword, but in the name of the Lord.",
    encouragement: "Everyone else saw the same giant David did and stayed in their tents. What was different was not David's size or weapon \u2014 it was where he placed his confidence. Your giant may not shrink, but your confidence can still be well placed.",
    prayer: 'Lord, like David, I face this not in my own strength but in your name. Amen.',
    reflection: 'What "giant" are you facing, and where is your confidence actually placed right now?',
  },
  {
    id: 'courage-be-of-good-courage', topicIds: ['courage'], title: 'Be strong, take courage', scriptureRef: 'Psalm 31:24',
    encouragement: "This verse is addressed specifically to those who hope in the Lord \u2014 a reminder that courage and hope are linked. It is easier to be strong when your hope is placed somewhere sturdy, rather than resting entirely on how things turn out.",
    prayer: 'Lord, strengthen my heart today because my hope is placed in you. Amen.',
    reflection: 'Where is your hope currently placed, and is it sturdy enough to hold your courage?',
  },

  // Patience
  {
    id: 'patience-wait-for-the-lord', topicIds: ['patience'], title: 'Wait for the Lord', scriptureRef: 'Psalm 27:14',
    encouragement: "This verse repeats itself almost like a refrain: wait, be strong, let your heart take courage, wait. Waiting is not framed as passive or wasted time \u2014 it is paired directly with strength and courage, as if waiting well takes both.",
    prayer: 'Lord, give me strength to wait well today, not anxiously, but with courage. Amen.',
    reflection: 'What are you currently waiting for, and how might you wait for it with more courage than anxiety?',
  },
  {
    id: 'patience-renew-your-strength', topicIds: ['patience'], title: 'They will renew their strength', scriptureRef: 'Isaiah 40:31',
    encouragement: "This promise is specifically for those who wait \u2014 not those who force an outcome faster. Renewed strength, soaring like eagles, is described as the fruit of waiting on the Lord, not the reward for giving up on waiting and pushing ahead alone.",
    prayer: 'Lord, I wait on you today. Renew my strength while I do. Amen.',
    reflection: 'What would it look like to wait on the Lord rather than forcing an outcome today?',
  },
  {
    id: 'patience-love-is-patient', topicIds: ['patience', 'love'], title: 'Love is patient', scriptureRef: '1 Corinthians 13:4',
    encouragement: "Patience is named first in this description of love \u2014 before kindness, before anything else. If patience feels hard to practice right now, it may help to remember it is not a minor virtue; it is one of the very first things real love looks like in practice.",
    prayer: 'Lord, grow patience in me as an expression of love, not just gritted-teeth endurance. Amen.',
    reflection: 'Who is testing your patience right now, and how might patience there actually be an act of love?',
  },
  {
    id: 'patience-a-time-for-everything', topicIds: ['patience'], title: 'A time for everything', scriptureRef: 'Ecclesiastes 3:1',
    encouragement: "The Preacher names a whole list of opposite seasons \u2014 planting and uprooting, weeping and laughing \u2014 each with its own proper time. Patience often means trusting that you are in a real season, with its own purpose, even if it is not the season you would have chosen.",
    prayer: 'Lord, help me trust that this season has its own time and purpose, even if I don\u2019t understand it yet. Amen.',
    reflection: 'What season do you feel you are in right now, and can you name its possible purpose?',
  },
  {
    id: 'patience-the-farmer-waits', topicIds: ['patience'], title: 'The farmer waits', scriptureRef: 'James 5:7-8',
    context: 'James compares patient endurance to a farmer waiting for the precious fruit of the earth, through both early and late rains, without being able to rush the harvest.',
    encouragement: "A farmer cannot make the rain fall faster or the fruit ripen sooner by worrying about it. Patience here is pictured as active waiting \u2014 continuing to tend the field \u2014 while trusting a timeline that is not entirely in your hands.",
    prayer: 'Lord, like a farmer, I keep tending what I can and trust your timing with the rest. Amen.',
    reflection: 'What are you tending right now while you wait for its "harvest"?',
  },

  // Wisdom
  {
    id: 'wisdom-ask-god-who-gives-generously', topicIds: ['wisdom'], title: 'Ask, and it will be given', scriptureRef: 'James 1:5',
    encouragement: "This verse makes wisdom sound almost simple to obtain: if you lack it, ask God, who gives generously and without finding fault. Needing wisdom is not treated as a failure \u2014 it is treated as the normal starting point for receiving it.",
    prayer: 'Lord, I lack wisdom for this decision. I ask you for it now, trusting your generosity. Amen.',
    reflection: 'What decision do you need to simply ask God for wisdom about, rather than figuring out alone?',
  },
  {
    id: 'wisdom-the-fear-of-the-lord', topicIds: ['wisdom'], title: 'The beginning of wisdom', scriptureRef: 'Proverbs 9:10',
    encouragement: "This proverb places the starting point of wisdom not in information or cleverness, but in a right relationship with God \u2014 a healthy reverence for who he is. Wisdom, in this view, grows out of relationship before it grows out of knowledge.",
    prayer: 'Lord, let my relationship with you be the true starting point for wisdom in my life. Amen.',
    reflection: 'Where might you be seeking wisdom from information alone, skipping the relationship it\u2019s meant to grow from?',
  },
  {
    id: 'wisdom-god-gives-wisdom', topicIds: ['wisdom'], title: 'Out of his mouth', scriptureRef: 'Proverbs 2:6',
    encouragement: "Wisdom is described here as coming out of God's own mouth \u2014 knowledge and understanding that originate with him, not just human experience accumulated over time. You are allowed to seek wisdom directly from its source rather than piecing it together alone.",
    prayer: 'Lord, give me knowledge and understanding straight from you for what I\u2019m facing. Amen.',
    reflection: 'What are you trying to figure out alone that you could instead ask God for directly?',
  },
  {
    id: 'wisdom-solomons-request', topicIds: ['wisdom'], title: 'An understanding heart', scriptureRef: '1 Kings 3:9-12',
    context: "When God offered young King Solomon anything he wanted, Solomon asked not for wealth or long life, but for an understanding heart to govern well \u2014 and God was pleased with the request.",
    encouragement: "Solomon could have asked for almost anything. What he chose reveals what he valued most: the ability to discern well, for the sake of the people he was responsible for. Wisdom asked for on behalf of others, not just yourself, seems to please God in a particular way.",
    prayer: 'Lord, like Solomon, I ask for an understanding heart, especially for the sake of those I\u2019m responsible for. Amen.',
    reflection: 'Who are you responsible for that your wisdom, or lack of it, actually affects?',
  },
  {
    id: 'wisdom-from-above', topicIds: ['wisdom'], title: 'Wisdom from above', scriptureRef: 'James 3:17',
    encouragement: "James describes heavenly wisdom with a specific list: pure, peaceable, gentle, open to reason, full of mercy and good fruits. It is a useful checklist \u2014 wisdom that produces conflict or harshness likely isn't the kind James is describing, whatever else it claims to be.",
    prayer: 'Lord, give me wisdom that is peaceable and gentle, not just clever or correct. Amen.',
    reflection: 'Does the "wisdom" you\u2019re leaning on right now look peaceable and gentle, or something else?',
  },

  // Discipline
  {
    id: 'discipline-no-discipline-seems-pleasant', topicIds: ['discipline'], title: 'Painful now, fruitful later', scriptureRef: 'Hebrews 12:11',
    encouragement: "This verse does not pretend discipline feels good in the moment \u2014 it says plainly that it seems painful, not pleasant. The promise is for later: a harvest of righteousness and peace for those trained by it. The discomfort now is not the end of the story.",
    prayer: 'Lord, help me endure the discomfort of discipline today, trusting the harvest it\u2019s training me toward. Amen.',
    reflection: 'What discipline currently feels painful that might be training you for something later?',
  },
  {
    id: 'discipline-train-yourself', topicIds: ['discipline'], title: 'Train yourself toward godliness', scriptureRef: '1 Timothy 4:7-8',
    encouragement: "Paul uses an athletic image: training the body has some value, but training yourself toward godliness holds promise for both now and the life to come. Discipline here is not drudgery for its own sake \u2014 it is training with a real, lasting purpose.",
    prayer: 'Lord, help me see today\u2019s discipline as training with real purpose, not empty routine. Amen.',
    reflection: 'What is one discipline you could approach today as meaningful training, not mere routine?',
  },
  {
    id: 'discipline-run-to-win-the-prize', topicIds: ['discipline', 'perseverance'], title: 'Run to win', scriptureRef: '1 Corinthians 9:24-27',
    encouragement: "Paul compares the Christian life to an athlete in training, exercising self-control in every area, running with a clear goal in mind rather than aimlessly. Discipline without a clear 'why' tends to fade; discipline aimed at something specific tends to hold.",
    prayer: 'Lord, remind me what I\u2019m actually running toward, so today\u2019s discipline has a clear purpose. Amen.',
    reflection: 'What is the specific "prize" your current discipline is actually aimed at?',
  },
  {
    id: 'discipline-the-lord-disciplines-those-he-loves', topicIds: ['discipline'], title: 'Discipline as love', scriptureRef: 'Hebrews 12:6',
    encouragement: "This verse reframes discipline entirely: it is offered as evidence of love, not rejection. A parent who never corrects a child is not showing more love, just less involvement. God\u2019s discipline in your life can be received the same way \u2014 as a sign he is still shaping you, not giving up on you.",
    prayer: 'Lord, help me receive your discipline as love, not punishment. Amen.',
    reflection: 'Is there a correction in your life right now you could receive as love rather than rejection?',
  },
  {
    id: 'discipline-a-city-without-walls', topicIds: ['discipline'], title: 'A city without walls', scriptureRef: 'Proverbs 25:28',
    encouragement: "This proverb pictures a person without self-control as a city with broken-down walls \u2014 exposed, vulnerable, unable to keep out what shouldn't get in. Discipline is not about restriction for its own sake; it is the wall that protects what matters to you.",
    prayer: 'Lord, help me see the walls of discipline as protection, not restriction. Amen.',
    reflection: 'Where do you currently feel most like a "city without walls," exposed and unprotected?',
  },

  // Confidence
  {
    id: 'confidence-i-can-do-all-things', topicIds: ['confidence'], title: 'Through him who strengthens me', scriptureRef: 'Philippians 4:13',
    context: "Paul writes this in the middle of describing learning contentment in both plenty and want \u2014 the 'all things' is specifically about enduring any circumstance, not an unlimited promise of success.",
    encouragement: "This verse is often taken out of its context, but its real meaning is arguably sturdier: Paul had learned to be content whether he had much or little, strengthened for whatever circumstance came, not guaranteed to win at everything he attempted.",
    prayer: 'Lord, strengthen me to face whatever circumstance is in front of me today, with contentment either way. Amen.',
    reflection: 'What circumstance, good or hard, do you need Christ\u2019s strength to be content in today?',
  },
  {
    id: 'confidence-known-before-you-were-formed', topicIds: ['confidence'], title: 'Before I formed you', scriptureRef: 'Jeremiah 1:5',
    context: 'God speaks these words to Jeremiah, a young man who felt too inexperienced for the calling placed on him, reminding him he was known and set apart before he was even born.',
    encouragement: "Jeremiah's own confidence was shaky \u2014 he protested that he was too young. God's answer was not a pep talk about Jeremiah's abilities, but a reminder of being known and appointed before he existed. Confidence can rest there instead of on your own resume.",
    prayer: 'Lord, thank you that you knew and appointed me before I had anything to prove. Let that be my confidence today. Amen.',
    reflection: 'Where are you trying to build confidence on your own resume instead of on being known by God?',
  },
  {
    id: 'confidence-gods-workmanship', topicIds: ['confidence'], title: "God's workmanship", scriptureRef: 'Ephesians 2:10',
    encouragement: "This verse calls you God's workmanship, created for good works prepared in advance. Confidence here is not self-generated optimism \u2014 it rests on being a deliberate work of someone skilled, with a purpose already prepared for you to walk into.",
    prayer: 'Lord, thank you for the good works you\u2019ve already prepared. Give me confidence to walk into them today. Amen.',
    reflection: 'What "good work" might already be prepared for you that you\u2019ve been hesitant to walk into?',
  },
  {
    id: 'confidence-the-lord-is-my-helper', topicIds: ['confidence'], title: 'I will not be afraid', scriptureRef: 'Hebrews 13:6',
    encouragement: "This verse links confidence directly to a simple question: what can man do to me, if the Lord is my helper? Confidence here is not about having no opposition \u2014 it is about who stands with you in the middle of it.",
    prayer: 'Lord, be my helper today. Let that be the source of my confidence, not the absence of opposition. Amen.',
    reflection: 'What opposition are you facing that feels smaller next to "the Lord is my helper"?',
  },
  {
    id: 'confidence-in-prayer', topicIds: ['confidence', 'prayer'], title: 'This is the confidence', scriptureRef: '1 John 5:14-15',
    encouragement: "John describes a specific kind of confidence: that if we ask anything according to God's will, he hears us. Confidence in prayer is not about guaranteeing every request, but about trusting you are genuinely heard when you bring something to him.",
    prayer: 'Lord, give me confidence that you hear me, even before I see the answer. Amen.',
    reflection: 'What have you been hesitant to ask God for, unsure whether you\u2019d really be heard?',
  },

  // Perseverance
  {
    id: 'perseverance-run-with-endurance', topicIds: ['perseverance'], title: 'Run with endurance', scriptureRef: 'Hebrews 12:1-2',
    encouragement: "This passage pictures a race with weight and sin to lay aside, run while fixing your eyes on Jesus \u2014 not on the distance still ahead. Endurance is sustained less by willpower and more by what you keep your eyes fixed on.",
    prayer: 'Lord, help me fix my eyes on you today, not on how far I still have to go. Amen.',
    reflection: 'What weight could you lay aside to run your current race more freely?',
  },
  {
    id: 'perseverance-count-it-all-joy', topicIds: ['perseverance'], title: 'Trials producing endurance', scriptureRef: 'James 1:2-4',
    encouragement: "James asks for something that sounds almost impossible: count trials as joy, because the testing of faith produces endurance, and endurance has its own finished work to do in you. The joy is not in the trial itself, but in what it is quietly producing.",
    prayer: 'Lord, I don\u2019t feel joyful about this trial, but I trust what endurance is producing in me through it. Amen.',
    reflection: 'What is your current trial possibly producing in you, even if it doesn\u2019t feel like joy yet?',
  },
  {
    id: 'perseverance-we-do-not-lose-heart', topicIds: ['perseverance'], title: 'We do not lose heart', scriptureRef: '2 Corinthians 4:16-18',
    encouragement: "Paul admits the outer self is wasting away, while claiming the inner self is being renewed day by day \u2014 both can be true at once. He calls present troubles 'light and momentary' compared to what is unseen and eternal, not because they are easy, but because of the comparison.",
    prayer: 'Lord, renew my inner self today, even while the outer circumstances feel heavy. Amen.',
    reflection: 'What would it mean to hold your present trouble and an eternal perspective together, the way Paul does?',
  },
  {
    id: 'perseverance-i-have-fought-the-good-fight', topicIds: ['perseverance'], title: 'I have finished the race', scriptureRef: '2 Timothy 4:7',
    context: 'Paul writes this near the end of his life, from prison, looking back over a long, difficult ministry marked by suffering as much as success.',
    encouragement: "Paul doesn't claim to have won every battle along the way \u2014 he claims to have fought, finished, and kept faith. Perseverance is measured less by victories and more by simply not having quit.",
    prayer: 'Lord, help me keep the faith today, even if I can\u2019t claim to have won every fight. Amen.',
    reflection: 'What would it mean for you to measure today by "not having quit" rather than by victory?',
  },
  {
    id: 'perseverance-let-us-not-grow-weary', topicIds: ['perseverance'], title: 'In due season', scriptureRef: 'Galatians 6:9',
    encouragement: "Paul names the real risk directly: growing weary in doing good. The promise is not that the harvest comes immediately, but that it comes in due season, to those who do not give up. Weariness is acknowledged as real, and so is the harvest still ahead.",
    prayer: 'Lord, keep me from growing weary today. I trust the harvest is still coming in its season. Amen.',
    reflection: 'Where are you most tempted to grow weary and give up right before the harvest?',
  },

  // ───────────────────────── Relationships ─────────────────────────
  // Marriage
  {
    id: 'marriage-two-become-one', topicIds: ['marriage'], title: 'The two become one', scriptureRef: 'Genesis 2:24',
    encouragement: "This is one of the oldest descriptions of marriage in Scripture: leaving, joining, and becoming one flesh. It describes a real union, not just a legal arrangement \u2014 something that is built and deepened over time, not finished on the wedding day.",
    prayer: 'Lord, help us keep becoming more truly one, in the ordinary moments, not just the big ones. Amen.',
    reflection: 'What is one ordinary way you could nurture oneness with your spouse this week?',
  },
  {
    id: 'marriage-a-three-fold-cord', topicIds: ['marriage', 'friendship'], title: 'A cord of three strands', scriptureRef: 'Ecclesiastes 4:9-12',
    encouragement: "The Preacher describes two being better than one, able to help each other up, keep warm together, defend each other \u2014 and then adds a third strand: a cord of three is not quickly broken. A marriage with God woven through it has a strength two alone do not have.",
    prayer: 'Lord, be the third strand in our marriage, the strength that holds when we are weak. Amen.',
    reflection: 'Where could you more intentionally invite God into your marriage this week?',
  },
  {
    id: 'marriage-a-good-thing', topicIds: ['marriage', 'gratitude'], title: 'A good thing found', scriptureRef: 'Proverbs 18:22',
    encouragement: "This short proverb is easy to rush past, but it is worth pausing on: finding a spouse is described as finding something genuinely good, a favor received, not simply a task completed. Gratitude for your spouse, even an imperfect marriage, is a legitimate response.",
    prayer: 'Lord, thank you for the good thing you have given me in my spouse. Renew my gratitude today. Amen.',
    reflection: 'What is one thing about your spouse you could thank God for today, specifically?',
  },
  {
    id: 'marriage-covenant-love', topicIds: ['marriage', 'forgiveness'], title: 'A love that endures', scriptureRef: 'Hosea 2:19-20',
    context: "God describes his own relationship with an unfaithful people using marriage language \u2014 betrothing them in righteousness, justice, kindness and mercy, even after real unfaithfulness.",
    encouragement: "God uses marriage itself as the picture for his own enduring faithfulness toward an unfaithful people. If your marriage has weathered real failure on either side, this is the kind of love it can still be modeled on: covenant love that keeps choosing to stay faithful.",
    prayer: 'Lord, teach us covenant love \u2014 faithful, kind, enduring, even after failure. Amen.',
    reflection: 'Where might your marriage need covenant love \u2014 choosing faithfulness again \u2014 rather than a feeling to wait for?',
  },
  {
    id: 'marriage-bear-with-one-another', topicIds: ['marriage', 'forgiveness'], title: 'Bearing with one another', scriptureRef: 'Colossians 3:12-14',
    encouragement: "Paul's list \u2014 compassion, kindness, humility, gentleness, patience, bearing with one another, forgiving \u2014 reads like a description of daily marriage, not a one-time event. Love, he says, binds all of it together. These are practiced, not simply felt.",
    prayer: 'Lord, clothe us in compassion and patience with each other today, especially where it\u2019s hardest. Amen.',
    reflection: 'Which of these qualities \u2014 compassion, patience, forgiveness \u2014 does your marriage most need from you today?',
  },

  // Family
  {
    id: 'family-train-up-a-child', topicIds: ['family'], title: 'Train up a child', scriptureRef: 'Proverbs 22:6',
    encouragement: "This proverb is a promise with a long timeline: training a child in the way they should go bears fruit that may not be visible for years. If you are raising children and feel discouraged by slow progress, this verse speaks to a harvest further off than today.",
    prayer: 'Lord, give me patience for the long, slow work of raising my family well. Amen.',
    reflection: 'What is one small, consistent thing you are training into your family that might not show fruit for years?',
  },
  {
    id: 'family-honor-your-father-and-mother', topicIds: ['family'], title: 'Honor your father and mother', scriptureRef: 'Exodus 20:12',
    encouragement: "This is the only commandment in the list that comes with a promise attached: that it may go well with you. Honoring parents, even imperfect ones, is tied here to your own flourishing \u2014 not because they deserve it perfectly, but because honor shapes you.",
    prayer: 'Lord, help me find a way to honor my parents, even where it is complicated. Amen.',
    reflection: 'What would honoring your parents look like for you this week, even imperfectly?',
  },
  {
    id: 'family-as-for-me-and-my-house', topicIds: ['family', 'faith'], title: 'As for me and my house', scriptureRef: 'Joshua 24:15',
    context: 'Near the end of his life, Joshua challenges the people of Israel to choose whom they will serve, and declares his own household\u2019s choice regardless of what others decide.',
    encouragement: "Joshua did not wait for everyone else to decide first. He made a declaration for his own household, independent of the surrounding culture's choices. A family's direction can be set deliberately, not just drift along with whatever is around it.",
    prayer: 'Lord, let my household serve you, deliberately, whatever choices surround us. Amen.',
    reflection: 'What deliberate choice could you make for your household this week, rather than letting it drift?',
  },
  {
    id: 'family-fathers-and-children', topicIds: ['family'], title: 'Do not provoke your children', scriptureRef: 'Ephesians 6:1-4',
    encouragement: "Paul addresses children and fathers together \u2014 obedience is asked of children, but fathers are specifically warned not to provoke their children to anger, and instead to bring them up in the Lord's instruction. Family relationships here are mutual, not one-directional.",
    prayer: 'Lord, help me raise my children with instruction, not provocation. Amen.',
    reflection: 'Is there a pattern in how you relate to your children that provokes rather than nurtures?',
  },
  {
    id: 'family-built-on-the-rock', topicIds: ['family'], title: 'Built on the rock', scriptureRef: 'Matthew 7:24-27',
    context: 'Jesus compares those who hear and act on his words to a wise builder who builds on rock, able to withstand storms, versus one who builds on sand.',
    encouragement: "Every family faces storms \u2014 financial, relational, health-related. What determines whether the house stands is not the absence of storms, but what the foundation is built on. A family built on actually living out Jesus' words has something sturdier underneath it.",
    prayer: 'Lord, let our family be built on you, able to stand whatever storm comes. Amen.',
    reflection: 'What is your family currently built on, and is it sturdy enough for the storms ahead?',
  },

  // Friendship
  {
    id: 'friendship-loves-at-all-times', topicIds: ['friendship'], title: 'A friend loves at all times', scriptureRef: 'Proverbs 17:17',
    encouragement: "This proverb defines friendship by its consistency \u2014 at all times, not just the convenient ones. If you have a friend like this, or are trying to be one, this is the measure: love that does not disappear when things get hard.",
    prayer: 'Lord, help me be a friend who loves at all times, not just when it\u2019s easy. Amen.',
    reflection: 'Who in your life needs you to love them "at all times" right now, even in a hard season?',
  },
  {
    id: 'friendship-iron-sharpens-iron', topicIds: ['friendship'], title: 'Iron sharpens iron', scriptureRef: 'Proverbs 27:17',
    encouragement: "This proverb describes a friendship that makes you sharper \u2014 which usually involves some friction, honest challenge, not just agreement and comfort. A good friend is not only someone who comforts you, but someone who helps you grow.",
    prayer: 'Lord, give me friends who sharpen me, and help me be that kind of friend too. Amen.',
    reflection: 'Who sharpens you, in the good, sometimes uncomfortable sense of that word?',
  },
  {
    id: 'friendship-david-and-jonathan', topicIds: ['friendship'], title: 'A soul bound to another', scriptureRef: '1 Samuel 18:1-4',
    context: "Jonathan, a king's son, formed a covenant friendship with David even though David stood to take the throne Jonathan might have inherited, loving him as his own soul.",
    encouragement: "Jonathan's friendship with David cost him something real \u2014 position, inheritance, his father's approval \u2014 and he gave it anyway, out of genuine love for his friend. Real friendship sometimes asks for sacrifice, not just enjoyment.",
    prayer: 'Lord, give me the kind of friendship Jonathan showed David \u2014 loyal, even at a cost. Amen.',
    reflection: 'Is there a friendship that might ask something real of you right now, the way Jonathan\u2019s did?',
  },
  {
    id: 'friendship-greater-love-has-no-one', topicIds: ['friendship', 'love'], title: 'Greater love has no one', scriptureRef: 'John 15:12-13',
    encouragement: "Jesus defines the greatest kind of love as laying down one's life for one's friends \u2014 and then calls his disciples friends, not just followers. The highest relationship he offers is friendship, and he describes the lengths that real friendship can go to.",
    prayer: 'Jesus, thank you for calling me a friend. Teach me to love my friends with that kind of depth. Amen.',
    reflection: 'What would it look like to love a friend with real sacrifice this week, not just convenience?',
  },
  {
    id: 'friendship-sitting-with-you-in-silence', topicIds: ['friendship', 'grief'], title: 'Sitting with him in silence', scriptureRef: 'Job 2:11-13',
    context: "Job's three friends, hearing of his suffering, came to sit with him, and for seven days said nothing at all, because they saw how great his suffering was.",
    encouragement: "Before Job's friends later said the wrong things, they first did something right: they simply sat with him in silence for a week, without trying to fix or explain anything. Sometimes the most faithful friendship is presence without words.",
    prayer: 'Lord, teach me to sit with a friend in their pain without rushing to fix or explain it. Amen.',
    reflection: 'Who needs you to simply sit with them right now, without trying to fix anything?',
  },

  // Forgiveness
  {
    id: 'forgiveness-forgive-as-the-lord-forgave-you', topicIds: ['forgiveness'], title: 'Forgive as you were forgiven', scriptureRef: 'Colossians 3:13',
    encouragement: "Paul grounds the instruction to forgive in something already received: as the Lord forgave you, so you also must forgive. The measure is not how much the other person deserves it, but how much you yourself have already been forgiven.",
    prayer: 'Lord, help me forgive the way you forgave me \u2014 fully, even when it\u2019s not deserved. Amen.',
    reflection: 'How does remembering your own forgiveness change how you see the person you need to forgive?',
  },
  {
    id: 'forgiveness-seventy-times-seven', topicIds: ['forgiveness'], title: 'Seventy times seven', scriptureRef: 'Matthew 18:21-22',
    context: 'Peter asks Jesus how many times he must forgive someone, offering seven as a generous number, and Jesus answers with a number meant to be uncountable.',
    encouragement: "Peter thought seven was generous. Jesus' answer was never meant to be a literal count to track \u2014 it was a way of saying forgiveness does not run out at a set limit. If you are tired of forgiving the same thing again, this is not a sign you are failing.",
    prayer: 'Lord, help me keep forgiving, even when I\u2019ve lost count. Amen.',
    reflection: 'Is there someone you have forgiven before but need to forgive again today?',
  },
  {
    id: 'forgiveness-if-we-confess', topicIds: ['forgiveness', 'repentance'], title: 'Faithful and just to forgive', scriptureRef: '1 John 1:9',
    encouragement: "This verse pairs confession with a promise: God is faithful and just to forgive, and to cleanse from all unrighteousness. Not some. All. Receiving forgiveness for yourself can be as hard as extending it to others \u2014 both are offered here.",
    prayer: 'Lord, I confess what is weighing on me. Thank you for your faithful, complete forgiveness. Amen.',
    reflection: 'Is there something you have not let yourself fully receive forgiveness for?',
  },
  {
    id: 'forgiveness-father-forgive-them', topicIds: ['forgiveness'], title: 'Father, forgive them', scriptureRef: 'Luke 23:34',
    context: 'From the cross, in the middle of his own unjust suffering, Jesus prays forgiveness over those responsible for it, saying they do not know what they are doing.',
    encouragement: "Jesus prayed this forgiveness while still on the cross, before any apology was offered to him. Forgiveness modeled this way is not a reward for the other person's remorse \u2014 it can be offered even before, or instead of, an apology ever coming.",
    prayer: 'Jesus, like you on the cross, help me forgive even before an apology comes. Amen.',
    reflection: 'Is there a forgiveness you have been withholding until an apology arrives?',
  },
  {
    id: 'forgiveness-as-far-as-east-from-west', topicIds: ['forgiveness'], title: 'As far as east is from west', scriptureRef: 'Psalm 103:11-12',
    encouragement: "This image is deliberately chosen: east and west never meet, no matter how far you travel in either direction, unlike north and south which eventually reach a pole. Your forgiven sin is described as removed that completely \u2014 not just far away, but unreachable.",
    prayer: 'Lord, thank you for removing my sin as far as east is from west. Help me stop reaching to find it again. Amen.',
    reflection: 'Is there a past failure you keep reaching back for, that God has already removed that completely?',
  },

  // Love
  {
    id: 'love-beyond-your-circumstances', topicIds: ['love'], title: 'Loved beyond your circumstances', scriptureRef: 'Romans 8:38-39',
    encouragement: "Paul lists an almost exhaustive set of threats \u2014 death, life, angels, powers, height, depth, anything else in creation \u2014 and says none of it can separate you from God's love. The list is specific on purpose: whatever circumstance currently has you doubting you're loved, it was already named and already ruled out.",
    prayer: 'Lord, thank you that nothing in my circumstances, however hard, can separate me from your love. Help me believe that today. Amen.',
    reflection: 'Which circumstance on your mind right now feels like it might be the exception to this promise?',
  },
  {
    id: 'love-god-so-loved-the-world', topicIds: ['love'], title: 'God so loved the world', scriptureRef: 'John 3:16',
    encouragement: "This verse is often heard so often it can lose its weight, but it names something enormous: a love extended to 'the world,' not a love earned by a select few. Whatever has made you feel outside the reach of love, this verse was written with no exceptions clause.",
    prayer: 'Lord, thank you that your love reaches the whole world, including me, with no exceptions. Amen.',
    reflection: 'Is there a part of you that secretly feels excluded from "the world" God loves this much?',
  },
  {
    id: 'love-while-we-were-still-sinners', topicIds: ['love'], title: 'While we were still sinners', scriptureRef: 'Romans 5:8',
    encouragement: "Paul is specific about the timing: Christ died for us while we were still sinners, not after we cleaned up first. Love that waits for you to deserve it is not the love described here. This love moved first, toward you exactly as you were.",
    prayer: 'Lord, thank you for loving me before I had anything to offer in return. Amen.',
    reflection: 'Are you waiting to feel "worthy" of love before you receive it, when it was already given before that?',
  },
  {
    id: 'love-this-is-love', topicIds: ['love'], title: 'Not that we loved God', scriptureRef: '1 John 4:9-10',
    encouragement: "John is careful to reverse the usual direction: this is love, not that we loved God, but that he loved us first and sent his Son. If your love for God ever feels thin or inconsistent, remember the relationship did not start with your love for him.",
    prayer: 'Lord, thank you that this relationship started with your love for me, not mine for you. Amen.',
    reflection: 'Where do you feel pressure to love God "enough," when the relationship actually started with his love for you?',
  },
  {
    id: 'love-the-greatest-of-these', topicIds: ['love', 'faith'], title: 'The greatest of these', scriptureRef: '1 Corinthians 13:13',
    encouragement: "Paul names three things that remain \u2014 faith, hope and love \u2014 and then ranks them, naming love as the greatest. Not because faith and hope don't matter, but because love is the one that will outlast every circumstance faith and hope were built to navigate.",
    prayer: 'Lord, grow love in me above everything else, the thing that outlasts all the rest. Amen.',
    reflection: 'Where in your life has love quietly taken a back seat to faith or hope alone?',
  },

  // Compassion
  {
    id: 'compassion-good-samaritan', topicIds: ['compassion'], title: 'The good Samaritan', scriptureRef: 'Luke 10:30-37',
    context: 'Jesus tells a story of a man left beaten on the road, passed by a priest and a Levite, before being helped by a Samaritan \u2014 someone from a group Jesus\u2019 Jewish listeners typically despised.',
    encouragement: "Jesus deliberately made the hero of this story someone his audience would not expect to show compassion. Compassion in this parable crosses social lines that usually keep people apart \u2014 it is not reserved only for people like us.",
    prayer: 'Lord, give me compassion that crosses the lines I usually keep, like the Samaritan showed. Amen.',
    reflection: 'Is there someone outside your usual circle who needs your compassion this week?',
  },
  {
    id: 'compassion-be-kind-and-tenderhearted', topicIds: ['compassion'], title: 'Kind and tenderhearted', scriptureRef: 'Ephesians 4:32',
    encouragement: "This verse pairs kindness and tenderheartedness with forgiveness \u2014 as if compassion and forgiveness are close cousins, both rooted in how God has treated us. Tenderheartedness is not weakness; it is a deliberate posture toward people, chosen on purpose.",
    prayer: 'Lord, make me kind and tenderhearted today, as you have been toward me. Amen.',
    reflection: 'Who could use your tenderheartedness today, rather than your judgment?',
  },
  {
    id: 'compassion-jesus-had-compassion', topicIds: ['compassion'], title: 'He had compassion on them', scriptureRef: 'Matthew 9:36',
    context: "Seeing crowds who were 'harassed and helpless, like sheep without a shepherd,' Jesus responded not with frustration but with compassion.",
    encouragement: "Jesus' compassion was triggered by seeing people's actual condition, not their likability or their claim on his time. Compassion grows when you really see people \u2014 their weariness, their lack of direction \u2014 rather than just their behavior.",
    prayer: 'Lord, help me truly see people today, the way you saw the crowds, with compassion instead of frustration. Amen.',
    reflection: 'Who have you judged lately that you might need to truly "see" instead, the way Jesus saw the crowds?',
  },
  {
    id: 'compassion-clothe-yourselves', topicIds: ['compassion'], title: 'Clothe yourselves with compassion', scriptureRef: 'Colossians 3:12',
    encouragement: "Paul describes compassion as clothing to be put on deliberately each day, alongside kindness and humility \u2014 not a feeling that either shows up or doesn't, but a garment chosen on purpose, repeatedly.",
    prayer: 'Lord, help me put on compassion today, deliberately, not waiting for the feeling to arrive first. Amen.',
    reflection: 'What would it look like to "put on" compassion today as a deliberate choice, not a mood?',
  },
  {
    id: 'compassion-weep-with-those-who-weep', topicIds: ['compassion', 'grief'], title: 'Weep with those who weep', scriptureRef: 'Romans 12:15',
    encouragement: "Paul's instruction is simple and specific: rejoice with those who rejoice, weep with those who weep. Compassion here does not require fixing anything \u2014 it requires entering someone else's emotion alongside them, matching it rather than correcting it.",
    prayer: 'Lord, help me enter someone else\u2019s sorrow or joy today, rather than trying to manage it from a distance. Amen.',
    reflection: 'Who is weeping or rejoicing near you right now that you could join, rather than observe from a distance?',
  },

  // ───────────────────────── Spiritual growth ─────────────────────────
  // Faith
  {
    id: 'faith-confidence-in-what-is-hoped-for', topicIds: ['faith'], title: 'The assurance of things hoped for', scriptureRef: 'Hebrews 11:1',
    encouragement: "This definition of faith names two things most people assume are opposites: assurance, and things not yet seen. Faith is not the absence of uncertainty \u2014 it is confidence that holds steady before the evidence fully arrives.",
    prayer: 'Lord, grow my faith \u2014 confidence in what I hope for, even before I see it. Amen.',
    reflection: 'What are you hoping for that requires this kind of confidence before it is seen?',
  },
  {
    id: 'faith-help-my-unbelief', topicIds: ['faith', 'doubt'], title: 'I believe; help my unbelief', scriptureRef: 'Mark 9:23-24',
    context: "A father, desperate for his son to be healed, cries out this honest, contradictory prayer to Jesus \u2014 claiming belief and admitting unbelief in the very same breath.",
    encouragement: "This father did not wait until his faith was pure and doubt-free to bring his request to Jesus. He brought both at once: belief and unbelief, together, honestly. Jesus did not turn him away for the mixture.",
    prayer: 'Lord, I believe; help my unbelief. I bring you both at once, honestly. Amen.',
    reflection: 'What mixture of belief and doubt could you bring honestly to God today, instead of waiting for certainty?',
  },
  {
    id: 'faith-by-grace-through-faith', topicIds: ['faith'], title: 'By grace, through faith', scriptureRef: 'Ephesians 2:8-9',
    encouragement: "Paul is careful here: saved by grace, through faith, and even that is a gift, not something to boast about having produced yourself. Faith is less like a muscle you build through sheer effort and more like a hand open to receive something already offered.",
    prayer: 'Lord, thank you that even my faith is a gift from you, not something I have to manufacture alone. Amen.',
    reflection: 'Where are you striving to "produce" faith, when it might be better received as a gift?',
  },
  {
    id: 'faith-the-righteous-live-by-faith', topicIds: ['faith'], title: 'The righteous shall live by faith', scriptureRef: 'Romans 1:17',
    encouragement: "This phrase, quoted from an ancient prophet, became one of the central lines of the New Testament: life with God is sustained by faith, continually, not secured once and then run on autopilot. It describes an ongoing way of living, not a single decision in the past.",
    prayer: 'Lord, let me live by faith today, not just rely on a decision made long ago. Amen.',
    reflection: 'What would it look like to actively "live by faith" today, rather than coast on a past decision?',
  },
  {
    id: 'faith-though-you-have-not-seen', topicIds: ['faith', 'love'], title: 'Though you have not seen him', scriptureRef: '1 Peter 1:8-9',
    encouragement: "Peter writes to people who love and believe in someone they have never physically seen, describing their joy as inexpressible and glorious. Faith in someone unseen is not described as a lesser kind of relationship \u2014 it still produces real joy.",
    prayer: 'Lord, though I have not seen you, I love you. Let that produce real, inexpressible joy in me. Amen.',
    reflection: 'What would help you experience more of that "inexpressible joy" in a relationship with someone unseen?',
  },

  // Doubt
  {
    id: 'doubt-thomas-believed', topicIds: ['doubt'], title: 'My Lord and my God', scriptureRef: 'John 20:24-29',
    context: "Thomas, absent when the other disciples first saw the risen Jesus, refused to believe until he could see and touch the wounds himself \u2014 and Jesus later appeared specifically to meet that need.",
    encouragement: "Jesus did not rebuke Thomas by refusing to appear to him. He came back specifically to meet Thomas's doubt where it was, offering exactly the evidence Thomas had said he needed. Doubt honestly stated is not automatically faithlessness.",
    prayer: 'Lord, meet my doubt the way you met Thomas\u2019s \u2014 specifically, patiently, where I actually am. Amen.',
    reflection: 'What specific evidence or experience would help your doubt right now, the way Thomas needed to see and touch?',
  },
  {
    id: 'doubt-ask-in-faith-without-doubting', topicIds: ['doubt'], title: 'Ask without doubting', scriptureRef: 'James 1:5-8',
    encouragement: "James warns against a double-minded, unstable kind of asking \u2014 but it is worth noticing this instruction follows directly after an invitation to ask God for wisdom when you lack it. The remedy for doubt is not avoiding God, it is bringing the doubt itself to him.",
    prayer: 'Lord, I bring my doubt to you directly, asking for the wisdom and steadiness I lack. Amen.',
    reflection: 'What would it look like to bring your doubt directly to God, instead of avoiding him with it?',
  },
  {
    id: 'doubt-why-are-you-in-despair', topicIds: ['doubt', 'sadness'], title: 'Hope in God', scriptureRef: 'Psalm 42:5',
    encouragement: "The psalmist asks his own soul a direct question \u2014 why are you in despair? \u2014 and then answers himself with an instruction: hope in God. Talking honestly to your own soul, rather than just being swept along by it, is modeled here as a spiritual practice.",
    prayer: 'Lord, like the psalmist, I speak to my own soul today: hope in God. Amen.',
    reflection: 'What would you say if you asked your own soul, honestly, why it is in despair right now?',
  },
  {
    id: 'doubt-elijah-in-the-cave', topicIds: ['doubt', 'strength'], title: 'A still, small voice', scriptureRef: '1 Kings 19:9-13',
    context: 'After a dramatic victory, the prophet Elijah collapses into exhaustion and despair, fleeing to a cave, convinced he is the only faithful person left \u2014 and God meets him there not in wind, earthquake or fire, but in a gentle whisper.',
    encouragement: "Elijah's doubt and despair came right after one of his greatest spiritual victories, which is a reminder that doubt is not reserved for the spiritually weak. God did not rebuke him in the cave \u2014 he came gently, in a quiet voice, not a dramatic display.",
    prayer: 'Lord, speak to my doubt gently, in the quiet, the way you spoke to Elijah. Amen.',
    reflection: 'Where might God be speaking to you quietly, that you\u2019ve been expecting a louder sign instead?',
  },
  {
    id: 'doubt-are-you-the-one-who-is-to-come', topicIds: ['doubt'], title: "Are you the one?", scriptureRef: 'Matthew 11:2-6',
    context: 'John the Baptist, imprisoned and facing death, sends his own disciples to ask Jesus directly whether he really is the Messiah \u2014 a startling question from the very man who had earlier announced Jesus\u2019 arrival.',
    encouragement: "If John the Baptist \u2014 who had baptized Jesus and announced him publicly \u2014 could ask this question from prison, doubt does not disqualify you from having once had real, genuine faith. Jesus answered John's doubt with evidence, not condemnation.",
    prayer: 'Lord, like John, I bring my honest questions to you, trusting you will answer gently. Amen.',
    reflection: 'What honest question about Jesus have you been afraid to actually ask?',
  },

  // Prayer
  {
    id: 'prayer-the-lords-prayer', topicIds: ['prayer'], title: 'Our Father', scriptureRef: 'Matthew 6:9-13',
    context: "When the disciples asked Jesus to teach them to pray, he gave them this model \u2014 short, simple, covering worship, provision, forgiveness and protection.",
    encouragement: "Jesus' model prayer is notably brief and ordinary: daily bread, forgiveness, deliverance from temptation. Prayer does not need elaborate language to be real \u2014 this is the pattern Jesus himself gave when asked directly how to pray.",
    prayer: 'Our Father in heaven, hallowed be your name. Give us today our daily bread, and forgive us our debts. Amen.',
    reflection: 'Which line of the Lord\u2019s Prayer do you most need to pray slowly today?',
  },
  {
    id: 'prayer-ask-seek-knock', topicIds: ['prayer'], title: 'Ask, seek, knock', scriptureRef: 'Matthew 7:7-8',
    encouragement: "Jesus uses three active verbs \u2014 ask, seek, knock \u2014 each paired with a promise of response: receiving, finding, an open door. Prayer here is pictured as persistent engagement, not a single request made once and abandoned.",
    prayer: 'Lord, I ask, I seek, I knock today, trusting you to respond. Amen.',
    reflection: 'What have you stopped asking for that this passage might invite you to ask again?',
  },
  {
    id: 'prayer-pray-without-ceasing', topicIds: ['prayer'], title: 'Pray without ceasing', scriptureRef: '1 Thessalonians 5:16-18',
    encouragement: "Paul links three instructions together \u2014 rejoice always, pray without ceasing, give thanks in all circumstances \u2014 as if they reinforce each other. Prayer without ceasing is less about nonstop words and more about a continual orientation toward God through the day.",
    prayer: 'Lord, let my whole day be oriented toward you, not just a single moment of prayer. Amen.',
    reflection: 'What would it look like to carry a posture of prayer through your whole day, not just a set time?',
  },
  {
    id: 'prayer-the-effective-prayer-of-a-righteous-person', topicIds: ['prayer'], title: 'Powerful and effective', scriptureRef: 'James 5:16',
    encouragement: "James ties this promise about prayer directly to confessing sins to one another first \u2014 prayer here is not pictured as a solitary, private act only, but something strengthened by honesty within community.",
    prayer: 'Lord, give me the humility to be honest with someone before I pray, not just with you alone. Amen.',
    reflection: 'Is there something you need to confess to someone else before your prayer life can be fully honest?',
  },
  {
    id: 'prayer-the-spirit-intercedes', topicIds: ['prayer'], title: 'The Spirit intercedes', scriptureRef: 'Romans 8:26',
    encouragement: "Paul describes a specific weakness: we do not know what to pray for as we ought. The promise is not that you must figure out the right words \u2014 the Spirit intercedes with groanings too deep for words, on your behalf, when you cannot find the language yourself.",
    prayer: 'Spirit, pray through me today, especially where I don\u2019t have the words. Amen.',
    reflection: 'Where do you not have the words to pray right now, and can you rest in the Spirit praying anyway?',
  },

  // Trust
  {
    id: 'trust-those-who-know-your-name', topicIds: ['trust'], title: 'Those who know your name', scriptureRef: 'Psalm 9:10',
    encouragement: "This verse ties trust directly to knowledge \u2014 those who know God's name put their trust in him, because he has not forsaken those who seek him. Trust grows less from willing yourself to feel confident and more from actually knowing who God has shown himself to be.",
    prayer: 'Lord, as I come to know you more, let my trust in you grow with it. Amen.',
    reflection: 'What is one way God has shown himself faithful to you before, that could deepen your trust now?',
  },
  {
    id: 'trust-blessed-is-the-one-who-trusts', topicIds: ['trust'], title: 'Like a tree by the water', scriptureRef: 'Jeremiah 17:7-8',
    encouragement: "This passage contrasts trust in people with trust in God, using the image of a tree planted by water, with roots reaching the stream, unafraid even when heat comes, still bearing fruit. Trust in God is pictured as a source of resilience in drought, not immunity from it.",
    prayer: 'Lord, root me by your water, so that even in heat and drought, I keep bearing fruit. Amen.',
    reflection: 'Where do you feel a "drought" right now, and is your trust rooted deep enough to keep bearing fruit?',
  },
  {
    id: 'trust-though-he-slay-me', topicIds: ['trust'], title: 'Though he slay me', scriptureRef: 'Job 13:15',
    context: "In the middle of unexplained suffering, having lost almost everything, Job declares this startling statement of trust \u2014 choosing to hope in God even in the worst-case scenario he can imagine.",
    encouragement: "Job's trust was not built on things going well \u2014 it was declared in the middle of his worst possible outcome. This is trust that does not depend on a good ending being guaranteed first. It is a harder, deeper kind of trust than most of us are asked to practice.",
    prayer: 'Lord, like Job, I choose to trust you even in the outcome I most fear. Amen.',
    reflection: 'What is the "worst case" you are afraid of, and could you trust God even there, like Job did?',
  },
  {
    id: 'trust-i-will-trust-and-not-be-afraid', topicIds: ['trust', 'fear'], title: 'I will trust and not be afraid', scriptureRef: 'Isaiah 12:2',
    encouragement: "This verse links trust and fear as opposites pulling in the same moment \u2014 and names a choice: I will trust, and will not be afraid. Trust is framed here as an active decision made in real time, not a feeling that simply arrives on its own.",
    prayer: 'Lord, I choose, right now, to trust and not be afraid. Amen.',
    reflection: 'What would it look like to actively choose trust today, rather than wait for fear to pass first?',
  },
  {
    id: 'trust-commit-your-way-to-the-lord', topicIds: ['trust'], title: 'Commit your way', scriptureRef: 'Psalm 37:3-5',
    encouragement: "This psalm gives a sequence: trust, do good, delight in the Lord, commit your way to him \u2014 and then promises he will act. Trust here is paired with ordinary faithfulness, not a one-time leap followed by passivity.",
    prayer: 'Lord, I commit my way to you today, trusting you to act. Amen.',
    reflection: 'What "way" do you need to commit to the Lord today, rather than managing it entirely yourself?',
  },

  // Repentance
  {
    id: 'repentance-create-in-me-a-clean-heart', topicIds: ['repentance'], title: 'Create in me a clean heart', scriptureRef: 'Psalm 51:10-12',
    context: 'David writes this psalm after being confronted about a serious moral failure, asking God not just for forgiveness but for a genuinely renewed heart.',
    encouragement: "David does not ask only for the guilt to be removed \u2014 he asks for a new heart and a right spirit to be created in him. Repentance here is not just regret over the past; it is a request for real change going forward.",
    prayer: 'Lord, create in me a clean heart, and renew a right spirit within me. Amen.',
    reflection: 'Are you asking God only to remove guilt, or also to create real change going forward?',
  },
  {
    id: 'repentance-if-my-people-humble-themselves', topicIds: ['repentance'], title: 'If my people humble themselves', scriptureRef: '2 Chronicles 7:14',
    encouragement: "This promise is conditional on something specific: humbling, praying, seeking God's face, turning from wicked ways. Repentance here is not a vague feeling of sorrow \u2014 it is a concrete set of actions, with a promised response attached.",
    prayer: 'Lord, I humble myself, I seek your face, I turn from what needs to be turned from. Amen.',
    reflection: 'What specific action does your repentance today need, beyond just feeling sorry?',
  },
  {
    id: 'repentance-the-prodigal-son', topicIds: ['repentance', 'love'], title: 'While he was still far off', scriptureRef: 'Luke 15:18-24',
    context: 'A son who had squandered his inheritance decides to return home, rehearsing an apology, only to be run toward and embraced by his father before he can finish saying it.',
    encouragement: "The father in this story was watching, and ran to his son while he was still far off \u2014 before the apology was even finished. Returning to God after failure is met, in this picture, with running, not a lecture first.",
    prayer: 'Father, I am turning back toward you. Thank you for running toward me before I even arrive. Amen.',
    reflection: 'What would it feel like to be met with running and embrace, rather than a lecture, as you return?',
  },
  {
    id: 'repentance-godly-sorrow', topicIds: ['repentance'], title: 'Godly sorrow', scriptureRef: '2 Corinthians 7:10',
    encouragement: "Paul distinguishes two kinds of sorrow: one that leads to repentance and life, another that simply leads to death, likely meaning despair that goes nowhere. Sorrow over failure is not the goal \u2014 it is only useful when it actually moves you toward change.",
    prayer: 'Lord, let my sorrow over this failure lead somewhere \u2014 toward you, not toward despair. Amen.',
    reflection: 'Is your sorrow over a past failure moving you toward change, or just circling in despair?',
  },
  {
    id: 'repentance-times-of-refreshing', topicIds: ['repentance', 'spiritual-renewal'], title: 'Times of refreshing', scriptureRef: 'Acts 3:19',
    encouragement: "Repentance here is linked directly to refreshing, not just relief from guilt \u2014 a renewal that comes from the presence of the Lord. Turning back is not pictured as punishment avoided, but as something genuinely restorative.",
    prayer: 'Lord, let my turning back to you bring real refreshing, not just guilt relieved. Amen.',
    reflection: 'What would genuine "refreshing," not just relief, look like for you after this turning back?',
  },

  // Spiritual renewal
  {
    id: 'renewal-a-new-creation', topicIds: ['spiritual-renewal'], title: 'A new creation', scriptureRef: '2 Corinthians 5:17',
    encouragement: "Paul describes being in Christ as becoming an entirely new creation \u2014 old things passed away, new things come. Renewal here is not a slight improvement on the old self, but a genuinely new starting point.",
    prayer: 'Lord, thank you for making me new. Help me live out of that newness today, not the old patterns. Amen.',
    reflection: 'What "old thing" are you still living out of, that has actually already passed away?',
  },
  {
    id: 'renewal-be-transformed', topicIds: ['spiritual-renewal'], title: 'Transformed by renewing your mind', scriptureRef: 'Romans 12:2',
    encouragement: "Paul distinguishes being conformed to the world's pattern from being transformed by a renewed mind. Renewal is pictured here as an ongoing mental and spiritual process, not a one-time emotional experience that permanently fixes everything.",
    prayer: 'Lord, renew my mind today, so I am transformed, not just conformed to what\u2019s around me. Amen.',
    reflection: 'What pattern are you being conformed to, that renewal could actually transform instead?',
  },
  {
    id: 'renewal-a-new-heart', topicIds: ['spiritual-renewal'], title: 'A new heart and spirit', scriptureRef: 'Ezekiel 36:26',
    encouragement: "This promise describes an exchange: a heart of stone removed, a heart of flesh given instead. Spiritual renewal is pictured as something done to you, a gift given, more than an achievement you produce through sheer effort.",
    prayer: 'Lord, give me a heart of flesh where mine has grown hard. Amen.',
    reflection: 'Where has your heart grown hardest, that could use this exchange right now?',
  },
  {
    id: 'renewal-renewed-day-by-day', topicIds: ['spiritual-renewal'], title: 'Renewed day by day', scriptureRef: '2 Corinthians 4:16',
    encouragement: "Paul admits the outer self is wasting away while insisting the inner self is being renewed day by day \u2014 a daily process, not a single past event you are coasting on. Renewal is meant to happen repeatedly, not just once.",
    prayer: 'Lord, renew my inner self today, specifically, not just once long ago. Amen.',
    reflection: 'What would "renewal, today specifically" look like for you, rather than relying on a past experience?',
  },
  {
    id: 'renewal-washing-of-renewal', topicIds: ['spiritual-renewal'], title: 'The washing of renewal', scriptureRef: 'Titus 3:5',
    encouragement: "Paul credits renewal not to our own righteous deeds, but to God's mercy, through the washing of renewal and the Holy Spirit. Renewal is not something you earn through enough effort \u2014 it is given, repeatedly, by mercy.",
    prayer: 'Lord, renew me by your Spirit, not by my own effort to earn it. Amen.',
    reflection: 'Where are you trying to earn renewal through effort, rather than receiving it as mercy?',
  },

  // ───────────────────────── Everyday life ─────────────────────────
  // Work
  {
    id: 'work-whatever-you-do-work-heartily', topicIds: ['work'], title: 'Work heartily, as for the Lord', scriptureRef: 'Colossians 3:23-24',
    encouragement: "Paul reframes ordinary labor, even work for an imperfect employer, as service ultimately done for the Lord, not just people. This does not erase a hard workplace, but it changes who you are really working for underneath it.",
    prayer: 'Lord, help me see today\u2019s work as service to you, especially where my workplace is hard. Amen.',
    reflection: 'How would working "as for the Lord" change how you approach today\u2019s tasks?',
  },
  {
    id: 'work-commit-your-work-to-the-lord', topicIds: ['work'], title: 'Commit your work to the Lord', scriptureRef: 'Proverbs 16:3',
    encouragement: "This proverb promises that plans will be established when work is committed to the Lord first. It suggests a sequence: commit, then plan, rather than plan alone and hope God blesses it after the fact.",
    prayer: 'Lord, I commit today\u2019s work to you before I even begin planning it out. Amen.',
    reflection: 'What work could you commit to the Lord before you start planning it, rather than after?',
  },
  {
    id: 'work-enjoy-the-fruit-of-your-labor', topicIds: ['work', 'gratitude'], title: 'Enjoy good in your labor', scriptureRef: 'Ecclesiastes 2:24',
    encouragement: "After a long search for meaning through achievement, the Preacher lands on something surprisingly simple: there is nothing better than to eat, drink, and find enjoyment in your labor. Work does not need to produce something grand to be worth doing well.",
    prayer: 'Lord, help me find simple enjoyment in today\u2019s work, not just its outcome. Amen.',
    reflection: 'What is one simple enjoyment within today\u2019s work you could actually notice?',
  },
  {
    id: 'work-establish-the-work-of-our-hands', topicIds: ['work'], title: 'Establish the work of our hands', scriptureRef: 'Psalm 90:17',
    encouragement: "This prayer asks for something specific: not just favor in general, but that the work of our hands would actually be established \u2014 lasting, not wasted. It is a legitimate prayer to ask that your effort would actually count for something.",
    prayer: 'Lord, establish the work of my hands today. Let it not be wasted effort. Amen.',
    reflection: 'What work of your hands do you most want God to establish, rather than let go to waste?',
  },
  {
    id: 'work-your-labor-is-not-in-vain', topicIds: ['work', 'perseverance'], title: 'Not in vain', scriptureRef: '1 Corinthians 15:58',
    encouragement: "Paul's instruction follows a long discussion of resurrection hope: because of that hope, be steadfast, immovable, always abounding in the Lord's work, knowing your labor is not in vain. The ultimate meaning of your work is anchored outside of whether it's immediately rewarded.",
    prayer: 'Lord, thank you that my labor in you is never wasted, even when I can\u2019t see the result yet. Amen.',
    reflection: 'What work feels like it might be "in vain" right now, that you could re-anchor in a larger hope?',
  },

  // Finances
  {
    id: 'finances-my-god-shall-supply', topicIds: ['finances'], title: 'My God shall supply', scriptureRef: 'Philippians 4:19',
    context: 'Paul writes this to a church that had just generously supported him financially, promising that the same generous God who moved them to give would supply their needs too.',
    encouragement: "This promise was given in the context of generosity, not isolated anxiety about money \u2014 Paul had just received a gift from people who themselves were not wealthy. Provision and generosity seem to move together in this passage, not in opposite directions.",
    prayer: 'Lord, supply what I need according to your riches, and give me a generous heart even now. Amen.',
    reflection: 'Is there a way you could be generous even in the middle of your own financial concern?',
  },
  {
    id: 'finances-do-not-love-money', topicIds: ['finances'], title: 'Content with what you have', scriptureRef: 'Hebrews 13:5',
    encouragement: "This verse pairs a warning about loving money with a promise: God has said he will never leave you or forsake you. Contentment here is not rooted in having enough money, but in a presence that does not depend on your bank balance at all.",
    prayer: 'Lord, grow contentment in me that is rooted in your presence, not my bank balance. Amen.',
    reflection: 'Where is your contentment currently tied to money rather than to God\u2019s presence?',
  },
  {
    id: 'finances-honor-the-lord-with-your-wealth', topicIds: ['finances'], title: 'Honor the Lord with your wealth', scriptureRef: 'Proverbs 3:9-10',
    encouragement: "This proverb links honoring God with the firstfruits of income to barns being filled with plenty \u2014 not a guarantee of wealth for everyone, but a principle about priority: giving to God first, rather than only from whatever is left over.",
    prayer: 'Lord, help me honor you first with what I have, not just with the leftovers. Amen.',
    reflection: 'What would it look like to give to God first this month, rather than from whatever is left over?',
  },
  {
    id: 'finances-the-lord-is-my-shepherd-i-shall-not-want', topicIds: ['finances', 'trust'], title: 'I shall not want', scriptureRef: 'Psalm 23:1',
    encouragement: "This famous opening line names a shepherd's provision as sufficient \u2014 not that every desire is met, but that real need is covered. Financial anxiety often blurs the line between want and need; this verse anchors confidence in the second, under good care.",
    prayer: 'Shepherd, help me trust that you provide for what I truly need, even amid financial pressure. Amen.',
    reflection: 'Can you separate what you genuinely need right now from what you simply want?',
  },
  {
    id: 'finances-give-and-it-will-be-given', topicIds: ['finances', 'gratitude'], title: 'Give, and it will be given', scriptureRef: 'Luke 6:38',
    encouragement: "Jesus describes a generous measure coming back to generous givers \u2014 pressed down, shaken together, running over. This is not a formula to manipulate outcomes, but an invitation: scarcity thinking and generosity rarely grow in the same soil.",
    prayer: 'Lord, help me give generously even in financial uncertainty, trusting your measure in return. Amen.',
    reflection: 'Where might scarcity thinking be crowding out an opportunity to give generously?',
  },

  // Decisions
  {
    id: 'decisions-i-will-instruct-you', topicIds: ['decisions'], title: 'I will instruct you', scriptureRef: 'Psalm 32:8',
    encouragement: "This promise describes God's eye on you, specifically, as he instructs and teaches the way you should go. Decision-making does not have to feel like guessing in the dark \u2014 this is a promise of attentive, personal guidance.",
    prayer: 'Lord, instruct me in the way I should go with this decision, and keep your eye on me. Amen.',
    reflection: 'What decision do you most need God\u2019s specific instruction on right now?',
  },
  {
    id: 'decisions-let-your-yes-be-yes', topicIds: ['decisions'], title: 'Let your yes be yes', scriptureRef: 'Matthew 5:37',
    encouragement: "Jesus asks for simple, truthful speech \u2014 yes meaning yes, no meaning no, without elaborate oaths to back them up. Good decision-making often starts with this kind of honesty: saying clearly what you actually mean, rather than hedging.",
    prayer: 'Lord, help me be honest and clear in this decision, rather than hedging. Amen.',
    reflection: 'Where have you been hedging on a decision instead of letting your yes be yes?',
  },
  {
    id: 'decisions-let-the-peace-of-christ-rule', topicIds: ['decisions', 'peace'], title: 'Let peace rule', scriptureRef: 'Colossians 3:15',
    encouragement: "Paul describes the peace of Christ as something that can actually rule in decision-making, acting almost like an umpire calling the play. If a path forward brings genuine peace rather than persistent unease, that is worth weighing seriously.",
    prayer: 'Lord, let your peace rule as I weigh this decision, not just my own preference. Amen.',
    reflection: 'Which option in front of you actually carries the peace of Christ, rather than persistent unease?',
  },
  {
    id: 'decisions-the-counsel-of-many', topicIds: ['decisions', 'wisdom'], title: 'In the counsel of many', scriptureRef: 'Proverbs 15:22',
    encouragement: "This proverb contrasts plans that fail without counsel with plans that succeed with many advisers. Good decisions rarely come from isolation \u2014 this proverb treats seeking outside input as wisdom, not weakness.",
    prayer: 'Lord, give me the humility to seek counsel for this decision, rather than deciding entirely alone. Amen.',
    reflection: 'Whose counsel are you avoiding on this decision, and why?',
  },
  {
    id: 'decisions-a-mans-steps-are-from-the-lord', topicIds: ['decisions', 'uncertainty'], title: 'A man\u2019s steps are from the Lord', scriptureRef: 'Proverbs 20:24',
    encouragement: "This proverb admits a real limit: how can anyone fully understand their own way? Decisions do not always resolve into perfect clarity in advance. Trusting that your steps are ultimately held by the Lord can coexist with real uncertainty about the outcome.",
    prayer: 'Lord, I don\u2019t fully understand my own way. I trust my steps to you anyway. Amen.',
    reflection: 'What would it mean to decide and move forward, even without full understanding of the outcome?',
  },

  // Purpose
  {
    id: 'purpose-for-such-a-time-as-this', topicIds: ['purpose'], title: 'For such a time as this', scriptureRef: 'Esther 4:14',
    context: 'Esther, a Jewish queen in a foreign court, is challenged by her uncle Mordecai to consider that her unusual position might exist precisely for the crisis facing her people in that moment.',
    encouragement: "Esther's position \u2014 unusual, even uncomfortable, placing her between two worlds \u2014 turned out to be exactly positioned for the moment that needed her. Your own unusual circumstances might be less random than they feel.",
    prayer: 'Lord, show me if my current position exists for a purpose I haven\u2019t yet recognized. Amen.',
    reflection: 'What unusual part of your life or position might actually be "for such a time as this"?',
  },
  {
    id: 'purpose-days-ordained-for-you', topicIds: ['purpose'], title: 'Days ordained for me', scriptureRef: 'Psalm 139:16',
    encouragement: "The psalmist describes his days being written in God's book before any of them came to be. Purpose, in this view, is not something you must invent from nothing \u2014 it is something to discover, already woven into a life that was known in advance.",
    prayer: 'Lord, help me discover the purpose already woven into my days, rather than trying to invent one. Amen.',
    reflection: 'What pattern in your life might hint at a purpose already woven in, waiting to be noticed?',
  },
  {
    id: 'purpose-he-who-began-a-good-work', topicIds: ['purpose'], title: 'He will complete it', scriptureRef: 'Philippians 1:6',
    encouragement: "Paul expresses confidence not in the Philippians' own consistency, but in God's: the one who began a good work will carry it to completion. Purpose does not rest entirely on your own follow-through \u2014 it rests partly on God's commitment to finish what he starts.",
    prayer: 'Lord, thank you for committing to finish the work you began in me. I trust that today. Amen.',
    reflection: 'Where do you need to trust God\u2019s commitment to finish, rather than relying only on your own follow-through?',
  },
  {
    id: 'purpose-seek-first-the-kingdom', topicIds: ['purpose'], title: 'Seek first the kingdom', scriptureRef: 'Matthew 6:33',
    encouragement: "Jesus names a priority, not an exclusion: seek first the kingdom, and other things will be added. Purpose becomes clearer when it is anchored first in something larger than personal ambition, rather than ambition alone trying to find its own direction.",
    prayer: 'Lord, let me seek your kingdom first today, and trust the rest to follow in its place. Amen.',
    reflection: 'What would change in your priorities today if the kingdom genuinely came first?',
  },
  {
    id: 'purpose-walk-worthy-of-your-calling', topicIds: ['purpose'], title: 'Walk worthy of your calling', scriptureRef: 'Ephesians 4:1',
    encouragement: "Paul writes this from prison, urging believers to walk worthy of the calling they have received \u2014 purpose here is tied to a calling already given, not one still waiting to be found somewhere else.",
    prayer: 'Lord, help me walk worthy of the calling I already have, rather than searching for a different one. Amen.',
    reflection: 'What calling have you already received that you could walk more fully into today?',
  },

  // Temptation
  {
    id: 'temptation-no-temptation-has-overtaken-you', topicIds: ['temptation'], title: 'A way of escape', scriptureRef: '1 Corinthians 10:13',
    encouragement: "Paul promises two things together: temptation that is common, not unique to you in your weakness, and a way of escape that God provides so it can be endured. You are not uniquely susceptible, and you are not without a way out.",
    prayer: 'Lord, show me the way of escape you have promised in this temptation. Amen.',
    reflection: 'What is the specific "way of escape" available to you right now?',
  },
  {
    id: 'temptation-resist-the-devil', topicIds: ['temptation'], title: 'Resist, and he will flee', scriptureRef: 'James 4:7',
    encouragement: "James pairs two instructions: submit to God, then resist the devil, with a promise that he will flee. The order matters \u2014 resistance that isn't rooted in submission to God first tends to run on willpower alone, which eventually runs out.",
    prayer: 'Lord, I submit to you first, and ask for strength to resist what is tempting me. Amen.',
    reflection: 'Are you trying to resist temptation on willpower alone, without first submitting the struggle to God?',
  },
  {
    id: 'temptation-jesus-in-the-wilderness', topicIds: ['temptation'], title: 'Jesus was tempted too', scriptureRef: 'Matthew 4:1-11',
    context: 'Before beginning his public ministry, Jesus was led into the wilderness and tempted directly by the devil, hungry and alone after forty days of fasting, and responded each time with Scripture.',
    encouragement: "Jesus faced real temptation, at a moment of genuine physical weakness, and responded each time with Scripture rather than willpower alone. You are not failing simply by being tempted \u2014 even Jesus was. The question is what you reach for in response.",
    prayer: 'Jesus, you understand temptation firsthand. Help me reach for your word the way you did. Amen.',
    reflection: 'What Scripture could you reach for the next time this particular temptation comes?',
  },
  {
    id: 'temptation-watch-and-pray', topicIds: ['temptation', 'prayer'], title: 'Watch and pray', scriptureRef: 'Matthew 26:41',
    context: 'Jesus gives this instruction to his disciples in Gethsemane, the night before his arrest, after finding them asleep instead of praying with him.',
    encouragement: "Jesus names the real tension honestly: the spirit is willing, but the flesh is weak. The remedy he offers is not simply trying harder, but watching and praying \u2014 staying alert and asking for help before the moment of testing arrives.",
    prayer: 'Lord, help me watch and pray before temptation arrives, not just try to resist it in the moment. Amen.',
    reflection: 'What would "watching and praying" in advance look like for your most familiar temptation?',
  },
  {
    id: 'temptation-the-word-i-have-hidden', topicIds: ['temptation'], title: 'Hidden in my heart', scriptureRef: 'Psalm 119:11',
    encouragement: "The psalmist describes hiding God's word in his heart specifically so that he might not sin against God. Scripture memorized in advance, before the moment of temptation, functions differently than Scripture only looked up afterward.",
    prayer: 'Lord, help me hide your word in my heart now, before I need it in the moment of testing. Amen.',
    reflection: 'What verse could you intentionally memorize this week, ahead of the next temptation?',
  },

  // Rest
  {
    id: 'rest-come-to-me-all-who-labor', topicIds: ['rest'], title: 'Come to me, and I will give you rest', scriptureRef: 'Matthew 11:28-30',
    encouragement: "Jesus addresses this invitation to those who are weary and burdened, offering rest in exchange for his yoke, which he calls easy and light. Rest here is not the absence of all work, but a different kind of load, carried with him instead of alone.",
    prayer: 'Jesus, I come to you weary and burdened. Give me the rest you promised. Amen.',
    reflection: 'What burden are you carrying alone that Jesus is inviting you to carry with him instead?',
  },
  {
    id: 'rest-he-makes-me-lie-down', topicIds: ['rest'], title: 'He makes me lie down', scriptureRef: 'Psalm 23:1-3',
    encouragement: "This psalm pictures a shepherd who makes the sheep lie down in green pastures \u2014 as if rest sometimes has to be deliberately imposed, because sheep, like people, do not always choose rest on their own even when they need it.",
    prayer: 'Shepherd, make me lie down in rest today, even if I wouldn\u2019t have chosen to stop on my own. Amen.',
    reflection: 'Do you need to be "made" to rest today, rather than trusting yourself to choose it?',
  },
  {
    id: 'rest-a-sabbath-rest-remains', topicIds: ['rest'], title: 'A sabbath rest remains', scriptureRef: 'Hebrews 4:9-11',
    encouragement: "The writer describes a rest still available to God's people, tied to ceasing from your own labors the way God rested from his. Rest is framed here as an act of trust \u2014 believing the work does not depend entirely on your continuous effort.",
    prayer: 'Lord, help me actually cease today, trusting the work does not all depend on me. Amen.',
    reflection: 'What would it look like to genuinely cease from your labor today, even briefly, in trust?',
  },
  {
    id: 'rest-be-still-and-know', topicIds: ['rest', 'peace'], title: 'Be still, and know', scriptureRef: 'Psalm 46:10',
    encouragement: "This instruction is given in the middle of a psalm about nations in uproar and mountains shaking \u2014 stillness is not promised as the absence of chaos around you, but as a posture available even inside it.",
    prayer: 'Lord, help me be still today, even while things around me are in uproar. Amen.',
    reflection: 'What is the "uproar" around you right now that stillness could still exist inside of?',
  },
  {
    id: 'rest-in-quietness-and-trust', topicIds: ['rest', 'trust'], title: 'In quietness and trust', scriptureRef: 'Isaiah 30:15',
    context: "Isaiah tells Israel that their strength would be found in returning, rest, quietness and trust \u2014 and notes, almost sadly, that they were unwilling.",
    encouragement: "This verse names strength coming from quietness and trust, the opposite of frantic striving. It also names a real human tendency: being unwilling to actually rest, even when told that's where strength is found.",
    prayer: 'Lord, make me willing to rest in quietness and trust, even when striving feels more natural. Amen.',
    reflection: 'Where are you striving when quietness and trust might actually be the stronger path?',
  },

  // ───────────────────────── Encouragement ─────────────────────────
  // Hope
  {
    id: 'hope-there-is-room-for-hope', topicIds: ['hope'], title: 'There is room for hope', scriptureRef: 'Romans 12:12',
    encouragement: "Paul puts three things side by side without apology: rejoice in hope, be patient in tribulation, be constant in prayer. Hope is not pictured as something that waits for tribulation to end \u2014 it is held at the very same time as the hard thing, patiently, not instead of it.",
    prayer: 'Lord, grow hope in me right alongside whatever is hard right now, not only after it passes. Give me patience to hold both. Amen.',
    reflection: 'What would it look like to actually hold hope and your present difficulty together today, rather than waiting for one to end before the other begins?',
  },
  {
    id: 'hope-anchor-for-the-soul', topicIds: ['hope'], title: 'An anchor for the soul', scriptureRef: 'Hebrews 6:18-19',
    encouragement: "Hope here is pictured as an anchor \u2014 not something that stops the storm, but something that holds steady underneath it, firm and secure, reaching into what cannot be seen. An anchor does its work precisely when the water is rough.",
    prayer: 'Lord, be the anchor for my soul today, firm and secure beneath whatever storm I\u2019m in. Amen.',
    reflection: 'What would it feel like to let hope anchor you today, rather than trying to calm the storm yourself?',
  },
  {
    id: 'hope-the-god-of-hope-fill-you', topicIds: ['hope', 'joy'], title: 'The God of hope', scriptureRef: 'Romans 15:13',
    encouragement: "Paul prays that the God of hope would fill believers with joy and peace as they trust him, so that hope would overflow by the Holy Spirit's power. Hope here is not generated by willpower \u2014 it is something you are filled with, from outside yourself.",
    prayer: 'God of hope, fill me with joy and peace as I trust you, until hope overflows. Amen.',
    reflection: 'Where do you need to be filled with hope today, rather than trying to generate it alone?',
  },
  {
    id: 'hope-i-will-hope-continually', topicIds: ['hope'], title: 'I will hope continually', scriptureRef: 'Psalm 71:14',
    context: 'Written by someone older, looking back over a long life that included real trouble, still choosing an ongoing posture of hope rather than a one-time burst of optimism.',
    encouragement: "This is hope described as a continual practice across a whole lifetime, not a single feeling that either shows up or doesn't. Choosing hope again today, even after disappointment, is itself a form of faithfulness.",
    prayer: 'Lord, I choose to hope continually today, even after past disappointment. Amen.',
    reflection: 'What would it mean to choose hope again today, specifically because of, not despite, past disappointment?',
  },
  {
    id: 'hope-the-blessed-hope', topicIds: ['hope', 'faith'], title: 'Waiting for the blessed hope', scriptureRef: 'Titus 2:13',
    encouragement: "Paul describes believers as waiting for a 'blessed hope' \u2014 the return of Christ \u2014 which reframes present difficulty as temporary, set inside a much longer story that has a genuinely good ending still ahead.",
    prayer: 'Lord, help me hold today\u2019s difficulty loosely, in light of the blessed hope still ahead. Amen.',
    reflection: 'How does it change today\u2019s struggle to remember it sits inside a much longer story?',
  },

  // Peace
  {
    id: 'peace-a-moment-of-stillness', topicIds: ['peace'], title: 'A moment of stillness', scriptureRef: 'John 14:27',
    context: "Jesus says this to his disciples the same night he is betrayed and arrested \u2014 he gives them peace, and then immediately distinguishes it from any peace the world gives.",
    encouragement: "Jesus is careful to name the difference: \"not as the world gives.\" The peace he leaves is not the world's version \u2014 circumstances resolving, answers arriving \u2014 which is why he can hand it to frightened disciples the very night everything is about to fall apart.",
    prayer: 'Lord, give me your peace tonight, the kind that does not wait for circumstances to resolve first. Amen.',
    reflection: 'What would it mean for you to receive a peace that is genuinely not the world\u2019s kind \u2014 one that doesn\u2019t depend on your circumstances settling first?',
  },
  {
    id: 'peace-great-peace-have-those-who-love-your-law', topicIds: ['peace'], title: 'Great peace', scriptureRef: 'Psalm 119:165',
    encouragement: "This verse adds a specific promise: great peace for those who love God's instruction, and nothing to make them stumble. Peace here is connected to orienting your life around God's word, not just to circumstances settling down on their own.",
    prayer: 'Lord, grow in me a love for your word, and let great peace follow from it. Amen.',
    reflection: 'Where might a deeper love for God\u2019s word bring more peace into a specific area of your life?',
  },
  {
    id: 'peace-the-mind-set-on-the-spirit', topicIds: ['peace'], title: 'Life and peace', scriptureRef: 'Romans 8:6',
    encouragement: "Paul contrasts a mind set on the flesh, which leads to death, with a mind set on the Spirit, which leads to life and peace. Where your attention and focus actually rest, day to day, shapes whether peace or unrest tends to follow.",
    prayer: 'Spirit, set my mind on you today, so that life and peace can follow. Amen.',
    reflection: 'What has your mind been set on lately, and has it led toward peace or away from it?',
  },
  {
    id: 'peace-blessed-are-the-peacemakers', topicIds: ['peace'], title: 'Blessed are the peacemakers', scriptureRef: 'Matthew 5:9',
    encouragement: "Jesus calls peacemakers blessed, and names them children of God \u2014 not peace-lovers who avoid conflict, but active peacemakers who do something to bring it about. Peace is not always passive; sometimes it is work.",
    prayer: 'Lord, show me where I could actively make peace today, not just avoid conflict. Amen.',
    reflection: 'Is there a conflict where you could actively make peace, rather than simply avoiding it?',
  },
  {
    id: 'peace-let-not-your-heart-be-troubled', topicIds: ['peace'], title: 'Let not your heart be troubled', scriptureRef: 'John 14:1',
    context: "Jesus says this to his disciples just before his arrest and death, in the same conversation where he later promises them his own peace.",
    encouragement: "Jesus spoke this to disciples about to face the most troubling night of their lives \u2014 his own arrest and death. The instruction was not denial of what was coming, but an invitation to trust him specifically in the middle of real trouble.",
    prayer: 'Lord, keep my heart from being troubled today. I choose to trust you in the middle of this. Amen.',
    reflection: 'What is troubling your heart that you could consciously entrust to Jesus right now?',
  },

  // Strength
  {
    id: 'strength-for-today', topicIds: ['strength'], title: 'Strength for today', scriptureRef: 'Psalm 46:1',
    context: "This psalm was likely written during a time of real national upheaval, which is why its opening claim \u2014 refuge and strength, a very present help in trouble \u2014 carries weight rather than sounding like a slogan.",
    encouragement: "The psalm does not say God removes trouble \u2014 it says he is a help \"in trouble,\" present inside it, not just before or after. Strength here is described as something available right now, in the middle of whatever today actually holds, not a reward for getting through it first.",
    prayer: 'Lord, be my refuge and strength today, specifically in whatever trouble today actually holds. Amen.',
    reflection: 'What is the "trouble" you need God to be a very present help in today, rather than waiting for it to pass first?',
  },
  {
    id: 'strength-my-grace-is-sufficient', topicIds: ['strength'], title: 'Made perfect in weakness', scriptureRef: '2 Corinthians 12:9-10',
    context: 'Paul had asked three times for a persistent affliction to be removed, and was told instead that God\u2019s grace was sufficient, and his power is made perfect in weakness.',
    encouragement: "Paul's request for strength was answered with a different kind of strength: grace sufficient for the weakness itself, rather than the weakness being removed. Strength does not always look like the problem disappearing.",
    prayer: 'Lord, let your grace be sufficient for my weakness today, even if the weakness itself remains. Amen.',
    reflection: 'What weakness are you hoping will disappear, that God might instead be strengthening you through?',
  },
  {
    id: 'strength-the-joy-of-the-lord-is-your-strength', topicIds: ['strength', 'joy'], title: 'The joy of the Lord', scriptureRef: 'Nehemiah 8:10',
    context: "The people of Israel wept upon hearing God's law read aloud after a long exile, and the leaders told them not to grieve, but to celebrate, because the joy of the Lord was their strength.",
    encouragement: "This instruction came at an unexpected moment \u2014 the people were weeping, and were told to find strength not in grim determination, but in joy. Strength and joy are connected here in a way that might surprise you.",
    prayer: 'Lord, let your joy be my strength today, not just gritted-teeth determination. Amen.',
    reflection: 'Where might choosing joy, even in a hard moment, actually be a source of strength?',
  },
  {
    id: 'strength-the-lord-is-my-strength-and-shield', topicIds: ['strength', 'trust'], title: 'My strength and my shield', scriptureRef: 'Psalm 28:7',
    encouragement: "David names the Lord as both strength and shield \u2014 the first for what he must do, the second for what must be defended against. He adds that his heart trusts, and he is helped, and his heart exults, as a result. Trust and strength move together here.",
    prayer: 'Lord, be my strength for what\u2019s ahead and my shield for what I need defended against. Amen.',
    reflection: 'Do you need God more as strength for action today, or as a shield for protection?',
  },
  {
    id: 'strength-feet-like-deer-feet', topicIds: ['strength'], title: 'Feet like deer\u2019s feet', scriptureRef: 'Habakkuk 3:19',
    context: "Habakkuk writes this after a long wrestling with God over injustice and disaster, ending in a confident declaration of God as his strength.",
    encouragement: "This image pictures sure-footedness on difficult, high terrain \u2014 not avoiding the mountain, but being given the strength to walk it securely. Strength here is for navigating hard ground, not for the ground becoming easy.",
    prayer: 'Lord, make my feet sure on the difficult ground ahead of me today. Amen.',
    reflection: 'What "high, difficult ground" do you need sure footing for right now, rather than an easier path?',
  },

  // Gratitude
  {
    id: 'gratitude-give-thanks-in-all-circumstances', topicIds: ['gratitude'], title: 'In all circumstances', scriptureRef: '1 Thessalonians 5:18',
    encouragement: "Paul does not say give thanks for every circumstance \u2014 he says give thanks in every circumstance, a distinction worth noticing. Gratitude can exist alongside hard circumstances, not only after they end.",
    prayer: 'Lord, help me find something to thank you for, even inside this hard circumstance. Amen.',
    reflection: 'What could you thank God for in your circumstance, without pretending the circumstance itself is good?',
  },
  {
    id: 'gratitude-enter-his-gates-with-thanksgiving', topicIds: ['gratitude'], title: 'Enter his gates with thanksgiving', scriptureRef: 'Psalm 100:4',
    encouragement: "This psalm pictures thanksgiving as the way into God's presence \u2014 the posture you bring with you at the threshold, not just a response after being blessed. Gratitude can be a way of approaching God, not only a reaction to good news.",
    prayer: 'Lord, I enter your presence today with thanksgiving, as my way in, not just my response after. Amen.',
    reflection: 'What is one thing you could thank God for right now, as your way of entering his presence today?',
  },
  {
    id: 'gratitude-every-good-gift', topicIds: ['gratitude'], title: 'Every good gift', scriptureRef: 'James 1:17',
    encouragement: "James traces every good and perfect gift back to one unchanging source: the Father of lights, in whom there is no shifting shadow. Gratitude grows naturally when you notice where good things actually come from.",
    prayer: 'Lord, thank you for the good gifts in my life today. Help me trace them back to you. Amen.',
    reflection: 'What good gift in your life have you stopped tracing back to its source?',
  },
  {
    id: 'gratitude-his-steadfast-love-endures-forever', topicIds: ['gratitude'], title: 'His love endures forever', scriptureRef: 'Psalm 107:1',
    encouragement: "This verse pairs two simple instructions: give thanks, for he is good, for his steadfast love endures forever. It is a short, repeatable anchor \u2014 goodness and enduring love, worth returning to on an ordinary day as much as an extraordinary one.",
    prayer: 'Lord, thank you that your steadfast love endures forever, today and every day. Amen.',
    reflection: 'What would it look like to return to this simple truth \u2014 his love endures \u2014 repeatedly today?',
  },
  {
    id: 'gratitude-let-the-word-dwell-with-thanksgiving', topicIds: ['gratitude'], title: 'Singing with thankfulness', scriptureRef: 'Colossians 3:15-17',
    encouragement: "Paul connects thankfulness to nearly everything in this passage: being thankful, teaching with gratitude, doing all things in Jesus' name with thanks to God. Gratitude is pictured less as an occasional feeling and more as a thread running through ordinary life.",
    prayer: 'Lord, let thankfulness run through whatever I do today, not just the big moments. Amen.',
    reflection: 'What ordinary task today could you do with conscious thankfulness woven through it?',
  },

  // Joy
  {
    id: 'joy-fullness-of-joy-in-your-presence', topicIds: ['joy'], title: 'Fullness of joy', scriptureRef: 'Psalm 16:11',
    encouragement: "This verse locates joy specifically in God's presence, not in circumstances lining up first. If joy feels distant, this verse points toward where it is actually found: nearness to God, not a change in surroundings.",
    prayer: 'Lord, bring me into your presence today, where fullness of joy is found. Amen.',
    reflection: 'What would drawing nearer to God\u2019s presence, specifically, look like for you today?',
  },
  {
    id: 'joy-that-my-joy-may-be-in-you', topicIds: ['joy'], title: 'That your joy may be full', scriptureRef: 'John 15:11',
    context: 'Jesus says this to his disciples while teaching them about remaining connected to him, like a branch to a vine, just before his arrest.',
    encouragement: "Jesus speaks of his own joy being in his disciples, so that their joy might be made full \u2014 joy here is relational, something shared and made complete between persons, not manufactured alone.",
    prayer: 'Jesus, let your joy be in me today, made full through staying connected to you. Amen.',
    reflection: 'Where do you feel disconnected from Jesus in a way that might be dampening your joy?',
  },
  {
    id: 'joy-the-fruit-of-the-spirit', topicIds: ['joy'], title: 'The fruit of the Spirit', scriptureRef: 'Galatians 5:22-23',
    encouragement: "Joy is listed as fruit of the Spirit, alongside love, peace and patience \u2014 something that grows, over time, as a natural result of the Spirit's presence, rather than something manufactured through effort or circumstance alone.",
    prayer: 'Spirit, grow joy in me as your fruit, in your timing, not mine. Amen.',
    reflection: 'What would it mean to let joy grow as fruit, rather than forcing it as a feeling right now?',
  },
  {
    id: 'joy-sow-in-tears-reap-in-joy', topicIds: ['joy', 'sadness'], title: 'Those who sow in tears', scriptureRef: 'Psalm 126:5-6',
    encouragement: "This psalm pictures someone sowing seed while weeping, who later returns carrying sheaves with songs of joy. It does not deny the tears at sowing time \u2014 it promises they are not the end of the story, even if the harvest is not yet visible.",
    prayer: 'Lord, I am sowing in tears right now. I trust a harvest of joy is still coming. Amen.',
    reflection: 'What are you currently "sowing in tears" that you could trust toward a future harvest of joy?',
  },
  {
    id: 'joy-rejoice-in-the-lord-always', topicIds: ['joy'], title: 'Rejoice always', scriptureRef: 'Philippians 4:4',
    context: 'Paul writes this instruction to rejoice "always" from inside a prison cell, which gives the command unusual weight.',
    encouragement: "Paul wrote 'rejoice in the Lord always' from prison, which makes the instruction harder to dismiss as naive. The rejoicing is specifically 'in the Lord,' not in circumstances \u2014 a joy with a different, steadier anchor than how the day is going.",
    prayer: 'Lord, help me rejoice in you today, regardless of how today\u2019s circumstances are actually going. Amen.',
    reflection: 'What would it look like to rejoice "in the Lord" today, specifically apart from your circumstances?',
  },

  // Comfort
  {
    id: 'comfort-as-a-mother-comforts-her-child', topicIds: ['comfort'], title: 'As a mother comforts', scriptureRef: 'Isaiah 66:13',
    encouragement: "This image is tender and specific: as a mother comforts her child, so God will comfort you. It is not a distant, formal kind of care being promised, but something close, gentle and nurturing.",
    prayer: 'Lord, comfort me today the way a mother comforts her child \u2014 close, gentle, nurturing. Amen.',
    reflection: 'What would it feel like to receive comfort this tender and close from God today?',
  },
  {
    id: 'comfort-he-will-wipe-away-every-tear', topicIds: ['comfort', 'hope'], title: 'Every tear wiped away', scriptureRef: 'Revelation 21:4',
    encouragement: "This promise describes a future with no more death, mourning, crying or pain \u2014 the old order of things passed away entirely. It does not erase present sorrow, but it names a real ending point where sorrow itself runs out.",
    prayer: 'Lord, thank you that a day is coming when every tear is wiped away. Comfort me with that hope today. Amen.',
    reflection: 'How does it change today\u2019s sorrow to know it has a real, promised ending point?',
  },
  {
    id: 'comfort-you-are-with-me-your-rod-and-staff', topicIds: ['comfort'], title: 'You are with me', scriptureRef: 'Psalm 23:4',
    encouragement: "This verse names the valley of the shadow of death directly, without flinching, and still says: I will fear no evil, for you are with me. Comfort here comes from presence in the valley, not from being kept out of it entirely.",
    prayer: 'Lord, be with me in this valley. Let your presence be my comfort, even here. Amen.',
    reflection: 'What valley are you currently walking through that you need God\u2019s presence inside, not just rescue from?',
  },
  {
    id: 'comfort-the-comforter-will-be-with-you', topicIds: ['comfort', 'prayer'], title: 'Another Comforter', scriptureRef: 'John 14:16-18',
    context: 'Jesus promises his disciples that he will not leave them as orphans, but will send another Comforter \u2014 the Holy Spirit \u2014 to be with them.',
    encouragement: "Jesus specifically uses the word 'orphans' to describe what he will not leave his disciples as \u2014 he promises instead a Comforter who remains. Comfort is not a one-time event here; it is an ongoing presence promised to stay.",
    prayer: 'Spirit, be my Comforter today, the presence Jesus promised would not leave me alone. Amen.',
    reflection: 'Where do you feel most like an "orphan" right now, that this promised presence could meet?',
  },
  {
    id: 'comfort-the-everlasting-arms', topicIds: ['comfort', 'rest'], title: 'The everlasting arms', scriptureRef: 'Deuteronomy 33:27',
    encouragement: "This verse pictures God as a refuge, with everlasting arms underneath. It is a simple, physical image of support that does not grow tired or give way \u2014 arms that hold, specifically, for as long as they are needed.",
    prayer: 'Lord, let me rest in your everlasting arms today, trusting they will not grow tired of holding me. Amen.',
    reflection: 'What would it mean to actually rest your weight into God\u2019s "everlasting arms" today?',
  },
];


