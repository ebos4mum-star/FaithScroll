import type { AuthorizedVideo, LocationPack, MediaRef, Post } from '../types';
import { parseMediaUrl } from '../media/registry';
import { LOCATIONS } from './locations';

/**
 * Development-only location videos (content strategy: real biblical places, official embeds only).
 * Every entry is UNREVIEWED: no `mediaReview`, no pack `review`, `devOnly: true`. They are never part of a published catalog.
 * Teaching text is original to FaithScroll and drafted with AI assistance; the videos' own content has not been watched or reviewed by a person.
 * Embeddability was checked through each platform's official oEmbed endpoint on CHECKED_ON. View counts are NOT stored or displayed.
 */
const CHECKED_ON = '2026-12-15';

type Pack = LocationPack & { country: string; interestingFacts: string[] };

interface Row {
  id: string; title: string; url: string; creator: string; profile: string; method: string; pack: Pack;
}

const OEMBED = {
  youtube: 'YouTube oEmbed (https://www.youtube.com/oembed) returned HTTP 200 with creator metadata',
  tiktok: 'TikTok oEmbed (https://www.tiktok.com/oembed) returned HTTP 200 with a player/v1 embed',
  facebook: 'Meta oEmbed Video (graph.facebook.com/v27.0/oembed_video) returned HTTP 200',
  instagram: 'Meta oEmbed (graph.facebook.com/v27.0/instagram_oembed) returned HTTP 200',
};

const base = { language: 'en', category: 'Places' } as const;

const gethsemane: Pack = {
  ...base, id: 'dev-gethsemane-olives', name: 'Garden of Gethsemane', country: 'Israel (East Jerusalem, at the foot of the Mount of Olives)', region: 'Jerusalem', modernSetting: 'Kidron Valley, East Jerusalem; Church of All Nations beside an olive grove',
  story: [
    'After the last supper, Jesus crossed the Kidron Valley with his disciples to a place called Gethsemane, a name that means olive press. It was night, the Passover moon was high, and the hillside was quiet. He asked Peter, James and John to stay close and keep watch, then walked a little way off and fell on his face in prayer.',
    'The Gospels do not soften what happened there. Jesus was deeply distressed, and he asked the Father whether the cup of suffering could pass from him, and yet he surrendered: not my will, but yours. When he returned, his friends were asleep. Soon torches appeared in the olive trees, and Judas arrived with a crowd to arrest him.',
    'Today a garden of very old olive trees stands beside the Church of All Nations. Each autumn the olives are harvested and pressed, a quiet reminder of the name of the place and of the pressure Jesus carried there.',
  ],
  heritage: [
    { basis: 'account', text: 'Matthew 26:36-46 and Mark 14:32-42 place Jesus in prayer at Gethsemane the night before his crucifixion; Luke 22:39-46 sets it on the Mount of Olives and John 18:1 calls it a garden across the Kidron Valley.' },
    { basis: 'account', text: 'The name Gethsemane is understood to mean "olive press", and olive groves fill the slope the Gospels describe.' },
    { basis: 'tradition', text: 'Christian tradition has honoured this slope at the foot of the Mount of Olives as the place of the prayer since at least the 4th century, and several churches stand nearby.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'A Byzantine church was built near here in the 4th century, a later Crusader church followed, and the present Church of All Nations dates from 1924.' },
    { basis: 'disputed', text: 'Some of the oldest olive trees in the garden are sometimes said to date to the time of Jesus; scientific dating suggests that some trunks are very old, but whether any lived in the 1st century is debated, since the Romans cut down trees around Jerusalem in AD 70.' },
    { basis: 'disputed', text: 'The exact spot of the prayer is uncertain: other nearby sites are also honoured by tradition, and scholars propose only that the olive-covered slope east of the city fits the Gospel descriptions.' },
  ],
  spiritual: 'Gethsemane shows that Jesus does not stand far from human anguish. He prayed honestly, asked for another way, and still trusted the Father. Prayer here is not polished speech but surrender, and God meets people at their lowest point.',
  application: ['Pray honestly tonight: tell God what you actually fear, then add "yet not my will, but yours".', 'Stay awake with someone who is suffering: presence matters more than words.', 'Name one cup you wish would pass and place it in God’s hands.'],
  topics: ['Prayer', 'Surrender', 'Suffering', 'Passion week'], characters: ['Jesus', 'Peter', 'James', 'John', 'Judas'], miracles: [], events: ['The prayer in Gethsemane', 'The arrest of Jesus'],
  prayerAnchors: ['olive press', 'not my will'],
  scripture: [
    { reference: 'Matthew 26:36-46', summary: 'Jesus prays in distress at Gethsemane while his disciples sleep.' },
    { reference: 'Luke 22:39-46', summary: 'On the Mount of Olives Jesus prays, and an angel strengthens him.' },
    { reference: 'John 18:1-11', summary: 'Across the Kidron Valley, in a garden, Jesus is arrested.' },
  ],
  prayer: 'Lord Jesus, in the garden of the olive press you carried a weight I cannot imagine, and you did not carry it alone, for the Father strengthened you. Teach me to pray as you did when my heart is heavy: honestly, and then with trust. When I am tempted to sleep through another person’s pain, wake me. Where I am pressed, let something good come out of me. Not my will, but yours be done in my life today. Amen.',
  reflection: 'What would it look like to pray today with the same honesty Jesus showed?', reflectionQuestions: ['What is the "cup" you most want to pass from you, and can you say "not my will, but yours" about it?', 'Who is awake with you in hard seasons, and who could you stay awake with?'],
  interestingFacts: ['Gethsemane means "olive press": the olives grown here are still harvested each autumn.', 'The Church of All Nations is also called the Basilica of the Agony and was built with money from twelve countries.', 'The Kidron Valley, between the Temple Mount and the Mount of Olives, is the same valley Jesus crossed that night (John 18:1).'],
};

const mountOfOlives: Pack = {
  ...base, id: 'dev-mount-of-olives', name: 'Mount of Olives', country: 'Israel (East Jerusalem)', region: 'Jerusalem', modernSetting: 'Ridge east of the Old City, overlooking the Temple Mount',
  story: [
    'Standing on the Mount of Olives, you look across the Kidron Valley at the walls and domes of Jerusalem. Jesus knew this view well. From a hillside near here, as he approached the city on a colt, the crowds spread their cloaks and branches on the road and cried out "Blessed is he who comes in the name of the Lord".',
    'It was also here that Jesus wept over Jerusalem, saying that the city did not recognise the time of its visit. On another day he sat on the mountain with his disciples and spoke to them about the end of the age and the call to stay watchful. Luke ends his Gospel and begins Acts with the risen Jesus blessing his followers and being taken up from near Bethany, with the promise that he would return.',
    'Pilgrims still walk down the slope, past the ancient Jewish cemetery and the little church called Dominus Flevit, toward the garden at the bottom. The mountain holds the arrival, the tears, the teaching and the farewell of the Gospel story in one view.',
  ],
  heritage: [
    { basis: 'account', text: 'Luke 19:28-44 describes Jesus approaching Jerusalem by the Mount of Olives and weeping over the city; Matthew 24:3 places the teaching about the end of the age on the mountain.' },
    { basis: 'account', text: 'Acts 1:9-12 describes the ascension and says the disciples returned to Jerusalem from "the mount called Olivet", a short Sabbath day’s walk away.' },
    { basis: 'tradition', text: 'Churches on the ridge honour specific spots: the Chapel of the Ascension, the Pater Noster church (the Lord’s Prayer) and Dominus Flevit (the weeping of Jesus).' },
    { basis: 'disputed', text: 'The Chapel of the Ascension displays a stone slab with an impression venerated by tradition as Jesus\u2019 footprint, left as he ascended. This is a devotional tradition, not a historical or archaeological finding: the stone\u2019s veneration is first attested centuries after the New Testament period, and Acts 1:9-12 itself records no footprint.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The Jewish cemetery on the western slope has been used for burial for roughly three thousand years and is still in use today.' },
    { basis: 'evidence', text: 'Zechariah 14:4 and Ezekiel 11:23 associate the mountain with the presence and return of God, which is part of why it became a central place of expectation.' },
    { basis: 'disputed', text: 'The exact locations of the ascension, the teaching on the end times and the weeping over the city are debated: churches honour particular spots, and scholars suggest that the Gospels name the mountain rather than a single place.' },
  ],
  spiritual: 'The Mount of Olives holds both joy and grief: the cheering crowds and the tears of Jesus. It teaches that God’s love for a city, and for each person, is real enough to weep and to promise return.',
  application: ['Watch with hope: pick one promise of Jesus and live today as if it is true.', 'Weep with those who weep: ask who around you is grieving over their own city, family or work.', 'Look at the view: set aside ten quiet minutes to see your life from a higher place.'],
  topics: ['Hope', 'Return of Christ', 'Compassion', 'Palm Sunday'], characters: ['Jesus', 'The disciples'], miracles: [], events: ['Triumphal entry', 'Teaching on the Mount of Olives', 'The ascension'],
  prayerAnchors: ['Mount of Olives', 'weep'],
  scripture: [
    { reference: 'Luke 19:28-44', summary: 'Jesus enters Jerusalem and weeps over the city.' },
    { reference: 'Matthew 24:3-14', summary: 'On the mountain Jesus teaches his disciples to stay watchful.' },
    { reference: 'Acts 1:6-12', summary: 'Jesus ascends from near the mountain with the promise of his return.' },
  ],
  prayer: 'Lord Jesus, from the Mount of Olives you looked at Jerusalem and wept, and you looked at your friends and promised not to leave them. Give me eyes to see people as you see them and a heart that can weep with the hurting. Keep me watchful and hopeful until the day you return. Meet me on my own hillside today, and let what I see from here make me braver and kinder. Amen.',
  reflection: 'Which promise of Jesus can you hold onto from the Mount of Olives?', reflectionQuestions: ['Where does your community need someone to weep with it?', 'What would living "watchfully but hopefully" change this week?'],
  interestingFacts: ['From the summit you can see the Temple Mount, the Kidron Valley and the Old City at once.', 'The name "Olivet" in Acts 1:12 simply means "olive grove".', 'Acts 1:12 says the mountain is a Sabbath day’s journey from Jerusalem, a short walk of about a kilometre.'],
};

const golgotha: Pack = {
  ...base, id: 'dev-golgotha-calvary', name: 'Golgotha (Calvary)', country: 'Israel (Old City of Jerusalem)', region: 'Jerusalem', modernSetting: 'Church of the Holy Sepulchre, Christian Quarter, Old City',
  story: [
    'The Gospels say that Jesus was led out to a place called Golgotha, "the place of the skull", where he was crucified between two criminals. Mark says it was nine in the morning when they crucified him. Luke records that he prayed for those who did it, and that one of the criminals asked to be remembered in his kingdom and was promised paradise.',
    'John adds that Jesus saw his mother and the disciple he loved at the foot of the cross and entrusted them to one another, and that he cried "It is finished". Joseph of Arimathea then asked for the body and laid it in a new tomb in a garden nearby.',
    'Today the traditional site lies inside the Church of the Holy Sepulchre. A rocky outcrop is preserved beneath an altar upstairs, and the tomb lies only a short walk away under the great rotunda. Pilgrims touch the stone, kneel and pray in the very place Christians have honoured for about sixteen hundred years.',
  ],
  heritage: [
    { basis: 'account', text: 'All four Gospels record the crucifixion at a place called Golgotha outside the city walls (Mark 15:22-41; John 19:17-20), and John 19:41-42 says there was a garden and a new tomb near the place.' },
    { basis: 'tradition', text: 'Christian tradition places Calvary and the empty tomb within the Church of the Holy Sepulchre, first honoured in the time of Constantine in the 4th century.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'First-century tombs of the kind described in the Gospels have been found inside the Church of the Holy Sepulchre, which shows that the area was used as a burial ground outside the city walls in the time of Jesus.' },
    { basis: 'evidence', text: 'Crucifixion was a Roman punishment, and the remains of a crucified man named Yehohanan, with a nail through his heel bone, were found in a Jerusalem tomb of the 1st century.' },
    { basis: 'disputed', text: 'Many scholars consider the Church of the Holy Sepulchre site credible, whereas others propose the Garden Tomb north of the Old City, which Protestant visitors often prefer; there is no way to settle the question with certainty.' },
  ],
  spiritual: 'Golgotha is where Christians believe God entered the worst of human suffering. The cross is not a symbol of defeat but of love that goes all the way, and it invites a response of gratitude, repentance and trust.',
  application: ['Take ten minutes to read the crucifixion account slowly in one Gospel.', 'Forgive one person as Jesus prayed for his executioners.', 'Thank God for something that cost him dearly, and say it out loud.'],
  topics: ['Crucifixion', 'Forgiveness', 'Good Friday', 'Salvation'], characters: ['Jesus', 'Mary', 'John', 'Joseph of Arimathea', 'The two criminals'], miracles: [], events: ['The crucifixion', 'The burial of Jesus'],
  prayerAnchors: ['place of the skull', 'It is finished'],
  scripture: [
    { reference: 'Mark 15:22-41', summary: 'Jesus is crucified at Golgotha and dies.' },
    { reference: 'Luke 23:32-43', summary: 'Jesus forgives his executioners and promises paradise to a repentant criminal.' },
    { reference: 'John 19:16-42', summary: 'The crucifixion, "It is finished", and the burial in a nearby garden tomb.' },
  ],
  prayer: 'Lord Jesus, at the place of the skull you chose love over escape, and you forgave the people who nailed you there. When I say "It is finished" about my own failures, remind me that you said it first and meant it for me. Give me a grateful heart, the courage to forgive, and the humility to follow you wherever the road leads. Thank you for the cross. Amen.',
  reflection: 'What does it mean to you that Jesus forgave from the cross?', reflectionQuestions: ['Who do you need to forgive in the way Jesus prayed for forgiveness?', 'What does "It is finished" free you from today?'],
  interestingFacts: ['"Golgotha" is Aramaic for "skull"; "Calvary" comes from the Latin word for skull.', 'The Church of the Holy Sepulchre is shared among six Christian communities, and the keys to the doors have been held by two Muslim families for centuries.', 'Under the altar a hole in the floor lets pilgrims touch the rock of the traditional site.'],
};

const nativity: Pack = {
  ...base, id: 'dev-nativity-grotto', name: 'Grotto of the Nativity, Bethlehem', country: 'Palestinian territories (West Bank, Bethlehem)', region: 'Judea', modernSetting: 'Church of the Nativity, Manger Square, Bethlehem',
  story: [
    'Luke tells that Mary and Joseph travelled to Bethlehem for a census, that there was no room in the guest space, and that Mary gave birth to her firstborn son and laid him in a manger. Shepherds nearby heard from an angel that a Saviour was born in the city of David, and went to find the child lying in the feeding trough.',
    'Matthew adds that wise men from the east followed a star to Bethlehem, brought gifts of gold, frankincense and myrrh, and bowed before the child. For Christians the little town is the place where God came near in the smallest and humblest way.',
    'Beneath the Church of the Nativity lies a cave-like grotto, and a silver star set in the floor marks the spot that Christian tradition honours as the birthplace. Visitors queue under the low doorway of humility to kneel there, sometimes in silence, sometimes singing carols.',
  ],
  heritage: [
    { basis: 'account', text: 'Matthew 2:1 and Luke 2:4-7 place the birth of Jesus in Bethlehem, and Micah 5:2 names Bethlehem Ephrathah as the town from which a ruler would come.' },
    { basis: 'account', text: 'Luke 2:8-20 tells of shepherds in nearby fields who go and see the baby in a manger.' },
    { basis: 'tradition', text: 'Christians since at least the 2nd century have honoured a particular cave in Bethlehem as the birthplace, and today a silver star on the floor of the grotto marks the spot.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Justin Martyr (2nd century) and Origen (3rd century) mention a cave in Bethlehem shown as the birthplace of Jesus, so the veneration is very early.' },
    { basis: 'evidence', text: 'The original church was built by Constantine and his mother Helena in the 4th century; the present building, with its Byzantine floor mosaics and the 6th-century Justinian structure, is one of the oldest continuously used churches in the world.' },
    { basis: 'disputed', text: 'Whether the traditional cave is the exact place of the birth cannot be shown from the text: scholars note that Luke mentions a manger, not a cave, and that animals were often sheltered in caves or in the lower rooms of houses.' },
  ],
  spiritual: 'The Nativity grotto tells Christians that God did not arrive with power and comfort but with vulnerability. The humility of the birth turns glory upside down and invites ordinary people, such as shepherds, into the story first.',
  application: ['Make room: clear one hour this week for quiet with Jesus.', 'Visit the "shepherds" in your life: someone overlooked who needs good news.', 'Give a gift that costs you something this season, as the wise men did.'],
  topics: ['Christmas', 'Incarnation', 'Humility', 'Bethlehem'], characters: ['Jesus', 'Mary', 'Joseph', 'The shepherds', 'The wise men'], miracles: [], events: ['The birth of Jesus', 'The visit of the shepherds', 'The visit of the wise men'],
  prayerAnchors: ['manger', 'no room'],
  scripture: [
    { reference: 'Luke 2:1-20', summary: 'The birth in Bethlehem, the angels and the shepherds.' },
    { reference: 'Matthew 2:1-12', summary: 'Wise men follow a star to the child in Bethlehem.' },
    { reference: 'Micah 5:2-5', summary: 'A ruler is promised from Bethlehem Ephrathah.' },
  ],
  prayer: 'Lord Jesus, you were born where there was no room and laid in a manger, so that no one is too small or too low for you to reach. Come into the cramped places of my heart and make room for yourself. Give me the shepherds’ wonder, the wise men’s generosity and Mary’s willingness to treasure what you do. Let the news of your birth stay good news for me today. Amen.',
  reflection: 'Where in your life do you feel there is "no room", and what would it mean to invite Jesus there?', reflectionQuestions: ['What gift could you offer Jesus that costs you something?', 'Who are the "shepherds" in your community who need to hear good news first?'],
  interestingFacts: ['The entrance to the grotto’s church, the "Door of Humility", is so low that visitors must bow to enter.', 'The Church of the Nativity became a UNESCO World Heritage Site in 2012.', 'Bethlehem means "house of bread" in Hebrew.'],
};

const sea: Pack = {
  ...base, id: 'dev-sea-of-galilee', name: 'Sea of Galilee', country: 'Israel (also bordered by the Golan Heights)', region: 'Galilee', modernSetting: 'Freshwater lake in northern Israel, about 13 miles long and 8 miles wide',
  story: [
    'Much of the public life of Jesus unfolded along the shores of this freshwater lake. Here he called Simon, Andrew, James and John from their nets, telling them they would catch people. He taught from a boat, healed in the towns along the shore, and fed crowds on the hillsides above the water.',
    'The lake was also a place of storms. The Gospels describe sudden winds that struck the boats and Jesus calming them with a word, and a night when he came to his friends walking on the water. After the resurrection, he appeared again on the shore, cooked breakfast over a charcoal fire and restored Peter.',
    'Today the lake still looks much as it did: blue water, fishing boats, green hills and a village or two. Visitors who stand on the shore often find that the stories feel nearer to them than they ever did on a page.',
  ],
  heritage: [
    { basis: 'account', text: 'Matthew 4:18-22 and Mark 1:16-20 describe Jesus calling the first disciples by the lake; Luke 5:1-11 tells of the miraculous catch of fish.' },
    { basis: 'account', text: 'Mark 4:35-41 records the calming of a storm; Matthew 14:22-33 records Jesus walking on the water; John 21 records the post-resurrection breakfast on the shore.' },
    { basis: 'tradition', text: 'Particular churches around the lake, such as Tabgha and the Mount of Beatitudes, honour traditional sites for specific events; the Gospels name the lake and its towns but not every spot.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'In 1986, a 1st-century fishing boat was uncovered in the mud of the lake near Magdala; known as the "Jesus Boat", it is about 8 metres long and shows the kind of vessel used in the era.' },
    { basis: 'evidence', text: 'Excavations at Magdala, Capernaum and Bethsaida show that fishing and trade were important to the economy of first-century Galilee.' },
    { basis: 'evidence', text: 'The lake is known by other names in the Bible, including the Lake of Gennesaret and the Sea of Tiberias (John 6:1).' },
  ],
  spiritual: 'The Sea of Galilee is where fishermen became followers, and where fear met the presence of Christ. It teaches that God meets people in their ordinary work and calls them to something larger.',
  application: ['Hear the call: where is Jesus asking you to leave a familiar net?', 'Name the storm in your life, and say out loud that Jesus is in the boat.', 'Share a meal with someone who needs restoring, as Jesus did on the shore.'],
  topics: ['Calling', 'Storms', 'Discipleship', 'Galilee'], characters: ['Jesus', 'Peter', 'Andrew', 'James', 'John'], miracles: ['Calming of the storm', 'Walking on the water', 'Miraculous catch of fish'], events: ['The calling of the first disciples', 'The post-resurrection breakfast'],
  prayerAnchors: ['nets', 'storm'],
  scripture: [
    { reference: 'Mark 1:16-20', summary: 'Jesus calls fishermen beside the lake.' },
    { reference: 'Mark 4:35-41', summary: 'Jesus calms a storm on the lake.' },
    { reference: 'John 21:1-14', summary: 'The risen Jesus appears on the shore and shares breakfast.' },
  ],
  prayer: 'Lord Jesus, you walked beside this lake and called ordinary people to leave their nets and follow you. Speak to me in my ordinary work. When the storm rises, remind me that you are in the boat and that your word is stronger than the wind. Restore me where I have failed, as you restored Peter, and send me out with courage to love others as you do. Amen.',
  reflection: 'What are the "nets" in your life that Jesus might be asking you to put down?', reflectionQuestions: ['Where do you need to hear "peace, be still" today?', 'Who has Jesus placed on your shore to feed and restore?'],
  interestingFacts: ['The Sea of Galilee is actually a freshwater lake, roughly 210 metres below sea level.', 'The 1st-century "Jesus Boat" found in 1986 is preserved in a museum at Kibbutz Ginosar.', 'Locals still catch a fish called "St Peter’s fish" (Tilapia) in the lake.'],
};

const galileeStorm: Pack = {
  ...base, id: 'dev-galilee-storm', name: 'The Storm on the Sea of Galilee', country: 'Israel', region: 'Galilee', category: 'Miracles', modernSetting: 'Sea of Galilee, where sudden storms are still known to descend from the surrounding hills',
  story: [
    'After a day of teaching beside the lake, Jesus said to his disciples, "Let us go across to the other side". They left the crowd, took him as he was in the boat, and set off. Jesus, exhausted, fell asleep on a cushion in the stern.',
    'A great windstorm came down, waves broke into the boat and it began to fill. The disciples, several of them experienced fishermen, woke him with the words "Teacher, do you not care that we are perishing?" Jesus rose, rebuked the wind and said to the sea, "Peace! Be still!" The wind dropped and there was a great calm.',
    'Then he asked them, "Why are you afraid? Have you still no faith?" They were filled with awe and asked one another who this was that even the wind and the sea obey him. The lake still stirs up sudden storms, and many visitors on boat rides remember this story as they look at the clouds over the hills.',
  ],
  heritage: [
    { basis: 'account', text: 'Mark 4:35-41, Matthew 8:23-27 and Luke 8:22-25 each tell of the storm and the calming; in each account the disciples ask who Jesus is.' },
    { basis: 'account', text: 'Psalm 107:23-30 describes God calming the sea for sailors, a background that helps explain the disciples’ awe.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The Sea of Galilee lies below sea level and is surrounded by hills, so cool air from the hills can rush down onto the warm lake and raise sudden storms, a pattern reported by modern sailors.' },
    { basis: 'evidence', text: 'A 1st-century boat found in 1986 shows that fishing boats on the lake were wooden and of modest size.' },
    { basis: 'disputed', text: 'The exact site of the storm cannot be known, since the Gospels give no location; some traditions associate it with the lake’s eastern side, near the country of the Gerasenes.' },
  ],
  spiritual: 'The storm story is about trust. The disciples feared the wind; Jesus asked about their faith. It reminds believers that Christ is with them in the boat and that his peace is stronger than their fear.',
  application: ['When you feel afraid, say "Peace, be still" aloud as a prayer for your own heart.', 'Rest on purpose: Jesus slept in the storm, so schedule a real rest.', 'Ask a friend to pray with you through a storm of their own.'],
  topics: ['Fear', 'Faith', 'Peace', 'Storms'], characters: ['Jesus', 'The disciples'], miracles: ['Calming of the storm'], events: ['The crossing of the lake'],
  prayerAnchors: ['Peace! Be still', 'perishing'],
  scripture: [
    { reference: 'Mark 4:35-41', summary: 'Jesus calms the wind and sea.' },
    { reference: 'Psalm 107:23-30', summary: 'God stills the storm for those who cry out to him.' },
    { reference: 'Matthew 8:23-27', summary: 'The disciples marvel at the one the winds and the sea obey.' },
  ],
  prayer: 'Lord Jesus, when the waves break over my boat and I feel that I am perishing, wake me to your presence. Speak your word over the storm in my heart: "Peace! Be still". Forgive my fear, and grow my trust in the one the wind and sea obey. Let me rest in your care tonight and wake with courage tomorrow. Amen.',
  reflection: 'What storm are you in, and what would it mean to hear Jesus say "Peace, be still" over it?', reflectionQuestions: ['Where do you tend to ask "do you not care?" instead of "I trust you"?', 'What practice helps you rest while your life is stormy?'],
  interestingFacts: ['Storms on the lake can rise within minutes; modern boat captains still watch the hills for warning.', 'At least four of Jesus’s disciples were professional fishermen on this lake.', 'Matthew calls the storm a "great earthquake of the sea", a word usually used for earthquakes.'],
};

const galileeShore: Pack = {
  ...base, id: 'dev-galilee-shore-restoration', name: 'The Shore of Galilee: Peter Restored', country: 'Israel', region: 'Galilee', category: 'Characters', modernSetting: 'Northwestern shore of the Sea of Galilee, near Tabgha',
  story: [
    'After the resurrection, seven disciples were fishing on the Sea of Galilee and had caught nothing all night. At dawn a man on the shore called out to them to cast their net on the right side of the boat. The net filled so full they could not haul it in, and John said, "It is the Lord!"',
    'Peter jumped into the water and swam to shore. There they found a charcoal fire, fish and bread. Jesus said, "Come and have breakfast". After they had eaten, he asked Peter three times, "Do you love me?" Peter had denied Jesus three times before the crucifixion, and each answer from Jesus was a charge and a restoration: feed my lambs, tend my sheep, feed my sheep.',
    'Finally Jesus said to him, "Follow me". The story ends with a simple walk along the shore. Today visitors can sit near the stones of Tabgha beside the lake, where tradition remembers the meeting, and think about their own second chances.',
  ],
  heritage: [
    { basis: 'account', text: 'John 21:1-19 describes the appearance of the risen Jesus on the shore, the large catch of fish, the charcoal fire and the three questions to Peter.' },
    { basis: 'account', text: 'The charcoal fire in John 21:9 echoes the fire in the courtyard where Peter denied Jesus (John 18:18), so the setting gives the restoration a deep symmetry.' },
    { basis: 'tradition', text: 'The Church of the Primacy of St Peter at Tabgha honours a flat rock on the shore, called Mensa Christi, as the table where Jesus shared breakfast.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The present Franciscan chapel stands on the shore at Tabgha; it was built in 1933 over earlier Byzantine remains.' },
    { basis: 'disputed', text: 'The Gospel does not name the exact place of the breakfast, so the identification of this particular rock is a tradition and some scholars suggest other sites along the northern shore.' },
  ],
  spiritual: 'This shore is a place of second chances. Jesus does not shame Peter for his denial but gives him a fresh calling. It invites anyone who has failed to hear the same "Follow me".',
  application: ['Say "I love you" to Jesus in your own words, even if you feel unworthy.', 'Offer someone who failed you a path to be restored.', 'Cook a meal for a person who needs a fresh start.'],
  topics: ['Restoration', 'Forgiveness', 'Calling', 'Second chances'], characters: ['Jesus', 'Peter', 'John'], miracles: ['Miraculous catch of fish'], events: ['The post-resurrection breakfast', 'The restoration of Peter'],
  prayerAnchors: ['charcoal fire', 'Do you love me'],
  scripture: [
    { reference: 'John 21:1-19', summary: 'The risen Jesus feeds the disciples and restores Peter.' },
    { reference: 'John 18:15-27', summary: 'Peter denies Jesus beside another charcoal fire.' },
    { reference: 'Luke 5:1-11', summary: 'An earlier large catch of fish, and the first call of Peter.' },
  ],
  prayer: 'Lord Jesus, by the shore and beside the charcoal fire you asked Peter, "Do you love me?", and you gave him back what he thought he had lost. Ask me the same question and help me answer honestly. Heal the places where I have failed you, feed me with your presence, and send me out again to care for the people you love. Amen.',
  reflection: 'What would it mean for you to hear "Do you love me?" from Jesus rather than "Why did you fail?"', reflectionQuestions: ['Where do you need a second chance with God or with someone else?', 'Whom could you feed or care for in the way Jesus asked Peter to?'],
  interestingFacts: ['Peter is asked three times, matching his three denials, and each time he is given a task.', 'John’s Gospel calls the lake the "Sea of Tiberias" in this chapter.', 'The word John uses for the charcoal fire appears in only two places in the Gospel: here and in the courtyard of the high priest.'],
};

const bethlehemNotNazareth: Pack = {
  ...base, id: 'dev-bethlehem-birthplace', name: 'Bethlehem: the Town of David', country: 'Palestinian territories (West Bank, Bethlehem)', region: 'Judea', modernSetting: 'Hill town about 10 kilometres south of Jerusalem',
  story: [
    'Jesus is often called "Jesus of Nazareth", because that was where he grew up. But the Gospels of Matthew and Luke are clear that he was born in Bethlehem, a small town in Judea. Matthew says that when Herod asked the chief priests and scribes where the Messiah was to be born, they answered Bethlehem and quoted the prophet Micah.',
    'Bethlehem was already special in Israel’s story. It was the setting of the book of Ruth, where Ruth and Boaz found love and a future, and the birthplace of King David, who was a shepherd there before he was anointed. Luke says that Joseph went there because he was of the house and family of David.',
    'Today Bethlehem is a living town with homes, markets and several Christian communities. Its story reminds visitors that the great promise of God came through a small place, a young family and a descendant of David.',
  ],
  heritage: [
    { basis: 'account', text: 'Matthew 2:1-6 and Luke 2:4 place the birth of Jesus in Bethlehem; Matthew quotes Micah 5:2, and Luke says Joseph belonged to the house of David.' },
    { basis: 'account', text: 'Ruth 1:1-2 and 1 Samuel 16:1-13 place Ruth’s family and the anointing of David in Bethlehem.' },
    { basis: 'tradition', text: 'Christian tradition identifies the birthplace as the cave beneath the Church of the Nativity, while the nearby Shepherds’ Field is traditionally linked to the angels’ message in Luke 2.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'A clay seal impression from the First Temple period inscribed "Bethlehem" was found in excavations in Jerusalem in 2012, confirming the town’s existence in the time of the kings.' },
    { basis: 'disputed', text: 'A few scholars have suggested that Jesus may have been born in Nazareth and that Bethlehem was a theological claim, but most historians and the church’s tradition hold Bethlehem, and the question remains discussed.' },
  ],
  spiritual: 'Bethlehem shows that God keeps promises in surprising ways. The one born in a small town fulfils the hopes of a shepherd king, and the ordinary becomes the doorway to the extraordinary.',
  application: ['Look at your own "small place" and ask what God might do there.', 'Read Micah 5:2 aloud as a promise that God works in unlikely places.', 'Give hospitality to a traveller or a newcomer this week.'],
  topics: ['Prophecy', 'Fulfilment', 'King David', 'Bethlehem'], characters: ['Jesus', 'Joseph', 'Ruth', 'Boaz', 'David'], miracles: [], events: ['The birth of Jesus', 'The anointing of David'],
  prayerAnchors: ['small place', 'shepherd king'],
  scripture: [
    { reference: 'Micah 5:2-5', summary: 'A ruler will come from Bethlehem.' },
    { reference: 'Matthew 2:1-6', summary: 'Scribes tell Herod the Messiah is to be born in Bethlehem.' },
    { reference: 'Ruth 1:1-5', summary: 'Ruth’s family story begins in Bethlehem.' },
  ],
  prayer: 'Lord God, you chose a small place to bring the shepherd king’s greater son into the world. Teach me to trust you in my own small place and to see your promises coming true in quiet ways. Make me faithful where I am, generous with the traveller and open to the surprises of your kingdom. Thank you for Bethlehem. Amen.',
  reflection: 'What "small place" in your life might God be using for something bigger than you can see?', reflectionQuestions: ['Which promise of God are you still waiting to see fulfilled?', 'How could you welcome a stranger this week as the innkeepers of Bethlehem did not?'],
  interestingFacts: ['Jesus is called "of Nazareth", but Matthew 2 and Luke 2 both say he was born in Bethlehem.', 'Bethlehem appears in both the Old Testament story of Ruth and David and the New Testament story of Jesus’s birth.', 'The 2012 Jerusalem seal impression is the oldest known inscription naming Bethlehem outside the Bible.'],
};

const capernaum: Pack = {
  ...base, id: 'dev-capernaum-galilee', name: 'Capernaum: the Town of Jesus', country: 'Israel', region: 'Galilee', category: 'Archaeological discoveries', modernSetting: 'Northwest shore of the Sea of Galilee; ruins and a modern church over a house traditionally linked to Peter',
  story: [
    'When Jesus left Nazareth, Matthew says he made his home in Capernaum, beside the Sea of Galilee. It became the centre of his ministry. In its synagogue he taught with authority, in a house he healed Peter’s mother-in-law, and on a rooftop a man was lowered through the ceiling by four friends.',
    'The town hosted the call of Matthew the tax collector and a centurion’s remarkable faith. Jesus also warned the town that those who see his works but do not repent would face a severe judgment, which makes the story both a welcome and a challenge.',
    'Today the ruins show black basalt houses, a white limestone synagogue and the base of an octagonal church. Walking among them, visitors see how close and small the world of Jesus’s ministry really was.',
  ],
  heritage: [
    { basis: 'account', text: 'Matthew 4:13 says Jesus lived in Capernaum, and Mark 1:21-34 describes the synagogue exorcism and the healing of Peter’s mother-in-law.' },
    { basis: 'account', text: 'Mark 2:1-12 tells of the paralysed man lowered through the roof; Luke 7:1-10 tells of the centurion’s servant.' },
    { basis: 'tradition', text: 'The octagonal church at Capernaum is built above a house that early Christians honoured, and Franciscan tradition links it to the home of Peter.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Excavations by Franciscan archaeologists in the 20th century uncovered a 1st-century house with later alterations, graffiti and evidence of early Christian use.' },
    { basis: 'evidence', text: 'The white limestone synagogue visible today dates to roughly the 4th or 5th century, and remains of black basalt foundations beneath it show earlier building on the site.' },
    { basis: 'disputed', text: 'Some scholars propose that the earlier basalt foundations belonged to the synagogue of Jesus’s day, while others say the evidence is not conclusive, and the question remains debated.' },
  ],
  spiritual: 'Capernaum shows God at work in the ordinary: a fishing town, a family house, a crowded room. It invites believers to look for Jesus in the places they live and work.',
  application: ['Invite Jesus into your own home or workplace by prayer.', 'Be the friend who carries someone else’s need to Jesus.', 'Receive the warning as well as the welcome: ask what response God is looking for from you today.'],
  topics: ['Healing', 'Friendship', 'Authority of Jesus', 'Capernaum'], characters: ['Jesus', 'Peter', 'Matthew', 'The centurion', 'The paralysed man'], miracles: ['Healing of the paralysed man', 'Healing of the centurion’s servant', 'Healing of Peter’s mother-in-law'], events: ['The base of Jesus’s ministry in Galilee'],
  prayerAnchors: ['through the roof', 'centurion'],
  scripture: [
    { reference: 'Mark 1:21-34', summary: 'Jesus teaches in the synagogue and heals in Peter’s house.' },
    { reference: 'Mark 2:1-12', summary: 'Friends lower a paralysed man through the roof.' },
    { reference: 'Matthew 8:5-13', summary: 'A centurion’s faith leads to his servant’s healing.' },
  ],
  prayer: 'Lord Jesus, you made Capernaum your home and met people in the synagogue, in a kitchen and under a broken roof. Meet me in my ordinary place. Give me the friends’ courage to open a way through the roof for others, the centurion’s faith in your word and a heart that responds to your works with repentance and joy. Make my home a place where you are at home. Amen.',
  reflection: 'Who in your life might you "lower through the roof" to Jesus in prayer this week?', reflectionQuestions: ['What would it mean to treat your daily town as Jesus’s home base?', 'How do you respond to the works of Jesus you have already seen?'],
  interestingFacts: ['Capernaum means "village of Nahum" in Hebrew.', 'Excavators found black basalt houses with courtyards, the kind of stone building used in Galilee.', 'A white limestone synagogue still stands on the site, built above older basalt foundations.'],
};

const galileeAncient: Pack = {
  ...base, id: 'dev-galilee-ancient-wonders', name: 'Galilee: Ancient Boats and Fishing Villages', country: 'Israel', region: 'Galilee', category: 'Archaeological discoveries', modernSetting: 'Western shore of the Sea of Galilee near Magdala and Ginosar',
  story: [
    'In 1986 a drought lowered the water of the Sea of Galilee, and two brothers from a nearby kibbutz noticed the outline of an ancient wooden boat in the mud. The site was excavated carefully over about twelve days, and the boat was lifted, treated and preserved over several years.',
    'The boat dates from roughly the 1st century BC to the 1st century AD, which is the world of the Gospels. It is about eight metres long and could have carried a small crew and nets. No one claims it belonged to Jesus or his disciples, but it shows the kind of boat in which they sailed, fished and, according to the Gospels, were caught by storms.',
    'Nearby, at Magdala, archaeologists have found a 1st-century synagogue, a market and a fishing harbour. Together these discoveries help readers imagine the lake of the Gospels as a busy place of work, trade and worship.',
  ],
  heritage: [
    { basis: 'account', text: 'The Gospels mention boats on the lake in many scenes, including Mark 4:1, Luke 5:1-3 and John 21:3, and name Magdala (Matthew 15:39) as a lakeside place.' },
    { basis: 'account', text: 'Luke 8:2 names Mary Magdalene, whose name suggests a link to the town of Magdala.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The 1986 boat, now displayed at the Yigal Allon Museum at Kibbutz Ginosar, has been dated through radiocarbon and pottery to roughly the 1st century BC to the 1st century AD.' },
    { basis: 'evidence', text: 'Excavations at Magdala have revealed a 1st-century synagogue with a carved stone that scholars call the Magdala Stone, a market and a harbour.' },
    { basis: 'disputed', text: 'The boat has been popularly called the "Jesus Boat", but the name is only a nickname, and no scholar suggests that Jesus or his disciples used this particular boat.' },
  ],
  spiritual: 'The ancient boat is a reminder that the Gospel story happened in a real world of wood, rope and water. It encourages believers to see faith as rooted in history and in the physical work of ordinary people.',
  application: ['Give thanks for the ordinary work that sustains your family and others.', 'Read one lake story of the Gospels slowly and picture the boat.', 'Notice the physical details of your own day and offer them in prayer.'],
  topics: ['Archaeology', 'Galilee', 'Fishermen', 'History of the Gospels'], characters: ['Jesus', 'Peter', 'Mary Magdalene'], miracles: ['Miraculous catch of fish'], events: ['Ministry along the Sea of Galilee'],
  prayerAnchors: ['boat', 'nets'],
  scripture: [
    { reference: 'Luke 5:1-11', summary: 'Jesus teaches from a boat and the nets fill.' },
    { reference: 'Mark 4:1-9', summary: 'Jesus teaches from a boat on the lake.' },
    { reference: 'Luke 8:1-3', summary: 'Mary of Magdala is among those who follow Jesus and support his ministry.' },
  ],
  prayer: 'Lord of the lake, you walked among fishermen and teachers, boats and nets, and you made them part of your story. Thank you for the real world in which you came near. Bless my daily work and give me faith that is rooted, patient and honest. Let me trust you in the boat, in the storm and on the shore. Amen.',
  reflection: 'How does knowing the Gospels happened in a real, physical world affect your faith?', reflectionQuestions: ['What "nets" and "boats" does God use in your own work?', 'How could you honour the ordinary labour of others this week?'],
  interestingFacts: ['The boat was found in 1986 when drought lowered the lake by several metres.', 'It was built from twelve types of wood, which suggests repeated repairs over many years.', 'The preserved hull is about 8.2 metres long and 2.3 metres wide.'],
};

const sodom: Pack = {
  ...base, id: 'dev-sodom-gomorrah', name: 'Sodom and Gomorrah', country: 'Jordan or Israel (exact site debated, Dead Sea region)', region: 'Dead Sea', category: 'Places', modernSetting: 'Southern or eastern Dead Sea basin; no confirmed modern site',
  story: [
    'Two angels came to Lot in Sodom and warned him to flee before the city was destroyed. Lot, his wife and two daughters were led out of the city; the angels urged them not to look back as they escaped. Fire and burning sulfur fell on Sodom and Gomorrah, and Lot\u2019s wife, looking back, became a pillar of salt.',
    'Genesis says Abraham had pleaded with God the day before, asking whether the city would be spared if even ten righteous people were found there \u2014 it was not. Lot was spared only "for Abraham\u2019s sake" (Genesis 19:29), not his own standing.',
    'No modern town carries the name Sodom or Gomorrah today, and no single excavated site is agreed to be either city. Visitors to the Dead Sea region can see a salt formation on Mount Sodom in Israel nicknamed "Lot\u2019s wife", a landscape feature, not an archaeological identification.',
  ],
  heritage: [
    { basis: 'account', text: 'Genesis 19:1-29 narrates the angels\u2019 visit, Lot\u2019s escape, his wife becoming a pillar of salt, and the destruction of the cities; 2 Peter 2:6-7 and Jude 1:7 later cite it as a warning example.' },
    { basis: 'account', text: 'Genesis 18:16-33 records Abraham interceding for the city the day before its destruction.' },
    { basis: 'tradition', text: 'A salt pillar formation on Mount Sodom, on the Israeli side of the Dead Sea, has long been popularly associated with Lot\u2019s wife, though this is a traditional nickname for a natural rock feature, not a claimed burial or historical marker.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Several Bronze Age sites near the Dead Sea, including Bab edh-Dhra and Numeira on the Jordanian side, show evidence of sudden destruction by fire in roughly the right era, which some archaeologists have proposed as candidates for Sodom and Gomorrah.' },
    { basis: 'disputed', text: 'The exact location of Sodom and Gomorrah is genuinely debated among archaeologists and historians, with proposed sites both north and south of the Dead Sea; no identification is widely agreed, and this app does not assert one.' },
    { basis: 'disputed', text: 'Proposals for the destruction\u2019s natural cause (an earthquake igniting underground bitumen and sulfur deposits, for instance) are discussed by some researchers, but remain proposals, not settled findings.' },
  ],
  spiritual: 'The account is sobering: it pictures real judgment on real injustice, but also Abraham\u2019s intercession and God\u2019s mercy in rescuing Lot despite his hesitation. It invites honest reflection on complacency, rescue, and what is worth looking back for.',
  application: ['Pray for a place or situation you know needs real change, the way Abraham interceded for the city.', 'Name one thing from your old life you keep looking back toward instead of moving forward from.', 'Thank God for a rescue in your own life you did not fully deserve or understand at the time.'],
  topics: ['Judgment', 'Mercy', 'Intercession', 'The Patriarchs'], characters: ['Lot', 'Abraham', 'Lot\u2019s wife'], miracles: [], events: ['The destruction of Sodom and Gomorrah'],
  prayerAnchors: ['pillar of salt', 'for Abraham\u2019s sake'],
  scripture: [
    { reference: 'Genesis 19:1-29', summary: 'Angels rescue Lot before Sodom and Gomorrah are destroyed; his wife becomes a pillar of salt.' },
    { reference: 'Genesis 18:16-33', summary: 'Abraham intercedes with God over the fate of the city.' },
    { reference: '2 Peter 2:6-7', summary: 'Peter later cites the destruction as an example and calls Lot righteous despite his surroundings.' },
  ],
  prayer: 'Lord, you heard Abraham\u2019s intercession and you still led Lot out by the hand when he hesitated. I confess I keep looking back like a pillar of salt instead of moving forward into what you have for me. Thank you that my rescue, like Lot\u2019s, can happen for Abraham\u2019s sake and not my own readiness. Teach me to intercede for others the way Abraham did, and to trust you with what I cannot understand about justice and mercy together. Amen.',
  reflection: 'What is harder for you to let go of than you expect it to be, the way Lot\u2019s wife could not stop looking back?', reflectionQuestions: ['Is there a situation in your own life you would want someone to intercede for, the way Abraham interceded for the city?', 'Where do you see both judgment and mercy held together in this account?'],
  interestingFacts: ['No excavated site is universally agreed to be the biblical Sodom or Gomorrah; several candidate sites exist on both sides of the Dead Sea.', 'A salt rock formation on Mount Sodom, Israel, is popularly nicknamed "Lot\u2019s wife", though it is a natural feature, not a historical marker.', 'Genesis 19:29 explains Lot\u2019s rescue as happening "for Abraham\u2019s sake" rather than because of anything Lot himself had done.'],
};

const samaritanWell: Pack = {
  ...base, id: 'dev-jacobs-well-sychar', name: 'Jacob\u2019s Well, Sychar', country: 'West Bank (Nablus)', region: 'Samaria', category: 'Places', modernSetting: 'Bir Ya\u2019qub, within a Greek Orthodox monastery in Nablus, beside ancient Shechem (Tell Balata)',
  story: [
    'Traveling through Samaria on the way to Galilee, Jesus stopped to rest at Jacob\u2019s well near the town of Sychar, while his disciples went to buy food. A Samaritan woman came to draw water, and Jesus, breaking two social boundaries at once \u2014 speaking to a woman alone, and to a Samaritan \u2014 asked her for a drink.',
    'Their conversation moved from literal water to "living water", and Jesus told her plainly the truth about her own life before she had said much about it. She left her water jar behind and ran to tell the town, and many Samaritans came out to see Jesus for themselves, eventually saying, "we know that this man really is the Savior of the world."',
    'The traditional well has been venerated at essentially the same spot for centuries. It sits today inside a Greek Orthodox monastery in Nablus, beside the ruins of ancient Shechem, and pilgrims can still draw water from a deep well on the site.',
  ],
  heritage: [
    { basis: 'account', text: 'John 4:1-42 narrates the whole encounter: the request for water, the conversation about living water, Jesus naming her past, and the Samaritans of the town coming to believe.' },
    { basis: 'account', text: 'John 4:9 states plainly that "Jews do not associate with Samaritans", explaining why the disciples were startled to find Jesus speaking with her at all.' },
    { basis: 'tradition', text: 'The site of Jacob\u2019s well has been venerated at essentially the same location since at least the Byzantine period, making it one of the longer continuously attested holy sites in the region.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Jews and Samaritans of this period shared common ancestry through Jacob but had been estranged for centuries over rival claims to true worship; the Samaritans maintained their own temple on Mount Gerizim, not Jerusalem.' },
    { basis: 'evidence', text: 'The well lies adjacent to the ruins of ancient Shechem (Tell Balata), a site with a long history going back to the patriarchal narratives of Genesis.' },
    { basis: 'disputed', text: 'Women in this culture typically drew water in the morning or evening, often in groups; this woman coming alone at noon is widely read as reflecting some degree of social isolation, though the text itself does not state the reason directly \u2014 an inference worth distinguishing from what John actually says.' },
  ],
  spiritual: 'Jesus crosses real social and religious lines to speak with this woman, and he is fully honest with her about her own life before he ever asks anything of her. She becomes the first person in John\u2019s Gospel to carry his message to an entire town.',
  application: ['Let yourself be fully known by God before trying to present a cleaned-up version of yourself in prayer today.', 'Think of someone your own circles would consider an unlikely conversation partner, and pray for an honest, respectful conversation with them.', 'Tell one person something true about what God has shown you, the way this woman told her whole town.'],
  topics: ['Samaritans', 'Evangelism', 'Living water', 'Jesus\u2019s ministry'], characters: ['Jesus', 'The Samaritan woman'], miracles: [], events: ['Jesus and the Samaritan woman at the well'],
  prayerAnchors: ['living water', 'Sychar'],
  scripture: [
    { reference: 'John 4:1-26', summary: 'Jesus asks a Samaritan woman for water at Jacob\u2019s well, and their conversation turns from literal water to "living water".' },
    { reference: 'John 4:27-38', summary: 'The disciples return, surprised to find Jesus speaking with her, as the woman leaves her jar behind to tell her town.' },
    { reference: 'John 4:39-42', summary: 'Many Samaritans from the town come to believe because of her testimony, and then because they hear Jesus themselves.' },
  ],
  prayer: 'Lord Jesus, at Sychar you crossed real lines to speak honestly with someone your own culture told you to avoid. You offered living water before she even understood what she was thirsty for. Search me the way you searched her, not to shame me but to free me. Give me the courage she had to run and tell others what you have shown me, however ordinary my own well looks. Amen.',
  reflection: 'What would it look like for you to let being fully known by Jesus come before trying to present a cleaned-up version of yourself to him?', reflectionQuestions: ['Who is someone you might need to cross a real social or relational line to speak honestly with, as Jesus did here?', 'What "living water" are you still looking for in the wrong places?'],
  interestingFacts: ['The traditional well (Bir Ya\u2019qub) still holds water today and is enclosed within a Greek Orthodox monastery in Nablus.', 'It is one of the few biblical sites with an unusually long, continuous tradition of identification at the same location since at least the Byzantine era.', 'This conversation in John 4 is the longest single recorded dialogue Jesus has with anyone in the Gospels.'],
};

// Four of the real, existing base LOCATIONS packs (not dev-only -- cana, jordan, beatitudes and
// feeding5000 are already fully written, reviewed-quality packs used elsewhere in the app) extended
// with the two extra fields this dev-only Pack type needs. Reused directly rather than rewritten, since
// they already distinguish traditional/disputed identification exactly as this file's own packs do.
const canaPack: Pack = { ...LOCATIONS.cana, country: 'Israel (Galilee)', interestingFacts: ['The Franciscan Wedding Church in Kafr Kanna is the traditional site, but Khirbet Qana, about 14 km north of Nazareth, is a serious competing candidate with its own first-century remains.', 'Many couples still travel to Kafr Kanna specifically to renew their wedding vows at the church.', 'The church displays a large stone jar said to resemble the six stone water jars described in John 2:6.'], reflectionQuestions: [...LOCATIONS.cana.reflectionQuestions ?? [], 'What would it look like to trust Jesus\u2019s word the way the wedding servants did, before seeing the outcome?'] };
const jordanPack: Pack = { ...LOCATIONS.jordan, country: 'Israel / Jordan (West and East Bank of the Jordan River, near Jericho)', interestingFacts: ['Qasr al-Yahud (west bank) and Al-Maghtas (east bank, UNESCO-listed since 2015) are two neighboring, competing baptism-site candidates on opposite banks of the same river.', 'The western-bank site was mined during a past conflict and was only fully demined and reopened to pilgrims in recent years.', 'The river at this traditional site is far narrower today than in antiquity, after decades of upstream water diversion.'], reflectionQuestions: [...LOCATIONS.jordan.reflectionQuestions ?? [], 'How does it change things to know the Father spoke his love over Jesus before Jesus had done any public ministry at all?'] };
const beatitudesPack: Pack = { ...LOCATIONS.beatitudes, country: 'Israel (Galilee)', interestingFacts: ['The present octagonal church, built in 1938, has eight sides -- one for each of the eight Beatitudes in Matthew 5.', 'The hillside location, not a single marked spot, is itself the traditional setting: ancient preachers likely used the natural, amphitheater-like slope to be heard by a crowd.', 'The church and its surrounding gardens overlook the Sea of Galilee toward Capernaum and Tabgha.'], reflectionQuestions: [...LOCATIONS.beatitudes.reflectionQuestions ?? [], 'Which single Beatitude feels hardest for you to actually live out this week, and why?'] };
const feeding5000Pack: Pack = { ...LOCATIONS.feeding5000, country: 'Israel (Galilee, Tabgha)', interestingFacts: ['The Byzantine-era mosaic floor of loaves and fish inside the Church of the Multiplication is one of the most photographed mosaics in the Holy Land.', 'The church was severely damaged by arson in 2015 and has since been restored and reopened.', 'Tabgha sits a short walk from both Capernaum and the Mount of Beatitudes, clustering three Gospel settings closely together.'], reflectionQuestions: [...LOCATIONS.feeding5000.reflectionQuestions ?? [], 'What small, seemingly insufficient thing could you offer God today, trusting him to multiply it?'] };
const jerichoPack: Pack = { ...LOCATIONS.jericho, country: 'West Bank (Jericho)', heritage: [...LOCATIONS.jericho.heritage, { basis: 'disputed', text: 'Tour guides and online videos sometimes label a specific excavated wall at Tell es-Sultan as "the ruins of Rahab\u2019s house"; no structure at the site has been archaeologically identified as belonging to Rahab specifically, so this is an evocative storytelling label, not a documented find.' }], interestingFacts: ['Tell es-Sultan, the ancient mound beside modern Jericho, is among the oldest continuously settled places known, with occupation going back about 10,000 years.', 'UNESCO inscribed Tell es-Sultan as a World Heritage Site in 2023.', 'A large old sycamore tree in modern Jericho is shown to visitors as "Zacchaeus\u2019s tree" -- a pilgrim tradition, not a documented historical claim.'], reflectionQuestions: [...LOCATIONS.jericho.reflectionQuestions ?? [], 'Where in your own life might God be calling you out of a tree, like Zacchaeus, into an encounter you did not expect?'] };

const elah: Pack = {
  ...base, id: 'dev-valley-of-elah', name: 'Valley of Elah', country: 'Israel (Shephelah, between Jerusalem and the coastal plain)', region: 'Judea', modernSetting: 'A long, shallow valley in the Shephelah lowlands, overlooked by the hilltop of Azekah; largely undeveloped, with a dry streambed running through it',
  story: [
    'The Philistines and Israel\u2019s army faced each other across the Valley of Elah, each side holding a ridge with the valley floor between them. For forty days the Philistine champion Goliath, a giant of a man in full armor, came out morning and evening to taunt Israel and challenge anyone to single combat. No Israelite soldier, including King Saul, was willing to face him.',
    'David, still a boy by the standards of that army, had come to the camp only to bring food to his older brothers. Hearing Goliath\u2019s taunts against the armies of the living God, he volunteered, refused Saul\u2019s armor as unfamiliar, and went down to the streambed instead to choose five smooth stones. He killed Goliath with a single sling stone to the forehead, then used the giant\u2019s own sword to finish him.',
    'The valley today looks much as it likely did then: an open, undeveloped landscape with a dry streambed where the stones were traditionally gathered, overlooked by the ruins of Azekah on one ridge. There is no marked monument or built shrine here, unlike most sites on this list \u2014 part of what makes it a genuinely rare kind of biblical location to find real footage of at all.',
  ],
  heritage: [
    { basis: 'account', text: '1 Samuel 17 narrates the whole episode: Goliath\u2019s forty-day challenge, David\u2019s volunteering, his refusal of Saul\u2019s armor, the choice of five stones from the streambed, and the killing of Goliath with the sling.' },
    { basis: 'account', text: 'Hebrews 11:32-34 later cites this kind of victory by faith among its list of examples, without naming David and Goliath specifically but drawing on the same tradition of deliverance against overwhelming odds.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The Elah Valley and the nearby fortified site of Khirbet Qeiyafa have been excavated and dated to the early Iron Age (roughly the traditional period of David), making the region a genuine, archaeologically active area for this period of Israelite history.' },
    { basis: 'evidence', text: 'Unlike most sites on this list, the Valley of Elah\u2019s general location in the Shephelah lowlands between Philistine and Israelite territory is well established by its geography, even though no single stone or spot is itself marked as "the" place.' },
    { basis: 'disputed', text: 'Some archaeologists connect Khirbet Qeiyafa specifically to the biblical narrative or even to the city of Sha\u2019arayim mentioned in 1 Samuel 17:52, while others view that identification as more speculative than the valley\u2019s general location.' },
  ],
  spiritual: 'David\u2019s confidence does not come from his own strength -- he is explicit that this fight is about God\u2019s reputation, not his own. He draws on specific past evidence of God\u2019s faithfulness (being delivered from a lion and a bear) and applies it forward to a new, much bigger threat.',
  application: ['Name one specific, past instance of God\u2019s faithfulness in your own life, the way David named the lion and the bear, and apply it to something that intimidates you now.', 'Notice where you might be tempted to borrow someone else\u2019s "armor" -- an approach that fits them, not you -- instead of using what you actually have.', 'Pray today specifically that a situation you face would make God\u2019s reputation visible, not just your own success.'],
  topics: ['Courage', 'Faith', 'God\u2019s reputation'], characters: ['David', 'Goliath', 'King Saul'], miracles: [], events: ['David and Goliath'],
  prayerAnchors: ['five smooth stones', 'the living God'],
  scripture: [
    { reference: '1 Samuel 17:1-11', summary: 'Goliath issues his forty-day challenge, and no Israelite, including Saul, will face him.' },
    { reference: '1 Samuel 17:32-40', summary: 'David volunteers, recounts God\u2019s past deliverance from a lion and a bear, and refuses Saul\u2019s armor.' },
    { reference: '1 Samuel 17:41-51', summary: 'David kills Goliath with a sling and five smooth stones, then finishes him with the giant\u2019s own sword.' },
  ],
  prayer: 'Lord, like David at the streambed, I don\u2019t always have the strength others seem to have, or the armor that fits someone else\u2019s battle. Thank you for every time you have already shown yourself faithful to me, even in small ways I\u2019m tempted to forget. Let the five smooth stones I do have in hand be enough in your hands. Let this be about your reputation as the living God, not mine. Amen.',
  reflection: 'What specific, remembered evidence of God\u2019s past faithfulness could you apply forward to whatever "giant" you are facing today?', reflectionQuestions: ['What would it look like to go into a hard situation with only what is genuinely yours, rather than someone else\u2019s "armor"?', 'Whose reputation is really at stake in the challenge you\u2019re facing right now -- yours, or God\u2019s?'],
  interestingFacts: ['Unlike almost every other site in this app, the Valley of Elah has no built church, shrine, or marked monument -- it remains an open, largely undeveloped landscape.', 'The nearby fortified site of Khirbet Qeiyafa has produced one of the oldest known Hebrew inscriptions, dated to around the traditional time of David.', 'The valley still has a dry streambed where tradition places David\u2019s choice of five smooth stones.'],
};

const patmos: Pack = {
  ...base, id: 'dev-patmos-cave', name: 'Cave of the Apocalypse, Patmos', country: 'Greece (Dodecanese island of Patmos)', region: 'Aegean Sea', modernSetting: 'A small cave shrine partway up the hillside between the port of Skala and the hilltop Monastery of St. John, on the Greek island of Patmos',
  story: [
    'John, already an old man, was exiled to the small Aegean island of Patmos "because of the word of God and the testimony of Jesus" -- banished there, by his own account, for his faith rather than for any crime. It was on this island, on "the Lord\u2019s day," that he received an overwhelming vision: a voice like a trumpet behind him, and when he turned, the risen Christ standing among seven golden lampstands, described in dazzling, almost unbearable detail.',
    'Christ commanded John to write down everything he saw and send it to seven named churches in Asia Minor (modern Turkey) -- a command that produced the book of Revelation, written from genuine exile and hardship, not from a position of comfort or safety.',
    'Tradition places the vision in a specific cave partway up the hillside of Patmos, now enclosed within a chapel and reachable by a path from the port. The Monastery of St. John, founded in 1088, sits at the top of the same hill, and the island\u2019s historic center around it is a UNESCO World Heritage Site specifically because of this association.',
  ],
  heritage: [
    { basis: 'account', text: 'Revelation 1:9-20 narrates the vision directly: John\u2019s self-description as a "partner in the tribulation" in exile on Patmos, the voice like a trumpet, and Christ\u2019s appearance among seven lampstands.' },
    { basis: 'tradition', text: 'A specific cave on Patmos has been venerated as the site of the vision since at least the Byzantine period; it is enclosed today within the Chapel of Saint Anne, built into the cave itself.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Patmos was used by Rome as a place of exile for people considered politically or socially troublesome, a detail consistent with John\u2019s own description of being there "because of the word of God."' },
    { basis: 'evidence', text: 'The Monastery of St. John the Theologian, founded in 1088 on the hill above the cave, and the surrounding settlement were inscribed by UNESCO as a World Heritage Site in 1999, specifically for their association with Revelation.' },
    { basis: 'disputed', text: 'As with most specific-cave traditions, it is debated whether the exact cave now venerated can be independently verified against the biblical text itself, which gives no physical description of the location beyond "the island called Patmos."' },
  ],
  spiritual: 'John receives this overwhelming vision of the risen Christ while suffering real exile for his faith, not in an easy season of ministry. The book that follows is addressed to real, often-suffering churches, not written as abstract speculation about the future from a position of safety.',
  application: ['Where might God still be able to speak clearly to you in a genuinely hard season, the way he spoke to John in exile?', 'Read Revelation 1:12-18\u2019s description of Christ slowly, letting its scale be unsettling rather than rushing past it.', 'Pray for someone you know who is in a hard season, that they would sense God\u2019s presence there the way John did.'],
  topics: ['Revelation', 'Exile', 'The risen Christ'], characters: ['John the Apostle', 'Jesus (the risen Christ)'], miracles: [], events: ['John\u2019s vision of Christ on Patmos'],
  prayerAnchors: ['the island called Patmos', 'a voice like a trumpet'],
  scripture: [
    { reference: 'Revelation 1:9-11', summary: 'John, exiled on the island called Patmos, hears a voice like a trumpet commanding him to write to seven churches.' },
    { reference: 'Revelation 1:12-18', summary: 'John turns and sees the risen Christ among seven golden lampstands, described in overwhelming, glorious detail.' },
    { reference: 'Revelation 1:19-20', summary: 'Christ explains the vision and commands John to write what he has seen, what is, and what is to come.' },
  ],
  prayer: 'Lord Jesus, you spoke clearly to John on the island called Patmos, in the middle of real exile and real hardship, not in an easy season. When a voice like a trumpet turned his attention to you, he saw you in glory he could barely describe. Meet me in whatever hard place I am in today the way you met him there. Amen.',
  reflection: 'John received this vision while suffering real exile for his faith. Where might God still be speaking clearly to you in a genuinely difficult circumstance of your own?', reflectionQuestions: ['What would it mean to expect God to speak clearly to you precisely in a hard season, rather than only once it has passed?', 'How does picturing Christ in this much overwhelming detail change how ordinary your daily picture of him has become?'],
  interestingFacts: ['The cave now venerated as the site of the vision is enclosed within the Chapel of Saint Anne, reachable by a path between the port of Skala and the hilltop monastery.', 'The Monastery of St. John the Theologian above the cave was founded in 1088 and, together with the cave and the surrounding settlement, is a UNESCO World Heritage Site.', 'Patmos is a small island of only a few thousand residents, making genuine, non-tourist-board footage of it comparatively rare online.'],
};

const temptation: Pack = {
  ...base, id: 'dev-mount-of-temptation', name: 'Mount of Temptation', country: 'West Bank (near Jericho)', region: 'Judean Desert', modernSetting: 'Jebel Quruntul, a steep cliff-face mountain overlooking Jericho; the Greek Orthodox Monastery of the Temptation is built into its rock face, reachable by cable car or a footpath',
  story: [
    'Immediately after his baptism in the Jordan, Jesus was led by the Spirit into the wilderness, where he fasted forty days and nights. At the end of that fast, when he was genuinely hungry, the devil came to test him three times: to turn stones into bread, to throw himself from the temple and be rescued by angels, and to receive all the kingdoms of the world in exchange for worship.',
    'Each time, Jesus answered not from improvisation but from Scripture already deeply known to him, quoting Deuteronomy each time -- the same book given to Israel before its own wilderness testing. After the third refusal, the devil left him, and angels came and attended him.',
    'Tradition places this wilderness on the steep cliff face known today as Jebel Quruntul ("the Mount of the Forty"), overlooking Jericho and the Jordan Valley below. A Greek Orthodox monastery, the Monastery of the Temptation, is built directly into the rock partway up the cliff, and pilgrims reach it today by cable car or a steep footpath.',
  ],
  heritage: [
    { basis: 'account', text: 'Matthew 4:1-11 and Luke 4:1-13 both narrate the wilderness temptation in full: the forty-day fast, the three specific temptations, and Jesus answering each one with Scripture.' },
    { basis: 'tradition', text: 'Christian tradition since at least the Byzantine period has identified this general wilderness with the cliffs above Jericho, and the monastery built into the rock face has been a site of pilgrimage for centuries.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The Judean wilderness around Jericho is a genuinely harsh, arid, largely uninhabited desert landscape, consistent with the Gospels\u2019 description of a forty-day fast in isolation.' },
    { basis: 'disputed', text: 'The Bible names no specific mountain for this event, so it is debated whether any single peak, including Jebel Quruntul, can be identified as the exact location -- the tradition marks a plausible wilderness region, not a verified spot.' },
  ],
  spiritual: 'Jesus responds to real hunger and real pressure with Scripture he had clearly internalized long before this moment, not something he looked up under pressure. Each time, he answers simply "it is written," quoting Deuteronomy, the same book given to Israel before its own wilderness testing -- a deliberate echo of Israel\u2019s history, where Israel often failed the same kinds of tests Jesus now passes.',
  application: ['Memorize one verse this week specifically for a temptation you already know is coming, the way Jesus had these three answers ready beforehand.', 'Notice if your own hardest temptations tend to come after a season of real fatigue or need, as Jesus\u2019s did after the fast, and plan for that pattern rather than being surprised by it.', 'Pray today for the discipline to answer a real temptation with something specific and true, not just a vague resolve to "try harder."'],
  topics: ['Temptation', 'Scripture', 'Spiritual discipline'], characters: ['Jesus', 'The devil'], miracles: [], events: ['The Temptation in the Wilderness'],
  prayerAnchors: ['forty days', 'it is written'],
  scripture: [
    { reference: 'Matthew 4:1-4', summary: 'After forty days of fasting, Jesus refuses to turn stones to bread: "Man shall not live by bread alone."' },
    { reference: 'Matthew 4:5-7', summary: 'Jesus refuses to test God by throwing himself from the temple: "You shall not put the Lord your God to the test."' },
    { reference: 'Matthew 4:8-11', summary: 'Jesus refuses worldly kingdoms in exchange for worship: "Worship the Lord your God, and him only shall you serve," and angels attend him.' },
  ],
  prayer: 'Lord Jesus, in genuine hunger after forty days you still answered temptation with "it is written," not with willpower alone. I don\u2019t always have Scripture as ready in my own hard moments. Teach me what you already knew by then, so that when pressure comes I have something true to answer with, not just good intentions. Amen.',
  reflection: 'What specific Scripture could you have ready, the way Jesus did, for a temptation you already know tends to come back?', reflectionQuestions: ['Do your own hardest temptations tend to follow a pattern of fatigue or need, the way Jesus\u2019s did after the fast?', 'What would it look like to answer a real temptation with something specific and true, rather than a vague resolve?'],
  interestingFacts: ['The Monastery of the Temptation is built directly into the cliff face of Jebel Quruntul and is reachable today by cable car from Jericho.', 'Jebel Quruntul\u2019s name comes from "Quarantania," a medieval Latin word related to the forty days of the fast.', 'All three of Jesus\u2019s recorded answers to the devil are drawn from the book of Deuteronomy (8:3; 6:16; 6:13).'],
};

const sinai: Pack = {
  ...base, id: 'dev-mount-sinai', name: 'Mount Sinai', country: 'Egypt (South Sinai)', region: 'Sinai Peninsula', modernSetting: 'Jebel Musa ("Mountain of Moses"), with Saint Catherine\u2019s Monastery at its base, one of the oldest continuously inhabited Christian monasteries in the world',
  story: [
    'After leaving Egypt, Israel arrived at Mount Sinai, where God spoke the Ten Commandments directly to the assembled people amid thunder, lightning, thick smoke and the sound of a trumpet so overwhelming that the people themselves asked Moses to be their go-between from then on, rather than hearing God\u2019s voice directly again.',
    'Moses alone went up the mountain repeatedly to receive the fuller law and the covenant, including, in a later episode, two stone tablets inscribed by God\u2019s own hand, which Moses later broke in anger upon finding the people worshipping a golden calf, and which were then rewritten.',
    'Saint Catherine\u2019s Monastery, built at the traditional base of the mountain in the 6th century, is one of the oldest continuously inhabited Christian monasteries in the world, home to an extraordinary collection of ancient manuscripts and icons, and built around a bush traditionally venerated as the burning bush of Exodus 3.',
  ],
  heritage: [
    { basis: 'account', text: 'Exodus 19:1-20:21 narrates the covenant at Sinai directly: the thunder, lightning, trumpet and smoke, God speaking the Ten Commandments to the whole people, and the people asking Moses to mediate from then on.' },
    { basis: 'tradition', text: 'Jebel Musa has been venerated as the biblical Mount Sinai since at least the early Byzantine period, and Saint Catherine\u2019s Monastery was built at its traditional base in the 6th century under Emperor Justinian.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Saint Catherine\u2019s Monastery holds one of the world\u2019s most significant collections of early Christian manuscripts and icons, including portions of the Codex Sinaiticus, one of the oldest surviving manuscripts of the Christian Bible.' },
    { basis: 'disputed', text: 'Scholars genuinely disagree over which mountain in the Sinai Peninsula -- or even whether a mountain elsewhere, such as in northwest Arabia -- matches the biblical Mount Sinai; Jebel Musa\u2019s identification rests on long tradition rather than a verified textual or archaeological marker.' },
    { basis: 'disputed', text: 'Some videos filmed at Jebel Musa\u2019s summit, where the Ten Commandments were given (Exodus 19-20), caption the footage as "the Burning Bush" -- but tradition places the burning bush of Exodus 3 at Saint Catherine\u2019s Monastery, at the mountain\u2019s base, a separate Exodus episode from a different location on the mountain.' },
  ],
  spiritual: 'The people are so overwhelmed by directly encountering God that they ask for a mediator rather than face him themselves. This moment of covenant-making at Sinai, formal and binding on the whole nation, sets the pattern for a relationship with God that the rest of Scripture keeps returning to.',
  application: ['Notice whether you find it easier to relate to God through structure and mediation, as Israel asked for here, or to meet him more directly -- and bring that honestly to him in prayer.', 'Read the Ten Commandments slowly this week as a whole, rather than only recalling a few of them individually.', 'Consider what it means that this covenant was made with an entire people, not a private arrangement -- pray for your own community, not only yourself.'],
  topics: ['Covenant', 'The Ten Commandments', 'The law'], characters: ['Moses', 'The people of Israel'], miracles: [], events: ['Sinai: The Ten Commandments'],
  prayerAnchors: ['Mount Sinai', 'the Ten Commandments'],
  scripture: [
    { reference: 'Exodus 19:16-19', summary: 'Thunder, lightning, a thick cloud and a loud trumpet blast mark God\u2019s descent onto Mount Sinai.' },
    { reference: 'Exodus 20:1-17', summary: 'God speaks the Ten Commandments directly to the assembled people.' },
    { reference: 'Exodus 20:18-21', summary: 'Overwhelmed, the people ask Moses to be their go-between rather than hearing God\u2019s voice again themselves.' },
  ],
  prayer: 'Lord, at Mount Sinai you spoke directly to an entire people, and the encounter was so overwhelming they asked for a mediator. I don\u2019t always know whether I want you close or at a safer distance. Give me the courage to want nearness to you rather than only structure about you, while I still hold the Ten Commandments you gave there as good and binding on my whole life, not just my private moments. Amen.',
  reflection: 'Do you tend to relate to God more through structure and mediation, the way Israel asked for at Sinai, or through a more direct encounter? What might it look like to want more of the latter?', reflectionQuestions: ['Which of the Ten Commandments do you personally find hardest to keep, and why might that be?', 'What would it mean to treat God\u2019s covenant here as binding on a whole community, not only on individual private devotion?'],
  interestingFacts: ['Saint Catherine\u2019s Monastery, built around 548 AD, is one of the oldest continuously inhabited Christian monasteries in the world.', 'The monastery\u2019s library holds the second-largest collection of early Christian manuscripts anywhere after the Vatican, including portions of the Codex Sinaiticus.', 'The monastery sits beside a bush traditionally venerated as the very bush where God first spoke to Moses (Exodus 3).'],
};

const nebo: Pack = {
  ...base, id: 'dev-mount-nebo', name: 'Mount Nebo', country: 'Jordan', region: 'Moab, east of the Jordan River', modernSetting: 'A ridge overlooking the Jordan Valley and the Dead Sea, with a Byzantine-era memorial church of Moses (the Moses Memorial Church) at its summit',
  story: [
    'At the very end of his life, after forty years leading Israel through the wilderness, Moses climbed Mount Nebo in Moab, and from its summit God showed him the promised land, the whole of it, that he himself would never enter -- Gilead as far as Dan, all of Naphtali, Ephraim and Manasseh, all of Judah as far as the western sea, the Negev, and the plain of the Jordan Valley to Jericho, "the city of palms," as far as Zoar.',
    'Moses died there, at a hundred and twenty years old, his eyesight and strength unabated, and the text says plainly that "no one knows his burial place to this day." Deuteronomy\u2019s own closing words mark him as uniquely significant: "there has not arisen a prophet since in Israel like Moses, whom the Lord knew face to face."',
    'A Byzantine-era memorial church was built at the traditional summit by the 4th century, and the site today, with sweeping views across the Jordan Valley toward Jericho and, on a clear day, Jerusalem itself, remains a place of pilgrimage administered by the Franciscan Custody of the Holy Land.',
  ],
  heritage: [
    { basis: 'account', text: 'Deuteronomy 34:1-12 narrates the whole episode: God showing Moses the land from the summit of Nebo, his death there at a hundred and twenty, and the statement that no one knows his burial place.' },
    { basis: 'tradition', text: 'A memorial church to Moses was built at the traditional summit of Mount Nebo by the 4th century, one of the earliest Christian pilgrimage sites in the region, and the site has been continuously venerated since.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Archaeological excavation of the Byzantine-era church complex at the summit has uncovered an extensive series of mosaic floors, among the finest preserved in Jordan.' },
    { basis: 'disputed', text: 'Scholars debate the precise ancient boundary of what Moses could literally have seen from Nebo\u2019s summit on a clear day, though the view today genuinely extends across the Jordan Valley; the text\u2019s description functions partly as a symbolic summary of the whole promised land, not only a literal visual report.' },
  ],
  spiritual: 'Moses leads faithfully for decades toward a destination he himself never personally reaches, dying within sight of it rather than inside it. His legacy is measured by what he was shown and what he made possible for others, not only by what he personally obtained.',
  application: ['Name one goal you may be working toward mainly for the benefit of people who come after you, rather than for your own enjoyment of it, and thank God for that kind of faithfulness.', 'Read Deuteronomy 34 slowly as a whole, letting both its honesty about loss and its honor for Moses sit together.', 'Pray today for the grace to finish a hard, long task well even if you will not personally see its full outcome.'],
  topics: ['Legacy', 'Faithfulness', 'The Promised Land'], characters: ['Moses'], miracles: [], events: ['The Death of Moses on Mount Nebo'],
  prayerAnchors: ['the promised land', 'Mount Nebo'],
  scripture: [
    { reference: 'Deuteronomy 34:1-4', summary: 'From the summit of Nebo, God shows Moses the whole promised land he will not personally enter.' },
    { reference: 'Deuteronomy 34:5-8', summary: 'Moses dies there at a hundred and twenty, his strength unabated, and Israel mourns him for thirty days.' },
    { reference: 'Deuteronomy 34:9-12', summary: 'The text marks Moses as uniquely significant: no prophet since has known the Lord face to face as he did.' },
  ],
  prayer: 'Lord, like Moses on Mount Nebo, I may not get to see the full outcome of every faithful thing I do. Help me finish well what you\u2019ve given me, trusting that the promised land I never personally enter can still be real and good for those who come after me. Thank you for every leader who has labored for a future they themselves would not live to see. Amen.',
  reflection: 'What is one long, faithful task in your life whose full outcome you may never personally see -- and how does Moses\u2019s own example at Nebo change how you think about that?', reflectionQuestions: ['What would it mean to measure your own life\u2019s worth by what you made possible for others, not only by what you personally obtained?', 'How do you want to be remembered the way Deuteronomy remembers Moses -- not primarily for reaching a destination, but for how faithfully you led?'],
  interestingFacts: ['The Byzantine-era Moses Memorial Church at the summit, first built by the 4th century, contains some of the finest preserved mosaic floors in Jordan.', 'On a clear day, the summit offers views across the Jordan Valley toward Jericho and, from some vantage points, as far as Jerusalem.', 'Pope John Paul II and Pope Benedict XVI both visited the site during papal trips to Jordan, each planting an olive tree there as a sign of peace.'],
};

const bethanyLazarus: Pack = {
  ...base, id: 'dev-bethany-lazarus-tomb', name: 'Bethany, Tomb of Lazarus', country: 'West Bank (al-Eizariya, near Jerusalem)', region: 'Judea', modernSetting: 'The village of al-Eizariya ("place of Lazarus"), just east of the Mount of Olives on the road from Jerusalem to Jericho; a traditional tomb and the Church of Saint Lazarus mark the site today',
  story: [
    'In the village of Bethany, a short walk from Jerusalem over the Mount of Olives, Jesus had close friends: the siblings Mary, Martha and Lazarus. When Lazarus fell seriously ill, the sisters sent word to Jesus, but he deliberately delayed his arrival, and by the time he reached Bethany, Lazarus had already been in the tomb four days.',
    'Jesus wept at the tomb, even knowing what he was about to do, and then, before a crowd of mourners, called out, "Lazarus, come out," and Lazarus walked out of the tomb, still bound in grave cloths. It is one of the most public and dramatic of all his recorded miracles, and one of the direct triggers, John says, for the authorities\u2019 decision to move against Jesus.',
    'The traditional tomb lies in the village now called al-Eizariya, meaning "place of Lazarus" in Arabic, directly preserving the memory of the site. Visitors today descend a narrow stone staircase into the tomb itself, beside the Greek Orthodox and Franciscan churches both built to honor the same event.',
  ],
  heritage: [
    { basis: 'account', text: 'John 11:1-44 narrates the whole episode: Lazarus\u2019s illness and death, Jesus\u2019s deliberate delay, his weeping at the tomb, and the public raising of Lazarus after four days.' },
    { basis: 'account', text: 'Luke 10:38-42 separately records Jesus visiting this same household, commending Mary for sitting at his feet to learn over Martha\u2019s anxious busyness.' },
    { basis: 'tradition', text: 'The tomb at al-Eizariya has been venerated as the site of this miracle since at least the 4th century, and the modern Arabic name of the village (al-Eizariya, "place of Lazarus") directly preserves that memory.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Early Christian pilgrims, including the 4th-century pilgrim Egeria, described visiting a church at this site already identified with Lazarus\u2019s tomb, indicating a long-standing and early tradition.' },
    { basis: 'disputed', text: 'As with most specific-tomb traditions from this period, it is debated how precisely the present stone staircase and chamber match the original first-century tomb, though the general location of ancient Bethany itself is not seriously contested.' },
  ],
  spiritual: 'Jesus tells Martha plainly, "I am the resurrection and the life," before he ever reaches the tomb. He deliberately delays his arrival even after hearing that his friend is gravely ill, only to arrive after Lazarus has already died -- the text frames this as intentional, not accidental, setting up a demonstration of resurrection power. And yet Jesus still weeps at the tomb, even while knowing he is about to raise Lazarus: his willingness to grieve is not canceled out by his power to fix it.',
  application: ['Bring an unresolved grief honestly to God today, even if you also believe, as Jesus did here, that resurrection and restoration are still possible.', 'Notice where you might be waiting on God\u2019s timing the way Mary and Martha had to, and pray for patience in a delay you don\u2019t understand.', 'Say out loud, as Martha did, what you believe about Jesus even in the middle of grief: "I believe that you are the Christ."'],
  topics: ['Resurrection', 'Grief', 'Friendship with Jesus'], characters: ['Jesus', 'Lazarus', 'Martha', 'Mary of Bethany'], miracles: ['The raising of Lazarus'], events: ['The Raising of Lazarus', 'Martha and Mary of Bethany'],
  prayerAnchors: ['Lazarus, come out', 'the resurrection and the life'],
  scripture: [
    { reference: 'John 11:1-16', summary: 'Jesus deliberately delays his arrival after hearing Lazarus is ill, and Lazarus dies.' },
    { reference: 'John 11:17-27', summary: 'Jesus tells Martha, "I am the resurrection and the life," and she confesses her belief in him as the Christ.' },
    { reference: 'John 11:28-44', summary: 'Jesus weeps at the tomb, then calls Lazarus out alive before the gathered mourners.' },
  ],
  prayer: 'Lord Jesus, you wept at a tomb even while knowing you were about to say "Lazarus, come out." Teach me that your power to restore does not cancel your willingness to grieve with me first. In whatever feels four days dead in my own life, help me trust that you are still the resurrection and the life, even in a delay I do not understand. Amen.',
  reflection: 'Jesus wept at Lazarus\u2019s tomb even while knowing he was about to raise him. What does his willingness to grieve, even with the resolution already in view, show you about how God responds to your own grief?', reflectionQuestions: ['What would it look like to say, like Martha, "I believe," honestly in the middle of grief rather than only once the grief has resolved?', 'Where in your life are you waiting on a delay from God that you don\u2019t yet understand?'],
  interestingFacts: ['The modern Arabic name of the village, al-Eizariya, means "place of Lazarus" and directly preserves the memory of this event.', 'The 4th-century pilgrim Egeria recorded visiting a church already honoring Lazarus\u2019s tomb at this site, showing the tradition is very old.', 'Separate Greek Orthodox and Franciscan churches stand near the tomb today, both built to honor the same biblical event.'],
};

const mountCarmel: Pack = {
  ...base, id: 'dev-mount-carmel-muhraka', name: 'Mount Carmel (Muhraka)', country: 'Israel (Haifa district)', region: 'Northern Israel', modernSetting: 'Muhraka, a ridge of the Mount Carmel range near Daliyat al-Karmel, with a Carmelite monastery and a rooftop viewpoint over the Jezreel Valley',
  story: [
    'In the days of King Ahab and Queen Jezebel, when Baal worship had spread widely through Israel, the prophet Elijah challenged 450 prophets of Baal to a public contest on Mount Carmel: whichever god answered by fire to consume a water-soaked sacrifice would be shown as the true God. Baal\u2019s prophets cried out and cut themselves all day with no response at all.',
    'When Elijah finally prayed, after deliberately soaking his own altar with water three times to remove any doubt, fire fell instantly from heaven and consumed the sacrifice, the wood, the stones and even the water in the trench around it. The people, watching, fell on their faces and declared, "The Lord, he is God."',
    'The traditional site of this contest, called Muhraka ("the place of burning" in Arabic), sits on a ridge of the Carmel range overlooking the Jezreel Valley below -- the same valley where, by tradition, Baal\u2019s prophets were afterward taken down and executed at the Kishon, which runs through it. A Carmelite monastery and a rooftop viewpoint mark the site today, with a statue of Elijah raising his sword over the valley.',
  ],
  heritage: [
    { basis: 'account', text: '1 Kings 18:16-46 narrates the whole contest: the 450 prophets of Baal crying out all day with no response, Elijah soaking his own altar three times with water, and fire falling instantly to consume the sacrifice when Elijah prays.' },
    { basis: 'tradition', text: 'The site known as Muhraka ("the place of burning") has been identified by tradition as the location of this contest since at least the medieval period, and a Carmelite monastery was built there in the 19th century.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Elijah deliberately has his own altar soaked with water three times before praying (18:33-35), removing any possible doubt about how the fire could have started naturally -- the narrative builds this detail in specifically to rule out an ordinary explanation.' },
    { basis: 'disputed', text: 'The Bible does not name a precise spot on the Carmel range for the contest, so it is debated whether Muhraka specifically, rather than another point along the same ridge, matches the biblical account; the identification rests on long tradition rather than a textual or archaeological marker.' },
  ],
  spiritual: '"How long will you go limping between two different opinions?" Elijah asks the watching crowd before the contest even begins (18:21). The fire that falls is dramatic, but the real turning point is the people\u2019s own response afterward: not dazzled amazement alone, but the decision to commit fully, "The Lord, he is God."',
  application: ['Name one area of your own life where you may be "limping between two opinions" rather than committing fully to one.', 'Notice how Elijah removes every possible doubt (the water) before praying -- pray today for honesty about whether you are hedging your own commitment to God somewhere.', 'Read 1 Kings 18 as a whole, not only the dramatic fire, paying attention to the crowd\u2019s own response afterward.'],
  topics: ['Idolatry', 'Commitment', 'God\u2019s power'], characters: ['Elijah', 'King Ahab', 'The prophets of Baal'], miracles: ['Fire falls from heaven on Mount Carmel'], events: ['Elijah on Mount Carmel'],
  prayerAnchors: ['The Lord, he is God', 'Mount Carmel'],
  scripture: [
    { reference: '1 Kings 18:20-29', summary: 'Baal\u2019s 450 prophets cry out and cut themselves all day on Mount Carmel, with no response.' },
    { reference: '1 Kings 18:30-38', summary: 'Elijah soaks his own altar with water three times, then prays, and fire falls instantly to consume the sacrifice.' },
    { reference: '1 Kings 18:39-46', summary: 'The people fall on their faces and declare, "The Lord, he is God," and the drought-ending rain Elijah had promised finally comes.' },
  ],
  prayer: 'Lord, on Mount Carmel you answered Elijah\u2019s prayer instantly and unmistakably, and the watching crowd finally stopped limping between two opinions to declare, "The Lord, he is God." I don\u2019t always commit that fully or that fast. Remove whatever doubt I am still hedging against, the way Elijah\u2019s water removed every natural explanation, and let my own life say plainly that you are God. Amen.',
  reflection: 'Where in your own life are you "limping between two different opinions" rather than committing fully to God, the way Elijah challenged the watching crowd to stop doing?', reflectionQuestions: ['What would it take for your own life to say as plainly as the crowd did at Carmel, "The Lord, he is God"?', 'Elijah removes every possible natural explanation before praying. Where might you be quietly hedging your own trust in God with a backup plan?'],
  interestingFacts: ['Muhraka means "the place of burning" in Arabic, directly preserving the memory of the fire that fell there.', 'A Carmelite monastery built on the site in the 19th century includes a rooftop viewpoint over the Jezreel Valley and a statue of Elijah raising a sword.', 'The Kishon River, where tradition says Baal\u2019s prophets were afterward taken, runs through the Jezreel Valley visible from the site today.'],
};

const siloam: Pack = {
  ...base, id: 'dev-pool-of-siloam', name: 'Pool of Siloam', country: 'Israel (City of David, Jerusalem)', region: 'Jerusalem', modernSetting: 'An excavated stepped pool in the City of David archaeological park, south of the Old City walls, fed historically by the Gihon Spring via Hezekiah\u2019s Tunnel',
  story: [
    'Jesus encountered a man who had been blind from birth. Rather than simply speaking healing, he made mud from spit and dirt, put it on the man\u2019s eyes, and sent him to wash in the Pool of Siloam -- and the man came back seeing.',
    'The rest of John 9 follows the healed man\u2019s own testimony under repeated, hostile questioning from religious leaders who refuse to accept what has plainly happened. His own understanding of who Jesus is visibly grows through the chapter, even as his questioners\u2019 does not, and he is eventually expelled from the synagogue for insisting on what he knows to be true.',
    'The pool itself, fed historically by the Gihon Spring through the ancient engineering feat of Hezekiah\u2019s Tunnel (2 Kings 20:20), has been excavated in the City of David and can be visited today as a genuine first-century stepped pool, not merely a traditional or reconstructed site.',
  ],
  heritage: [
    { basis: 'account', text: 'John 9:1-12 narrates the healing directly: Jesus makes mud, sends the blind man to wash in the Pool of Siloam, and he returns seeing.' },
    { basis: 'account', text: 'The rest of John 9 follows the healed man\u2019s testimony under increasingly hostile questioning, ending in his expulsion from the synagogue and a final encounter where he worships Jesus.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'A monumental stepped pool dated to the first century was excavated in the City of David in 2004, with coins found in its plaster consistent with that era.' },
    { basis: 'disputed', text: 'Some scholars propose the pool John describes was actually the earlier, Second Temple-period pool further north, rather than the exact stepped pool excavated in 2004; it remains debated which excavated feature matches the Gospel\u2019s account most precisely.' },
  ],
  spiritual: 'The healed man\u2019s own understanding of who Jesus is visibly grows throughout this chapter\u2019s repeated interrogations, even as his questioners\u2019 understanding does not. Defending what he plainly knows to be true to a skeptical audience seems to clarify his own faith further, not weaken it.',
  application: ['Has defending what you know to be true to a skeptical audience ever clarified your own understanding further, the way it does for this man?', 'Notice the disciples\u2019 assumption that someone must be to blame for suffering (9:2) -- watch for that same assumption in your own thinking this week, and let Jesus\u2019s correction challenge it.', 'Tell someone plainly what you do know about what Jesus has done in your life, even if you can\u2019t answer every question they raise, the way the healed man did.'],
  topics: ['Healing', 'Testimony', 'Spiritual blindness'], characters: ['Jesus', 'The man born blind'], miracles: ['Healing the man born blind'], events: ['Healing the Man Born Blind'],
  prayerAnchors: ['Pool of Siloam', 'came back seeing'],
  scripture: [
    { reference: 'John 9:1-7', summary: 'Jesus makes mud, anoints the blind man\u2019s eyes, and sends him to wash in the Pool of Siloam.' },
    { reference: 'John 9:8-23', summary: 'Neighbors and religious leaders question the healed man and his parents, unconvinced despite the plain evidence.' },
    { reference: 'John 9:35-41', summary: 'Jesus finds the man after his expulsion from the synagogue, and the man worships him.' },
  ],
  prayer: 'Lord Jesus, you sent a blind man to wash in the Pool of Siloam, and he came back seeing what he had never seen before. Open my own eyes to whatever I am still not seeing clearly about you. Give me the same courage this man had to keep saying plainly what I know to be true, even under real questioning. Amen.',
  reflection: 'Has defending what you know to be true to a skeptical audience ever clarified your own understanding further, the way it does for the healed man in John 9?', reflectionQuestions: ['Where do you still assume, like the disciples did, that suffering must be someone\u2019s particular fault?', 'What is one thing you know plainly to be true about what Jesus has done in your life, regardless of questions you can\u2019t yet answer?'],
  interestingFacts: ['The excavated pool in the City of David was dated to the first century by coins found embedded in its plaster steps, directly confirming its antiquity.', 'Hezekiah\u2019s Tunnel, which historically fed the pool from the Gihon Spring, remains a walkable underground tunnel for visitors today.', 'John 9 is one of the longest single healing narratives in the Gospels, largely because of the extended interrogation that follows it.'],
};

const bethesda: Pack = {
  ...base, id: 'dev-pool-of-bethesda', name: 'Pool of Bethesda', country: 'Israel (Old City of Jerusalem)', region: 'Jerusalem', modernSetting: 'Excavated twin pools near the Church of Saint Anne, in the Muslim Quarter of the Old City, close to the traditional Sheep Gate',
  story: [
    'Beside the Pool of Bethesda, a pool with five covered porches near Jerusalem\u2019s Sheep Gate, a crowd of sick, blind, lame and paralyzed people regularly gathered, by tradition waiting for a moment when the water would stir. Jesus singled out one man who had been an invalid for thirty-eight years, asked him directly, "Do you want to get well?" and simply told him to get up, take his mat, and walk -- and he was instantly healed.',
    'The healing happened on a Sabbath, and the religious leaders objected not to the healing itself but to the man carrying his mat on the Sabbath, missing the larger event in their focus on a technical violation. Jesus later finds the healed man in the temple and tells him, "stop sinning, so that something worse does not happen to you."',
    'For centuries, the "five porticoes" detail in John 5:2 was treated by some scholars as symbolic rather than a real architectural feature, since no such structure was known from any other source. Archaeological excavation near the Church of Saint Anne uncovered twin pools with exactly five covered colonnades, matching the Gospel\u2019s description precisely and confirming a detail long treated with suspicion.',
  ],
  heritage: [
    { basis: 'account', text: 'John 5:1-15 narrates the whole episode: the pool with five porticoes, the thirty-eight-year invalid, Jesus\u2019s direct question and command, and the Sabbath controversy that follows.' },
    { basis: 'tradition', text: 'The site has been associated with this healing since at least the Byzantine period, when a church was first built to commemorate it near the same location.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Archaeological excavation uncovered twin pools near the Church of Saint Anne with five covered colonnades, matching John 5:2\u2019s specific description of "five roofed colonnades" -- a detail some earlier scholars had doubted as historically accurate, since it was not independently attested elsewhere.' },
    { basis: 'evidence', text: 'The pools date to the Second Temple period, consistent with the Gospel\u2019s first-century setting.' },
  ],
  spiritual: 'The man at Bethesda had no one to help him into the water when it stirred -- thirty-eight years of being overlooked in a crowded place. Jesus does not wait to be asked properly or helped into position; he simply notices the one person no one else is watching, and heals him without condition. "Do you want to get well?" reads less as a test of the man\u2019s effort and more as an invitation: Jesus inviting him into a healing he could never have reached on his own.',
  application: ['Notice someone today who, like the man at Bethesda, is easily overlooked in a crowded or busy place, and simply see them the way Jesus did.', 'Notice where the religious leaders here focus on a technical rule (carrying a mat) while missing the larger miracle in front of them -- watch for that same pattern in your own reactions this week.', 'Bring to God today whatever in your own life feels impossible to reach on your own, trusting his initiative rather than your own effort to fix it.'],
  topics: ['Healing', 'The Sabbath', 'Being seen by God'], characters: ['Jesus', 'The man healed at Bethesda'], miracles: ['Healing the man at the Pool of Bethesda'], events: ['Healing the Paralytic at the Pool of Bethesda'],
  prayerAnchors: ['Do you want to get well', 'Pool of Bethesda'],
  scripture: [
    { reference: 'John 5:1-9', summary: 'Jesus asks a man ill for thirty-eight years, "Do you want to get well?", then heals him instantly.' },
    { reference: 'John 5:10-15', summary: 'Religious leaders object to the man carrying his mat on the Sabbath; Jesus later tells him, "stop sinning, so that something worse does not happen to you."' },
    { reference: '2 Kings 20:20', summary: 'Hezekiah\u2019s Tunnel, which historically fed the pool from the Gihon Spring, is built as part of Jerusalem\u2019s water defenses.' },
  ],
  prayer: 'Lord Jesus, at the Pool of Bethesda you asked a simple question, "Do you want to get well?", and then healed a man who had no way to reach the water\u2019s edge on his own. Thank you for noticing the one person in the crowd no one else was watching. Where I cannot reach healing or change by my own effort, meet me the way you met him -- by your own initiative, not mine. Amen.',
  reflection: 'Where in your own life does healing or change feel out of reach by your own effort -- and what would it mean to trust God\u2019s initiative there, the way the man at Bethesda received his without ever reaching the water himself?', reflectionQuestions: ['Where might you be focused on a technical rule, like the religious leaders here, while missing a larger act of grace right in front of you?', 'Who in your own life is easily overlooked in a crowd, the way the man at Bethesda was for thirty-eight years?'],
  interestingFacts: ['John 5:2\u2019s detail of "five roofed colonnades" was doubted by some scholars for centuries as unattested elsewhere, until archaeology uncovered twin pools with exactly five covered colonnades at this site.', 'The excavated pools lie near the Church of Saint Anne, built to commemorate the tradition that Mary\u2019s parents lived nearby.', 'The pools date to the Second Temple period, placing them firmly within Jesus\u2019s own lifetime.'],
};

const emmaus: Pack = {
  ...base, id: 'dev-emmaus-road', name: 'Emmaus', country: 'Israel (Emmaus Nicopolis, near Latrun)', region: 'Judea', modernSetting: 'Emmaus Nicopolis, an archaeological site with Byzantine-era church ruins near modern Latrun, one of several candidate locations for biblical Emmaus',
  story: [
    'On the very day of the resurrection, two disciples were walking the seven-mile road from Jerusalem to a village called Emmaus, discussing in confusion and grief everything that had just happened. A stranger joined them on the road and asked what they were discussing -- and, not recognizing him, they explained the crucifixion and the confusing reports of an empty tomb.',
    'The stranger, who was Jesus himself, patiently explained from the Scriptures how the Messiah had to suffer before entering his glory. Only later, when he sat down to eat with them and broke the bread, were their eyes opened and they recognized him -- and he immediately vanished from their sight.',
    '"Did not our hearts burn within us while he talked with us on the road?" they asked each other, before rushing back the same distance to Jerusalem that same night to tell the other disciples. The exact location of biblical Emmaus is genuinely disputed among several candidate sites; Emmaus Nicopolis, with its Byzantine-era church ruins near modern Latrun, is one of the leading candidates, though not the only one.',
  ],
  heritage: [
    { basis: 'account', text: 'Luke 24:13-35 narrates the whole episode: the two disciples\u2019 confused conversation on the road, the stranger who joins them, his explanation from the Scriptures, and their recognition of him at the breaking of the bread.' },
    { basis: 'disputed', text: 'The precise location of biblical Emmaus is genuinely debated among several candidates, including Emmaus Nicopolis, Abu Ghosh, and el-Qubeibeh, each with its own supporting tradition or distance argument; no single site is universally agreed upon.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Emmaus Nicopolis has substantial excavated remains, including a well-preserved Byzantine-era basilica, showing it was venerated as a significant Christian site from an early period.' },
    { basis: 'disputed', text: 'A key point of the debate is distance: Luke 24:13 gives a specific distance to Emmaus (about seven miles, or sixty stadia, in most manuscripts), and the different candidate sites fit that figure with varying degrees of precision, which is part of why the question remains unresolved.' },
  ],
  spiritual: 'Jesus walks and talks with these two disciples at length without them recognizing him -- he is patiently present in their confusion and grief before he is ever perceived. Their own account afterward, "did not our hearts burn within us," suggests they sensed something was different even before they could name what it was.',
  application: ['Notice where God may already be present in a confusing or grieving season of your own life, even before you can clearly recognize him there.', 'Read Luke 24:13-35 slowly, paying attention to how patiently Jesus walks with genuine confusion rather than correcting it instantly.', 'Share with someone today something true you have come to recognize about Jesus only after the fact, the way these two disciples did.'],
  topics: ['Resurrection appearances', 'Recognition', 'Scripture'], characters: ['Jesus', 'Cleopas', 'The unnamed second disciple'], miracles: [], events: ['The Road to Emmaus'],
  prayerAnchors: ['did not our hearts burn', 'the breaking of the bread'],
  scripture: [
    { reference: 'Luke 24:13-27', summary: 'Two disciples, not recognizing the risen Jesus, explain the crucifixion to him as he walks with them and explains the Scriptures.' },
    { reference: 'Luke 24:28-32', summary: 'Their eyes are opened to recognize him only at the breaking of the bread, and he immediately vanishes.' },
    { reference: 'Luke 24:33-35', summary: 'They rush back to Jerusalem the same night to tell the other disciples what happened.' },
  ],
  prayer: 'Lord Jesus, on the road to Emmaus you walked patiently with two confused, grieving disciples before they ever recognized you, and only at the breaking of the bread did their eyes open. I don\u2019t always recognize your presence in my own confusion either. Open my eyes the way you opened theirs, even if it takes the whole walk before I see clearly. Let me ask with them afterward, "did not our hearts burn within us" while you spoke. Amen.',
  reflection: 'Where might God already be present in a confusing or grieving part of your life right now, even before you can clearly recognize him there?', reflectionQuestions: ['What is something true about Jesus you only recognized after the fact, the way these two disciples did at the breaking of the bread?', 'Does the genuine uncertainty over Emmaus\u2019s exact location change how you read this story, or does the story\u2019s meaning stand apart from pinpointing the place?'],
  interestingFacts: ['Luke 24:13 gives a specific distance to Emmaus in the original Greek -- about sixty stadia, roughly seven miles -- a detail scholars use to weigh the different candidate locations.', 'Emmaus Nicopolis has a well-preserved Byzantine-era basilica among its excavated remains, showing early Christian veneration of the site.', 'Unlike many other sites in this app, Emmaus\u2019s location is disputed among several real candidates, not simply between a traditional and a historically confirmed option.'],
};

const areopagus: Pack = {
  ...base, id: 'dev-areopagus-athens', name: 'The Areopagus (Mars Hill)', country: 'Greece (Athens)', region: 'Attica', modernSetting: 'A rocky outcrop below the Acropolis in Athens, historically the meeting place of the city\u2019s council and a center of philosophical debate',
  story: [
    'Visiting Athens, Paul was deeply troubled to see a city full of idols, and he reasoned daily in the marketplace with anyone willing to engage, including Epicurean and Stoic philosophers. Curious about his unfamiliar teaching, they brought him to the Areopagus, the city\u2019s traditional council and philosophical meeting place, to explain himself more formally.',
    'Paul began not by condemning their idolatry outright but by noting an altar he had seen inscribed "To an Unknown God" -- and used it as a bridge to proclaim the God they were unknowingly worshipping: the creator who "does not live in temples built by human hands" and who commands all people everywhere to repent, because he has set a day to judge the world through the man he raised from the dead.',
    'The mention of a bodily resurrection split his audience: some sneered, some wanted to hear more later, and a few, including a council member named Dionysius and a woman named Damaris, believed. The rocky outcrop known as the Areopagus, below the Acropolis, remains a visitable site in Athens today, with a plaque bearing the text of Paul\u2019s speech.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 17:16-34 narrates the whole episode: Paul\u2019s distress at Athens\u2019s idolatry, his daily reasoning in the marketplace, his being brought to the Areopagus, and his speech there built around the "Unknown God" altar.' },
    { basis: 'tradition', text: 'The rocky outcrop below the Acropolis has been identified as the biblical Areopagus (literally "Hill of Ares," the Greek god of war, hence the Latin name "Mars Hill") since antiquity, consistent with its known historical role as Athens\u2019s council and philosophical meeting place.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Altars dedicated to unnamed or unknown gods are attested in ancient Greek sources from this general period, lending credibility to the detail Paul references, even though the specific altar he saw is not independently identified.' },
    { basis: 'evidence', text: 'The Areopagus was Athens\u2019s governing and judicial council, and public philosophical speech was a regular activity there, matching Luke\u2019s description in Acts.' },
  ],
  spiritual: 'Paul does not begin by condemning his audience\u2019s idolatry; he begins with something true he observed in their own culture, "To an Unknown God," and builds a bridge from it to the gospel. His approach models engaging an audience\u2019s own genuine searching rather than dismissing it outright.',
  application: ['Notice something genuinely true or searching in a friend or colleague\u2019s own worldview this week, and use it as a bridge in conversation rather than starting from confrontation.', 'Read Paul\u2019s actual speech (Acts 17:22-31) slowly, noticing how much common ground he establishes before he ever mentions Jesus by name.', 'Pray for someone you know who, like this Athenian audience, is genuinely searching even if they would not describe it that way.'],
  topics: ['Evangelism', 'Paul\u2019s missionary journeys', 'Engaging culture'], characters: ['Paul', 'Dionysius', 'Damaris'], miracles: [], events: ['Paul\u2019s Sermon at the Areopagus'],
  prayerAnchors: ['an unknown God', 'the Areopagus'],
  scripture: [
    { reference: 'Acts 17:16-21', summary: 'Paul, distressed by Athens\u2019s idolatry, reasons daily in the marketplace, and is brought to the Areopagus to explain his teaching.' },
    { reference: 'Acts 17:22-31', summary: 'Paul builds his speech from an altar inscribed "To an Unknown God," proclaiming the true God and the coming judgment through the risen Jesus.' },
    { reference: 'Acts 17:32-34', summary: 'The mention of resurrection divides his audience; some sneer, some want to hear more, and a few, including Dionysius and Damaris, believe.' },
  ],
  prayer: 'Lord, at the Areopagus Paul found something true in a culture that did not yet know you, "an unknown God," and used it to point toward you. Give me that same eye for genuine common ground with people who do not yet know you, rather than starting from confrontation. Let me trust that you are already at work in someone\u2019s searching before I ever say a word to them. Amen.',
  reflection: 'Where might you find genuine common ground with someone who does not yet share your faith, the way Paul found "an unknown God" in Athens\u2019s own culture?', reflectionQuestions: ['How does it change your approach to a hard conversation to look first for what is genuinely true in the other person\u2019s own perspective?', 'The resurrection specifically divided Paul\u2019s audience. What part of the gospel do you find hardest to say plainly, even when you believe it?'],
  interestingFacts: ['"Mars Hill" is simply the Latin translation of "Areopagus" ("Hill of Ares"), the Greek god of war -- both names refer to the same rocky outcrop below the Acropolis.', 'A bronze plaque at the site today bears the full Greek text of Paul\u2019s speech from Acts 17.', 'The Areopagus functioned as a real governing and judicial council in ancient Athens, not merely an informal meeting spot.'],
};

const ephesus: Pack = {
  ...base, id: 'dev-ephesus-ancient-city', name: 'Ephesus', country: 'Turkey (near modern Selcuk)', region: 'Asia Minor', modernSetting: 'An extensively excavated ancient city near Selcuk, including the Library of Celsus, a large theater, and the remains of the Temple of Artemis',
  story: [
    'Paul spent roughly three years in Ephesus, longer than in almost any other city on his missionary journeys, teaching daily and seeing extraordinary growth in the young church there -- so much so that local silversmiths who made shrines of the goddess Artemis, whose great temple stood in the city, saw their trade genuinely threatened by the spread of the gospel.',
    'A silversmith named Demetrius stirred up a riot, and a mob filled the city\u2019s large theater shouting "Great is Artemis of the Ephesians!" for about two hours before a city official calmed the crowd and dispersed it. Paul had intended to address the crowd himself but was restrained by his own friends and the city\u2019s officials for his safety.',
    'Ephesus later became one of the seven churches addressed directly in the book of Revelation (2:1-7), commended for its perseverance but warned for having "forsaken the love you had at first." The city today is one of the best-preserved ancient sites in the Mediterranean, with the Library of Celsus and the great theater, large enough to hold the riot described in Acts, still standing.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 19:1-41 narrates Paul\u2019s extended ministry in Ephesus and the riot stirred up by Demetrius the silversmith, centered on the city\u2019s great theater.' },
    { basis: 'account', text: 'Revelation 2:1-7 addresses the church in Ephesus directly, commending its perseverance and doctrinal discernment but warning it for having "forsaken the love you had at first."' },
    { basis: 'tradition', text: 'Ephesus is also traditionally associated with the later years of the apostle John and with Mary\u2019s own final years, though neither tradition rests on the same direct textual evidence as Paul\u2019s documented ministry there.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Ephesus\u2019s Temple of Artemis was one of the Seven Wonders of the Ancient World, and the city\u2019s identity and economy were genuinely tied to Artemis worship, consistent with the silversmiths\u2019 described economic motive for opposing Paul.' },
    { basis: 'evidence', text: 'The city\u2019s large theater, excavated and still standing, held an estimated 25,000 people -- large enough to accommodate the riot Acts 19 describes.' },
  ],
  spiritual: 'The Ephesian riot is driven by a real, acknowledged economic motive, not purely religious conviction -- the gospel\u2019s spread was genuinely disrupting the silversmiths\u2019 trade. Revelation\u2019s later warning to this same church, that it had "forsaken the love you had at first," shows that even a doctrinally sound, hard-working church can lose something essential over time.',
  application: ['Consider what in your own life might be genuinely threatened, materially or otherwise, by taking your faith more seriously -- and bring that honestly to God rather than avoiding the question.', 'Read Revelation 2:1-7 slowly as a self-check: can a church (or your own faith) be doctrinally sound and still have "forsaken the love you had at first"?', 'Pray today specifically for a renewed first love for Christ, not just continued faithful routine.'],
  topics: ['Paul\u2019s missionary journeys', 'The Seven Churches of Revelation', 'First love'], characters: ['Paul', 'Demetrius'], miracles: [], events: ['Paul\u2019s Ministry in Ephesus', 'The Riot of the Silversmiths'],
  prayerAnchors: ['Great is Artemis', 'the love you had at first'],
  scripture: [
    { reference: 'Acts 19:23-34', summary: 'Demetrius the silversmith stirs up a riot over the economic threat Paul\u2019s preaching poses to the Artemis trade.' },
    { reference: 'Acts 19:35-41', summary: 'A city official calms the crowd of some 25,000 people filling the theater and disperses them.' },
    { reference: 'Revelation 2:1-7', summary: 'The risen Christ commends the Ephesian church\u2019s perseverance but warns that it has "forsaken the love you had at first."' },
  ],
  prayer: 'Lord, in Ephesus a crowd once shouted "Great is Artemis" for two hours rather than hear the truth Paul brought -- and the church that grew up in that same city still had to be told it had forsaken the love you had at first. I don\u2019t want faithful routine to quietly replace real love for you in my own life. Renew in me today the love I had when I first knew you, not just the habits that came after it. Amen.',
  reflection: 'Can your own faith be outwardly faithful and doctrinally sound, the way Ephesus\u2019s was, while still having quietly "forsaken the love you had at first"? What would it take to notice if that were happening?', reflectionQuestions: ['What in your own life might be genuinely threatened, practically or materially, by taking your faith more seriously, the way the silversmiths\u2019 trade was threatened by Paul\u2019s preaching?', 'What would renewing your "first love" for Christ actually look like this week, concretely?'],
  interestingFacts: ['Ephesus\u2019s Temple of Artemis was one of the Seven Wonders of the Ancient World, though almost nothing of it survives above ground today.', 'The excavated theater at Ephesus held an estimated 25,000 people, large enough for the riot described in Acts 19.', 'Ephesus is the first of the seven churches addressed in the book of Revelation (chapters 2-3), making it a site tied to both Paul\u2019s ministry and John\u2019s later writing.'],
};

const philippi: Pack = {
  ...base, id: 'dev-philippi-ancient-site', name: 'Philippi', country: 'Greece (near modern Kavala)', region: 'Macedonia', modernSetting: 'An extensively excavated archaeological site in northern Greece, including a forum, theater, and the remains of a prison traditionally associated with Paul and Silas',
  story: [
    'Philippi was the first city in Europe where Paul preached, following a vision of a man from Macedonia pleading, "Come over and help us." There, beside a river where women gathered for prayer, a merchant named Lydia became one of his first converts, opening her home to Paul\u2019s team.',
    'After Paul freed a slave girl from a spirit that had made her owners money through fortune-telling, her furious owners had Paul and Silas stripped, beaten, and thrown into prison. At midnight, while the two men were singing hymns with their feet in stocks, a sudden earthquake shook the prison open and loosened every prisoner\u2019s chains -- and rather than escape, Paul stopped the terrified jailer from taking his own life, leading to the jailer\u2019s own conversion and baptism that same night.',
    'Philippi is no longer an inhabited city today but an extensively excavated archaeological site in northern Greece, including a forum, a large theater, and the remains of a building traditionally associated with Paul and Silas\u2019s imprisonment. Paul\u2019s later letter to the Philippians, written warmly from a later imprisonment, reflects his deep affection for this specific congregation.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 16:11-15 narrates Paul\u2019s arrival in Philippi and Lydia\u2019s conversion; Acts 16:16-34 narrates the exorcism of the slave girl, the beating and imprisonment of Paul and Silas, the midnight earthquake, and the jailer\u2019s conversion.' },
    { basis: 'tradition', text: 'A vaulted structure at the archaeological site has been traditionally associated with Paul and Silas\u2019s imprisonment since at least the Byzantine period, though this identification rests on tradition rather than a textual or inscriptional confirmation naming the event.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Philippi\u2019s extensively excavated forum, theater and city walls confirm it as a major Roman colony of the period, consistent with Acts\u2019s description and with Paul\u2019s own appeal to his Roman citizenship there (Acts 16:37).' },
    { basis: 'evidence', text: 'Paul\u2019s later letter to the Philippians, likely written from a Roman imprisonment, is notably warmer in tone than several of his other letters, reflecting an especially close relationship with this particular church.' },
  ],
  spiritual: 'Paul and Silas sing hymns at midnight while still in chains, before the earthquake ever comes -- their praise is not a response to the rescue but precedes it. Paul\u2019s instinct afterward is to stop the jailer\u2019s suicide rather than escape, turning what could have been simply his own deliverance into someone else\u2019s salvation.',
  application: ['Notice whether your own praise tends to wait for circumstances to improve first, or whether you can genuinely praise God while still "in chains," the way Paul and Silas did.', 'Consider Paul\u2019s instinct in the moment of his own freedom to stop and save someone else first -- where might God be asking you to do the same this week?', 'Read Philippians, written later from another imprisonment, as a letter from someone who already knew real hardship in this very city -- let that context shape how you read its repeated call to joy.'],
  topics: ['Paul\u2019s missionary journeys', 'Praise in hardship', 'Conversion'], characters: ['Paul', 'Silas', 'Lydia', 'The Philippian jailer'], miracles: ['The earthquake that opens the prison'], events: ['Paul\u2019s Imprisonment in Philippi', 'The Conversion of Lydia', 'The Conversion of the Philippian Jailer'],
  prayerAnchors: ['Paul and Silas', 'singing hymns'],
  scripture: [
    { reference: 'Acts 16:11-15', summary: 'Paul arrives in Philippi; Lydia, a merchant of purple cloth, becomes one of his first European converts.' },
    { reference: 'Acts 16:16-24', summary: 'Paul frees a slave girl from a spirit of fortune-telling; her furious owners have Paul and Silas beaten and imprisoned.' },
    { reference: 'Acts 16:25-34', summary: 'At midnight, Paul and Silas sing hymns in chains; an earthquake opens the prison, and the terrified jailer and his household are converted and baptized that same night.' },
  ],
  prayer: 'Lord, Paul and Silas were singing hymns to you at midnight while still in chains, before any earthquake came to free them. Teach me that kind of praise, not only the kind that waits for rescue to arrive first. And when my own freedom does come, give me Paul\u2019s instinct to look for who else needs saving in that same moment, not just my own relief. Amen.',
  reflection: 'Can you genuinely praise God in a hard circumstance that has not yet changed, the way Paul and Silas did at midnight in a Philippian prison?', reflectionQuestions: ['Where might God be asking you to look out for someone else\u2019s need in the very moment of your own relief or freedom, as Paul did for the jailer?', 'What does Lydia\u2019s quiet, immediate hospitality after her own conversion suggest about what a genuine first response to faith can look like?'],
  interestingFacts: ['Philippi is no longer inhabited; it survives today only as an extensively excavated archaeological park in northern Greece.', 'A vaulted structure at the site has long been traditionally shown to visitors as the prison of Paul and Silas, though this identification rests on tradition rather than inscriptional proof.', 'Paul\u2019s letter to the Philippians is notably warmer and more affectionate in tone than several of his other letters, reflecting his close bond with this specific church.'],
};

const ur: Pack = {
  ...base, id: 'dev-ur-of-the-chaldeans', name: 'Ur of the Chaldeans', country: 'Iraq (near Nasiriyah)', region: 'Mesopotamia', modernSetting: 'An excavated ancient Sumerian city near modern Nasiriyah, dominated by its restored ziggurat, first excavated by Leonard Woolley in the 1920s-30s',
  story: [
    'Before he was ever called Abraham, he was Abram of Ur -- a city in southern Mesopotamia, in what is now Iraq, with its own established religious and family ties, where he lived with his father Terah, his wife Sarai and his nephew Lot. Genesis records Terah\u2019s family first setting out from Ur toward Canaan, but settling instead partway at Haran.',
    'It was from Haran, after Terah\u2019s death, that God called Abram to leave his country, his people and his father\u2019s household for a land God would show him, with a promise to make him into a great nation and bless the whole earth through him. Hebrews 11:8 remembers this moment pointedly: Abram "went out, not knowing where he was going."',
    'Ur was a real, major Sumerian city, not a legendary or symbolic place -- its ruins, including a massive ziggurat dedicated to the moon god Nanna, were excavated by the British archaeologist Leonard Woolley between 1922 and 1934, uncovering a sophisticated urban civilization with writing, law and long-distance trade centuries before Abram\u2019s own likely lifetime.',
  ],
  heritage: [
    { basis: 'account', text: 'Genesis 11:27-32 identifies Ur of the Chaldeans as Abram\u2019s family\u2019s starting point, with Haran as their waypoint; Genesis 12:1-9 and Hebrews 11:8 describe the call that sent Abram onward from Haran toward Canaan.' },
    { basis: 'disputed', text: 'Some scholars question whether the great excavated site near Nasiriyah is the same "Ur of the Chaldeans" Genesis names, since "Chaldeans" is a later ethnic term than the site\u2019s main period of occupation; a northern Mesopotamian location for the biblical Ur has also been proposed, though the southern site remains the most widely held identification.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Leonard Woolley\u2019s excavations at Ur (1922-1934) uncovered a major Sumerian city with a large ziggurat, royal tombs and evidence of writing and long-distance trade, confirming it as a real, sophisticated urban center of the period associated with the patriarchal narratives.' },
    { basis: 'evidence', text: 'The ziggurat visible at the site today has been partially restored; its lower stages are original ancient construction.' },
  ],
  spiritual: 'Leaving Ur meant leaving real, established social and economic security, not an abstract risk -- Abram\u2019s obedience was costly in concrete terms. Hebrews 11:8\u2019s description, going "not knowing where he was going," names faith as trusting God\u2019s character even without seeing the whole path ahead.',
  application: ['Where is God currently asking you to take a step before you can see the whole path, the way Abram left Ur without knowing his destination?', 'Consider what "established security" you might be holding onto more tightly than your trust in God\u2019s direction.', 'Read Hebrews 11:8-10 slowly, noticing that even Abraham himself did not live to see the promise\u2019s full fulfillment, yet is commended for the faith of the journey itself.'],
  topics: ['Abraham', 'Faith and obedience', 'The patriarchs'], characters: ['Abram (Abraham)', 'Terah', 'Sarai (Sarah)', 'Lot'], miracles: [], events: ['The Call of Abram'],
  prayerAnchors: ['Ur of the Chaldeans', 'not knowing where he was going'],
  scripture: [
    { reference: 'Genesis 11:27-32', summary: 'Terah\u2019s family, including Abram, Sarai and Lot, sets out from Ur of the Chaldeans toward Canaan but settles at Haran.' },
    { reference: 'Genesis 12:1-9', summary: 'God calls Abram from Haran to a land he will show him, with a promise to make him into a great nation.' },
    { reference: 'Hebrews 11:8', summary: 'Abram is commended for going out "not knowing where he was going," the model of faith as trust without full sight.' },
  ],
  prayer: 'Lord, you called Abram out of Ur of the Chaldeans toward a land he could not yet see, and he went, "not knowing where he was going." I don\u2019t always know where your calling will lead me either. Give me Abram\u2019s willingness to leave what is familiar and secure, trusting your character even without seeing the whole path. Amen.',
  reflection: 'Where is God currently asking you to take a step before you can see the whole path, the way Abram left Ur without knowing his destination?', reflectionQuestions: ['What "established security," like the one Abram left behind in Ur, do you find hardest to imagine leaving?', 'Does knowing Ur was a real, sophisticated city -- not a small or primitive place -- change how costly Abram\u2019s obedience feels to you?'],
  interestingFacts: ['Leonard Woolley\u2019s 1920s-30s excavations at Ur also uncovered elaborate royal tombs with gold jewelry and musical instruments, now held partly by the British Museum and the Penn Museum.', 'The ziggurat at Ur was dedicated to Nanna, the Sumerian moon god -- a reminder of the religious world Abram\u2019s family left behind.', 'Ur\u2019s excavated archives include some of the earliest known written law codes, predating the more famous Code of Hammurabi.'],
};

const hebron: Pack = {
  ...base, id: 'dev-cave-of-machpelah', name: 'Hebron (Cave of the Patriarchs)', country: 'West Bank (Hebron)', region: 'Judea', modernSetting: 'The Cave of the Patriarchs (Ibrahimi Mosque / Tomb of the Patriarchs), a monumental enclosure built by Herod the Great over the traditional burial cave, still a functioning site of Jewish and Muslim worship',
  story: [
    'When Sarah died, Abraham had no land of his own in Canaan -- he was, in his own words, "a foreigner and stranger" among the people there. He bought the cave of Machpelah and the field around it from Ephron the Hittite, in a transaction Genesis records in careful legal detail, as his first piece of owned land in the land God had promised him.',
    'That same cave became the burial place of Abraham himself, and later of Isaac, Rebekah, Jacob and Leah -- effectively the patriarchal family tomb. Genesis 25 records Isaac and Ishmael, whose families had been separated under painful circumstances, coming together to bury their father there.',
    'The massive stone enclosure that still stands over the traditional cave today was built by Herod the Great in the first century BC, using the same monumental building style as his expansion of the Jerusalem Temple Mount -- making it one of the few Herodian structures still in continuous religious use, now shared between a mosque and a synagogue.',
  ],
  heritage: [
    { basis: 'account', text: 'Genesis 23 narrates Abraham\u2019s careful legal purchase of the cave of Machpelah and its field from Ephron the Hittite as a burial place for Sarah.' },
    { basis: 'account', text: 'Genesis 25:7-10 and later passages record Abraham, Isaac, Rebekah, Jacob and Leah all buried in the same cave.' },
    { basis: 'tradition', text: 'The specific cave beneath the Herodian enclosure has not been excavated or opened in modern times out of respect for its ongoing religious use, so its contents are not independently verified; the site\u2019s identification as Machpelah rests on a continuous, very old tradition rather than archaeological excavation of the cave itself.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The massive stone enclosure (haram) over the cave was built by Herod the Great in the first century BC, using the same large, finely dressed ashlar masonry as his Temple Mount expansion in Jerusalem, making it one of the best-preserved Herodian structures anywhere.' },
    { basis: 'evidence', text: 'Genesis 23\u2019s purchase account uses real, period-appropriate Hittite legal and commercial conventions for land transactions, a detail scholars have noted as consistent with the narrative\u2019s claimed setting.' },
  ],
  spiritual: 'Abraham\u2019s first owned land in the promise was not a palace or a field to farm, but a grave -- bought while still, in his own words, "a foreigner and stranger." The promise of land began with a down payment of grief, long before it was ever fully possessed.',
  application: ['Consider how Abraham held the promise and the waiting together -- owning only a burial cave while still trusting a much larger promise he would not see fulfilled in his lifetime.', 'Isaac and Ishmael, estranged for much of their lives, came together at their father\u2019s burial. Is there a relationship in your life where a shared loss might be an occasion for reconciliation rather than more distance?', 'Read Genesis 23 slowly, noticing how much careful, ordinary detail Scripture gives to something as unglamorous as a real-estate transaction.'],
  topics: ['Abraham', 'The patriarchs', 'Grief and promise'], characters: ['Abraham', 'Sarah', 'Isaac', 'Ishmael', 'Jacob'], miracles: [], events: ['The Death of Abraham'],
  prayerAnchors: ['cave of Machpelah', 'a foreigner and stranger'],
  scripture: [
    { reference: 'Genesis 23:1-20', summary: 'Abraham buys the cave of Machpelah from Ephron the Hittite as a burial place for Sarah, calling himself "a foreigner and stranger" among the people there.' },
    { reference: 'Genesis 25:7-11', summary: 'Abraham dies and is buried beside Sarah at Machpelah by his sons Isaac and Ishmael together.' },
    { reference: 'Genesis 49:29-33', summary: 'Jacob, near death, instructs his sons to bury him in the same cave of Machpelah with his fathers.' },
  ],
  prayer: 'Lord, Abraham\u2019s first owned piece of the land you promised him was the cave of Machpelah, a grave bought while he still called himself a foreigner and stranger there. Teach me to hold your promises and my own unfinished waiting together, the way he did. And where there is a broken relationship in my own life, bring the kind of reconciliation Isaac and Ishmael found at their father\u2019s burial. Amen.',
  reflection: 'Is there a relationship in your life where a shared loss might be an occasion for reconciliation rather than more distance, the way it was for Isaac and Ishmael at Machpelah?', reflectionQuestions: ['How does it change the promise of "the land" to know Abraham\u2019s own first owned piece of it was a burial cave, not a home?', 'What does Abraham\u2019s self-description, "a foreigner and a stranger," suggest about how he held the promise while still waiting for it?'],
  interestingFacts: ['The Herodian enclosure over the cave uses the same monumental ashlar masonry style as Herod\u2019s expansion of the Jerusalem Temple Mount, built in the same general period.', 'The site today is shared between the Ibrahimi Mosque and a synagogue, reflecting its standing in both Jewish and Muslim tradition as the patriarchs\u2019 burial place.', 'The cave itself, beneath the visible enclosure, has not been opened or excavated in modern times.'],
};

const beersheba: Pack = {
  ...base, id: 'dev-beersheba-wells', name: 'Beersheba', country: 'Israel (Negev)', region: 'Negev', modernSetting: 'Tel Be\u2019er Sheva, an excavated biblical-era city mound near the modern city of Beersheba, with ancient wells nearby traditionally associated with Abraham and Isaac',
  story: [
    'Beersheba sits at the edge of the Negev, where the land turns to desert -- a natural place to need a reliable well. Genesis records both Abraham and, a generation later, Isaac digging and defending wells there, and making formal treaties with the local ruler Abimelech over water rights, a real and valuable resource in that arid region.',
    'The name "Beersheba" itself plays on two Hebrew meanings Genesis highlights directly: "well of the oath" (from the treaty sworn there) and "well of seven" (from the seven lambs Abraham gave as part of the agreement). Abraham planted a tamarisk tree at Beersheba and called on the name of the Lord there (Genesis 21:33).',
    'The site today includes Tel Be\u2019er Sheva, an excavated mound with a well at its base traditionally associated with these accounts, and the city of Beersheba\u2019s own modern "Abraham\u2019s Well" site -- both show real ancient wells in the area, though neither can be proven to be the literal well Abraham or Isaac dug.',
  ],
  heritage: [
    { basis: 'account', text: 'Genesis 21:22-34 narrates Abraham\u2019s treaty with Abimelech over a well at Beersheba, and the naming of the place.' },
    { basis: 'account', text: 'Genesis 26:17-33 narrates a parallel story a generation later: Isaac re-digging his father\u2019s wells and making his own treaty with Abimelech at Beersheba.' },
    { basis: 'tradition', text: 'The specific well shown to visitors today as "Abraham\u2019s Well" is a well of genuine antiquity, but it cannot be proven to be the literal well of Genesis 21 or 26; the identification rests on long-standing local tradition.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Tel Be\u2019er Sheva, excavated nearby, shows a fortified Iron Age city with a sophisticated water system, confirming Beersheba as a real, significant settlement at the edge of the Negev in the biblical period.' },
    { basis: 'evidence', text: 'A well of genuine ancient date survives near the modern city, consistent with Genesis\u2019s description of Beersheba as defined by its wells, even though it cannot be matched to a specific patriarchal account.' },
  ],
  spiritual: 'Water in the Negev was not a convenience but survival itself, which is why the wells at Beersheba needed treaties, not just digging. Both Abraham and Isaac made peace with a rival over something they could have simply fought for -- choosing a costly, patient treaty over an easier, more immediate claim.',
  application: ['Consider a situation where you could simply assert a claim, like a well you dug yourself, but where a costly, patient peace might be the better path, as it was for Abraham and Isaac.', 'Notice how Isaac, a full generation later, has to re-dig and re-defend the very same wells his father already secured -- some peace has to be renewed, not just won once.', 'Call on the name of the Lord today in an ordinary place, the way Abraham did at Beersheba, rather than waiting for a dramatic or sacred setting.'],
  topics: ['Abraham', 'Isaac', 'Peacemaking'], characters: ['Abraham', 'Isaac', 'Abimelech'], miracles: [], events: ['Abraham\u2019s Treaty at Beersheba'],
  prayerAnchors: ['Beersheba', 'well of the oath'],
  scripture: [
    { reference: 'Genesis 21:22-34', summary: 'Abraham and Abimelech make a treaty over a well at Beersheba; Abraham plants a tamarisk tree and calls on the name of the Lord there.' },
    { reference: 'Genesis 26:17-33', summary: 'A generation later, Isaac re-digs his father\u2019s wells and makes his own treaty with Abimelech at the same place.' },
    { reference: 'Genesis 46:1-4', summary: 'Jacob stops at Beersheba on his way to Egypt and receives a reassuring vision from God before continuing the journey.' },
  ],
  prayer: 'Lord, at Beersheba, the well of the oath, Abraham and later Isaac chose costly, patient peace over an easier claim to water they needed to survive. Give me that same willingness to make peace rather than simply assert what I could take. Thank you that you meet your people in ordinary places, the way Abraham called on your name beside an ordinary well. Amen.',
  reflection: 'Where in your own life could you simply assert a claim, the way Abraham could have simply kept his well by force, but where a costly, patient peace might be the better path?', reflectionQuestions: ['What does it mean to you that Isaac had to re-secure the very same wells his father already won, a full generation later?', 'Where do you most need to "call on the name of the Lord," as Abraham did, in an ordinary rather than a dramatic setting?'],
  interestingFacts: ['Tel Be\u2019er Sheva, the excavated mound near modern Beersheba, has a sophisticated ancient water system including a deep well and underground cisterns.', 'The Hebrew name "Beersheba" carries a double meaning Genesis plays on directly: "well of the oath" and "well of seven."', 'Modern Beersheba\u2019s "Abraham\u2019s Well" site shows a well of genuine ancient date, though it cannot be proven to be the specific well of Genesis 21 or 26.'],
};

const josephGranaries: Pack = {
  ...base, id: 'dev-great-pyramids-giza', name: 'The Great Pyramids of Giza', country: 'Egypt', region: 'Giza Plateau, Nile Valley', modernSetting: 'The Giza pyramid complex outside modern Cairo, including the Pyramid of Khafre, built as royal tombs roughly two thousand years before Joseph\u2019s likely lifetime',
  story: [
    'Giza\u2019s three great pyramids -- most famously those of Khufu, Khafre and Menkaure -- were built as royal tombs in Egypt\u2019s Old Kingdom, around the 26th century BC, during the Fourth Dynasty. They are among the oldest and largest stone monuments on earth, built roughly two thousand years before Joseph is traditionally thought to have lived, and they remain Egypt\u2019s most recognizable ancient wonder.',
    'A popular legend, repeated for centuries, claims the pyramids were actually built as Joseph\u2019s grain storehouses from Genesis. This is a widely held misconception, not a historical finding: the pyramids are solid royal tombs built many centuries before Joseph\u2019s likely lifetime, and their narrow internal passages and burial chambers would have made them useless as granaries in any case. Real evidence for large-scale Egyptian grain storage in later periods comes instead from separate, purpose-built granary structures and administrative records, not from the pyramids themselves.',
    'Joseph\u2019s own story belongs to a much later and different setting. Sold into slavery by his own brothers, Joseph rose from an Egyptian prison to become the official in charge of surviving a famine, after Pharaoh put him in charge of storing surplus grain during seven years of plenty to prepare for seven years of severe famine. When the famine reached Canaan, it was this stored grain that brought Joseph\u2019s own brothers to Egypt to buy food -- setting up one of Scripture\u2019s most striking reconciliation stories, where Joseph forgives the brothers who once sold him into slavery. Nothing in Genesis places this story at Giza or ties it to any pyramid.',
  ],
  heritage: [
    { basis: 'account', text: 'Genesis 41 narrates Joseph\u2019s rise to power, his interpretation of Pharaoh\u2019s dreams, and his plan to store grain through seven years of plenty before seven years of famine -- a separate time, place and structure from the Giza pyramids pictured here.' },
    { basis: 'account', text: 'Genesis 42-45 narrates the famine reaching Canaan, Joseph\u2019s brothers coming to Egypt for grain, and Joseph eventually revealing himself and forgiving them.' },
    { basis: 'disputed', text: 'The popular claim that the Great Pyramids were built as Joseph\u2019s granaries is a long-repeated legend, not a scholarly finding; Egyptologists date the pyramids\u2019 construction to Egypt\u2019s Old Kingdom (Fourth Dynasty, roughly the 26th century BC), centuries before Joseph\u2019s likely timeframe, and their design (solid stone interiors, narrow passages built for royal burial) is inconsistent with large-scale grain storage.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Archaeology and ancient inscriptions securely date the Giza pyramids to Egypt\u2019s Old Kingdom, Fourth Dynasty (circa 2600-2500 BC): the Pyramid of Khafre pictured in this footage was built for the pharaoh Khafre as a royal tomb, the second-largest of the three main Giza pyramids.' },
    { basis: 'evidence', text: 'Ancient Egyptian administrative records and archaeology confirm the practical reality of organized state grain storage and famine management in later periods, even though it is not tied to the specific pyramid structures at Giza.' },
    { basis: 'evidence', text: 'Egyptian officials with titles resembling Joseph\u2019s described role (overseer of granaries, second to Pharaoh) are independently attested in Egyptian sources from various periods, lending plausibility to the kind of office Genesis describes, without confirming Joseph\u2019s own historicity directly or connecting it to Giza.' },
  ],
  spiritual: 'Joseph names the meaning of his own suffering directly to the brothers who caused it: "you intended to harm me, but God intended it for good." He does not minimize what was done to him, but reframes its ultimate purpose without excusing the wrong -- a story worth knowing accurately, in its own time and place, rather than attached to a monument it never touched.',
  application: ['Read Genesis 50:20 slowly, and consider a painful chapter of your own story where you might, like Joseph, eventually be able to say God intended it for good without pretending the wrong itself didn\u2019t happen.', 'Notice how long Joseph\u2019s reconciliation with his brothers takes -- years of testing and process, not an instant decision -- before he reveals himself and forgives them.', 'Where popular legend (like the pyramid-granary claim) has replaced a less dramatic but more solid truth, let this be a small reminder to check sources rather than repeat what is simply widely believed, even about places connected to Scripture.'],
  topics: ['Ancient Egypt', 'Joseph', 'Forgiveness'], characters: ['Joseph', 'Pharaoh', 'Joseph\u2019s brothers'], miracles: [], events: ['Pharaoh\u2019s Dreams Interpreted', 'Joseph Reveals Himself to His Brothers'],
  prayerAnchors: ['you intended to harm me', 'seven years of famine'],
  scripture: [
    { reference: 'Genesis 41:14-40', summary: 'Joseph interprets Pharaoh\u2019s dreams and is put in charge of storing grain through seven years of plenty before seven years of famine.' },
    { reference: 'Genesis 42:1-8', summary: 'Famine reaches Canaan, and Joseph\u2019s brothers come to Egypt to buy grain, not recognizing him.' },
    { reference: 'Genesis 50:15-21', summary: 'Joseph reassures his brothers after their father\u2019s death: "you intended to harm me, but God intended it for good."' },
  ],
  prayer: 'Lord, Joseph was sold into slavery by his own brothers, and prepared a nation through seven years of famine before he could say to them, "you intended to harm me, but God intended it for good." I carry my own chapters of real harm done to me. Teach me, in your timing and not before, to trust that you can bring good even from what was genuinely wrong, without ever pretending the wrong itself was fine. Amen.',
  reflection: 'Is there a painful chapter of your own story where you might, like Joseph, eventually be able to say God intended it for good, without pretending the wrong itself didn\u2019t happen?', reflectionQuestions: ['How long did Joseph\u2019s own process of testing and reconciliation take before he revealed himself to his brothers -- what does that suggest about your own timeline for forgiveness?', 'Why might a dramatic but false explanation (like the pyramid-granary legend) spread more easily than a less exciting, better-evidenced one?'],
  interestingFacts: ['The Pyramid of Khafre, the second-largest of the three main Giza pyramids, was built as a royal tomb for the pharaoh Khafre during Egypt\u2019s Fourth Dynasty, roughly the 26th century BC -- about two thousand years before Joseph\u2019s likely biblical timeframe.', 'The pyramids\u2019 solid stone interiors and narrow burial passages would have made poor grain storage even if the timeline worked, which it does not.', 'Ancient Egyptian officials held titles resembling "overseer of granaries" and "second to the king" in various periods, showing the kind of office Genesis describes was a real category of position -- just not one connected to the pyramids themselves.'],
};

const cityOfDavid: Pack = {
  ...base, id: 'dev-city-of-david-excavation', name: 'The City of David', country: 'Israel (Jerusalem)', region: 'Jerusalem', modernSetting: 'An active archaeological excavation site just south of Jerusalem\u2019s Old City walls, built over the original, much smaller Jebusite and early Israelite settlement',
  story: [
    'Before Jerusalem was the sprawling walled city of later centuries, it was a small, well-defended Jebusite stronghold on a narrow ridge above the Gihon Spring. David captured it from the Jebusites by a surprise attack, reportedly through its water shaft, and made it his new capital -- a politically neutral site belonging to neither the northern nor southern tribes, binding a newly united kingdom together.',
    'David renamed it the City of David and brought the ark of the covenant there, making it both his political and spiritual capital. 2 Samuel records his famous, uninhibited dance before the ark as it entered the city -- an act his wife Michal despised, but which David defended as worship offered without regard for his own dignity.',
    'What is now called "the City of David" is an active excavation site today, continually uncovering new finds beneath and around the original ridge, including sections of the ancient water system David\u2019s forces may have used and layers of occupation stretching from the Jebusite period through the First and Second Temple eras.',
  ],
  heritage: [
    { basis: 'account', text: '2 Samuel 5:6-10 narrates David\u2019s capture of the Jebusite stronghold, renamed the City of David, and his recognition that the Lord was with him as he grew stronger.' },
    { basis: 'account', text: '2 Samuel 6 narrates David bringing the ark of the covenant into the city, including his uninhibited dance before it and Michal\u2019s contempt for him.' },
    { basis: 'disputed', text: 'The precise means of David\u2019s capture of the city -- traditionally read as an attack through a water shaft (2 Samuel 5:8) -- is debated among archaeologists, since the Hebrew term is unclear and the water-system features excavated at the site have been dated and interpreted differently by different teams.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Ongoing excavation at the City of David site has uncovered continuous occupation layers from the Jebusite period through the First and Second Temple eras, confirming it as the original, much smaller core of what later became the walled city of Jerusalem.' },
    { basis: 'evidence', text: 'A large stepped stone structure and adjoining structure at the site are dated by some archaeologists to the 10th century BC and identified as remains consistent with the scale of David\u2019s own capital.' },
  ],
  spiritual: 'David dances before the ark "with all his might," unconcerned with how undignified it looks to onlookers -- an image of worship offered without self-consciousness, even at the cost of his own wife\u2019s contempt. The City of David becomes his capital not for its size or grandeur but because it was the place God had given him to secure.',
  application: ['Consider where self-consciousness or concern for how you appear might be holding back your own honest worship, the way Michal\u2019s judgment nearly shamed David\u2019s.', 'Read 2 Samuel 6:14-22 slowly, noticing David\u2019s own defense of his undignified worship: "I will celebrate before the Lord."', 'Notice that David\u2019s capital was chosen for strategic and unifying reasons, not grandeur -- consider where God might be calling you to a less glamorous but more genuinely useful place in your own life.'],
  topics: ['David', 'Worship', 'Jerusalem'], characters: ['David', 'Michal'], miracles: [], events: ['David Captures Jerusalem'],
  prayerAnchors: ['City of David', 'with all his might'],
  scripture: [
    { reference: '2 Samuel 5:6-10', summary: 'David captures the Jebusite stronghold and makes it his capital, the City of David.' },
    { reference: '2 Samuel 6:12-23', summary: 'David brings the ark of the covenant into the city, dancing before it "with all his might," to Michal\u2019s contempt.' },
    { reference: '1 Chronicles 11:4-9', summary: 'A parallel account of David\u2019s capture of the Jebusite stronghold and his fortification of the City of David.' },
  ],
  prayer: 'Lord, David danced before the ark with all his might, unconcerned with how undignified it looked, when he brought it into the City of David. Give me that same freedom in worship, not held back by self-consciousness or others\u2019 judgment. Thank you that you chose David\u2019s small, strategic stronghold over a grander capital -- remind me that you often work through the less glamorous places and people I might otherwise overlook. Amen.',
  reflection: 'Where might self-consciousness or concern for how you appear be holding back your own honest worship, the way Michal\u2019s judgment nearly shamed David\u2019s?', reflectionQuestions: ['What would it look like for you to "celebrate before the Lord" the way David insisted on doing, even at the cost of someone else\u2019s disapproval?', 'Why might God choose a small, strategically useful place, like David\u2019s original stronghold, over a grander and more obvious capital?'],
  interestingFacts: ['The City of David excavation is an active, ongoing dig today, continuing to uncover new finds beneath and around modern Jerusalem.', 'A large stepped stone structure at the site has been proposed by some archaeologists as part of David\u2019s own capital, though its dating and purpose remain debated.', 'The site sits just outside and below Jerusalem\u2019s current Old City walls, on the much smaller original ridge the ancient city occupied.'],
};

const solomonsTemple: Pack = {
  ...base, id: 'dev-solomons-temple-model', name: 'Solomon\u2019s Temple', country: 'Israel (Jerusalem) / United States (New York, museum model)', region: 'Jerusalem', modernSetting: 'No physical remains of Solomon\u2019s Temple survive above ground; its traditional site lies beneath the Temple Mount in Jerusalem\u2019s Old City, and architectural models (including one at the Metropolitan Museum of Art) reconstruct its likely appearance from biblical and comparative evidence',
  story: [
    'Solomon built the first Temple in Jerusalem as a permanent house for the ark of the covenant, replacing the portable tabernacle his father David had wanted to build but was told to leave to his son instead. 1 Kings describes its construction in detailed measurements, materials (cedar from Lebanon, gold overlay, carved cherubim) and the seven years the work took.',
    'At its dedication, the glory of the Lord filled the Temple so powerfully that the priests could not even continue their service (1 Kings 8:10-11) -- echoing the same cloud of glory that had filled the tabernacle in the wilderness generations earlier. Solomon\u2019s own dedication prayer acknowledges something striking: "will God really dwell on earth? The heavens, even the highest heaven, cannot contain you. How much less this temple I have built!"',
    'No physical remains of Solomon\u2019s Temple survive today -- it was destroyed by the Babylonians in 586 BC, and its traditional site beneath the Temple Mount has never been archaeologically excavated, for religious and political reasons. What can be seen today are scholarly architectural reconstructions, like the detailed model at the Metropolitan Museum of Art, built from the biblical description and comparative evidence from other ancient Near Eastern temples, not excavated ruins of the building itself.',
  ],
  heritage: [
    { basis: 'account', text: '1 Kings 5-8 narrates Solomon\u2019s construction of the Temple, its dedication, and his prayer acknowledging that no building could truly contain God.' },
    { basis: 'account', text: '2 Kings 25:8-9 records the Temple\u2019s destruction by the Babylonians under Nebuzaradan in 586 BC.' },
  ],
  historicalContext: [
    { basis: 'disputed', text: 'No archaeological excavation of the Temple Mount itself has taken place in the modern era, for religious and political reasons, so it is debated among scholars how closely Solomon\u2019s Temple\u2019s exact form matched later reconstructions, which rest on the biblical account and comparative evidence from other ancient Near Eastern temples, not on direct excavation of the building.' },
    { basis: 'evidence', text: 'Modern architectural reconstructions, including the Metropolitan Museum of Art\u2019s model, are built from 1 Kings\u2019 detailed measurements and comparison with excavated temples of similar design and period elsewhere in the ancient Near East.' },
  ],
  spiritual: 'Solomon\u2019s own dedication prayer undercuts any temptation to think the Temple somehow contained or controlled God: "will God really dwell on earth? ... How much less this temple I have built!" The builder of the greatest religious structure of his age is the first to say it could never be large enough.',
  application: ['Read 1 Kings 8:27-30 slowly, and consider where you might be tempted to locate God too narrowly -- in a building, a routine, or a particular feeling -- the way Solomon explicitly warns against.', 'Notice that the glory filled the Temple at its dedication, not at its completion of construction -- consider what in your own life is finished but not yet truly dedicated to God.', 'Reflect on the Temple\u2019s eventual destruction as part of its real history, not a footnote -- even the most glorious human achievement built for God remains fragile and temporary.'],
  topics: ['Solomon', 'Worship', 'The Temple'], characters: ['Solomon', 'David'], miracles: [], events: ['Solomon Builds the Temple'],
  prayerAnchors: ['How much less this temple', 'the glory of the Lord filled'],
  scripture: [
    { reference: '1 Kings 6:1-38', summary: 'Solomon builds the Temple in Jerusalem over seven years, with detailed materials and measurements.' },
    { reference: '1 Kings 8:10-11', summary: 'At the Temple\u2019s dedication, the glory of the Lord fills it so powerfully the priests cannot continue their service.' },
    { reference: '1 Kings 8:27-30', summary: 'Solomon\u2019s dedication prayer acknowledges that no building, however great, could truly contain God.' },
  ],
  prayer: 'Lord, the glory of the Lord filled Solomon\u2019s Temple at its dedication, and still Solomon prayed, "how much less this temple I have built!" I don\u2019t want to locate you too narrowly either -- in one building, one routine, or one feeling. Fill whatever I build for you with your glory, the way you filled Solomon\u2019s Temple, and remind me that no effort of mine could ever contain you. Amen.',
  reflection: 'Where might you be tempted to locate God too narrowly -- in a building, a routine, or a particular feeling -- the way Solomon explicitly warns against in his own dedication prayer?', reflectionQuestions: ['What in your own life is finished but not yet truly dedicated to God, the way the Temple\u2019s construction and its dedication were two separate moments?', 'Does knowing Solomon\u2019s Temple itself was eventually destroyed change how you think about building something lasting for God?'],
  interestingFacts: ['No archaeological excavation of the Temple Mount itself has ever taken place in the modern era, so reconstructions rely on the biblical text and comparable ancient temples, not excavated ruins of Solomon\u2019s building.', 'The Metropolitan Museum of Art\u2019s architectural model reconstructs the Temple\u2019s likely appearance from 1 Kings\u2019 own detailed measurements.', 'Solomon\u2019s Temple stood for roughly four centuries before its destruction by the Babylonians in 586 BC.'],
};

const babylonRuins: Pack = {
  ...base, id: 'dev-babylon-ruins', name: 'Babylon', country: 'Iraq (near Hillah)', region: 'Mesopotamia', modernSetting: 'The excavated ruins of ancient Babylon near modern Hillah, including reconstructed sections of its walls and the Ishtar Gate (the original tilework is held by the Pergamon Museum in Berlin)',
  story: [
    'Babylon was the great empire that conquered Judah, destroyed Solomon\u2019s Temple, and carried its leading citizens into exile in 586 BC -- the central trauma of the Old Testament\u2019s later history. It was also, generations earlier, the site of the tower of Babel narrative (Genesis 11), a byword in Scripture for human pride and opposition to God.',
    'It was in Babylon, in exile, that figures like Daniel served in the royal court while remaining faithful to God under real pressure -- including the famous episode of the fiery furnace and, later, Daniel\u2019s own night in a den of lions under a different Babylonian-successor king, Darius the Mede.',
    'Babylon was an enormous, genuinely impressive ancient city, not merely a symbol -- its ruins, excavated extensively in the early 20th century by German archaeologist Robert Koldewey, include sections of its massive walls and the famous blue-glazed Ishtar Gate, whose original tiles were removed to Germany and now stand reconstructed in Berlin\u2019s Pergamon Museum; a full-scale replica gate stands at the site in Iraq today.',
  ],
  heritage: [
    { basis: 'account', text: '2 Kings 25 and Daniel 1 narrate Babylon\u2019s conquest of Judah, the destruction of the Temple, and the exile of Judah\u2019s leading citizens, including Daniel, to Babylon.' },
    { basis: 'account', text: 'Daniel 3 and 6 narrate Daniel and his companions\u2019 faithfulness under Babylonian and Medo-Persian rule, including the fiery furnace and the den of lions.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Robert Koldewey\u2019s early-20th-century excavations at Babylon uncovered the city\u2019s massive walls and the Ishtar Gate, confirming Babylon as a genuinely vast and architecturally sophisticated ancient capital, consistent with its central role in the biblical narrative.' },
    { basis: 'evidence', text: 'The Ishtar Gate\u2019s original glazed-brick tiles were excavated and transported to Germany in the early 20th century; they are reconstructed and displayed today in Berlin\u2019s Pergamon Museum, while a full-scale concrete replica stands at the original site in Iraq.' },
    { basis: 'disputed', text: 'The Hanging Gardens of Babylon, one of the Seven Wonders of the Ancient World and traditionally located at Babylon itself, have never been identified archaeologically at the site; some scholars propose they may instead describe gardens at Nineveh, a separate Mesopotamian city, rather than Babylon at all.' },
  ],
  spiritual: 'Daniel and his companions remained faithful to God inside the very empire that had destroyed their homeland and taken them captive -- their faith was not contingent on favorable circumstances or being back in a "safe," familiar place. Babylon, the symbol of opposition to God in Genesis 11, becomes instead the setting where God\u2019s people bore consistent, visible witness.',
  application: ['Consider a "Babylon" in your own life -- a circumstance or environment you did not choose and would not have picked, where you are nonetheless called to remain faithful, as Daniel was.', 'Read Daniel 1:8 slowly: Daniel\u2019s faithfulness began with a small, specific, costly decision, not a dramatic public stand.', 'Notice how long Daniel served faithfully in a foreign court across multiple kings and decades -- consider what sustained, patient faithfulness (rather than one dramatic moment) might look like in your own life.'],
  topics: ['Daniel', 'Exile', 'Faithfulness under pressure'], characters: ['Daniel', 'Nebuchadnezzar', 'Darius the Mede'], miracles: ['The fiery furnace', 'Daniel in the lions\u2019 den'], events: ['Daniel in the Lions\u2019 Den', 'Daniel\u2019s Resolve'],
  prayerAnchors: ['Babylon', 'Daniel'],
  scripture: [
    { reference: '2 Kings 25:1-21', summary: 'Babylon conquers Jerusalem, destroys the Temple, and carries Judah\u2019s leading citizens into exile.' },
    { reference: 'Daniel 1:1-21', summary: 'Daniel and his companions are taken to Babylon and resolve not to defile themselves, even in small matters, while serving in the royal court.' },
    { reference: 'Daniel 6:1-28', summary: 'Daniel is thrown into a den of lions for continuing to pray faithfully, and is miraculously preserved.' },
  ],
  prayer: 'Lord, Daniel remained faithful to you in Babylon, the very empire that destroyed his homeland and carried him into exile. Give me that same faithfulness in whatever "Babylon" I find myself in -- a circumstance I did not choose and would not have picked. Let my faith not depend on being back in a safe or familiar place, but on you, wherever I am. Amen.',
  reflection: 'What "Babylon" in your own life -- a circumstance or environment you did not choose -- are you nonetheless called to remain faithful in, the way Daniel was?', reflectionQuestions: ['Daniel\u2019s faithfulness began with a small, specific, costly decision (Daniel 1:8), not a dramatic public stand. What is the small decision in front of you right now?', 'How does it change the story to know Babylon was a real, vast, architecturally impressive city -- not a symbol only, but a genuine place Daniel lived in for decades?'],
  interestingFacts: ['The Ishtar Gate\u2019s original blue-glazed tiles were excavated and taken to Germany in the early 20th century; they are displayed reconstructed in Berlin\u2019s Pergamon Museum today.', 'A full-scale replica of the Ishtar Gate, built from concrete, stands at the original site in Iraq.', 'Babylon appears in Scripture both as the literal empire of the exile and, earlier, as the setting of the tower of Babel narrative in Genesis 11 -- two separate episodes centuries apart, tied to the same place.'],
};

const nazareth: Pack = {
  ...base, id: 'dev-nazareth-village', name: 'Nazareth', country: 'Israel (Galilee)', region: 'Galilee', modernSetting: 'A modern Israeli-Arab city in Galilee, built over and around the small first-century village where Jesus grew up, with ongoing archaeological excavation uncovering homes and installations from that period',
  story: [
    'Nazareth was a small, unremarkable village in Galilee -- so obscure that Nathanael\u2019s first reaction to hearing Jesus was, "can anything good come from Nazareth?" (John 1:46). It was here that the angel Gabriel appeared to Mary with the news that she would bear the Messiah, and here that Jesus grew up: in Luke\u2019s brief summary, he grew in wisdom and stature, and in favor with God and man.',
    'Returning to Nazareth as an adult, Jesus read from Isaiah in the synagogue and declared the prophecy fulfilled in himself -- and was nearly thrown off a cliff by his own hometown neighbors for it (Luke 4:16-30), a stark early sign that Jesus\u2019s mission would not be welcomed even by those who knew him best.',
    'Archaeological excavation has confirmed Nazareth as a genuinely small, poor agricultural village in Jesus\u2019s lifetime -- recent digs have uncovered houses, cisterns and agricultural installations dating to the first century, including a dwelling found beneath a later church that some archaeologists have proposed, cautiously, may be from a home of that era, though this specific identification remains debated.',
  ],
  heritage: [
    { basis: 'account', text: 'Luke 1:26-38 narrates Gabriel\u2019s announcement to Mary in Nazareth; Luke 2:39-40 and 2:51-52 summarize Jesus\u2019s childhood there.' },
    { basis: 'account', text: 'Luke 4:16-30 narrates Jesus\u2019s rejection in the Nazareth synagogue after declaring Isaiah\u2019s prophecy fulfilled in himself.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Archaeological excavation has confirmed first-century Nazareth as a small, poor agricultural village, consistent with Nathanael\u2019s skeptical reaction in John 1:46 and with the Gospels\u2019 general picture of Jesus\u2019s humble upbringing.' },
    { basis: 'disputed', text: 'A first-century dwelling excavated beneath the Sisters of Nazareth convent has been cautiously proposed by some archaeologists as possibly the kind of home Jesus\u2019s own family might have lived in, but this specific identification is not established as fact and remains debated among scholars.' },
  ],
  spiritual: '"Can anything good come from Nazareth?" is asked by a would-be disciple, not an enemy -- showing how ordinary and unremarkable Jesus\u2019s origins genuinely were, even to people within his own movement. God\u2019s choice of Nazareth, rather than Jerusalem or a more prominent town, is itself part of the pattern of how he tends to work.',
  application: ['Consider your own "Nazareth" -- a background, place or circumstance that seems too ordinary or unremarkable to matter -- and let Jesus\u2019s own origin there challenge that assumption.', 'Read Luke 4:16-30 slowly, noticing how quickly a hometown\u2019s initial amazement at Jesus\u2019s words turns to anger once he applies the point to them specifically.', 'Reflect on Jesus\u2019s "hidden years" in Nazareth -- some thirty years of ordinary life before his public ministry began -- and what faithfulness in an unremarkable, unseen season might look like for you.'],
  topics: ['Jesus\u2019s childhood', 'The Annunciation', 'Rejection'], characters: ['Jesus', 'Mary', 'Gabriel'], miracles: [], events: ['The Annunciation', 'Jesus Rejected at Nazareth'],
  prayerAnchors: ['Can anything good come from Nazareth', 'grew in wisdom'],
  scripture: [
    { reference: 'Luke 1:26-38', summary: 'The angel Gabriel appears to Mary in Nazareth, announcing she will bear the Messiah.' },
    { reference: 'Luke 2:39-52', summary: 'Jesus grows up in Nazareth, increasing "in wisdom and stature, and in favor with God and man."' },
    { reference: 'Luke 4:16-30', summary: 'Jesus reads from Isaiah in the Nazareth synagogue, declares it fulfilled in himself, and is nearly thrown off a cliff by his own neighbors.' },
  ],
  prayer: 'Lord Jesus, you grew in wisdom in Nazareth, a place so ordinary that even a future disciple asked, "can anything good come from Nazareth?" Thank you for choosing the unremarkable and overlooked as the setting for your own life. Where I feel too ordinary or hidden to matter, remind me that this is exactly the kind of place you tend to work. Amen.',
  reflection: 'What is your own "Nazareth" -- a background, place or circumstance that seems too ordinary or unremarkable to matter -- and how might Jesus\u2019s own origin there challenge that assumption?', reflectionQuestions: ['Why do you think Jesus\u2019s own hometown reacted with anger rather than pride, once he applied his message specifically to them?', 'What would faithfulness look like for you during an unremarkable, unseen season, the way Jesus spent some thirty hidden years in Nazareth before his public ministry began?'],
  interestingFacts: ['Nathanael\u2019s skeptical question in John 1:46, "can anything good come from Nazareth?", is widely read as reflecting the village\u2019s genuinely low status even among other Galilean towns.', 'Archaeological excavation has confirmed first-century Nazareth as a small, poor agricultural village of perhaps a few hundred people.', 'A first-century dwelling found beneath the Sisters of Nazareth convent has been cautiously, and controversially, proposed by some archaeologists as possibly connected to Jesus\u2019s own family, though this is not an established fact.'],
};

const corinth: Pack = {
  ...base, id: 'dev-corinth-ancient-city', name: 'Corinth', country: 'Greece', region: 'Peloponnese', modernSetting: 'An extensively excavated ancient city near the Corinth Canal, including its forum, temple of Apollo, and the famous bema (judgment seat) where Paul was brought before the Roman proconsul Gallio',
  story: [
    'Corinth was a wealthy, cosmopolitan Roman port city, strategically sitting on the narrow isthmus connecting mainland Greece to the Peloponnese -- a crossroads of trade and travel, and also, by reputation, a byword for sexual immorality in the wider Greco-Roman world. Paul spent eighteen months there on his second missionary journey, longer than in almost any other city, establishing a church that would become one of his most significant and most troubled congregations.',
    'It was in Corinth that Paul was brought before the Roman proconsul Gallio on charges from the local Jewish community, only for Gallio to dismiss the case as an internal religious dispute not worth Roman jurisdiction (Acts 18:12-17) -- an episode whose precise date, independently fixed by an inscription naming Gallio, has become one of the most important anchor points for dating Paul\u2019s whole ministry.',
    'Paul\u2019s two letters to the Corinthians address a congregation marked by real, serious problems -- factions, lawsuits between believers, sexual immorality, disorder at the Lord\u2019s Supper, and confusion over spiritual gifts -- alongside some of his most famous teaching, including the great hymn to love in 1 Corinthians 13: "love is patient, love is kind."',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 18:1-18 narrates Paul\u2019s eighteen-month ministry in Corinth, his partnership with Aquila and Priscilla, and his appearance before Gallio.' },
    { basis: 'account', text: '1 and 2 Corinthians, Paul\u2019s letters to the church there, address serious internal problems alongside foundational teaching on love, resurrection and spiritual gifts.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'An inscription found at Delphi names Gallio as proconsul of Achaia during a specific, datable period, allowing scholars to fix Paul\u2019s time in Corinth with unusual precision -- one of the firmest anchor points in the whole chronology of Paul\u2019s ministry.' },
    { basis: 'evidence', text: 'Extensive excavation at Corinth has uncovered its forum, temple of Apollo, and the bema (a raised judgment platform) widely identified with the "judgment seat" where Paul was brought before Gallio in Acts 18:12.' },
    { basis: 'disputed', text: 'Ancient Corinth\u2019s reputation for sexual immorality, reflected in the Greek verb "to corinthianize," is debated among historians as possibly exaggerated by rival cities\u2019 own rhetoric rather than a precisely documented fact about the city\u2019s actual conduct relative to its neighbors.' },
  ],
  spiritual: 'Paul\u2019s great hymn to love in 1 Corinthians 13 was written not to an idealized church but to one genuinely torn by factions, lawsuits and disorder -- love, for Paul, is not a description of how Corinth already was, but a corrective for how they urgently needed to become.',
  application: ['Read 1 Corinthians 13 in its original context -- addressed to a divided, dysfunctional church -- rather than only as a wedding reading, and let its corrective edge land again.', 'Consider a community of your own (a church, a family, a team) marked by real dysfunction, the way Corinth was, and what patient correction rather than abandonment might look like there.', 'Notice how long Paul invested in Corinth (eighteen months) despite its difficulties -- consider where your own patience with a difficult but important relationship or community might need to lengthen.'],
  topics: ['Paul\u2019s missionary journeys', 'Love', 'Church conflict'], characters: ['Paul', 'Aquila', 'Priscilla', 'Gallio'], miracles: [], events: ['Paul in Corinth'],
  prayerAnchors: ['Corinth', 'love is patient'],
  scripture: [
    { reference: 'Acts 18:1-11', summary: 'Paul arrives in Corinth, partners with Aquila and Priscilla, and ministers there for eighteen months.' },
    { reference: 'Acts 18:12-17', summary: 'Paul is brought before the proconsul Gallio, who dismisses the charges against him as an internal religious dispute.' },
    { reference: '1 Corinthians 13:4-7', summary: 'Paul\u2019s hymn to love, written to a genuinely divided and dysfunctional church as both teaching and correction.' },
  ],
  prayer: 'Lord, you gave Paul patience to stay eighteen months in Corinth, a church genuinely torn by factions and disorder, long enough to write it some of your most important teaching: that love is patient, love is kind. Give me that same patience with the difficult people and communities in my own life. Let love, as Paul described it to Corinth, correct me where I fall short rather than only comfort me where I already succeed. Amen.',
  reflection: 'Is there a community of your own -- a church, a family, a team -- marked by real dysfunction, the way Corinth was, where patient correction rather than abandonment might be the harder but better path?', reflectionQuestions: ['How does reading 1 Corinthians 13 as a corrective to a divided church, rather than only a wedding reading, change how it lands for you?', 'What does Gallio\u2019s dismissal of the case against Paul suggest about how the earliest Christian movement was perceived by Roman authority?'],
  interestingFacts: ['An inscription at Delphi naming Gallio as proconsul of Achaia lets scholars date Paul\u2019s time in Corinth with unusual precision, making it a key anchor point for the whole chronology of his ministry.', 'Corinth\u2019s excavated bema (judgment platform) is widely identified as the site where Paul stood before Gallio in Acts 18.', 'Corinth sat on a narrow isthmus and was a major trade crossroads, which is part of why Paul invested so much time ministering there.'],
};

const rome: Pack = {
  ...base, id: 'dev-rome-pauls-journey-ends', name: 'Rome', country: 'Italy', region: 'Italy', modernSetting: 'The city of Rome, including the Roman Forum, the Colosseum (built after Paul\u2019s lifetime) and other ancient sites from the empire Paul\u2019s letters and journeys were set within',
  story: [
    'Rome was the destination Paul had long hoped to reach, even writing ahead to the church already established there (his letter to the Romans) before he ever arrived in person. He finally came to the city not as a free missionary but as a prisoner, having appealed his case to Caesar after years of legal proceedings following his arrest in Jerusalem.',
    'Acts ends with Paul under house arrest in Rome for two full years, "proclaiming the kingdom of God and teaching about the Lord Jesus Christ -- with all boldness and without hindrance" (Acts 28:30-31), even in chains. Several of his letters, including Philippians, Colossians, Ephesians and Philemon, are traditionally understood to have been written from a Roman imprisonment.',
    'Tradition holds that Paul was eventually martyred in Rome under the emperor Nero, though the book of Acts itself ends before this, with Paul still alive and still preaching. Rome today preserves extensive remains of the empire Paul lived and traveled within -- the Forum, aqueducts, roads -- even though specific sites tied directly to Paul\u2019s own imprisonment are a matter of long-standing tradition rather than archaeological certainty.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 28:11-31 narrates Paul\u2019s arrival in Rome and his two years of house arrest there, ending the book of Acts with him still preaching "with all boldness and without hindrance."' },
    { basis: 'tradition', text: 'Early Christian tradition holds that Paul was martyred in Rome under Nero, but this is not narrated in Acts itself and rests on later Christian historical tradition rather than a biblical account of the event.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Rome\u2019s extensive surviving ruins -- the Forum, roads, aqueducts -- confirm the scale and sophistication of the empire whose legal system Paul appealed to and whose roads carried his own and others\u2019 missionary journeys.' },
    { basis: 'disputed', text: 'Specific sites in Rome traditionally associated with Paul\u2019s imprisonment and martyrdom rest on later Christian tradition, not on archaeological or textual evidence contemporary with the events themselves.' },
  ],
  spiritual: 'Acts ends not with Paul\u2019s death or vindication, but mid-sentence, almost -- still under guard, still preaching "without hindrance." The chains that were meant to silence him instead framed some of the New Testament\u2019s most significant letters, written from that same captivity.',
  application: ['Consider a constraint or limitation in your own life and whether, like Paul\u2019s imprisonment, it might become the unexpected setting for something significant rather than simply an obstacle.', 'Read Philippians, traditionally written from this same Roman imprisonment, noticing how often Paul speaks of joy despite his circumstances, not instead of acknowledging them.', 'Notice that Acts ends without full resolution -- Paul\u2019s story continues past the page. Consider where your own faith requires trusting an outcome you will not get to see fully resolved either.'],
  topics: ['Paul\u2019s missionary journeys', 'Imprisonment', 'Perseverance'], characters: ['Paul'], miracles: [], events: ['Paul Arrives in Rome'],
  prayerAnchors: ['with all boldness', 'without hindrance'],
  scripture: [
    { reference: 'Acts 28:11-16', summary: 'Paul arrives in Rome after his long journey and appeal to Caesar, and is allowed to live under guard in his own rented house.' },
    { reference: 'Acts 28:30-31', summary: 'Paul spends two years under house arrest, "proclaiming the kingdom of God... with all boldness and without hindrance," the final words of Acts.' },
    { reference: 'Romans 1:8-15', summary: 'Paul writes to the Roman church years before arriving, expressing his long-held eagerness to visit them in person.' },
  ],
  prayer: 'Lord, Paul reached Rome not as a free man but as a prisoner, and still preached with all boldness and without hindrance. Where I feel constrained or limited in my own life, help me trust that you can still work powerfully through it, the way you worked through Paul\u2019s own chains. Thank you that the story does not end where it looks finished, but where you are still writing it. Amen.',
  reflection: 'Is there a constraint or limitation in your own life that, like Paul\u2019s imprisonment, might become the unexpected setting for something significant rather than simply an obstacle?', reflectionQuestions: ['What does it mean to you that Acts ends without full resolution -- Paul\u2019s story, and the church\u2019s, continuing past the page?', 'How does knowing several of Paul\u2019s letters were written from this same imprisonment change how you read their repeated calls to joy and boldness?'],
  interestingFacts: ['Acts ends abruptly with Paul still under house arrest and still preaching -- it narrates neither his trial outcome nor his death.', 'Philippians, Colossians, Ephesians and Philemon are traditionally called Paul\u2019s "prison epistles," understood to have been written during a Roman imprisonment.', 'Early Christian tradition, not Acts itself, holds that Paul was eventually martyred in Rome under Nero.'],
};

const eden: Pack = {
  ...base, id: 'dev-eden-tigris-euphrates', name: 'The Garden of Eden', country: 'Iraq (Al-Qurnah, southern Mesopotamia)', region: 'Mesopotamia', modernSetting: 'Al-Qurnah, Iraq, the traditional confluence of the Tigris and Euphrates rivers -- two of the four rivers Genesis names as flowing from Eden',
  story: [
    'Genesis opens with the garden God planted "in Eden, in the east," watered by a river that divided into four: the Pishon, the Gihon, the Tigris (Hiddekel) and the Euphrates. Of these four, only the Tigris and Euphrates can be identified with any real confidence today -- the other two have never been located with scholarly agreement.',
    'Al-Qurnah, in southern Iraq, is a traditional candidate for the garden\u2019s location precisely because it is where the Tigris and Euphrates visibly meet, forming the Shatt al-Arab river -- a real, strikingly visual confluence that has drawn pilgrims and tourists for this reason for generations.',
    'No archaeological or textual evidence identifies this confluence, or any other single site, as the garden\u2019s actual historical location -- Eden\u2019s exact location is one of the most genuinely unresolved questions in the entire Bible, not a settled fact dressed up as uncertain for effect.',
  ],
  heritage: [
    { basis: 'account', text: 'Genesis 2:10-14 names four rivers flowing from Eden, including the Tigris and Euphrates, as the geographical description of the garden\u2019s location.' },
    { basis: 'disputed', text: 'The Pishon and Gihon, the other two rivers Genesis names, have never been identified with scholarly agreement, and some scholars propose the entire description may reflect an ancient cosmological geography rather than a map of a literal, locatable place.' },
  ],
  historicalContext: [
    { basis: 'disputed', text: 'Al-Qurnah is a popular traditional candidate for Eden\u2019s location because it is where the Tigris and Euphrates visibly converge, but no archaeological evidence supports this or any other specific site as the garden\u2019s actual location, and it is debated among scholars whether Eden refers to a literal, locatable place at all.' },
    { basis: 'evidence', text: 'The Tigris and Euphrates themselves are real, well-documented rivers of ancient Mesopotamia, and their confluence at Al-Qurnah is a genuine, visible geographical feature, whatever one concludes about Eden\u2019s own exact location.' },
  ],
  spiritual: 'Genesis begins with a real place made for real communion between God and the people he made, and it is lost in the very next chapter -- the entire rest of Scripture can be read as the long story of what was lost there being restored. The uncertainty about Eden\u2019s exact location does not diminish this; it was never the point to be able to visit it.',
  application: ['Consider what it means that Scripture opens with intimacy with God as the created norm, not an achievement -- and that the rest of the story is about regaining, not earning, something lost rather than never possessed.', 'Notice how much of Genesis 3\u2019s aftermath (shame, blame, broken relationship, exile from God\u2019s presence) still shapes human experience, and how the gospel addresses each one specifically.', 'Resist the urge to resolve every uncertainty in Scripture into false confidence -- some questions, like Eden\u2019s exact location, are genuinely open, and holding that honestly is itself a form of faithfulness.'],
  topics: ['Creation', 'The Fall', 'Mesopotamia', 'Uncertainty'], characters: ['Adam', 'Eve'], miracles: [], events: ['The creation of the garden', 'The fall of humanity'],
  prayerAnchors: ['in Eden, in the east', 'what was lost there'],
  scripture: [
    { reference: 'Genesis 2:8-14', summary: 'God plants a garden "in Eden, in the east," watered by a river dividing into four, including the Tigris and Euphrates.' },
    { reference: 'Genesis 3:1-24', summary: 'Adam and Eve disobey God and are exiled from the garden, ending humanity\u2019s unbroken communion with God.' },
    { reference: 'Revelation 22:1-5', summary: 'Revelation\u2019s closing vision echoes Eden\u2019s river and tree of life, restored in the new creation.' },
  ],
  prayer: 'Lord, you planted a garden in Eden, in the east, for real communion with the people you made, and we lost it almost immediately. I don\u2019t need to know exactly where it stood to know what was lost there, and what you have been restoring ever since. Thank you that the story doesn\u2019t end in exile. Amen.',
  reflection: 'What does it change for you to think of intimacy with God as the original, created norm -- something being restored, not a reward still to be earned?', reflectionQuestions: ['How does holding Eden\u2019s exact location as genuinely uncertain, rather than forcing a confident answer, feel different from how you usually relate to questions of faith?', 'Revelation ends by echoing Eden\u2019s river and tree of life -- what does that tell you about where the whole biblical story is actually heading?'],
  interestingFacts: ['Of the four rivers Genesis names flowing from Eden, only the Tigris and Euphrates can be identified with any confidence today.', 'Al-Qurnah, where the Tigris and Euphrates visibly meet to form the Shatt al-Arab, is a popular tourist stop partly because local tradition has long associated it with the Genesis account.', 'Revelation\u2019s final chapters deliberately echo Eden\u2019s imagery -- a river and a tree of life -- suggesting the Bible\u2019s whole story arcs from a garden lost to a garden-city restored.'],
};

const redSeaCrossing: Pack = {
  ...base, id: 'dev-red-sea-crossing', name: 'The Exodus and the Red Sea', country: 'Egypt', region: 'Gulf of Suez / Gulf of Aqaba', modernSetting: 'The Red Sea and its two northern gulfs (Suez and Aqaba), both proposed at different times as the body of water the Israelites crossed in Exodus 14',
  story: [
    'After the tenth plague and Pharaoh\u2019s sudden release of the Israelites, Moses led them out of Egypt -- only for Pharaoh to change his mind and pursue them with his army. Trapped between the Egyptian army and a body of water Exodus calls Yam Suph ("Sea of Reeds" or "Red Sea"), the terrified people were told to stand firm, because the Lord will fight for you -- and Moses stretched out his hand and the sea parted, the people crossing on dry ground.',
    'Exactly which body of water Yam Suph refers to is a long-running, genuinely open scholarly question -- not a single settled location. Proposals include the Gulf of Suez, the Gulf of Aqaba, and various marshy lakes along Egypt\u2019s northeastern frontier, each with different implications for the Exodus route.',
    'No archaeological evidence has been found that confirms any specific crossing site, and this pack intentionally avoids endorsing any single proposed location as settled fact -- what can be shown is the real body of water itself, not a confirmed crossing point.',
  ],
  heritage: [
    { basis: 'account', text: 'Exodus 14 narrates the crossing of the sea: the water dividing, the Israelites walking through on dry ground, and the pursuing Egyptian army being overwhelmed when the waters returned.' },
    { basis: 'disputed', text: 'The Hebrew phrase Yam Suph, translated "Red Sea," is debated among scholars as possibly referring to several different bodies of water, including reed-marsh lakes no longer in their ancient configuration, rather than the Red Sea proper.' },
  ],
  historicalContext: [
    { basis: 'disputed', text: 'Proposed locations for the Exodus crossing include the Gulf of Suez, the Gulf of Aqaba, and several marshy lakes on Egypt\u2019s northeastern frontier; some scholars propose the exact crossing point may never be identifiable from the available archaeological evidence.' },
    { basis: 'evidence', text: 'The Red Sea and its northern gulfs are real, well-documented bodies of water, and the broader geography of Egypt and the Sinai Peninsula that the Exodus narrative moves through is historically well attested, whatever one concludes about the precise crossing point itself.' },
  ],
  spiritual: 'The sea did not part because the Israelites had resolved their fear -- Exodus is explicit that they were terrified, trapped, and blaming Moses, right up until the water moved. God\u2019s deliverance in Scripture consistently comes to people still in the middle of their fear, not only to people who have already overcome it.',
  application: ['Consider a situation in your own life that feels like being trapped between two impossible options, the way Israel was trapped between Pharaoh\u2019s army and the sea -- and notice that this is exactly where Exodus 14 is set.', 'Read Exodus 14:10-14 closely, noticing how openly the people express fear and blame even as deliverance is about to happen -- let that soften any pressure you feel to have your own fear resolved before God can act.', 'Resist forcing a confident answer onto a genuinely open question like the crossing\u2019s exact location -- the point of the story was never the precise GPS coordinates.'],
  topics: ['Exodus', 'Deliverance', 'Fear', 'Red Sea'], characters: ['Moses', 'Pharaoh'], miracles: ['The parting of the Red Sea'], events: ['The Exodus from Egypt', 'The crossing of the Red Sea'],
  prayerAnchors: ['stand firm', 'the Lord will fight for you'],
  scripture: [
    { reference: 'Exodus 14:10-14', summary: 'Trapped between Pharaoh\u2019s army and the sea, the terrified Israelites cry out, and Moses tells them, "stand firm... the Lord will fight for you."' },
    { reference: 'Exodus 14:21-31', summary: 'The sea divides, the Israelites cross on dry ground, and the pursuing Egyptian army is overwhelmed when the waters return.' },
    { reference: 'Exodus 15:1-21', summary: 'Moses and Miriam lead Israel in a song celebrating the Lord\u2019s deliverance at the sea.' },
  ],
  prayer: 'Lord, your people were trapped and terrified when you told them to stand firm, because the Lord will fight for you -- not after their fear had passed, but in the middle of it. Where I feel trapped between impossible options, remind me that this is exactly where you have met your people before. Amen.',
  reflection: 'Where in your own life do you feel trapped between two impossible options, the way Israel was trapped between Pharaoh\u2019s army and the sea?', reflectionQuestions: ['What does it change for you that the Israelites were still afraid and still blaming Moses right up until the sea actually moved?', 'How do you sit with a genuinely unresolved historical question, like the Red Sea crossing\u2019s exact location, without needing to force a confident answer either way?'],
  interestingFacts: ['The Hebrew phrase translated "Red Sea," Yam Suph, literally means "Sea of Reeds," fueling the ongoing scholarly debate over which body of water is meant.', 'No archaeological evidence has been found that confirms any specific site as the Exodus crossing point.', 'Exodus 15\u2019s victory song is considered by many scholars one of the oldest pieces of poetry preserved in the Hebrew Bible.'],
};

const wildernessJourney: Pack = {
  ...base, id: 'dev-wilderness-journey', name: 'The Wilderness Journey', country: 'Egypt (South Sinai)', region: 'Sinai Peninsula', modernSetting: 'The canyons and desert terrain of the Sinai Peninsula, the traditional setting of Israel\u2019s forty years of wilderness wandering described in Exodus and Numbers',
  story: [
    'After the Red Sea crossing, Israel did not go directly to the Promised Land -- they spent forty years wandering the wilderness, a consequence of their own refusal to trust God\u2019s promise after the report of the twelve spies (Numbers 13-14). The terrain itself -- vast, dry, unforgiving -- became the daily backdrop for forty years of complaint, provision, failure and renewal.',
    'It was in this same wilderness that God provided bread from heaven -- manna -- and quail daily, water from rock, and the law at Sinai -- provision and instruction arriving in a landscape that could not sustain the people on its own.',
    'The exact wilderness route Israel traveled, like the Red Sea crossing itself, is debated among scholars, with several proposed paths through the Sinai Peninsula; the terrain shown here is representative of that landscape, not a claim to the specific route itself.',
  ],
  heritage: [
    { basis: 'account', text: 'Numbers 13-14 narrates the twelve spies\u2019 report and Israel\u2019s refusal to trust God\u2019s promise, resulting in forty years of wilderness wandering as a consequence.' },
    { basis: 'account', text: 'Exodus 16 and 17 narrate God\u2019s provision of manna, quail and water from rock during the wilderness years.' },
  ],
  historicalContext: [
    { basis: 'disputed', text: 'The specific route of Israel\u2019s forty years of wilderness wandering is debated among scholars, with multiple paths through the Sinai Peninsula proposed and no single route settled by the archaeological evidence.' },
    { basis: 'evidence', text: 'The Sinai Peninsula\u2019s canyons and desert terrain are real, well-documented geographical features, and this harsh landscape is broadly consistent with the wilderness conditions the Exodus and Numbers narratives describe, whatever one concludes about the exact route taken.' },
  ],
  spiritual: 'Forty years is a long time to wait for a promise already made -- and Israel\u2019s wilderness years show that waiting is rarely passive. It was marked by real daily provision alongside real daily failure: complaint, idolatry, and renewed trust, often within the same chapter.',
  application: ['Consider a long season of waiting in your own life, and whether, like Israel\u2019s wilderness years, it has been marked by real provision even in the midst of real struggle.', 'Read Numbers 14 closely, noticing how quickly fear overtook a people who had just witnessed the Red Sea part -- and let that temper any judgment of your own inconsistency in trusting God.', 'Notice how often Scripture locates its most formative moments -- Sinai, the manna, the water from rock -- not in comfort but in a landscape that could not sustain the people on its own.'],
  topics: ['Wilderness', 'Waiting', 'Provision', 'Trust'], characters: ['Moses', 'Joshua', 'Caleb'], miracles: ['Manna and quail', 'Water from the rock'], events: ['The report of the twelve spies', 'Forty years of wilderness wandering'],
  prayerAnchors: ['bread from heaven', 'forty years'],
  scripture: [
    { reference: 'Numbers 14:1-4', summary: 'Ten of the twelve spies report fear rather than faith, and the people refuse to enter the Promised Land.' },
    { reference: 'Numbers 14:26-35', summary: 'As a consequence, God sentences that generation to forty years of wandering in the wilderness.' },
    { reference: 'Exodus 16:1-18', summary: 'God provides "bread from heaven," manna, daily throughout the wilderness years.' },
  ],
  prayer: 'Lord, you fed your people bread from heaven every single day for forty years in a wilderness that could not sustain them on its own. I am often impatient in my own seasons of waiting. Teach me to see your provision even now, in whatever wilderness I am in, rather than only once I am finally through it. Amen.',
  reflection: 'Is there a long season of waiting in your own life where, like Israel\u2019s wilderness years, real provision and real struggle have coexisted?', reflectionQuestions: ['What does it mean to you that the generation who had just witnessed the Red Sea part still refused to trust God\u2019s promise days later?', 'How does daily provision -- manna that could not be stockpiled, only gathered fresh each morning -- challenge your own instinct to secure the future rather than trust it day by day?'],
  interestingFacts: ['Manna could not be hoarded -- any kept overnight (except before the Sabbath) spoiled, requiring Israel to trust God\u2019s provision fresh each day.', 'The specific forty-year wilderness route is debated among scholars, with several paths through the Sinai Peninsula proposed.', 'Mount Sinai, where the law was given during these same wilderness years, is covered in its own entry in this app.'],
};

const upperRoom: Pack = {
  ...base, id: 'dev-upper-room-cenacle', name: 'The Upper Room (the Cenacle)', country: 'Israel (Jerusalem)', region: 'Jerusalem', modernSetting: 'The Cenacle, a room on Mount Zion in Jerusalem\u2019s Old City traditionally identified as the site of the Last Supper and, later, the coming of the Holy Spirit at Pentecost',
  story: [
    'On the night before his crucifixion, Jesus shared the Passover meal with his disciples in "a large upper room, furnished and ready" (Mark 14:15) -- taking bread and saying "this is my body," instituting what Christians now call the Lord\u2019s Supper, and washing his disciples\u2019 feet as a final act of servant leadership before his arrest.',
    'That same upper room is traditionally identified as the place the disciples gathered after the resurrection, and where the Holy Spirit came upon them at Pentecost (Acts 2), with the sound of a rushing wind and tongues of fire -- the event Christians mark as the church\u2019s birth.',
    'The Cenacle on Mount Zion today is a medieval structure built over an earlier Byzantine church, itself traditionally built over the actual room -- the present building is not the first-century room itself, but the traditional site has been venerated continuously since at least the Byzantine period.',
  ],
  heritage: [
    { basis: 'account', text: 'Mark 14:12-26 narrates the Last Supper in "a large upper room, furnished and ready," where Jesus instituted the Lord\u2019s Supper.' },
    { basis: 'account', text: 'Acts 1:12-14 and 2:1-4 narrate the disciples gathering in an upper room after the ascension, where the Holy Spirit came upon them at Pentecost.' },
    { basis: 'tradition', text: 'Christian tradition identifies the present Cenacle on Mount Zion as standing on the site of this same upper room, though the current structure is a medieval building, not the first-century room itself.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The current Cenacle structure dates to the Crusader period (12th-14th centuries), built over an earlier Byzantine church that itself marked the traditional site, reflecting continuous veneration of this location since at least that era.' },
    { basis: 'tradition', text: 'The identification of this specific room as the actual first-century site of the Last Supper and Pentecost is a matter of continuous Christian tradition, not archaeological proof of the exact original location.' },
  ],
  spiritual: 'The same room traditionally holds both Jesus\u2019s final act of servant leadership -- washing his disciples\u2019 feet -- and the church\u2019s first outpouring of power at Pentecost. Humility and power are not opposites in the gospel story; they share the same room.',
  application: ['Read John 13:1-17\u2019s account of Jesus washing his disciples\u2019 feet, and consider one concrete way you could serve someone this week in a way that costs you some dignity, as it did him.', 'Read Acts 2:1-4 and consider what it means that the church\u2019s defining moment of power came not to isolated individuals but to a group gathered together, waiting.', 'Notice how the Last Supper and Pentecost -- humble service and empowered mission -- are traditionally located in the very same room; consider whether your own life holds both together or treats them as separate.'],
  topics: ['Last Supper', 'Pentecost', 'Holy Spirit', 'Communion'], characters: ['Jesus', 'The twelve disciples', 'Mary'], miracles: ['The coming of the Holy Spirit'], events: ['The Last Supper', 'The washing of the disciples\u2019 feet', 'Pentecost'],
  prayerAnchors: ['this is my body', 'tongues of fire'],
  scripture: [
    { reference: 'Mark 14:12-26', summary: 'Jesus shares the Passover meal with his disciples in an upper room, instituting the Lord\u2019s Supper: "this is my body."' },
    { reference: 'John 13:1-17', summary: 'Jesus washes his disciples\u2019 feet in the same setting, a final act of servant leadership before his arrest.' },
    { reference: 'Acts 2:1-4', summary: 'The Holy Spirit comes upon the gathered disciples with the sound of wind and tongues of fire, the traditional birth of the church.' },
  ],
  prayer: 'Lord, in that same upper room you took bread and said, this is my body, knelt to wash feet, and, later, poured out tongues of fire on a waiting, gathered people. Teach me to hold both together in my own life -- the humility of serving in small, unglamorous ways, and the confidence that you still pour out real power on ordinary, waiting people. Amen.',
  reflection: 'What would it look like for your own life to hold together both Jesus\u2019s humble service at the Last Supper and the church\u2019s empowered mission at Pentecost, rather than treating them as separate?', reflectionQuestions: ['How does it change your reading of the Lord\u2019s Supper to remember it was instituted the same night as the washing of feet?', 'What does the Holy Spirit coming to a gathered, waiting group rather than isolated individuals suggest about how God tends to work?'],
  interestingFacts: ['The current Cenacle structure on Mount Zion dates to the Crusader period, built over an earlier Byzantine church marking the same traditional site.', 'The same room is traditionally linked to three distinct events: the Last Supper, the post-resurrection appearances to the disciples, and Pentecost.', 'King David\u2019s traditional tomb is located in the same building complex, one floor below the Cenacle, though this identification is also traditional rather than archaeologically confirmed.'],
};

const smyrna: Pack = {
  ...base, id: 'dev-smyrna-izmir', name: 'Smyrna (modern Izmir)', country: 'Turkey', region: 'Western Anatolia', modernSetting: 'The ancient agora of Smyrna, in the heart of modern Izmir, Turkey\u2019s third-largest city, built over the ruins of the city addressed in Revelation 2',
  story: [
    'Smyrna was one of the seven churches addressed directly by the risen Christ in Revelation 2-3 -- and uniquely among the seven, it receives no rebuke at all, only commendation and an explicit warning of coming persecution: "do not be afraid... be faithful, even to the point of death."',
    'Smyrna\u2019s church is believed to have faced real, severe persecution; Polycarp, the city\u2019s bishop in the early 2nd century and a figure of major significance in early church history, was martyred there, reportedly refusing to renounce Christ even at the cost of his life.',
    'Ancient Smyrna\u2019s agora (marketplace) survives today as an excavated archaeological site in the middle of modern Izmir -- a rare case among the seven churches where the ancient and modern cities are the very same place, continuously inhabited.',
  ],
  heritage: [
    { basis: 'account', text: 'Revelation 2:8-11 addresses the church at Smyrna, the only one of the seven churches to receive no rebuke, only commendation and a warning of coming persecution.' },
    { basis: 'tradition', text: 'Early Christian tradition identifies Polycarp, Smyrna\u2019s bishop in the early 2nd century, as a disciple of the apostle John and records his martyrdom there for refusing to renounce Christ.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Ancient Smyrna\u2019s agora survives as an excavated archaeological site within modern Izmir, Turkey\u2019s third-largest city, making it one of the few of the seven churches\u2019 cities still continuously inhabited on the same site.' },
    { basis: 'tradition', text: 'Polycarp\u2019s martyrdom at Smyrna is recorded in an early Christian account, the Martyrdom of Polycarp, considered one of the earliest surviving records of a Christian martyrdom outside the New Testament itself, though not a government or Roman administrative record.' },
  ],
  spiritual: 'Smyrna is the only one of the seven churches to receive no correction at all -- and it is also the one explicitly told to expect suffering. The letter does not promise that faithfulness protects from hardship; it promises that hardship does not have the final word: "be faithful, even to the point of death, and I will give you the crown of life."',
  application: ['Read Revelation 2:8-11 slowly, noticing that the only unambiguously commended church is also the one told plainly to expect suffering -- let that reshape any assumption that faithfulness should mean an easier life.', 'Consider Polycarp\u2019s traditional martyrdom and what it would mean to hold your own convictions with that same steadiness under far smaller pressures.', 'Notice how the letter addresses real poverty ("I know... your poverty -- yet you are rich!") -- consider what kind of richness Revelation means here, and whether you measure your own life by it.'],
  topics: ['Seven churches', 'Persecution', 'Faithfulness', 'Revelation'], characters: ['Polycarp'], miracles: [], events: ['The letter to Smyrna', 'The martyrdom of Polycarp'],
  prayerAnchors: ['faithful, even to the point of death', 'crown of life'],
  scripture: [
    { reference: 'Revelation 2:8-11', summary: 'Christ commends the church at Smyrna, warns of coming persecution, and tells them, "be faithful, even to the point of death, and I will give you the crown of life."' },
    { reference: 'Revelation 2:9', summary: 'Christ tells Smyrna, "I know your afflictions and your poverty -- yet you are rich!"' },
    { reference: 'Revelation 1:4-5', summary: 'John addresses his whole letter, including to Smyrna, to "the seven churches in the province of Asia," from Christ, the faithful witness.' },
  ],
  prayer: 'Lord, you told the church at Smyrna not to fear what they were about to suffer, but to be faithful, even to the point of death, promising them the crown of life. I don\u2019t face what they faced, but teach me that same steadiness in whatever smaller pressures test my own faithfulness. Thank you that suffering never has the final word. Amen.',
  reflection: 'What would it look like for you to hold your own convictions as steadily as Smyrna\u2019s church is remembered for holding theirs, even under real pressure?', reflectionQuestions: ['Why do you think Smyrna, the one church told plainly to expect suffering, is also the only one to receive no rebuke at all?', 'What kind of richness do you think Revelation 2:9 means by telling a materially poor church, "you are rich"?'],
  interestingFacts: ['Smyrna (modern Izmir) is one of the few of the seven churches\u2019 cities still continuously inhabited on the very same site today.', 'Polycarp, Smyrna\u2019s early bishop, is traditionally remembered as a direct disciple of the apostle John.', 'Smyrna and Philadelphia are the only two of the seven churches to receive no correction at all in Revelation 2-3.'],
};

const pergamum: Pack = {
  ...base, id: 'dev-pergamum-bergama', name: 'Pergamum (modern Bergama)', country: 'Turkey', region: 'Western Anatolia', modernSetting: 'The dramatic acropolis of ancient Pergamum, perched on a hilltop above modern Bergama, Turkey',
  story: [
    'Pergamum was a major center of Greco-Roman religious and political power -- Revelation 2:13 calls it the place "where Satan has his throne," widely understood to reference the city\u2019s prominent altar to Zeus and its role as a center of the imperial cult (emperor worship).',
    'Christ\u2019s letter to Pergamum commends the church for remaining faithful "even in the days of Antipas, my faithful witness, who was put to death in your city" -- a specific, named martyr otherwise unknown outside this verse -- while also rebuking the church for tolerating false teaching within its ranks.',
    'The ancient acropolis survives as a dramatic hilltop archaeological site above modern Bergama, including a steep Hellenistic theater and the remains of major temples, visibly dominating the landscape the way the city\u2019s religious and political power once did.',
  ],
  heritage: [
    { basis: 'account', text: 'Revelation 2:12-17 addresses the church at Pergamum, commending their faithfulness under pressure while rebuking them for tolerating false teaching.' },
    { basis: 'disputed', text: 'Revelation 2:13\u2019s reference to "Satan\u2019s throne" is debated among scholars as possibly referencing Pergamum\u2019s great altar to Zeus, its role as a center of the imperial cult, or both together.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Pergamum\u2019s acropolis survives as a dramatic excavated hilltop site above modern Bergama, including one of the steepest ancient theaters known and the remains of major temples, confirming its historical significance as a center of Greco-Roman religious and political power.' },
    { basis: 'disputed', text: 'The identity of the martyr Antipas is debated among scholars, since he is mentioned nowhere outside Revelation 2:13 and no independent historical record of him survives.' },
  ],
  spiritual: 'The letter to Pergamum holds two things together that are easy to separate: real external courage under genuine persecution, and a real internal compromise the church had let slide unaddressed. Faithfulness under pressure from outside did not excuse tolerance of corruption within.',
  application: ['Read Revelation 2:12-17 and notice how the church is both commended for courage under real persecution and rebuked for tolerating false teaching -- consider whether your own life might hold a similar mix of genuine strength in one area and unaddressed compromise in another.', 'Consider Antipas, named as a faithful witness put to death yet otherwise unknown to history -- what would it mean to be faithful in a way that costs you everything, with no promise of being remembered for it?', 'Notice that external pressure and internal compromise are treated as two separate, equally real dangers in this letter -- consider which one is the more present danger in your own life right now.'],
  topics: ['Seven churches', 'Compromise', 'Idolatry', 'Revelation'], characters: ['Antipas'], miracles: [], events: ['The letter to Pergamum', 'The martyrdom of Antipas'],
  prayerAnchors: ['Satan\u2019s throne', 'my faithful witness'],
  scripture: [
    { reference: 'Revelation 2:12-17', summary: 'Christ commends Pergamum\u2019s faithfulness under persecution, naming the martyr Antipas, while rebuking their tolerance of false teaching within the church.' },
    { reference: 'Revelation 2:17', summary: 'Christ promises Pergamum\u2019s faithful a new name, "known only to the one who receives it."' },
    { reference: 'Revelation 1:4-5', summary: 'John addresses his whole letter, including to Pergamum, to "the seven churches in the province of Asia," from Christ, the faithful witness.' },
  ],
  prayer: 'Lord, the church at Pergamum stood firm where Satan\u2019s throne was, even to the death of Antipas, my faithful witness, and still let compromise slide unaddressed within its own walls. Show me where I might be holding real courage in one area of my life while quietly tolerating something that needs to be confronted in another. Amen.',
  reflection: 'Where might your own life hold real strength in one area alongside an unaddressed compromise in another, the way Pergamum\u2019s church did?', reflectionQuestions: ['What would it mean to you to be faithful the way Antipas was, with no promise that history would remember you for it?', 'Why do you think external persecution and internal compromise are treated as two separate dangers in this letter, rather than one making up for the other?'],
  interestingFacts: ['Antipas, named in Revelation 2:13 as a martyr at Pergamum, is otherwise entirely unknown to history outside this single verse.', 'Pergamum\u2019s ancient theater, built into the steep hillside of its acropolis, is among the steepest theaters known from the ancient world.', 'Pergamum was also known in antiquity for its library, traditionally said to have rivaled Alexandria\u2019s.'],
};

const sardis: Pack = {
  ...base, id: 'dev-sardis-sart', name: 'Sardis (modern Sart)', country: 'Turkey', region: 'Western Anatolia', modernSetting: 'The archaeological site of ancient Sardis near the modern village of Sart, including a large excavated synagogue and gymnasium complex',
  story: [
    'Sardis receives the harshest letter of the seven: "you have a reputation of being alive, but you are dead" (Revelation 3:1) -- a church with an outward appearance of vitality masking real spiritual lifelessness, called to "wake up" before it is too late.',
    'Ancient Sardis had been a wealthy, powerful capital centuries earlier under King Croesus, famous for his riches -- a city whose glory days were, by the time of Revelation, long past, which may sharpen the force of the letter\u2019s warning about appearances outliving substance.',
    'The excavated site includes one of the largest ancient synagogues ever found, built directly alongside a Roman gymnasium and bathhouse complex -- physical evidence of a substantial, prosperous Jewish community in the same city addressed in Revelation.',
  ],
  heritage: [
    { basis: 'account', text: 'Revelation 3:1-6 addresses the church at Sardis with the harshest rebuke of the seven: "you have a reputation of being alive, but you are dead," calling them to wake up and strengthen what remains.' },
    { basis: 'account', text: 'Revelation 3:4-5 notes that a few in Sardis "have not soiled their clothes," promising them white garments and acknowledgment before Christ\u2019s Father.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Excavations at Sardis have uncovered one of the largest ancient synagogues ever found, built directly alongside a Roman gymnasium and bathhouse complex, confirming a substantial and prosperous Jewish community in the city.' },
    { basis: 'tradition', text: 'Sardis was famous in antiquity as the capital of King Croesus, proverbial for his wealth, though by the time of Revelation the city\u2019s period of greatest power had passed -- a detail some readers connect to the letter\u2019s warning about appearances outliving real vitality.' },
  ],
  spiritual: 'Sardis\u2019s problem was not persecution or false teaching, like several of the other churches -- it was a reputation for life that no longer matched the reality. The letter\u2019s call to "wake up and strengthen what remains" assumes something real is still there to be revived, not only mourned.',
  application: ['Read Revelation 3:1-6 and honestly consider whether any part of your own life -- a habit, a relationship, a practice of faith -- has become more reputation than reality.', 'Notice the letter\u2019s call to "strengthen what remains" rather than start over entirely -- consider what in your own faith is worth reviving rather than abandoning.', 'Consider Sardis\u2019s history as a once-great, now-diminished capital, and what it means to build a life (or a church) on substance rather than past reputation.'],
  topics: ['Seven churches', 'Spiritual complacency', 'Renewal', 'Revelation'], characters: ['John'], miracles: [], events: ['The letter to Sardis'],
  prayerAnchors: ['reputation of being alive', 'wake up'],
  scripture: [
    { reference: 'Revelation 3:1-6', summary: 'Christ rebukes Sardis for a reputation of spiritual life that masks real deadness, calling the church to "wake up and strengthen what remains."' },
    { reference: 'Revelation 3:4-5', summary: 'Christ notes that a few in Sardis "have not soiled their clothes," promising them white garments and acknowledgment before his Father.' },
    { reference: 'Revelation 1:4-5', summary: 'John addresses his whole letter, including to Sardis, to "the seven churches in the province of Asia," from Christ, the faithful witness.' },
  ],
  prayer: 'Lord, you told Sardis they had a reputation of being alive while actually being dead. Examine my own life honestly -- show me anywhere a habit or practice of faith has become more appearance than reality, and give me the humility to wake up and strengthen what still remains rather than defend the reputation. Amen.',
  reflection: 'Is there a part of your own life -- a habit, a relationship, a practice of faith -- that has become more reputation than reality, the way Sardis\u2019s church had?', reflectionQuestions: ['What does it mean to you that the letter calls Sardis to "strengthen what remains" rather than simply start over -- what do you think is still worth reviving in your own life?', 'How does Sardis\u2019s history as a once-great, now-diminished capital add weight to a letter about appearances outliving real substance?'],
  interestingFacts: ['Sardis\u2019s excavated synagogue is one of the largest ever found from the ancient world, built directly alongside a Roman gymnasium and bathhouse.', 'Sardis was the capital of the legendarily wealthy King Croesus centuries before the time of Revelation.', 'Sardis is the only one of the seven churches not given a single commendation anywhere in its letter.'],
};

const philadelphiaChurch: Pack = {
  ...base, id: 'dev-philadelphia-alasehir', name: 'Philadelphia (modern Alaşehir)', country: 'Turkey', region: 'Western Anatolia', modernSetting: 'The modern Turkish town of Alaşehir, built over and around the ancient city of Philadelphia, one of the seven churches of Revelation',
  story: [
    'Philadelphia, like Smyrna, receives no rebuke at all from Christ in Revelation 3:7-13 -- only commendation for keeping his word despite "little strength," and the promise of an "open door that no one can shut."',
    'Philadelphia sat in an earthquake-prone region, and the city had been devastated by a major earthquake in AD 17 -- rebuilt afterward with imperial Roman assistance. Some readers connect Revelation\u2019s imagery of being made "a pillar in the temple of my God" that will "never again leave it" to a city whose residents had real, lived experience of instability and displacement.',
    'Modern Alaşehir preserves relatively little of the ancient city compared to some of the other six churches\u2019 sites -- a modest ruin of a once-significant city, itself a quiet illustration of how even faithful communities do not always leave grand physical remains behind.',
  ],
  heritage: [
    { basis: 'account', text: 'Revelation 3:7-13 addresses the church at Philadelphia, one of only two of the seven churches to receive no rebuke, commending their faithfulness despite "little strength" and promising an "open door that no one can shut."' },
    { basis: 'account', text: 'Revelation 3:11 records Christ telling Philadelphia, "I am coming soon. Hold on to what you have, so that no one will take your crown."' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Philadelphia was devastated by a major earthquake in AD 17 and rebuilt with Roman imperial assistance, a historically documented event in a genuinely earthquake-prone region of western Anatolia.' },
    { basis: 'disputed', text: 'Some readers propose that Revelation\u2019s promise of being made "a pillar" that will "never again leave" the temple specifically speaks to a community with lived experience of earthquake-driven displacement, though this remains an interpretive reading rather than a documented authorial intent.' },
  ],
  spiritual: 'Philadelphia is commended not for great strength but for faithfulness despite having "little" -- the promise that follows is not more strength on their own terms, but an open door that no one can shut. Faithfulness with limited resources, not impressive resources, is what the letter commends.',
  application: ['Read Revelation 3:7-13 and consider an area of your own life where you feel you have "little strength," and what it would mean to remain faithful there anyway rather than waiting until you feel more capable.', 'Consider Philadelphia\u2019s history of earthquake and rebuilding, and what it means to you that Revelation promises permanence ("never again leave") to a community that had known real instability.', 'Notice that the modern remains of ancient Philadelphia are modest compared to several of the other six churches -- consider what this suggests about measuring faithfulness by physical legacy versus by the record Christ himself keeps.'],
  topics: ['Seven churches', 'Faithfulness', 'Open doors', 'Revelation'], characters: ['John'], miracles: [], events: ['The letter to Philadelphia'],
  prayerAnchors: ['little strength', 'open door'],
  scripture: [
    { reference: 'Revelation 3:7-13', summary: 'Christ commends Philadelphia\u2019s faithfulness despite "little strength," promising an "open door that no one can shut" and lasting permanence as "a pillar."' },
    { reference: 'Revelation 3:11', summary: 'Christ tells Philadelphia, "I am coming soon. Hold on to what you have, so that no one will take your crown."' },
    { reference: 'Revelation 1:4-5', summary: 'John addresses his whole letter, including to Philadelphia, to "the seven churches in the province of Asia," from Christ, the faithful witness.' },
  ],
  prayer: 'Lord, you commended Philadelphia not for great strength but for faithfulness despite little strength. Where I feel I have too little to offer, remind me that you open doors no one can shut, and that faithfulness with limited resources is what you actually commend. Amen.',
  reflection: 'Where in your own life do you feel you have "little strength," and what would it mean to remain faithful there anyway rather than waiting until you feel more capable?', reflectionQuestions: ['What does an "open door that no one can shut" mean to you in your own circumstances right now?', 'How does Philadelphia\u2019s history of earthquake and rebuilding add meaning to the promise that a faithful community will be made a permanent pillar?'],
  interestingFacts: ['Ancient Philadelphia was devastated by a major earthquake in AD 17 and rebuilt with Roman imperial assistance, a historically documented event.', 'Philadelphia and Smyrna are the only two of the seven churches to receive no rebuke at all in Revelation 2-3.', 'Modern Alaşehir preserves comparatively modest physical remains of the ancient city compared to several of the other six churches\u2019 sites.'],
};

const laodicea: Pack = {
  ...base, id: 'dev-laodicea-denizli', name: 'Laodicea', country: 'Turkey', region: 'Western Anatolia (near Denizli)', modernSetting: 'The extensively excavated ruins of ancient Laodicea near modern Denizli, Turkey, including a large stadium, theaters, and an ancient water-supply system',
  story: [
    'Laodicea receives the most famous image among the seven letters: "I know your deeds, that you are neither cold nor hot... because you are lukewarm... I am about to spit you out of my mouth" (Revelation 3:15-16) -- a city whose wealth and self-sufficiency ("I am rich... I do not need a thing") masked, in Christ\u2019s assessment, real spiritual poverty.',
    'Laodicea was a genuinely wealthy banking and textile center in antiquity, famous for black wool garments and an eye salve exported widely -- details Revelation 3:17-18 appears to deliberately invert, telling the proud, wealthy, self-medicating city that it is actually "wretched, pitiful, poor, blind and naked," and needs gold, white clothes, and salve from Christ instead.',
    'Archaeologists have proposed that Laodicea\u2019s water supply, piped in from hot springs at nearby Hierapolis, arrived lukewarm by the time it reached the city -- a detail some readers connect directly to the letter\u2019s famous "lukewarm" image, since Laodicea had neither the hot therapeutic springs of Hierapolis nor the cold fresh water of nearby Colossae.',
  ],
  heritage: [
    { basis: 'account', text: 'Revelation 3:14-22 addresses the church at Laodicea, rebuking their self-satisfied "lukewarm" faith and proud self-sufficiency, and calling them to genuine repentance.' },
    { basis: 'account', text: 'Revelation 3:20 records Christ telling Laodicea, "I stand at the door and knock. If anyone hears my voice and opens the door, I will come in."' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Laodicea was a genuinely wealthy ancient banking and textile center, documented for black wool garments and an exported eye salve -- both apparently directly referenced and inverted in Revelation 3:17-18\u2019s imagery of spiritual poverty, blindness and nakedness.' },
    { basis: 'disputed', text: 'Some archaeologists propose that Laodicea\u2019s piped water supply, arriving lukewarm from the hot springs at nearby Hierapolis, directly informs the letter\u2019s famous "lukewarm" image, though this remains an interpretive connection rather than a certainty stated in the text itself.' },
  ],
  spiritual: 'Laodicea\u2019s danger was not persecution or doctrinal error like some of the other churches -- it was self-sufficiency so complete it could no longer recognize its own need. "I am rich, I have acquired wealth" is answered with "you do not realize you are wretched" -- yet the letter ends not with abandonment but an invitation: "I stand at the door and knock," Christ still pursuing a church that no longer thought it needed him.',
  application: ['Read Revelation 3:14-22 and honestly consider whether comfort or self-sufficiency in your own life has ever dulled your own sense of needing God, the way Laodicea\u2019s wealth had.', 'Notice how precisely the letter inverts Laodicea\u2019s own civic pride -- its banking wealth, its wool, its eye salve -- back at the church as spiritual poverty, blindness and nakedness; consider what a similarly precise inversion of your own points of pride might look like.', 'Consider the proposed detail of Laodicea\u2019s lukewarm piped water, neither the hot springs of Hierapolis nor the cold water of Colossae, and what it means to you to be told your own faith is neither refreshing nor healing but merely tepid.'],
  topics: ['Seven churches', 'Lukewarmness', 'Self-sufficiency', 'Revelation'], characters: ['John'], miracles: [], events: ['The letter to Laodicea'],
  prayerAnchors: ['neither cold nor hot', 'I stand at the door and knock'],
  scripture: [
    { reference: 'Revelation 3:14-22', summary: 'Christ rebukes Laodicea\u2019s lukewarm, self-satisfied faith -- "neither cold nor hot" -- and calls the proud, wealthy church to recognize its real spiritual poverty.' },
    { reference: 'Revelation 3:20', summary: 'Christ tells Laodicea, "I stand at the door and knock. If anyone hears my voice and opens the door, I will come in."' },
    { reference: 'Colossians 4:16', summary: 'Paul instructs his letter to the Colossians to also be read in the neighboring church at Laodicea, confirming an early Christian community there.' },
  ],
  prayer: 'Lord, Laodicea was neither cold nor hot, and said "I am rich, I do not need a thing," while you told them they were actually wretched, poor and blind. Where my own comfort has dulled my sense of needing you, open my eyes. You say, "I stand at the door and knock" -- give me the honesty to let you in rather than hide behind my own self-sufficiency. Amen.',
  reflection: 'Has comfort or self-sufficiency in your own life ever dulled your sense of needing God, the way Laodicea\u2019s wealth seems to have?', reflectionQuestions: ['What would a precise inversion of your own points of pride -- the way Laodicea\u2019s wealth, wool and eye salve were inverted back as spiritual poverty, nakedness and blindness -- look like for you?', 'What does the image of Christ standing at the door and knocking, even of a self-satisfied church, suggest about how persistent his pursuit is even when it is not wanted?'],
  interestingFacts: ['Laodicea was famous in antiquity for black wool garments and an exported eye salve, both apparently directly referenced in Revelation 3:17-18\u2019s imagery.', 'Some archaeologists propose Laodicea\u2019s piped-in water supply arrived lukewarm, neither the hot springs of nearby Hierapolis nor the cold water of nearby Colossae -- a detail some connect to the letter\u2019s famous image.', 'Laodicea\u2019s extensively excavated ruins include a large stadium and multiple theaters, reflecting its real historical wealth.'],
};

const thyatira: Pack = {
  ...base, id: 'dev-thyatira-akhisar', name: 'Thyatira', country: 'Turkey', region: 'Western Anatolia (modern Akhisar)', modernSetting: 'The modern Turkish city of Akhisar, built over ancient Thyatira, one of the seven churches of Revelation',
  story: [
    'Of the seven letters in Revelation, Thyatira\u2019s is the longest, addressed to a church with a real, specific problem: "I have this against you: you tolerate that woman Jezebel, who calls herself a prophetess" (Revelation 2:20), a woman leading believers into compromise with pagan practice.',
    'Yet Christ does not open with rebuke. He first commends Thyatira for genuine growth: "your deeds, your love and faith, your service and perseverance, and that you are now doing more than you did at first" (Revelation 2:19) -- real spiritual progress sitting uneasily alongside real spiritual danger.',
    'Thyatira was known in antiquity for its trade guilds, and ancient inscriptions confirm a city with dyers, bronze-workers and other craft guilds -- a detail that illuminates why "Jezebel\u2019s" compromise with guild feasts (which often involved food sacrificed to idols) was such a live, practical temptation for ordinary believers trying to earn a living.',
  ],
  heritage: [
    { basis: 'account', text: 'Revelation 2:18-29 addresses the church at Thyatira, commending its growth in love, faith, service and perseverance, while strongly rebuking its tolerance of a false prophetess leading believers into idolatry and immorality.' },
    { basis: 'account', text: 'Revelation 2:24-25 promises those in Thyatira who have not followed this false teaching that Christ places no other burden on them, only: "hold on to what you have until I come."' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Ancient inscriptions confirm Thyatira was home to numerous trade guilds -- dyers, bronze-workers, potters and others -- a detail that helps explain the practical pressure believers faced to join guild feasts that often involved food offered to idols.' },
    { basis: 'disputed', text: 'Some scholars propose the "Jezebel" named in Revelation 2:20 was a specific, identifiable local leader, while others argue the name is a symbolic reference to the Old Testament queen rather than an actual woman\u2019s given name; the text itself does not settle the question.' },
  ],
  spiritual: 'Thyatira\u2019s danger was not persecution from outside but compromise invited in -- and compromise disguised as prophecy. Christ commends real growth even while naming a real blind spot, modeling an honesty that neither dismisses genuine progress nor excuses genuine danger. His promise to those who resisted is startlingly gentle: he asks nothing more of them than to hold on to what they already have until he comes.',
  application: ['Read Revelation 2:18-29 and consider whether your own life holds both real spiritual growth and a real blind spot at the same time, the way Thyatira\u2019s did.', 'Notice how precisely Christ commends Thyatira\u2019s progress before naming its danger; practice that same honesty with yourself rather than only noticing one or the other.', 'Consider what "holding on to what you have" might mean for you specifically, in whatever pressure to compromise you currently face.'],
  topics: ['Seven churches', 'Compromise', 'Spiritual growth', 'Revelation'], characters: ['John'], miracles: [], events: ['The letter to Thyatira'],
  prayerAnchors: ['hold on to what you have', 'love and faith'],
  scripture: [
    { reference: 'Revelation 2:18-29', summary: 'Christ commends Thyatira\u2019s growing love, faith, service and perseverance, but rebukes its tolerance of a false prophetess leading believers into idolatry, calling the faithful to hold on until he comes.' },
    { reference: 'Revelation 2:19', summary: 'Christ tells Thyatira, "I know your deeds, your love and faith, your service and perseverance, and that you are now doing more than you did at first."' },
    { reference: 'Revelation 1:4-5', summary: 'John\u2019s greeting to the seven churches of Asia, including Thyatira, from Jesus Christ, "the faithful witness, the firstborn from the dead."' },
  ],
  prayer: 'Lord, you saw Thyatira\u2019s love and faith, its service and perseverance, and you said so plainly before naming what was wrong. Let me receive that same honest love from you -- neither flattered into blindness nor crushed by correction. You ask only this of the faithful: hold on to what you have until I come. Give me the patience to hold on. Amen.',
  reflection: 'Does your life hold both real spiritual growth and a real blind spot at the same time, the way Thyatira\u2019s did?', reflectionQuestions: ['What would it mean to receive Christ\u2019s commendation and correction with equal honesty, the way Thyatira\u2019s letter models?', 'What does Christ\u2019s gentle promise -- "hold on to what you have until I come" -- ask of you right now?'],
  interestingFacts: ['Thyatira\u2019s letter is the longest of the seven, addressed to the smallest and least famous of the seven cities.', 'Ancient inscriptions confirm numerous active trade guilds at Thyatira -- dyers, bronze-workers, potters and others.', 'Lydia, the seller of purple cloth who became Paul\u2019s first European convert in Philippi (Acts 16:14), was originally from Thyatira, a city famous for its dye trade.'],
};

const araratNoah: Pack = {
  ...base, id: 'dev-ararat-noah', name: 'Mount Ararat', country: 'Turkey', region: 'Eastern Anatolia (near I\u011fd\u0131r), traditionally associated with the "mountains of Ararat"', modernSetting: 'Mount Ararat, a dormant volcanic peak in eastern Turkey near the Armenian and Iranian borders, long and popularly associated with the Genesis flood account, though Genesis itself names a wider region, not a single peak',
  story: [
    'Genesis 8:4 records only that "the ark came to rest... on the mountains of Ararat" -- plural mountains, a region corresponding to the ancient kingdom of Urartu that covered a wide area of what is now eastern Turkey, Armenia and northwestern Iran, not a single named summit.',
    'Today\u2019s Mount Ararat, a striking snow-capped volcanic peak near I\u011fd\u0131r, has become the popular identification over many centuries of tradition, but this identification is itself traditional rather than something Genesis specifies or archaeology has settled.',
    'Repeated expedition claims over the past century to have located physical remains of the ark on this mountain have not produced evidence accepted by mainstream archaeology; this pack presents the mountain\u2019s striking real geography honestly, without asserting that physical ark remains have been found here.',
  ],
  heritage: [
    { basis: 'account', text: 'Genesis 8:4 records that the ark "came to rest... on the mountains of Ararat" after the floodwaters receded.' },
    { basis: 'account', text: 'Genesis 9:1 records God\u2019s command to Noah and his sons after the flood: "Be fruitful and increase in number and fill the earth."' },
  ],
  historicalContext: [
    { basis: 'tradition', text: 'The identification of today\u2019s single peak called Mount Ararat with the biblical "mountains of Ararat" is a long-standing popular tradition rather than a claim made by the biblical text itself, which names a broader mountainous region corresponding to ancient Urartu.' },
    { basis: 'disputed', text: 'Various expeditions have claimed to find physical remains of the ark on this mountain, but these claims are widely disputed and not accepted by mainstream archaeology; this pack does not assert that ark remains have been located here.' },
  ],
  spiritual: 'The Genesis flood account ends not with judgment but covenant -- God\u2019s rainbow promise never again to destroy the earth by flood (Genesis 9:13-15). Whatever this mountain\u2019s real connection to the ark, the deeper claim of the story is not about a peak\u2019s coordinates but about a God who judges sin honestly and then binds himself to mercy anyway.',
  application: ['Read Genesis 8:4 and 9:8-17 together, noticing how the flood story moves from judgment to an unconditional covenant of mercy.', 'Notice this pack\u2019s own honesty about what is and is not certain regarding Ararat\u2019s exact identification; practice that same honesty when you are tempted to claim more certainty than you actually have.', 'Consider the rainbow as a sign meant for God himself to remember his promise (Genesis 9:16), not only for us -- what does it mean that God binds himself, not just you, to a covenant?'],
  topics: ['Noah', 'Flood', 'Covenant', 'Judgment and mercy'], characters: ['Noah'], miracles: ['The flood'], events: ['Noah and the flood', 'The rainbow covenant'],
  prayerAnchors: ['mountains of Ararat', 'be fruitful and increase in number'],
  scripture: [
    { reference: 'Genesis 8:1-5', summary: 'The floodwaters recede and the ark comes to rest on the mountains of Ararat.' },
    { reference: 'Genesis 9:1-17', summary: 'God blesses Noah, commands him to be fruitful and multiply, and establishes the rainbow covenant never again to destroy the earth by flood.' },
    { reference: 'Genesis 9:11', summary: 'God\u2019s covenant promise: "Never again will all life be destroyed by the waters of a flood."' },
  ],
  prayer: 'Lord, the ark came to rest on the mountains of Ararat, and the flood ended not in despair but in your covenant. You told Noah to be fruitful and increase in number, to fill the earth again. When I am tempted toward more certainty than I actually have, give me the honesty this mountain\u2019s own mystery requires, and the same trust in your mercy that outlasted the judgment. Amen.',
  reflection: 'What would it look like for you to hold the same honesty about uncertainty that this pack holds about Ararat\u2019s exact identification?', reflectionQuestions: ['What does it mean that God\u2019s rainbow covenant was also for God himself to remember, not just for humanity?', 'Where in your own life are you tempted to claim more certainty than you actually have?'],
  interestingFacts: ['Genesis 8:4 names "the mountains of Ararat," a region (ancient Urartu), not a single named peak -- today\u2019s single Mount Ararat is a traditional identification, not a biblical specification.', 'Mount Ararat is a dormant volcano near Turkey\u2019s borders with Armenia and Iran, and is the highest peak in Turkey.', 'Repeated expedition claims to have found physical ark remains on this mountain over the past century are disputed and not accepted by mainstream archaeology.'],
};

const towerOfBabel: Pack = {
  ...base, id: 'dev-tower-of-babel', name: 'Tower of Babel (Babylon)', country: 'Iraq', region: 'Southern Mesopotamia (near modern Hillah), traditionally associated with Babylon\u2019s ziggurat ruins', modernSetting: 'The ruins of ancient Babylon near modern Hillah, Iraq, where the remains of a great ziggurat (stepped temple tower) called Etemenanki have long been popularly associated with the biblical Tower of Babel',
  story: [
    'Genesis 11 tells of a unified humanity building "a city, with a tower that reaches to the heavens" (Genesis 11:4) on the plain of Shinar -- not primarily an engineering feat gone wrong but, in the text\u2019s own telling, an act of self-glorifying ambition: "let us make a name for ourselves."',
    'God\u2019s response was not destruction but confusion of language and scattering -- "the Lord confused the language of the whole world... from there the Lord scattered them over the face of the whole earth" (Genesis 11:9) -- the very outcome the builders had tried to prevent.',
    'The ruins of Babylon\u2019s great ziggurat, known as Etemenanki ("the foundation of heaven and earth"), are a real excavated structure in modern Iraq and have long been popularly identified with Babel\u2019s tower, though this identification itself remains a tradition rather than something archaeology or the biblical text can settle.',
  ],
  heritage: [
    { basis: 'account', text: 'Genesis 11:1-9 records humanity building a tower "that reaches to the heavens" to "make a name for ourselves," and God\u2019s response of confusing their language and scattering them across the earth.' },
    { basis: 'account', text: 'Genesis 10:10 names Babel as the beginning of Nimrod\u2019s kingdom, "in the land of Shinar."' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Babylon\u2019s real excavated ziggurat ruins, known as Etemenanki, are a documented archaeological structure in modern Iraq, built as a stepped temple tower of the kind constructed across ancient Mesopotamia.' },
    { basis: 'disputed', text: 'Whether Etemenanki\u2019s specific ruins are the literal tower described in Genesis 11 is disputed, since the identification is a long-standing tradition rather than a settled fact, and Genesis gives no precise coordinates -- "Shinar" names a region, not a single site.' },
  ],
  spiritual: 'Babel\u2019s story is about unity misused -- a shared language and shared ambition turned toward self-glorification rather than filling the earth as God had commanded Noah\u2019s sons to do. God\u2019s judgment, scattering people into many languages, becomes in Acts 2\u2019s Pentecost a kind of reversal: languages no longer dividing but, for a moment, everyone hearing the gospel "in our own tongues."',
  application: ['Read Genesis 11:1-9 and consider what "making a name for ourselves" looks like in your own ambitions, even good ones.', 'Compare Babel\u2019s scattering of languages with Pentecost\u2019s gathering of languages in Acts 2; what does it mean that God can turn the same kind of division into a different kind of unity?', 'Notice this pack\u2019s honesty that Etemenanki\u2019s exact identification with Babel\u2019s tower is tradition, not proof; practice similar honesty about the limits of what any single ruin can establish.'],
  topics: ['Tower of Babel', 'Pride', 'Unity', 'Scattering'], characters: ['Nimrod'], miracles: [], events: ['The scattering at Babel'],
  prayerAnchors: ['make a name for ourselves', 'confused the language'],
  scripture: [
    { reference: 'Genesis 11:1-9', summary: 'Humanity builds a tower to make a name for itself; God confuses their language and scatters them across the earth.' },
    { reference: 'Genesis 10:8-10', summary: 'Nimrod, a mighty hunter, begins his kingdom at Babel, Uruk and Akkad in the land of Shinar.' },
    { reference: 'Acts 2:1-11', summary: 'At Pentecost, the gathered crowd hears the apostles speaking in their own native languages -- a kind of reversal of Babel\u2019s scattering.' },
  ],
  prayer: 'Lord, at Babel people said, "let us make a name for ourselves," and you confused the language of the whole world rather than let pride unite us against your purposes. Keep my own ambitions from becoming self-glorifying the way theirs did. At Pentecost you turned scattered languages into shared understanding of the gospel -- do that same gathering work in me and in your church today. Amen.',
  reflection: 'What does "making a name for yourself" look like in your own ambitions, even ones that seem good on the surface?', reflectionQuestions: ['What does it mean that God can turn one kind of scattering (Babel) into another kind of gathering (Pentecost)?', 'Where might unity in your own life or community be serving pride rather than God\u2019s purposes?'],
  interestingFacts: ['Genesis 11 names the location only as "the plain of Shinar," a region, not a single pinpointed site.', 'Babylon\u2019s real excavated ziggurat ruins, Etemenanki ("the foundation of heaven and earth"), are a genuine archaeological structure in modern Iraq, though its exact link to Genesis 11 remains a tradition, not a proven fact.', 'Nimrod, a "mighty hunter" according to Genesis 10:8-9, is named as founding kingdoms including Babel, suggesting Genesis presents this as a real historical founding account, not merely legend.'],
};

const bethel: Pack = {
  ...base, id: 'dev-bethel-beitin', name: 'Bethel', country: 'West Bank (Beitin)', region: 'Central hill country north of Jerusalem, near modern Ramallah', modernSetting: 'Video note: this footage shows real regional hill-country landscape near Ramallah, as geographical context -- it is NOT footage of the Beitin excavation site itself. Beitin, the Palestinian village identified since antiquity with biblical Bethel, lies nearby; archaeological excavations there have uncovered Bronze and Iron Age remains',
  story: [
    'Fleeing his brother Esau, Jacob stopped for the night at a place later called Bethel ("house of God") and dreamed of a stairway reaching to heaven, with angels ascending and descending, and the Lord standing above it renewing the covenant promise first given to Abraham (Genesis 28:10-15).',
    'Jacob woke and said, "Surely the Lord is in this place, and I was not aware of it... How awesome is this place! This is none other than the house of God; this is the gate of heaven" (Genesis 28:16-17), naming the place Bethel and setting up the stone he had used as a pillow as a memorial.',
    'Centuries later, after Jacob\u2019s family had grown into the nation of Israel, Bethel became a significant worship site again -- and, under King Jeroboam, also the site of a counterfeit golden-calf shrine condemned by later prophets (1 Kings 12:28-33), showing the same place used for both true and false worship across biblical history.',
  ],
  heritage: [
    { basis: 'account', text: 'Genesis 28:10-19 records Jacob\u2019s dream of a stairway to heaven at Bethel, where God renewed his covenant promise, and Jacob\u2019s response: "Surely the Lord is in this place."' },
    { basis: 'account', text: '1 Kings 12:28-33 records King Jeroboam later setting up a golden calf for worship at Bethel, turning the same site into a place of idolatry condemned by later prophets.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The modern Palestinian village of Beitin preserves the ancient place-name Bethel, and archaeological excavations there have uncovered genuine Bronze and Iron Age remains consistent with long-term occupation across the biblical period.' },
    { basis: 'tradition', text: 'The identification of modern Beitin with biblical Bethel is a long-standing scholarly and traditional identification based on the preserved place-name and site location relative to other named biblical towns, rather than an inscription naming the site directly.' },
  ],
  spiritual: 'Jacob\u2019s words at Bethel -- "Surely the Lord is in this place, and I was not aware of it" -- capture something true about ordinary life: God\u2019s presence is not confined to the places we expect it, and we often miss it until something, like a dream or a crisis, stops us long enough to notice. Bethel\u2019s later history, turned into a site of counterfeit worship, is a sobering reminder that even a true encounter with God can be distorted by those who come after.',
  application: ['Read Genesis 28:10-19 and consider what it would mean to say, honestly, "surely the Lord is in this place, and I was not aware of it" about your own ordinary surroundings.', 'Notice how Bethel became, generations later, a site of counterfeit worship (1 Kings 12:28-33); consider what genuine encounters with God in your own life or community might be at risk of being distorted over time.', 'Consider Jacob\u2019s vow at Bethel (Genesis 28:20-22) and what an honest vow of your own, made in response to God\u2019s presence rather than demanding it first, might look like.'],
  topics: ['Jacob', 'Dreams', 'God\u2019s presence', 'Covenant'], characters: ['Jacob'], miracles: [], events: ['Jacob\u2019s ladder at Bethel'],
  prayerAnchors: ['surely the Lord is in this place', 'house of God'],
  scripture: [
    { reference: 'Genesis 28:10-19', summary: 'Jacob dreams of a stairway to heaven at Bethel, where the Lord renews his covenant promise; Jacob wakes and declares, "Surely the Lord is in this place."' },
    { reference: 'Genesis 35:1-7', summary: 'God tells Jacob to return to Bethel and build an altar there, and Jacob does, renaming the place El Bethel.' },
    { reference: '1 Kings 12:28-33', summary: 'King Jeroboam sets up a golden calf for worship at Bethel, turning the site of Jacob\u2019s dream into a place of idolatry.' },
  ],
  prayer: 'Lord, Jacob said, "surely the Lord is in this place, and I was not aware of it," at Bethel, the house of God. Open my eyes the same way to your presence in my own ordinary surroundings, before a crisis forces me to notice. Keep me from letting any true encounter with you become distorted over time, the way Bethel itself later was. Amen.',
  reflection: 'What would it mean to say honestly, "surely the Lord is in this place, and I was not aware of it," about your own ordinary surroundings right now?', reflectionQuestions: ['What does Bethel\u2019s later history, turned into a site of counterfeit worship, suggest about protecting genuine encounters with God over time?', 'What might an honest vow, made in response to God\u2019s presence rather than demanding it first, look like for you?'],
  interestingFacts: ['"Bethel" means "house of God" in Hebrew, the name Jacob gave the site after his dream.', 'Archaeological excavations at modern Beitin have uncovered genuine Bronze and Iron Age remains consistent with long-term ancient occupation.', 'Centuries after Jacob\u2019s dream, King Jeroboam turned Bethel into the site of a golden-calf shrine, later condemned by the prophets Amos and Hosea.'],
};

const harran: Pack = {
  ...base, id: 'dev-harran-beehive', name: 'Harran', country: 'Turkey', region: 'Southeastern Anatolia (near \u015eanl\u0131urfa)', modernSetting: 'The ancient city of Harran in southeastern Turkey, famous today for its distinctive conical "beehive" mudbrick houses, a real stop on both Abraham\u2019s and Jacob\u2019s journeys',
  story: [
    'Abraham\u2019s father Terah first set out from Ur toward Canaan but settled instead in Harran, where he died; it was from Harran, not Ur, that God called Abraham onward: "Leave your country, your people and your father\u2019s household and go to the land I will show you" (Genesis 12:1).',
    'Generations later, Jacob fled to Harran to escape his brother Esau\u2019s anger, and there met Rachel at a well, married both Rachel and Leah, and built the family that would become the twelve tribes of Israel. By his own account, he served Laban fourteen years for his two wives and six more years for his flocks -- twenty years in all (Genesis 29; Genesis 31:41).',
    'Harran is a real, continuously identified ancient city, not a disputed location -- its name survives essentially unchanged in modern Arabic and Turkish, and its distinctive mudbrick "beehive" houses, still inhabited within living memory, give a genuine sense of the kind of dwelling this region has used for millennia.',
  ],
  heritage: [
    { basis: 'account', text: 'Genesis 12:1-4 records God calling Abraham onward from Harran: "Leave your country, your people and your father\u2019s household and go to the land I will show you."' },
    { basis: 'account', text: 'Genesis 29:1-30 records Jacob\u2019s arrival at Harran, his meeting with Rachel at the well, and his marriages to both Rachel and Leah; Genesis 31:41 has Jacob himself summarize the twenty years of service this cost him -- fourteen years for his two wives and six years for his flocks.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Harran is a well-documented, continuously identified ancient city in southeastern Turkey whose name survives essentially unchanged into the modern period, a rare case among ancient sites of this age.' },
    { basis: 'tradition', text: 'Harran\u2019s distinctive conical mudbrick "beehive" houses are a traditional regional building style, some still inhabited within living memory, that give visitors a genuine sense of a building tradition in this region, though these specific structures are not the same buildings Abraham or Jacob would have seen.' },
  ],
  spiritual: 'Harran marks a real hinge point in two lives: the place Abraham left when God called him onward, and the place Jacob fled to and then, twenty years later, also left -- both times, God\u2019s purposes moved forward through ordinary, difficult family circumstances rather than around them. Neither man chose Harran as a destination; both experienced it as a waypoint on a journey God was directing even when they could not yet see where it led.',
  application: ['Read Genesis 12:1-4 and consider what it would mean for you to leave something familiar -- not knowing fully where you are headed -- the way Abraham left Harran.', 'Read Genesis 29 and notice how God\u2019s larger purposes moved forward through twenty years of a genuinely difficult family situation for Jacob; consider where your own difficult circumstances might be doing something similar.', 'Notice how Harran functioned as a waypoint, not a destination, for both Abraham and Jacob; consider what waypoints in your own life might be preparing you for something further on.'],
  topics: ['Abraham', 'Jacob', 'Calling', 'Family'], characters: ['Abraham', 'Jacob'], miracles: [], events: ['Abraham called onward from Harran', 'Jacob\u2019s years in Harran'],
  prayerAnchors: ['leave your country', 'twenty years'],
  scripture: [
    { reference: 'Genesis 12:1-4', summary: 'God calls Abraham to leave Harran for the land he will show him, promising to make him into a great nation.' },
    { reference: 'Genesis 29:1-20', summary: 'Jacob arrives in Harran, meets Rachel at the well, and serves Laban seven years for her hand in marriage.' },
    { reference: 'Genesis 31:38-42', summary: 'After twenty years in Harran -- fourteen for his two wives, six for his flocks (31:41) -- Jacob recounts to Laban the hardship he endured and God\u2019s faithfulness throughout.' },
  ],
  prayer: 'Lord, you told Abraham, "leave your country, your people and your father\u2019s household," and he left Harran not knowing fully where he was going. Jacob also fled to Harran and, after twenty years of difficult family circumstances there, you brought him home again. Give me the same trust to leave what is familiar when you call, and the same patience to see your purposes move forward even through my own hardest, longest seasons. Amen.',
  reflection: 'What would it mean for you to leave something familiar, the way Abraham left Harran, without yet knowing fully where you are headed?', reflectionQuestions: ['Where might God\u2019s purposes be moving forward through your own difficult, lengthy family or life circumstances, the way they did through Jacob\u2019s twenty years in Harran?', 'What waypoints in your own life might be preparing you for something further on, the way Harran was for both Abraham and Jacob?'],
  interestingFacts: ['Harran\u2019s name survives essentially unchanged from antiquity into modern Turkish and Arabic, unlike many biblical sites whose exact identification is uncertain.', 'Harran\u2019s distinctive conical mudbrick "beehive" houses are a real regional building style, some inhabited within living memory, prized for staying cool in the region\u2019s extreme heat.', 'Both Abraham\u2019s father Terah and, generations later, Jacob, spent significant years in Harran before moving on -- the same city appearing at two different hinge points in the same family\u2019s story.'],
};

const enGedi: Pack = {
  ...base, id: 'dev-en-gedi-oasis', name: 'En Gedi', country: 'Israel', region: 'Judean Desert, western shore of the Dead Sea', modernSetting: 'The En Gedi Nature Reserve, a real freshwater oasis with waterfalls and springs on the Dead Sea\u2019s western shore, where David hid from King Saul',
  story: [
    'Fleeing King Saul\u2019s jealous pursuit, David hid in the strongholds of En Gedi, a genuine freshwater oasis of springs and waterfalls improbably set in the middle of the barren Judean desert beside the Dead Sea (1 Samuel 23:29-24:1).',
    'In one of the caves here, Saul unknowingly entered the very cave where David and his men were hiding -- and David, with the chance to kill his pursuer, instead only cut off a corner of Saul\u2019s robe, refusing to harm "the Lord\u2019s anointed" (1 Samuel 24:1-7).',
    'David\u2019s restraint at En Gedi, sparing a king actively trying to kill him, is presented in Scripture as a defining moment of character -- choosing to trust God\u2019s timing for his own rise to the throne rather than seizing it by violence.',
  ],
  heritage: [
    { basis: 'account', text: '1 Samuel 24:1-7 records David hiding with his men in a cave at En Gedi, Saul entering the same cave unaware, and David cutting off only a corner of Saul\u2019s robe rather than killing him.' },
    { basis: 'account', text: '1 Samuel 24:6 records David\u2019s words after sparing Saul: "The Lord forbid that I should do such a thing to my master, the Lord\u2019s anointed, or lift my hand against him."' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'En Gedi is a real, well-documented freshwater oasis of springs and waterfalls on the Dead Sea\u2019s western shore, and its genuinely dramatic desert-to-oasis contrast matches the biblical description of a rugged wilderness refuge.' },
    { basis: 'tradition', text: 'The specific cave traditionally shown to visitors as "David\u2019s cave" at En Gedi is a traditional identification rather than an archaeologically proven location, since numerous caves exist throughout the area\u2019s cliffs.' },
  ],
  spiritual: 'En Gedi\u2019s dramatic landscape -- lush springs bursting out of barren desert cliffs -- mirrors the moral drama that happened in one of its caves: David had every practical reason and every opportunity to kill the man hunting him, and chose restraint instead, trusting God rather than his own hand to settle the outcome. It is a story about the discipline of waiting even when taking control yourself would be easy and justifiable.',
  application: ['Read 1 Samuel 24 and consider a situation in your own life where taking control yourself would be easy, even justifiable, and ask what trusting God\u2019s timing instead might look like.', 'Notice En Gedi\u2019s real, dramatic contrast between barren desert and lush oasis; consider where God might be providing unexpected refreshment for you in an otherwise difficult season.', 'Consider David\u2019s words, refusing to harm "the Lord\u2019s anointed" even in self-defense; what does it mean to extend that kind of restraint to someone who has wronged you?'],
  topics: ['David', 'Restraint', 'Trusting God\u2019s timing', 'Wilderness'], characters: ['David', 'Saul'], miracles: [], events: ['David spares Saul at En Gedi'],
  prayerAnchors: ['the Lord\u2019s anointed', 'springs and waterfalls'],
  scripture: [
    { reference: '1 Samuel 24:1-7', summary: 'David hides with his men in a cave at En Gedi; Saul unknowingly enters the same cave, and David spares his life, cutting only a corner of his robe.' },
    { reference: '1 Samuel 24:16-22', summary: 'Saul weeps on realizing David spared him, and acknowledges that David will one day be king.' },
    { reference: 'Psalm 57', summary: 'A psalm attributed to David "when he had fled from Saul into the cave," expressing trust in God\u2019s protection amid danger.' },
  ],
  prayer: 'Lord, at En Gedi, among real springs and waterfalls in the middle of the desert, David had every reason to kill the man hunting him, and chose instead to trust you, refusing to harm the Lord\u2019s anointed. Give me that same restraint when taking control myself would be easy and even justifiable. Let me trust your timing rather than my own hand to settle what only you can rightly settle. Amen.',
  reflection: 'Where in your own life would taking control yourself be easy, even justifiable, and what would trusting God\u2019s timing instead actually require of you?', reflectionQuestions: ['What does David\u2019s restraint toward Saul suggest about extending that same restraint to someone who has wronged you?', 'Where might God be providing unexpected refreshment for you in an otherwise difficult, desert-like season?'],
  interestingFacts: ['En Gedi is a real freshwater oasis of springs and waterfalls on the Dead Sea\u2019s western shore, an improbable contrast with the surrounding barren desert.', 'The ibex and rock hyrax that still live at En Gedi today are the same kinds of wild goats mentioned in connection with the region in 1 Samuel 24:2.', 'A specific cave is traditionally shown to visitors as "David\u2019s cave," though this is a traditional identification, since many caves exist throughout the area\u2019s cliffs.'],
};

const shiloh: Pack = {
  ...base, id: 'dev-shiloh-tabernacle', name: 'Shiloh', country: 'West Bank (Tel Shiloh)', region: 'Hill country of Ephraim', modernSetting: 'Tel Shiloh, an active archaeological excavation site in the West Bank, identified with the biblical Shiloh where the Tabernacle stood for centuries before the Temple was built',
  story: [
    'After the conquest of Canaan, Joshua set up the Tabernacle -- the portable tent sanctuary built at Mount Sinai -- at Shiloh, where it remained Israel\u2019s central place of worship for roughly three centuries before Solomon\u2019s Temple was built in Jerusalem (Joshua 18:1).',
    'It was at Shiloh that young Samuel grew up serving under the priest Eli, and where, as a boy, he first heard God calling his name in the night (1 Samuel 3:1-10) -- the beginning of his life as Israel\u2019s last judge and the prophet who would anoint both Saul and David as king.',
    'Shiloh\u2019s importance ended abruptly: the Ark of the Covenant was captured by the Philistines after Israel took it into battle from Shiloh (1 Samuel 4), and the site\u2019s destruction afterward became, generations later, a prophetic warning that God\u2019s presence had departed because of Israel\u2019s unfaithfulness there (Jeremiah 7:12-14).',
  ],
  heritage: [
    { basis: 'account', text: 'Joshua 18:1 records the Israelites setting up the Tabernacle at Shiloh after the conquest of Canaan, where it remained for centuries as Israel\u2019s central place of worship.' },
    { basis: 'account', text: '1 Samuel 3:1-10 records young Samuel, serving at Shiloh under the priest Eli, hearing God call his name in the night for the first time: "Speak, Lord, for your servant is listening."' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Ongoing excavations at Tel Shiloh have uncovered substantial Iron Age remains, including large public buildings and pottery, consistent with a long-term major Israelite cultic site at this location.' },
    { basis: 'tradition', text: 'The identification of Tel Shiloh with biblical Shiloh is widely accepted by archaeologists based on the site\u2019s location matching the geographical description in Judges 21:19, though, as with most ancient sites, no inscription at the site names it directly.' },
  ],
  spiritual: 'Shiloh held Israel\u2019s most sacred object, the Ark of the Covenant, for centuries -- and then lost it, through its own people\u2019s unfaithfulness, in a single battle. Samuel\u2019s call story, "speak, Lord, for your servant is listening," happened at this same site in its final, declining generation, a reminder that God still calls ordinary people to real obedience even in a time and place where faith has grown shallow around them.',
  application: ['Read 1 Samuel 3:1-10 and consider what it would mean for you to say, honestly, "speak, Lord, for your servant is listening," the way young Samuel did.', 'Read Jeremiah 7:12-14\u2019s later warning about Shiloh\u2019s fate; consider what it means that no place or history entitles anyone to presume on God\u2019s presence, even though his welcome toward us is a gift, not something earned.', 'Notice that Samuel grew up faithfully even while the priesthood around him (Eli\u2019s sons) was failing badly; consider what faithful, attentive listening in a compromised environment might look like for you, not as a condition for God\u2019s love but as a response to it.'],
  topics: ['Samuel', 'Calling', 'The Tabernacle', 'Faithfulness'], characters: ['Samuel', 'Eli'], miracles: [], events: ['Samuel\u2019s calling at Shiloh'],
  prayerAnchors: ['speak, lord, for your servant is listening', 'central place of worship'],
  scripture: [
    { reference: 'Joshua 18:1', summary: 'The Israelites set up the Tabernacle at Shiloh after the conquest of Canaan.' },
    { reference: '1 Samuel 3:1-10', summary: 'Young Samuel, serving at Shiloh, hears God call his name in the night and responds, "Speak, Lord, for your servant is listening."' },
    { reference: '1 Samuel 4:1-11', summary: 'Israel takes the Ark of the Covenant into battle from Shiloh, and the Philistines capture it, ending Shiloh\u2019s central role.' },
  ],
  prayer: 'Lord, at Shiloh, your central place of worship for generations, young Samuel said, "speak, Lord, for your servant is listening," even while faith around him had grown shallow. Give me that same honest, attentive listening in whatever compromised environment surrounds me. Your presence and your love are gifts I cannot earn by my own faithfulness; let me receive them as grace, and let my response be gratitude and attention, not performance. Amen.',
  reflection: 'What would it mean for you to say honestly, "speak, Lord, for your servant is listening," the way young Samuel did at Shiloh?', reflectionQuestions: ['What does it mean that Samuel grew up faithfully even in a time and place where faith had grown shallow around him?', 'How is Shiloh\u2019s loss of the Ark a warning against presuming on God\u2019s presence, without turning that presence into something any of us could earn by our own faithfulness?'],
  interestingFacts: ['Shiloh served as Israel\u2019s central worship site for roughly three centuries, from Joshua\u2019s conquest until Samuel\u2019s early adulthood, before the Temple was built in Jerusalem.', 'Ongoing excavations at Tel Shiloh have uncovered substantial Iron Age remains, including large public buildings consistent with a major ancient cultic site.', 'The prophet Jeremiah, generations after Shiloh\u2019s fall, used its destruction as a direct warning to Jerusalem: God\u2019s presence is not a permanent guarantee regardless of unfaithfulness (Jeremiah 7:12-14).'],
};

const telDan: Pack = {
  ...base, id: 'dev-tel-dan', name: 'Tel Dan', country: 'Israel', region: 'Upper Galilee, at the foot of Mount Hermon', modernSetting: 'Tel Dan Nature Reserve, a real spring-fed nature reserve and archaeological site in northern Israel, built around one of the Jordan River\u2019s main sources and the ruins of the ancient city of Dan',
  story: [
    'Dan was Israel\u2019s northernmost tribal territory, so recurring throughout the Old Testament as the edge of the phrase "from Dan to Beersheba" describing the whole land\u2019s full extent (Judges 20:1).',
    'Near Dan, Abram (not yet renamed Abraham) pursued and defeated the coalition of kings who had captured his nephew Lot, rescuing him and recovering the plunder taken from Sodom (Genesis 14:14-16).',
    'Centuries later, after the kingdom split, King Jeroboam I set up one of two golden calf shrines at Dan specifically to keep the northern tribes from traveling to worship in Jerusalem, an act Scripture treats as a serious act of unfaithfulness (1 Kings 12:28-30).',
  ],
  heritage: [
    { basis: 'account', text: 'Genesis 14:14 records Abram pursuing his nephew Lot\u2019s captors "as far as Dan," rescuing him and recovering the plunder taken from Sodom.' },
    { basis: 'account', text: '1 Kings 12:28-30 records King Jeroboam I setting up one of two golden calf shrines at Dan, to keep the northern tribes from traveling to worship at the Jerusalem Temple.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Excavations at Tel Dan have uncovered a large Iron Age high place (bamah) and gate complex consistent with the site\u2019s role as a major Israelite religious and administrative center.' },
    { basis: 'evidence', text: 'The Tel Dan Stele, a 9th-century BC inscribed stone fragment discovered at the site in 1993, contains the phrase "House of David," among the earliest known extra-biblical references to King David.' },
    { basis: 'disputed', text: 'A minority of scholars have questioned whether the Tel Dan Stele\u2019s fragmentary phrase should be read as "House of David" at all, though this reading is now accepted by most archaeologists and historians.' },
  ],
  spiritual: 'Dan carries two very different stories: Abram\u2019s costly, faithful rescue of his nephew, and centuries later, Jeroboam\u2019s golden calves, built at the very same site out of political convenience rather than faithfulness. The same real ground can host both genuine faith in action and its deliberate counterfeit -- a reminder that place does not sanctify what happens there; what we actually do there does.',
  application: ['Read Genesis 14:14-16 and consider what Abram\u2019s willingness to risk himself for Lot, despite their prior conflict (Genesis 13), suggests about costly loyalty toward family who have wronged you.', 'Read 1 Kings 12:28-30 and consider what it means that Jeroboam\u2019s shrines were built not from unbelief but from political fear of losing the people\u2019s loyalty; where might a similar fear tempt you toward a convenient substitute for real faithfulness?', 'Consider the Tel Dan Stele\u2019s mention of the "House of David" as a reminder that the biblical narrative\u2019s major figures left real, discoverable traces in history outside Scripture itself.'],
  topics: ['Abraham', 'The divided kingdom', 'Idolatry', 'Archaeology'], characters: ['Abram', 'Lot', 'Jeroboam'], miracles: [], events: ['Abram\u2019s rescue of Lot', 'Jeroboam\u2019s golden calf at Dan'],
  prayerAnchors: ['as far as dan', 'golden calf'],
  scripture: [
    { reference: 'Genesis 14:14-16', summary: 'Abram pursues the kings who captured his nephew Lot "as far as Dan," rescuing him and recovering the plunder.' },
    { reference: '1 Kings 12:28-30', summary: 'King Jeroboam I sets up a golden calf shrine at Dan to keep the northern tribes from worshiping in Jerusalem.' },
    { reference: 'Judges 20:1', summary: '"From Dan to Beersheba" is used as shorthand for the whole extent of Israel\u2019s territory.' },
  ],
  prayer: 'Lord, at Dan, Abram pursued the kings as far as Dan to rescue his nephew who had wronged him, while generations later Jeroboam built a golden calf shrine at the very same site out of political fear rather than faithfulness. Let me choose costly, faithful loyalty like Abram\u2019s rather than convenient substitutes for real obedience. Let no place, however sacred its history, excuse me from actually doing what faithfulness requires there. Amen.',
  reflection: 'Where might fear of losing others\u2019 approval or loyalty tempt you toward a convenient substitute for real faithfulness, the way it did Jeroboam?', reflectionQuestions: ['What does Abram\u2019s costly rescue of Lot, despite their earlier conflict, suggest about loyalty toward family who have wronged you?', 'What does it mean that the same real location hosted both genuine faith in action and its deliberate counterfeit?'],
  interestingFacts: ['Tel Dan sits beside one of the Jordan River\u2019s principal springs, making it one of the greenest, most water-rich sites in the Holy Land.', 'The Tel Dan Stele, discovered at the site in 1993, contains the phrase "House of David," among the earliest known references to King David outside the Bible itself.', 'Excavations have uncovered a large Iron Age high place and gate complex at the site, consistent with Dan\u2019s role as a major ancient Israelite religious center.'],
};

const magdala: Pack = {
  ...base, id: 'dev-magdala', name: 'Magdala', country: 'Israel', region: 'Western shore of the Sea of Galilee', modernSetting: 'The Magdala Archaeological Park, an excavated first-century fishing town on the Sea of Galilee\u2019s shore, including a first-century synagogue and a modern pilgrim center',
  story: [
    'Magdala was a thriving first-century Jewish fishing town on the shore of the Sea of Galilee, a short walk from Capernaum and Tabgha, identified as the hometown of Mary Magdalene, one of Jesus\u2019s most devoted followers (Luke 8:2, 24:10).',
    'Luke records that Jesus had healed Mary Magdalene of seven demons, and that she was among a group of women who traveled with Jesus and the Twelve from town to town, helping support his wider ministry out of their own personal means (Luke 8:1-3).',
    'Mary Magdalene went on to become one of the first witnesses of the resurrection, the first person recorded in all four Gospels as having seen the risen Jesus near the empty tomb and told the other disciples what she had seen (John 20:11-18).',
  ],
  heritage: [
    { basis: 'account', text: 'Luke 8:2 identifies "Mary (called Magdalene)" as a woman Jesus had healed, "from whom seven demons had come out," and who traveled with him afterward.' },
    { basis: 'account', text: 'John 20:11-18 records Mary Magdalene as the first person to see the risen Jesus and the first to announce the resurrection to the other disciples.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Excavations beginning in 2009 uncovered a first-century synagogue at Magdala -- one of only a handful from this period found in Galilee -- along with a marketplace, ritual baths and harbor structures, confirming the site as a real, thriving first-century Jewish town.' },
    { basis: 'disputed', text: 'It is debated whether Jesus himself ever personally taught in this specific synagogue building, since no verse directly records a visit by him to Magdala; some scholars propose the site\u2019s significance rests mainly on its identification as Mary Magdalene\u2019s hometown rather than on any recorded visit by Jesus there.' },
  ],
  spiritual: 'Mary Magdalene\u2019s story moves from affliction (seven demons) to devoted discipleship to being entrusted, ahead of any of the male apostles, with the first news of the resurrection. Her hometown\u2019s real, excavated synagogue is a tangible reminder that the Gospels\u2019 account of her is rooted in an actual place and an actual first-century Jewish community, not a later legend.',
  application: ['Read Luke 8:1-3 and consider what it means that women who had been healed by Jesus used their own resources to help support his ministry.', 'Read John 20:11-18 and consider why God chose Mary Magdalene, a woman previously afflicted and not one of the Twelve, as the first witness of the resurrection.', 'Consider what it means for your own past, however afflicted, to not be the final word on what God can entrust you with.'],
  topics: ['Mary Magdalene', 'The Resurrection', 'Discipleship', 'Archaeology'], characters: ['Mary Magdalene', 'Jesus'], miracles: ['Mary Magdalene\u2019s deliverance from seven demons'], events: ['Mary Magdalene\u2019s witness of the risen Jesus'],
  prayerAnchors: ['seven demons', 'first person to see the risen jesus'],
  scripture: [
    { reference: 'Luke 8:1-3', summary: 'Mary Magdalene, healed of seven demons, travels with Jesus and helps support his ministry.' },
    { reference: 'John 20:11-18', summary: 'Mary Magdalene becomes the first person to see the risen Jesus and the first to announce the resurrection to the disciples.' },
    { reference: 'Luke 24:10', summary: 'Mary Magdalene is named among the women who reported the empty tomb to the apostles.' },
  ],
  prayer: 'Lord, you healed Mary Magdalene of seven demons, and then made her the first person to see the risen Jesus, entrusted ahead of any of your male apostles. Let my own past, however afflicted, never be the final word on what you can entrust me with. Give me her same devotion, and her same willingness to go and tell others what you have done. Amen.',
  reflection: 'What does it mean for your own past, however afflicted, to not be the final word on what God can entrust you with?', reflectionQuestions: ['Why might God have chosen Mary Magdalene, previously afflicted and not one of the Twelve, as the first witness of the resurrection?', 'What does it mean that women who had been healed by Jesus used their own resources to help support his ministry?'],
  interestingFacts: ['Excavations beginning in 2009 uncovered a first-century synagogue at Magdala, one of only a handful from this period found anywhere in Galilee.', 'The site includes a real first-century marketplace, ritual baths and harbor structures, confirming Magdala as a thriving Jewish fishing town in Jesus\u2019s own lifetime.', 'A modern pilgrim center and statue garden at the site, including bronze statues of Jesus and the women who traveled with him, now sits alongside the excavated ancient ruins.'],
};

const qumran: Pack = {
  ...base, id: 'dev-qumran', name: 'Qumran', country: 'Israel', region: 'Northwestern shore of the Dead Sea', modernSetting: 'The excavated ruins of a Jewish settlement at Qumran, beside the caves where the Dead Sea Scrolls were discovered, now part of the Qumran National Park',
  story: [
    'In 1947, a shepherd boy searching for a lost goat near the Dead Sea stumbled into a cave containing ancient scrolls, leading to one of the most significant archaeological discoveries of the 20th century: the Dead Sea Scrolls.',
    'The scrolls, eventually found in eleven caves near Qumran, include the oldest known copies of nearly every book of the Hebrew Bible (the Old Testament), some dating back over a thousand years earlier than previously known manuscripts.',
    'Though Qumran itself is not named in Scripture, the scrolls found there have profoundly confirmed the reliability of the biblical text handed down to us, showing remarkable consistency with the Hebrew Bible used today.',
  ],
  heritage: [
    { basis: 'account', text: 'The scrolls found at Qumran include fragments or complete copies of every book of the Hebrew Bible except Esther, among them a complete scroll of Isaiah predating the New Testament era.' },
    { basis: 'tradition', text: 'Many scholars traditionally associate the Qumran settlement with the Essenes, a Jewish sect described by the ancient historian Josephus, though this identification is debated among archaeologists.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Carbon dating and paleographic analysis place the Dead Sea Scrolls between roughly the 3rd century BC and the 1st century AD, making them, by far, the oldest surviving copies of most Hebrew Bible books.' },
    { basis: 'disputed', text: 'It is debated among scholars whether the Qumran community that occupied the site actually produced and stored all of the scrolls themselves, or whether some scrolls were brought there from elsewhere, such as Jerusalem, for safekeeping.' },
  ],
  spiritual: 'The Dead Sea Scrolls are a remarkable testimony to God\u2019s preservation of his word across centuries. A shepherd boy\u2019s accidental discovery of a forgotten cave gave the modern world direct access to Scripture copied more than two thousand years ago, confirming that the Bible we read today has been faithfully transmitted across the centuries.',
  application: ['Read Isaiah 40:8 -- "The grass withers, the flower fades, but the word of our God will stand forever" -- and consider how the Dead Sea Scrolls themselves illustrate this promise.', 'Consider what it means that ordinary, overlooked moments (a boy searching for a lost goat) can lead to discoveries of lasting significance.', 'Reflect on the confidence this discovery gives that the Scriptures we hold today faithfully preserve what was written long ago.'],
  topics: ['The Dead Sea Scrolls', 'Scripture\u2019s reliability', 'Archaeology', 'The Essenes'], characters: ['Isaiah'], miracles: [], events: ['The 1947 discovery of the Dead Sea Scrolls'],
  prayerAnchors: ['word of our god will stand forever', 'preservation of his word'],
  scripture: [
    { reference: 'Isaiah 40:8', summary: '"The grass withers, the flower fades, but the word of our God will stand forever" -- a promise the Dead Sea Scrolls themselves help confirm.' },
    { reference: 'Psalm 119:89', summary: '"Your word, Lord, is eternal; it stands firm in the heavens."' },
    { reference: 'Matthew 24:35', summary: 'Jesus says "heaven and earth will pass away, but my words will never pass away."' },
  ],
  prayer: 'Lord, thank you for your preservation of his word across thousands of years, so that a shepherd boy\u2019s accidental discovery of a forgotten cave could confirm what you promised: that the grass withers, the flower fades, but the word of our God will stand forever. Let me trust that you have truly preserved your word for me today, exactly as you promised, and let me treasure it the way its long, careful preservation deserves. Amen.',
  reflection: 'What does it mean to you that the Bible you hold today has been so carefully preserved and confirmed across thousands of years?', reflectionQuestions: ['What does the discovery of the Dead Sea Scrolls suggest about God\u2019s care for his word across history?', 'How does knowing the Scriptures have been so reliably preserved change how you read them?'],
  interestingFacts: ['The Dead Sea Scrolls include fragments or complete copies of every book of the Hebrew Bible except the Book of Esther.', 'The complete Isaiah scroll found at Qumran predates the previously oldest known copies of Isaiah by about a thousand years, yet its text is remarkably close to the modern Hebrew Bible.', 'The scrolls were discovered across eleven different caves near Qumran between 1947 and 1956, by a mix of shepherds and later organized archaeological teams.'],
};

const persepolisCyrus: Pack = {
  ...base, id: 'dev-persepolis-cyrus', name: 'Persepolis', country: 'Iran', region: 'Fars Province, near Shiraz', modernSetting: 'The monumental ruins of Persepolis, ceremonial capital of the Achaemenid Persian Empire, in the dynasty founded by Cyrus the Great -- the king named in Scripture as God\u2019s instrument to end the Babylonian exile',
  story: [
    'Isaiah names Cyrus by name more than a century before his birth, calling him God\u2019s "shepherd" and even God\u2019s "anointed" who would accomplish his purposes -- "He will say of Jerusalem, \u2018Let it be rebuilt,\u2019 and of the temple, \u2018Let its foundations be laid\u2019" (Isaiah 44:28, 45:1) -- an extraordinary claim of specific, named prophecy fulfilled in actual history.',
    'In 539 BC, Cyrus the Great conquered Babylon and, within his first year, issued a decree permitting the Jewish exiles to return home and rebuild their Temple in Jerusalem, recorded in both the biblical text and corroborated by the Cyrus Cylinder, a real surviving inscription documenting Cyrus\u2019s broader policy of restoring displaced peoples and their temples.',
    'Persepolis itself, the grand ceremonial capital built by Cyrus\u2019s successors, was not Cyrus\u2019s own capital city, but its monumental ruins today give a genuinely vivid, real sense of the scale and power of the empire God used to end Judah\u2019s seventy years of exile.',
  ],
  heritage: [
    { basis: 'account', text: 'Isaiah 44:28 and 45:1 name Cyrus specifically, generations before his birth, as God\u2019s chosen instrument to let the exiles return and rebuild Jerusalem and its temple.' },
    { basis: 'account', text: 'Ezra 1:1-4 records Cyrus\u2019s decree in his first year as king of Babylon, permitting the Jewish exiles to return to Jerusalem and rebuild the temple of the Lord.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The Cyrus Cylinder, a real surviving ancient inscription now in the British Museum, documents Cyrus\u2019s broader policy of permitting displaced peoples under his rule to return home and restore their own temples, corroborating the general policy described in Ezra 1.' },
    { basis: 'disputed', text: 'Some scholars debate exactly how directly the Cyrus Cylinder\u2019s general, broadly-worded restoration policy applies specifically to the Jewish exiles described in Ezra, since the cylinder itself does not mention Jerusalem or the Jewish people by name, is not itself independent confirmation of the specific Jerusalem decree, and documents Cyrus\u2019s general practice toward displaced peoples rather than that one decree.' },
    { basis: 'disputed', text: 'Traditional readings treat Isaiah 44:28 and 45:1 as the eighth-century prophet Isaiah naming Cyrus more than a century before his birth; many modern scholars instead date these chapters to a later, anonymous exilic-era writer (sometimes called "Deutero-Isaiah"), writing closer to or during Cyrus\u2019s own lifetime, and debate how this dating question should be weighed alongside the text\u2019s own traditional attribution.' },
  ],
  spiritual: 'Cyrus never worshiped the God of Israel, yet Isaiah calls him God\u2019s "anointed," used for God\u2019s purposes without his own awareness or consent. It\u2019s a striking claim: that God can direct the decisions of history\u2019s great powers toward his own ends, named specifically, generations in advance, regardless of whether those powers know or acknowledge him at all.',
  application: ['Read Isaiah 44:28-45:7 and consider what it means that God named a pagan king as his "anointed" instrument, generations before that king existed.', 'Read Ezra 1:1-4 alongside the Cyrus Cylinder\u2019s real, surviving historical record; consider what it means that biblical and secular history corroborate each other here.', 'Consider what parts of your own circumstances, even ones that feel entirely secular or outside anyone\u2019s awareness of God, might actually be serving God\u2019s purposes the way Cyrus\u2019s decree did.'],
  topics: ['Exile', 'Prophecy fulfilled', 'God\u2019s sovereignty', 'Persia'], characters: ['Cyrus'], miracles: [], events: ['Cyrus\u2019s decree ending the exile'],
  prayerAnchors: ['let it be rebuilt', 'return to jerusalem and rebuild'],
  scripture: [
    { reference: 'Isaiah 44:28', summary: 'God calls Cyrus "my shepherd," naming him by name generations before his birth as the one who will say of Jerusalem, "Let it be rebuilt."' },
    { reference: 'Isaiah 45:1-4', summary: 'God calls Cyrus his "anointed," whose hand he will strengthen, even though Cyrus does not know God, to accomplish his purposes.' },
    { reference: 'Ezra 1:1-4', summary: 'Cyrus issues a decree in his first year as king of Babylon permitting the Jewish exiles to return to Jerusalem and rebuild the temple of the Lord.' },
  ],
  prayer: 'Lord, you named Cyrus generations before his birth, and said of Jerusalem through him, "let it be rebuilt." His decree let your exiled people return to Jerusalem and rebuild what had been destroyed, even though he did not know you. Remind me that you can direct history\u2019s great powers toward your purposes, named or not, and give me the trust to see your hand even in circumstances that look entirely outside anyone\u2019s awareness of you. Amen.',
  reflection: 'What parts of your own circumstances, even ones that feel entirely secular, might actually be serving God\u2019s purposes the way Cyrus\u2019s decree did?', reflectionQuestions: ['What does it mean that God named Cyrus specifically, generations before his birth, as his chosen instrument?', 'Where might you need to trust that God is directing events even when the people involved don\u2019t know or acknowledge him?'],
  interestingFacts: ['Isaiah names Cyrus specifically more than a century before Cyrus was born, an unusually direct and named prophecy.', 'The Cyrus Cylinder, a real surviving ancient inscription now in the British Museum, documents Cyrus\u2019s broader policy of restoring displaced peoples and their temples.', 'Persepolis itself was built mainly by Cyrus\u2019s successors Darius I and Xerxes, not by Cyrus; its monumental ruins still give a genuine sense of the empire\u2019s real power and scale.'],
};

const kadeshBarnea: Pack = {
  ...base, id: 'dev-kadesh-barnea', name: 'Kadesh Barnea', country: 'Egypt/Israel border region (Negev/Sinai)', region: 'Wilderness of Zin, on the southern edge of Canaan', modernSetting: 'The wilderness of Zin, the real desert region Israel crossed on the route to Kadesh Barnea, the base camp from which the twelve spies were sent into Canaan',
  story: [
    'At Kadesh Barnea, on the southern edge of the promised land, Moses sent twelve spies -- one from each tribe -- to scout Canaan; they returned forty days later with the same report of a rich, fruitful land, but ten of the twelve added that its people were too strong to overcome (Numbers 13).',
    'Only Joshua and Caleb urged the people to trust God and go up anyway; the rest of Israel sided with the fearful majority, and God sentenced that entire generation to wander the wilderness for forty years -- one year for each day the spies had spent scouting the land (Numbers 14:26-35).',
    'The journey from Egypt to Kadesh Barnea itself was only an eleven-day walk (Deuteronomy 1:2); it was unbelief, not geography, that turned it into forty years -- a sobering real-world measure of the cost of fear overruling trust.',
  ],
  heritage: [
    { basis: 'account', text: 'Numbers 13:1-14:38 records the twelve spies\u2019 scouting mission from Kadesh Barnea, the fearful report of ten of them, and Joshua and Caleb\u2019s lone call to trust God and go up.' },
    { basis: 'account', text: 'Numbers 14:34 and Deuteronomy 1:2-3 record God\u2019s sentence of forty years of wandering, one year for each of the forty days the spies spent in the land, and note the journey itself was only an eleven-day walk.' },
  ],
  historicalContext: [
    { basis: 'tradition', text: 'Kadesh Barnea is traditionally identified with the spring and oasis of Ein el-Qudeirat in the northeastern Sinai/Negev border region, a site with real ancient fortress remains, though the identification rests on name-preservation and geography rather than an inscription naming the site directly.' },
    { basis: 'evidence', text: 'The wilderness of Zin, the region immediately around Kadesh Barnea, is a real, harsh desert landscape in the northeastern Sinai and southern Negev, consistent with the biblical description of Israel\u2019s wilderness route.' },
  ],
  spiritual: 'Kadesh Barnea marks the difference an eleven-day walk and forty years of wandering: not a difference of distance, but of trust. Ten spies saw giants and despaired; two saw the same giants and the same God\u2019s past faithfulness, and trusted. The gap between those two responses to the identical facts cost an entire generation the land God had already promised them.',
  application: ['Read Numbers 13-14 and notice that the ten fearful spies and the two faithful ones saw exactly the same land, the same obstacles, and the same past evidence of God\u2019s faithfulness; what made their responses so different?', 'Consider where you might be at your own Kadesh Barnea -- close enough to something God has promised to see it clearly, but tempted to let fear of real obstacles turn eleven days into forty years.', 'Read Deuteronomy 1:2-3\u2019s quiet, almost incidental note that the journey was only eleven days; consider what unbelief might be adding to the length of your own current wilderness.'],
  topics: ['Moses', 'Faith', 'Fear', 'The Exodus'], characters: ['Moses', 'Joshua', 'Caleb'], miracles: [], events: ['The Twelve Spies and Israel\u2019s Unbelief'],
  prayerAnchors: ['eleven-day', 'forty years'],
  scripture: [
    { reference: 'Numbers 13:25-33', summary: 'The twelve spies return from Canaan; ten report the people are too strong to overcome, while Joshua and Caleb alone urge Israel to trust God and go up.' },
    { reference: 'Numbers 14:26-35', summary: 'God sentences the unbelieving generation to forty years of wandering, one year for each of the forty days the spies scouted the land.' },
    { reference: 'Deuteronomy 1:2-3', summary: 'Moses notes that the journey from Horeb to Kadesh Barnea by the Mount Seir road is only an eleven-day walk.' },
  ],
  prayer: 'Lord, at Kadesh Barnea, ten spies saw the same land and the same God\u2019s past faithfulness that Joshua and Caleb saw, yet let fear turn an eleven-day journey into forty years of wandering. Give me Joshua and Caleb\u2019s eyes: to see real obstacles honestly, without letting them erase what I already know of your faithfulness. Don\u2019t let my own unbelief add years to a journey you meant to be shorter. Amen.',
  reflection: 'Where might you be at your own Kadesh Barnea -- close enough to see something God has promised, but tempted to let fear turn a short journey into a long wandering?', reflectionQuestions: ['What made Joshua and Caleb\u2019s response to the same facts so different from the other ten spies\u2019?', 'What might an honest reckoning with how much of your own current wilderness is geography, and how much is unbelief, look like?'],
  interestingFacts: ['The journey from Egypt to Kadesh Barnea was only an eleven-day walk (Deuteronomy 1:2) -- the forty years were a consequence of unbelief, not distance.', 'Kadesh Barnea is traditionally identified with Ein el-Qudeirat, an oasis with real ancient fortress remains on the Sinai/Negev border.', 'Of the twelve spies sent from Kadesh Barnea, only Joshua and Caleb from that entire generation lived to enter the promised land (Numbers 14:30).'],
};

const gideonHarod: Pack = {
  ...base, id: 'dev-gideon-harod-spring', name: 'Spring of Harod', country: 'Israel', region: 'Jezreel Valley, foot of Mount Gilboa', modernSetting: 'Gideon Spring (Ein Harod), a real freshwater spring at the foot of Mount Gilboa in Israel\u2019s Jezreel Valley, where Gideon\u2019s army was tested and reduced',
  story: [
    'With the Midianites oppressing Israel, Gideon gathered thirty-two thousand men at the spring of Harod -- but God told him the army was too large: "if I let all the men fight, Israel would boast... that her own strength saved her" (Judges 7:2).',
    'God narrowed the army twice: first, Gideon sent home everyone afraid, leaving ten thousand; then, at the water of Harod itself, God chose the three hundred men who lapped water from their hands rather than kneeling to drink, leaving an army of only three hundred (Judges 7:3-7).',
    'With torches, trumpets and clay jars instead of swords, those three hundred routed the entire Midianite camp in the dark -- a victory the text is explicit could not be credited to Israel\u2019s own strength, since there was so little of it left (Judges 7:19-22).',
  ],
  heritage: [
    { basis: 'account', text: 'Judges 7:1-7 records Gideon\u2019s army being tested and reduced from thirty-two thousand to three hundred at the spring of Harod, so that Israel could not credit the victory to its own strength.' },
    { basis: 'account', text: 'Judges 7:19-22 records the three hundred routing the Midianite camp with torches, trumpets and clay jars rather than conventional weapons.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Ein Harod, at the foot of Mount Gilboa in the Jezreel Valley, is a real, flowing freshwater spring, and its location matches the geographical description in Judges 7:1 of Israel\u2019s camp "beside the spring of Harod."' },
    { basis: 'tradition', text: 'The specific spot where the water test described in Judges 7:4-7 took place is not pinpointed beyond "the spring of Harod" itself; the modern spring and park carry the traditional association rather than an excavated marker of the exact test site.' },
  ],
  spiritual: 'God\u2019s math at Harod runs backward from ours: fewer soldiers, not more, so that no one could mistake whose victory it was. It is an uncomfortable principle -- that God sometimes strips away exactly the resources we think we need most -- but also a freeing one: our own insufficiency was never actually the obstacle to what God wanted to do.',
  application: ['Read Judges 7:1-7 and consider what it might mean if God is intentionally reducing your own resources for something, rather than that effort or resources were ever the real issue.', 'Notice the two rounds of reduction -- fear, then the water test -- and consider what kind of testing your own "army" might need to go through.', 'Read Judges 7:19-22 and consider what it would look like to trust God with an obviously insufficient set of resources, the way the three hundred did with torches and jars instead of swords.'],
  topics: ['Gideon', 'Faith', 'God\u2019s sovereignty', 'Judges'], characters: ['Gideon'], miracles: [], events: ['Gideon\u2019s call and the fleece', 'Gideon\u2019s three hundred'],
  prayerAnchors: ['thirty-two thousand', 'three hundred'],
  scripture: [
    { reference: 'Judges 7:2-3', summary: 'God tells Gideon his army of thirty-two thousand is too large, lest Israel credit its own strength for the victory; twenty-two thousand afraid men go home.' },
    { reference: 'Judges 7:4-7', summary: 'At the water of Harod, God narrows the remaining ten thousand to three hundred by how they drink.' },
    { reference: 'Judges 7:19-22', summary: 'The three hundred rout the entire Midianite camp at night using torches, trumpets and clay jars instead of conventional weapons.' },
  ],
  prayer: 'Lord, at the spring of Harod you reduced Gideon\u2019s army from thirty-two thousand to three hundred, so no one could mistake whose victory it was. Where I am tempted to trust my own resources or strength, strip that confidence away gently, and show me that my own insufficiency was never actually the obstacle to what you wanted to do. Amen.',
  reflection: 'Where might God be intentionally reducing your own resources for something, rather than resources ever having been the real issue?', reflectionQuestions: ['What does it mean that God deliberately made Gideon\u2019s army smaller, not larger, before the battle?', 'What would it look like to trust God with an obviously insufficient set of resources, the way the three hundred did?'],
  interestingFacts: ['Gideon\u2019s army of three hundred is about one percent the size of his original thirty-two thousand -- a deliberate, extreme reduction, not a natural attrition.', 'Ein Harod (the Spring of Harod) is a real, flowing freshwater spring still found today at the foot of Mount Gilboa in Israel\u2019s Jezreel Valley.', 'The water test in Judges 7:5-6 -- lapping water from cupped hands versus kneeling to drink -- selected roughly three hundred of ten thousand men, about three percent.'],
};

const samsonSorek: Pack = {
  ...base, id: 'dev-samson-sorek-valley', name: 'Valley of Sorek', country: 'Israel', region: 'Judean foothills (Shephelah), between Israelite and Philistine territory', modernSetting: 'The Sorek Valley and river in the Judean foothills, real terrain along the border between ancient Israelite and Philistine territory where Samson\u2019s story unfolds',
  story: [
    'Samson, a Nazirite set apart to God from birth and gifted with extraordinary strength, spent his adult life in the valley of Sorek, a real borderland between Israelite and Philistine territory, where his story of strength, weakness and repeated entanglement with Philistine women played out (Judges 13-16).',
    'Samson fell in love with Delilah, from the valley of Sorek, and the Philistine rulers bribed her to discover the secret of his strength; after three false answers, Samson finally told her the truth -- his uncut hair was the sign of his lifelong Nazirite vow -- and she had it cut while he slept, costing him his strength and freedom (Judges 16:4-21).',
    'Blinded and enslaved, Samson\u2019s hair grew back, and in his final act he asked God for strength one last time, pulling down the pillars of a Philistine temple and killing more in his death than in his life (Judges 16:23-30) -- a story of real human weakness used, even so, within God\u2019s larger purposes for Israel.',
  ],
  heritage: [
    { basis: 'account', text: 'Judges 16:4-21 records Samson\u2019s relationship with Delilah in the valley of Sorek, her repeated attempts to learn the secret of his strength, and his eventual betrayal and capture.' },
    { basis: 'account', text: 'Judges 16:23-30 records Samson\u2019s final act, asking God for strength one last time to pull down the pillars of the Philistine temple at Gaza.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The Sorek Valley and its seasonal river are real geographical features in the Judean foothills (the Shephelah), located on the historical border zone between Israelite hill-country territory and the Philistine coastal plain, consistent with the biblical setting of Samson\u2019s story.' },
    { basis: 'tradition', text: 'The exact modern boundaries of ancient Philistine versus Israelite territory in this region are not fixed by a single ancient marker; the general Sorek Valley border-zone setting is well established, though pinpointing specific individual events to exact modern coordinates is not possible.' },
  ],
  spiritual: 'Samson\u2019s story is uncomfortable precisely because it refuses to flatter him: a man given extraordinary gifts who repeatedly squandered them through compromised relationships, and who still, somehow, remained within God\u2019s larger purposes for Israel even in his worst moments. It is not a story about a hero earning God\u2019s favor; it is a story about God accomplishing his purposes even through deeply flawed people.',
  application: ['Read Judges 16:4-21 and notice how Samson\u2019s own repeated choices, not just Delilah\u2019s scheming, led to his downfall; consider what patterns in your own life might be quietly repeating themselves toward a similar outcome.', 'Read Judges 16:28 and notice Samson\u2019s final prayer, asking for strength one more time despite everything that had led him there; consider what it means that God still answered him.', 'Consider what it means that God\u2019s purposes moved forward through Samson\u2019s story despite his repeated failures, not because he had earned it.'],
  topics: ['Samson', 'Weakness', 'God\u2019s sovereignty', 'Judges'], characters: ['Samson', 'Delilah'], miracles: [], events: ['Samson\u2019s birth', 'Samson and Delilah', 'Samson\u2019s riddle and strength'],
  prayerAnchors: ['one last time', 'secret of his strength'],
  scripture: [
    { reference: 'Judges 16:4-6', summary: 'Samson falls in love with Delilah in the valley of Sorek; the Philistine rulers bribe her to discover the secret of his strength.' },
    { reference: 'Judges 16:17-21', summary: 'Samson tells Delilah the true secret of his strength -- his Nazirite vow, shown in his uncut hair -- and she has it cut while he sleeps.' },
    { reference: 'Judges 16:28-30', summary: 'Blinded and enslaved, Samson asks God for strength one last time and pulls down the Philistine temple, killing more in his death than in his life.' },
  ],
  prayer: 'Lord, Samson let Delilah talk him into revealing the secret of his strength, and lost everything because of it, yet you still answered him one last time and moved your purposes forward even through his failures. I know my own patterns of repeated compromise; I am not asking you to overlook them, but to keep working your purposes even through my own flawed, unfinished story, the way you did through his. Amen.',
  reflection: 'What patterns in your own life might be quietly repeating themselves toward an outcome you don\u2019t want, the way Samson\u2019s choices did?', reflectionQuestions: ['What does it mean that God still answered Samson\u2019s final prayer despite everything that had led him there?', 'How does Samson\u2019s story challenge the idea that God only works through people who have already gotten their lives together?'],
  interestingFacts: ['The Sorek Valley is a real geographical feature in the Judean foothills, historically a border zone between Israelite and Philistine territory.', 'Samson was a Nazirite from birth (Judges 13:5), a vow that included never cutting his hair -- the detail Delilah eventually discovered and exploited.', 'Samson judged Israel for twenty years (Judges 15:20, 16:31), a detail easy to miss given how much of his recorded story focuses on his failures.'],
};

const ninevehMosul: Pack = {
  ...base, id: 'dev-nineveh-mosul', name: 'Nineveh', country: 'Iraq', region: 'Mosul, northern Iraq', modernSetting: 'Mosul, northern Iraq, built on and around the ruins of ancient Nineveh, capital of the Assyrian Empire and the city Jonah was sent to warn',
  story: [
    'God sent the prophet Jonah to Nineveh, capital of the brutal Assyrian Empire, Israel\u2019s most feared enemy, to warn the city of coming judgment -- and Jonah fled in the opposite direction rather than go, eventually being swallowed by a great fish before finally obeying (Jonah 1-2).',
    'When Jonah finally delivered his message, Nineveh -- from its king down to the lowest citizen -- repented in sackcloth and ashes, and God relented from the judgment he had threatened (Jonah 3), a result that angered Jonah rather than pleased him, since he had wanted Israel\u2019s enemy destroyed, not shown mercy (Jonah 4).',
    'Nineveh\u2019s real ruins lie within and beneath the modern city of Mosul in northern Iraq; the region suffered severe destruction during the 2014-2017 occupation by ISIS, including damage to ancient Assyrian monuments and the traditional tomb of Jonah himself, with recovery and rebuilding ongoing in the years since.',
  ],
  heritage: [
    { basis: 'account', text: 'Jonah 1:1-2 and 3:1-10 record God sending Jonah to warn Nineveh, Jonah\u2019s initial flight, and the city\u2019s eventual repentance and God\u2019s mercy toward it.' },
    { basis: 'account', text: 'Jonah 4 records Jonah\u2019s anger at God\u2019s mercy toward Nineveh, revealing a prophet more concerned with his enemy\u2019s destruction than with God\u2019s stated character of compassion.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Nineveh\u2019s real ruins, including the mounds of Kuyunjik and Nebi Yunus, lie within and beside the modern city of Mosul in northern Iraq, and have been excavated since the nineteenth century, showing a city of the scale and layout described as the Assyrian Empire\u2019s capital.' },
    { basis: 'evidence', text: 'The Mosul region suffered severe destruction during the 2014-2017 ISIS occupation, including damage to ancient Assyrian monuments and the traditional tomb of Jonah at Nebi Yunus, with recovery and rebuilding work ongoing in the years since.' },
    { basis: 'tradition', text: 'The shrine at Nebi Yunus has been venerated by tradition as Jonah\u2019s burial place for centuries, under both Muslim and earlier Christian care, though this is a longstanding veneration rather than an archaeologically provable identification of an actual grave.' },
    { basis: 'account', text: 'Genesis 10:11-12 names Calah (ancient Kalhu, modern Nimrud) among the cities built in Assyria, part of the same Assyrian heartland as Nineveh; artifacts from Kalhu, including a statue of the Assyrian god Nabu dated to the 8th century BC, are now held in Iraq\u2019s national museum in Baghdad.' },
  ],
  spiritual: 'Jonah\u2019s story is unusual among the prophets for making the prophet himself, not just his audience, the object of correction: Jonah preached God\u2019s judgment and resented God\u2019s mercy, revealing a heart that wanted his enemies punished more than he wanted them saved. The story ends not with Nineveh\u2019s fate but with an open question to Jonah -- and to every reader since -- about whether we can share God\u2019s compassion even for people we think deserve judgment.',
  application: ['Read Jonah 4 and notice that Jonah\u2019s real problem was not fear or inadequacy but anger at God\u2019s mercy toward people he hated; consider whether you have ever resented grace extended to someone you felt deserved judgment instead.', 'Read Jonah 3:5-9 and notice the scale of Nineveh\u2019s repentance -- from the king down to the animals in sackcloth; consider what an unreserved, whole-hearted repentance in your own life might look like.', 'Consider Nineveh\u2019s real modern history of destruction and recovery in Mosul; let it make Jonah\u2019s story concrete rather than purely ancient.'],
  topics: ['Jonah', 'Mercy', 'Repentance', 'Assyria'], characters: ['Jonah'], miracles: [], events: ['Jonah and Nineveh'],
  prayerAnchors: ['sackcloth and ashes', 'relented'],
  scripture: [
    { reference: 'Jonah 1:1-3', summary: 'God sends Jonah to warn Nineveh, and Jonah flees in the opposite direction by ship instead.' },
    { reference: 'Jonah 3:5-10', summary: 'Nineveh repents in sackcloth and ashes from the king down to the lowest citizen, and God relents from the judgment he had threatened.' },
    { reference: 'Jonah 4:1-11', summary: 'Jonah is angry at God\u2019s mercy toward Nineveh, and God questions whether Jonah\u2019s anger is justified.' },
  ],
  prayer: 'Lord, when Nineveh repented in sackcloth and ashes, you relented from the judgment you had threatened -- and Jonah resented that mercy more than he valued their survival. Search my own heart for the same resentment -- anywhere I want judgment for someone more than I want your mercy to reach them. Give me your compassion, not just your message, for people I am tempted to write off as beyond it. Amen.',
  reflection: 'Have you ever resented grace extended to someone you felt deserved judgment instead, the way Jonah resented God\u2019s mercy toward Nineveh?', reflectionQuestions: ['What does it mean that Jonah\u2019s real problem was anger at mercy, not fear or inadequacy?', 'What would an unreserved, whole-hearted repentance -- the kind Nineveh showed -- look like in your own life right now?'],
  interestingFacts: ['Nineveh\u2019s real ruins lie within and beside the modern city of Mosul, Iraq, and have been excavated since the nineteenth century.', 'The traditional tomb of Jonah at Nebi Yunus, within Mosul, was damaged during the 2014-2017 ISIS occupation; recovery work has continued in the years since.', 'Jonah 4:11 ends the book with God\u2019s own question to Jonah about Nineveh\u2019s "more than a hundred and twenty thousand people" -- an open question to the reader as much as to Jonah himself.'],
};

const jerusalemWalls: Pack = {
  ...base, id: 'dev-jerusalem-walls-nehemiah', name: 'Jerusalem\u2019s Walls', country: 'Israel', region: 'Old City, Jerusalem', modernSetting: 'The Old City ramparts of Jerusalem, real stretches of ancient and later city wall standing on the line Nehemiah\u2019s rebuilt wall once followed',
  story: [
    'Decades after Cyrus\u2019s decree let the exiles return, Nehemiah, serving as cupbearer to the Persian king, heard that Jerusalem\u2019s walls still lay in ruins and its gates burned; grieved, he asked the king\u2019s permission to go and rebuild the wall (Nehemiah 1-2).',
    'Facing opposition, mockery and plots against his life, Nehemiah organized the people -- families and officials working on the section of wall nearest their own homes -- and the wall was rebuilt in just fifty-two days, a feat so fast that even Israel\u2019s enemies recognized it as the work of God (Nehemiah 4, 6:15-16).',
    'With the wall complete, Ezra the priest read the Law aloud to the assembled people, who wept as they heard it and then celebrated -- Jerusalem\u2019s physical rebuilding completed by a spiritual renewal of the community itself (Nehemiah 8).',
  ],
  heritage: [
    { basis: 'account', text: 'Nehemiah 1-2 records Nehemiah hearing of Jerusalem\u2019s ruined walls, grieving, and asking the Persian king\u2019s permission to return and rebuild them.' },
    { basis: 'account', text: 'Nehemiah 6:15-16 records the wall\u2019s completion in fifty-two days despite organized opposition, a speed that led even Israel\u2019s enemies to recognize God\u2019s hand in the work.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Archaeological excavations in Jerusalem\u2019s City of David area have uncovered wall sections and a tower dated by some archaeologists to the Persian period, consistent with a genuine fifth-century-BC rebuilding project at this site.' },
    { basis: 'tradition', text: 'The exact course of Nehemiah\u2019s specific wall is not fully recoverable from the ground alone; today\u2019s visible Old City ramparts are mostly a later, Ottoman-era wall built on and near the historic city-wall line, giving a real sense of the terrain rather than Nehemiah\u2019s own stonework.' },
  ],
  spiritual: 'Nehemiah\u2019s rebuilding is a story of ordinary, organized obedience under real opposition: not a single dramatic miracle, but families working, trowel in one hand and weapon in the other, on the section of wall nearest their own homes, until the work was done. The speed itself -- fifty-two days -- became the testimony, recognized even by people who wanted the work to fail.',
  application: ['Read Nehemiah 2:17-18 and notice how Nehemiah moved from grief over a broken situation to organized, practical action; consider what your own next practical step toward something broken in your life or community might be.', 'Read Nehemiah 4 and notice how the builders worked with a weapon in one hand, staying alert to real opposition while continuing the work; consider what completing something good in your own life despite real opposition might require.', 'Read Nehemiah 8 and notice that the wall\u2019s completion led the people straight to hearing God\u2019s word together; consider what it would mean for your own practical accomplishments to lead you back to that, rather than becoming an end in themselves.'],
  topics: ['Nehemiah', 'Ezra', 'Rebuilding', 'Perseverance'], characters: ['Nehemiah', 'Ezra'], miracles: [], events: ['Nehemiah rebuilds the wall', 'The Law read aloud', 'Nehemiah\u2019s burden'],
  prayerAnchors: ['fifty-two days', 'rebuild the wall'],
  scripture: [
    { reference: 'Nehemiah 2:17-18', summary: 'Nehemiah tells the people of Jerusalem\u2019s disgrace and calls them to rebuild the wall; they respond, "Let us start rebuilding," and begin the good work.' },
    { reference: 'Nehemiah 6:15-16', summary: 'The wall is completed in fifty-two days despite organized opposition, and even Israel\u2019s enemies recognize the work was done with God\u2019s help.' },
    { reference: 'Nehemiah 8:1-12', summary: 'Ezra reads the Law aloud to the assembled people, who weep as they hear it and then celebrate with a feast.' },
  ],
  prayer: 'Lord, Nehemiah moved from grief to organized, practical action, asked for permission to rebuild the wall, and the work was completed in just fifty-two days despite real opposition -- a speed even your people\u2019s enemies recognized as your doing. Give me that same movement from grief to action in whatever is broken around me, and let whatever I manage to rebuild lead me back to hearing and living your word, the way Jerusalem\u2019s rebuilt wall led straight to Ezra reading the Law. Amen.',
  reflection: 'What is your own next practical step toward something broken in your life or community, the way Nehemiah moved from grief to organized action?', reflectionQuestions: ['What does it mean that the builders worked with a weapon in one hand, staying alert to real opposition while continuing the work?', 'What would it mean for your own practical accomplishments to lead you back to hearing God\u2019s word, the way Jerusalem\u2019s rebuilt wall led to Ezra\u2019s public reading of the Law?'],
  interestingFacts: ['Nehemiah\u2019s wall was completed in just fifty-two days (Nehemiah 6:15), a speed the text says even Israel\u2019s enemies recognized as God\u2019s doing.', 'Archaeological excavations in Jerusalem\u2019s City of David have uncovered wall and tower remains some archaeologists date to the Persian period, matching Nehemiah\u2019s era.', 'Today\u2019s Old City ramparts, popular with visitors for their walking paths, are mostly a later Ottoman-era wall built on and near the historic city-wall line, not Nehemiah\u2019s own stonework.'],
};

const ruthShepherdsField: Pack = {
  ...base, id: 'dev-ruth-shepherds-field', name: 'Shepherds\u2019 Field', country: 'West Bank (Beit Sahour)', region: 'Hills immediately east of Bethlehem', modernSetting: 'The hill-country fields immediately outside Bethlehem, traditionally associated with Boaz\u2019s harvest and, centuries later, with the shepherds who heard the angels announce Jesus\u2019s birth',
  story: [
    'Widowed and without provision, Ruth the Moabite went out to glean leftover grain in the fields outside Bethlehem to support herself and her mother-in-law Naomi, and happened to glean in a field belonging to Boaz, a relative of Naomi\u2019s late husband (Ruth 2:1-3).',
    'Boaz noticed Ruth, learned of her loyalty to Naomi, and showed her unusual kindness -- instructing his workers to leave extra grain for her and ensuring her safety in the field (Ruth 2:8-16); Ruth\u2019s loyalty and Boaz\u2019s kindness in these same fields eventually led to their marriage.',
    'Ruth and Boaz\u2019s son Obed became the grandfather of King David, making the fields outside Bethlehem where Ruth once gleaned the same general countryside where, generations later, shepherds watched their flocks and heard angels announce the birth of David\u2019s greater descendant, Jesus (Luke 2:8-14).',
  ],
  heritage: [
    { basis: 'account', text: 'Ruth 2:1-16 records Ruth gleaning in Boaz\u2019s field outside Bethlehem, and Boaz\u2019s unusual kindness toward her as a vulnerable foreign widow.' },
    { basis: 'account', text: 'Ruth 4:13-17 records Ruth and Boaz\u2019s marriage and the birth of their son Obed, grandfather of King David.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The hills and terraced fields immediately east of Bethlehem, around the modern town of Beit Sahour, are real agricultural countryside consistent with the kind of harvest fields described in Ruth 2.' },
    { basis: 'tradition', text: 'The specific field where Ruth gleaned is not pinpointed by the text or by archaeology to an exact modern plot; "Shepherds\u2019 Field" as a visited site is a traditional identification, shared with the later Nativity shepherd story, rather than a location fixed by Ruth\u2019s own narrative.' },
  ],
  spiritual: 'Ruth\u2019s story turns on an ordinary field and an uncommonly kind landowner -- no miracle, no angel, just one person\u2019s loyalty met by another person\u2019s decency, in a field outside a small town. That same ordinary field, in the biggest possible way, became the ancestral ground of both King David and, through him, Jesus -- proof that God\u2019s largest purposes often run straight through small, unremarkable acts of faithfulness.',
  application: ['Read Ruth 2:8-16 and notice the specific, practical ways Boaz showed kindness -- not grand gestures, but real provision; consider what practical kindness toward someone vulnerable in your own life might look like.', 'Read Ruth 1:16-17 and consider Ruth\u2019s costly loyalty to Naomi, a choice made before she had any idea it would lead anywhere; consider what costly loyalty without a guaranteed outcome looks like for you.', 'Notice that David\u2019s and ultimately Jesus\u2019s lineage runs through a Moabite widow\u2019s ordinary decision to glean in one particular field; consider what small, unremarkable faithfulness in your own life might be serving purposes you cannot yet see.'],
  topics: ['Ruth', 'Loyalty', 'Kindness', 'Lineage of Christ'], characters: ['Ruth', 'Boaz', 'Naomi'], miracles: [], events: ['Ruth gleaning in Boaz\u2019s field', 'Naomi\u2019s return', 'Boaz the redeemer'],
  prayerAnchors: ['unusual kindness', 'grandfather of king david'],
  scripture: [
    { reference: 'Ruth 2:1-3', summary: 'Ruth goes out to glean leftover grain and happens to end up in a field belonging to Boaz.' },
    { reference: 'Ruth 2:8-16', summary: 'Boaz shows Ruth unusual kindness, instructing his workers to leave extra grain for her and ensuring her safety.' },
    { reference: 'Ruth 4:13-17', summary: 'Ruth and Boaz marry; their son Obed becomes the grandfather of King David.' },
  ],
  prayer: 'Lord, Boaz showed Ruth unusual kindness in an ordinary field, with no idea their son would become the grandfather of King David, and in time, of Jesus. I don\u2019t always see where my own small, faithful choices are leading either. Give me Ruth\u2019s loyalty and Boaz\u2019s practical, unusual kindness, and the trust that you can work through ordinary fields and ordinary decisions toward purposes far bigger than I can see. Amen.',
  reflection: 'What small, unremarkable act of faithfulness in your own life might be serving purposes you cannot yet see, the way Ruth\u2019s gleaning did?', reflectionQuestions: ['What does Boaz\u2019s practical, specific kindness toward a vulnerable foreign widow suggest about what real kindness looks like in your own life?', 'What costly loyalty, made without a guaranteed outcome, might God be asking of you the way he asked it of Ruth?'],
  interestingFacts: ['Ruth was a Moabite, a foreigner, yet she became a direct ancestor of King David and, through his line, of Jesus (Matthew 1:5).', 'The traditional "Shepherds\u2019 Field" site near Bethlehem is shared between Ruth\u2019s gleaning story and the later Nativity shepherd story, both set in the same general countryside.', 'Boaz\u2019s kindness to Ruth, a vulnerable foreign widow with no legal claim on him, went well beyond what the gleaning law in Leviticus 19:9-10 strictly required.'],
};

const nehemiahSusa: Pack = {
  ...base, id: 'dev-nehemiah-susa', name: 'Susa', country: 'Iran', region: 'Khuzestan Province, southwestern Iran', modernSetting: 'Shush, southwestern Iran, built on and around the ruins of ancient Susa, winter capital of the Persian Empire, where Nehemiah served as the king\u2019s cupbearer',
  story: [
    'Decades after Cyrus\u2019s decree let the first exiles return, Nehemiah was serving as cupbearer to King Artaxerxes at Susa, the Persian Empire\u2019s winter capital, when his brother brought word that Jerusalem\u2019s walls still lay broken down and its gates burned (Nehemiah 1:1-3).',
    'Nehemiah sat down and wept, mourned for days, and fasted and prayed before God -- a sustained season of grief and confession, not an immediate plan of action (Nehemiah 1:4-11), before he ever brought the matter before the king who could actually grant him permission to act.',
    'It was from Susa that Nehemiah eventually asked Artaxerxes for permission, provisions and safe conduct to return to Jerusalem and rebuild its walls (Nehemiah 2:1-8) -- the same burden first carried, prayed over and processed at Susa, hundreds of miles from the city it concerned.',
  ],
  heritage: [
    { basis: 'account', text: 'Nehemiah 1:1-11 records Nehemiah, at Susa, hearing of Jerusalem\u2019s broken walls and responding with days of weeping, fasting and prayer before taking any action.' },
    { basis: 'account', text: 'Nehemiah 2:1-8 records Nehemiah asking King Artaxerxes, at Susa, for permission and provisions to return and rebuild Jerusalem\u2019s walls.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Susa\u2019s real ruins lie beneath and beside the modern city of Shush in southwestern Iran, and excavations have confirmed it as a major Achaemenid Persian capital, consistent with the biblical setting of Nehemiah\u2019s and Esther\u2019s stories there.' },
    { basis: 'tradition', text: 'A tomb traditionally identified as Daniel\u2019s is venerated at Susa (Shush), though, like most such tombs, this is a longstanding local tradition rather than an archaeologically provable burial site.' },
  ],
  spiritual: 'Nehemiah\u2019s burden began with grief, not strategy: days of weeping and fasting before he ever formed a plan or asked the king for anything. It is a pattern easy to skip past in a culture that prizes fast action -- but the text itself places sustained, honest grief and prayer before any practical step, as if the quality of the eventual action depended on it.',
  application: ['Read Nehemiah 1:4-11 and notice how long Nehemiah sat with his grief and prayed before taking any practical step; consider whether you tend to rush past that stage toward action.', 'Notice that Nehemiah\u2019s prayer includes confession of his people\u2019s collective sin (1:6-7), not just a request; consider what honest confession, not just a wish list, might look like in your own prayers about a burden you carry.', 'Read Nehemiah 2:1-8 and notice that Nehemiah still had to ask permission from an earthly king, even after his private season of prayer; consider what practical, even uncomfortable, steps your own burden might require of you.'],
  topics: ['Nehemiah', 'Prayer', 'Grief', 'Persia'], characters: ['Nehemiah'], miracles: [], events: ['Nehemiah\u2019s burden'],
  prayerAnchors: ['wept', 'fasted and prayed'],
  scripture: [
    { reference: 'Nehemiah 1:1-4', summary: 'At Susa, Nehemiah hears that Jerusalem\u2019s walls are broken down and its gates burned, and he sits down and wept.' },
    { reference: 'Nehemiah 1:5-11', summary: 'Nehemiah fasted and prayed for days, confessing his people\u2019s sin before asking God for favor with the king.' },
    { reference: 'Nehemiah 2:1-8', summary: 'Nehemiah asks King Artaxerxes, at Susa, for permission and provisions to return to Jerusalem and rebuild the walls.' },
  ],
  prayer: 'Lord, at Susa, Nehemiah heard hard news, wept, and then fasted and prayed for days before taking any practical step. I am tempted to rush past grief straight to action, or past confession straight to requests. Give me Nehemiah\u2019s patience to sit honestly with a burden, confess what needs confessing, and only then ask you for the practical help I actually need. Amen.',
  reflection: 'Do you tend to rush past honest grief and prayer toward action, the way Nehemiah did not?', reflectionQuestions: ['What does it mean that Nehemiah\u2019s prayer included confession of collective sin, not just a request for help?', 'What practical, even uncomfortable, step might your own burden require of you, the way asking the king required of Nehemiah?'],
  interestingFacts: ['Susa\u2019s real ruins lie beneath the modern city of Shush in southwestern Iran, confirmed by excavation as a major Achaemenid Persian capital.', 'Nehemiah served as the king\u2019s cupbearer (Nehemiah 1:11), a position of real trust since the cupbearer tasted the king\u2019s wine to guard against poisoning.', 'The book of Esther is also set at Susa, during the reign of a different Persian king, generations before Nehemiah\u2019s time there.'],
};

const caesareaMaritima: Pack = {
  ...base, id: 'dev-caesarea-maritima', name: 'Caesarea Maritima', country: 'Israel', region: 'Northern coastal plain, between Tel Aviv and Haifa', modernSetting: 'The excavated Roman-Herodian port city on Israel\u2019s Mediterranean coast, now Caesarea National Park, including a theater, hippodrome, and the remains of Herod\u2019s engineered harbor, built over an earlier Hellenistic-era settlement called Straton\u2019s Tower',
  story: [
    'Before Herod, the site was a smaller Hellenistic-era coastal settlement called Straton\u2019s Tower, named for an earlier Phoenician or Greek founder. Herod the Great did not build on empty ground -- he redeveloped and vastly expanded this existing settlement, on a stretch of open coastline with no natural harbor, as a showcase city honoring the Roman emperor Augustus -- a deliberately Roman city in Judea, complete with a theater, hippodrome, temple and an artificial harbor built using Roman hydraulic concrete poured underwater.',
    'Caesarea became the Roman administrative capital of Judea, the residence of governors including Pontius Pilate (whose name appears on an inscription found at the site) and, later, Felix and Festus. It was here that Paul, a Roman citizen under arrest, spent two years imprisoned and eventually made his defense before King Agrippa, declaring he had only proclaimed what the prophets and Moses said would happen.',
    'Agrippa\u2019s famous response -- "in a short time would you persuade me to be a Christian?" -- was spoken in this city, inside a real Roman audience hall, not a figure of speech from nowhere. Caesarea was also where Peter first brought the gospel to a Gentile, the Roman centurion Cornelius (Acts 10).',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 26:1-32 records Paul\u2019s defense before King Agrippa at Caesarea, where Agrippa remarks that Paul is almost persuading him to become a Christian.' },
    { basis: 'account', text: 'Acts 10:1-48 narrates Peter\u2019s visit to Cornelius, a Roman centurion stationed at Caesarea, the first recorded Gentile conversion in Acts.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Excavations at Caesarea have uncovered Herod\u2019s theater, hippodrome, palace, and the remains of his engineered harbor, built using Roman hydraulic concrete poured directly into the sea -- a genuinely ambitious engineering project confirmed by archaeology, not only by ancient written descriptions.' },
    { basis: 'evidence', text: 'A limestone block bearing the inscription "Pontius Pilatus, Prefect of Judea" was discovered at Caesarea in 1961, the only archaeological inscription confirming Pilate\u2019s historical governorship and his official Roman title.' },
    { basis: 'disputed', text: 'Scholars debate exactly how much of Herod\u2019s original harbor survives intact beneath the waterline versus how much has shifted or collapsed over two millennia of seismic activity and marine erosion, since the harbor\u2019s underwater structure is harder to date precisely than the city\u2019s standing buildings.' },
    { basis: 'evidence', text: 'Excavations have confirmed an earlier Hellenistic-era settlement, Straton\u2019s Tower, beneath and alongside Herod\u2019s later city, showing Caesarea was a major expansion and renaming of an existing site rather than a city built from nothing on truly empty ground.' },
  ],
  spiritual: 'Paul spent two years imprisoned at Caesarea waiting on a legal process entirely outside his control, and used the opportunity he was eventually given -- a hearing before a king -- not to secure his own release but to tell his story plainly. Agrippa\u2019s near-persuasion is left unresolved in the text; Paul\u2019s faithfulness in that room did not depend on the outcome he could see.',
  application: ['Consider a long, uncertain waiting period in your own life, like Paul\u2019s two years of imprisonment at Caesarea -- how might faithful use of an unwanted delay look different from simply enduring it?', 'Read Acts 26:29 and notice what Paul actually wanted for Agrippa, even in chains -- consider whether you want that same outcome for someone skeptical of your own faith.', 'Notice that the Pilate inscription found at Caesarea confirms a specific, minor administrative detail from the Gospels -- consider what it means that Scripture\u2019s claims are open to this kind of ordinary historical checking.'],
  topics: ['Paul', 'Roman Judea', 'Imprisonment', 'Witness'], characters: ['Paul', 'King Agrippa', 'Felix', 'Festus', 'Cornelius', 'Peter'], miracles: [], events: ['Paul\u2019s Defense Before Agrippa', 'Peter and Cornelius'],
  prayerAnchors: ['two years', 'persuading'],
  scripture: [
    { reference: 'Acts 10:1-48', summary: 'At Caesarea, Peter brings the gospel to Cornelius, a Roman centurion -- the first recorded Gentile conversion.' },
    { reference: 'Acts 23:23-35', summary: 'Paul is transferred under guard to Caesarea, where he will be held for two years awaiting trial.' },
    { reference: 'Acts 26:1-32', summary: 'Paul makes his defense before King Agrippa at Caesarea; Agrippa says Paul is almost persuading him to become a Christian.' },
  ],
  prayer: 'Lord, Paul spent two years imprisoned at Caesarea, waiting on a process entirely outside his control, and still used the one hearing he was given to speak plainly instead of simply pleading his own case. Teach me that same patience in my own uncertain waiting, and that same focus on persuading rather than merely surviving. Amen.',
  reflection: 'How might faithful use of an unwanted delay or waiting period look different from simply enduring it, the way Paul used his two years at Caesarea?', reflectionQuestions: ['What does Paul\u2019s answer to Agrippa (Acts 26:29) suggest he actually wanted for a skeptical, powerful listener, even in chains?', 'What does the 1961 discovery of a real inscription naming Pontius Pilate at this site suggest about how Scripture\u2019s historical claims can be checked?'],
  interestingFacts: ['A 1961 excavation at Caesarea uncovered a limestone inscription naming "Pontius Pilatus, Prefect of Judea" -- the only archaeological confirmation of Pilate\u2019s title found anywhere.', 'Herod\u2019s harbor at Caesarea was built using Roman hydraulic concrete poured directly underwater, an advanced engineering technique for its time.', 'Paul was held at Caesarea for two years (Acts 24:27) before his case was transferred to Rome.', 'Before Herod renamed and expanded it, the site was a smaller Hellenistic-era settlement called Straton\u2019s Tower.'],
};

const caesareaPhilippi: Pack = {
  ...base, id: 'dev-caesarea-philippi-banias', name: 'Caesarea Philippi', country: 'Israel', region: 'Golan Heights, at the foot of Mount Hermon', modernSetting: 'The Banias Nature Reserve (Banias/Paneas) at the foot of Mount Hermon, where a spring -- one of the Jordan River\u2019s main sources -- flows out from a rock face beside the ruins of an ancient shrine to the god Pan',
  story: [
    'Caesarea Philippi -- distinct from the coastal Caesarea Maritima -- sat at the foot of Mount Hermon, beside a spring that gives rise to one of the Jordan River\u2019s main sources. In Jesus\u2019s day it was a center of pagan worship, including a prominent shrine to the Greek god Pan built into the rock face beside the flowing spring.',
    'The Gospels say only that this conversation happened "in the district of Caesarea Philippi" (Matthew 16:13), not that Jesus and his disciples were standing at any specific spot within it, such as directly beside the shrine to Pan -- that detail is a widely offered interpretive suggestion about the scene\u2019s likely backdrop, not something the text itself states. It was somewhere in this district that Jesus asked his disciples who people said he was, and then, more pointedly, who they said he was. Peter answered: "You are the Christ, the Son of the living God" -- the clearest declaration of Jesus\u2019s identity any disciple makes up to this point in the Gospels.',
    'Jesus told Peter this had been revealed to him not by human insight but by the Father himself, and spoke of building his church on "this rock" -- against which, he said, the gates of Hades would not prevail. Christians have long read "this rock" differently: some understand it as Peter himself, others as Peter\u2019s confession of faith, and others still connect it to the district\u2019s striking rock formations as a vivid backdrop for the saying -- this account does not take a side among those readings.',
  ],
  heritage: [
    { basis: 'account', text: 'Matthew 16:13-20 places Peter\u2019s confession of Jesus as "the Christ, the Son of the living God" at Caesarea Philippi, with Jesus\u2019s response about building his church on this confession.' },
    { basis: 'account', text: 'Mark 8:27-30 narrates the same episode, with Jesus first asking who people say he is before asking the disciples directly.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Archaeological excavation at Banias has uncovered the remains of a shrine complex to the god Pan built directly into the rock face beside the spring, confirming the district\u2019s identity as a genuine center of pagan worship in the first century, consistent with the Gospel\u2019s general setting -- though the text does not say the conversation happened at that exact spot.' },
    { basis: 'evidence', text: 'The Banias spring is one of three principal sources that join to form the Jordan River, a hydrological detail confirmed by modern surveys of the region\u2019s watershed.' },
    { basis: 'tradition', text: 'The exact rock or cave Jesus had in mind when speaking of building his church "on this rock" is not specified in the text itself; tradition and scholarly opinion vary widely on whether this refers to Peter himself, his confession, or the visually striking rock formations of the wider district, and different Christian traditions continue to read Matthew 16:18 differently today.' },
  ],
  spiritual: 'Jesus asked for Peter\u2019s answer somewhere in a district widely known as a center of other claims to divine identity, whatever the disciples could literally see around them at that exact moment. Peter\u2019s confession was not made in a neutral, convenient setting; it was made in a place saturated with competing claims, which is exactly where a confession of this kind means the most.',
  application: ['Consider the "shrines to other gods" -- competing claims on your own ultimate loyalty -- that surround your own daily life; where might you need to make Peter\u2019s same confession in full view of them, not somewhere easier?', 'Read Matthew 16:13-20 slowly and notice that Jesus first asks what others say, then asks the disciples directly -- consider the difference between repeating someone else\u2019s answer about Jesus and giving your own.', 'Notice that Jesus credits Peter\u2019s insight to revelation from the Father, not human cleverness -- consider what it means that your own clearest convictions about Jesus may be gifts, not achievements.'],
  topics: ['Jesus\u2019s ministry', 'Identity of Christ', 'Peter'], characters: ['Jesus', 'Peter', 'The disciples'], miracles: [], events: ['Peter\u2019s Confession at Caesarea Philippi'],
  prayerAnchors: ['son of the living god', 'gates of hades'],
  scripture: [
    { reference: 'Matthew 16:13-20', summary: 'At Caesarea Philippi, Jesus asks who the disciples say he is; Peter answers, "You are the Christ, the Son of the living God."' },
    { reference: 'Mark 8:27-30', summary: 'Mark\u2019s parallel account of the same confession at Caesarea Philippi.' },
    { reference: 'Matthew 16:21-23', summary: 'Immediately after the confession, Jesus begins to foretell his suffering and death, and rebukes Peter for resisting it.' },
  ],
  prayer: 'Lord, Peter made his confession of who you are in full view of a shrine to another god -- not somewhere neutral or convenient. Give me that same clarity and courage wherever competing claims on my loyalty surround me. You are the Christ, the Son of the living God, and against that confession the gates of Hades will not prevail; let my life actually answer that way, not just my words. Amen.',
  reflection: 'In full view of whatever competing claims surround your own daily life, could you make Peter\u2019s same confession -- in your own words, not someone else\u2019s?', reflectionQuestions: ['What is the difference between repeating someone else\u2019s answer about who Jesus is and giving your own, the way Jesus pushed the disciples to do?', 'What does it mean that Jesus credits Peter\u2019s insight to the Father\u2019s revelation, not human cleverness?'],
  interestingFacts: ['The Banias spring is one of three principal sources of the Jordan River, confirmed by modern hydrological surveys.', 'Archaeologists have excavated a real shrine complex to the god Pan carved into the rock face at Banias, confirming the site\u2019s pagan significance in the first century.', '"Caesarea Philippi" distinguishes this inland city, named for Herod\u2019s son Philip, from the coastal city of Caesarea Maritima, named for Augustus.'],
};

const maltaShipwreck: Pack = {
  ...base, id: 'dev-malta-shipwreck', name: 'St. Paul\u2019s Grotto, Malta', country: 'Malta', region: 'Rabat, inland Malta', modernSetting: 'Video note: this footage shows St. Paul\u2019s Grotto at Rabat, inland Malta, a cave traditionally associated with Paul\u2019s three-month stay on the island (Acts 28:11) -- it is a separate, inland site from San Pawl il-Ba\u0127ar (St. Paul\u2019s Bay) on the northern coast, the traditional site of the shipwreck itself, which this footage does not show',
  story: [
    'Sailing to Rome as a prisoner, Paul\u2019s ship was caught in a violent storm for many days -- so long that the crew eventually gave up hope of being saved. Paul told the crew to take heart: an angel of God had stood beside him that very night and told him not to be afraid, that the ship would be lost but every life aboard would be spared.',
    'It happened exactly as he said. The ship ran aground on a sandbar and began to break apart in the surf, but every one of the 276 people aboard reached the shore safely -- some swimming, others clinging to planks and debris from the wreck, on an island the sailors did not even recognize until they were already on it.',
    'The island was Malta. The local people showed Paul and the crew unusual kindness, building a fire in the rain. A viper fastened onto Paul\u2019s hand as he placed wood on the fire, and when he suffered no harm, the islanders took him for a god. Paul went on to heal the sick on the island, including the father of the chief official, before the ship\u2019s company eventually continued on to Rome.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 27:1-44 narrates the storm, Paul\u2019s assurance of safety, and the shipwreck itself.' },
    { basis: 'account', text: 'Acts 28:1-10 narrates the arrival on Malta, the viper, and Paul\u2019s healings on the island.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Luke\u2019s detailed, firsthand-sounding account of the storm and shipwreck (the narrative shifts to "we" throughout this section) is often cited by historians and sailors as a remarkably accurate account of ancient Mediterranean seafaring and storm conditions for its period.' },
    { basis: 'tradition', text: 'St. Paul\u2019s Grotto at Rabat, inland Malta -- shown in this pack\u2019s footage -- is venerated as linked to Paul\u2019s three-month stay on the island after the wreck (Acts 28:11), a distinct tradition from the shipwreck site itself.' },
    { basis: 'tradition', text: 'St. Paul\u2019s Bay, on Malta\u2019s northern coast, is the separate traditional site of the shipwreck itself, since antiquity, though the precise ancient coastline and exact wreck location cannot be confirmed archaeologically with certainty; this pack\u2019s footage does not show that site.' },
  ],
  spiritual: 'Paul maintained calm confidence in the middle of a situation entirely outside his own control, based on a specific assurance he had received from God rather than on any evidence visible to the frightened crew around him. His steadiness became something the whole ship\u2019s company could act on, even those who did not share his faith.',
  application: ['Consider a situation in your own life entirely outside your control, like the storm Paul\u2019s ship faced; where might you need his same steady confidence, based on God\u2019s word rather than visible circumstances?', 'Notice that Paul\u2019s confidence did not make him passive -- he still gave practical instructions to the crew throughout the storm (Acts 27:21-26, 33-36); consider what practical faithfulness alongside trust might look like for you.', 'Read Acts 28:1-6 and notice the islanders\u2019 quick reversal, from suspecting Paul was a murderer to believing he was a god -- consider how easily people around you might misread a hard circumstance in your own life.'],
  topics: ['Paul', 'Storms', 'Trust', 'Providence'], characters: ['Paul', 'The ship\u2019s crew', 'The people of Malta'], miracles: ['Paul surviving the viper bite', 'Healings on Malta'], events: ['Paul\u2019s Shipwreck and Arrival at Malta'],
  prayerAnchors: ['take heart', 'unusual kindness'],
  scripture: [
    { reference: 'Acts 27:21-26', summary: 'In the middle of the storm, Paul assures the crew that an angel told him none of them would be lost, though the ship would be.' },
    { reference: 'Acts 27:39-44', summary: 'The ship runs aground near Malta and breaks apart, but everyone aboard reaches shore safely, exactly as Paul had said.' },
    { reference: 'Acts 28:1-10', summary: 'On Malta, the islanders show unusual kindness; Paul survives a viper bite and heals the sick on the island.' },
  ],
  prayer: 'Lord, in the middle of a storm entirely outside his control, Paul told the frightened crew to take heart, based on your word to him rather than on anything they could see. When he reached shore as a shipwrecked stranger, the people of Malta showed him unusual kindness. Give me that same steady confidence in my own uncontrollable circumstances, and that same readiness to show unusual kindness to a stranger in need. Amen.',
  reflection: 'Where in your own life do you need Paul\u2019s steady confidence -- based on God\u2019s word rather than on what is visible around you?', reflectionQuestions: ['Paul\u2019s confidence did not make him passive during the storm -- he still gave the crew practical instructions. What might practical faithfulness alongside trust look like for you?', 'How easily did the islanders\u2019 opinion of Paul swing from "murderer" to "a god" (Acts 28:4-6)? How easily might people around you misread a hard circumstance in your own life?'],
  interestingFacts: ['276 people were aboard Paul\u2019s ship, according to Acts 27:37 -- a specific, carefully preserved number in the text.', 'Luke\u2019s account of the storm shifts to "we" throughout this section, indicating he was personally present for the voyage and shipwreck.', 'St. Paul\u2019s Grotto at Rabat and St. Paul\u2019s Bay on the northern coast are two separate traditional Maltese sites, linked respectively to Paul\u2019s stay and to the shipwreck itself.'],
};

const pisidianAntioch: Pack = {
  ...base, id: 'dev-pisidian-antioch', name: 'Pisidian Antioch', country: 'Turkey', region: 'Near modern Yalva\u00e7, central Anatolia', modernSetting: 'The excavated ruins of Antioch of Pisidia near modern Yalva\u00e7, Turkey, including a Roman-era temple, colonnaded street, and the remains of a synagogue-era city',
  story: [
    'Not to be confused with Antioch in Syria (where believers were first called Christians), Pisidian Antioch was a Roman colony city in central Anatolia that Paul and Barnabas reached on their first missionary journey, after sailing from Cyprus to the mainland.',
    'In the synagogue at Pisidian Antioch, Paul delivered an extended sermon tracing Israel\u2019s history from Egypt through David to Jesus, declaring forgiveness of sins through him. Many Gentiles who heard it responded with joy the following week, but jealousy among some Jewish leaders stirred up opposition and persecution against Paul and Barnabas.',
    'Paul and Barnabas responded by declaring they would now turn more fully to the Gentiles -- a pivot that becomes a recurring pattern through the rest of Acts, as Paul typically preached first in each city\u2019s synagogue before turning to Gentile audiences once that specific door closed. They were eventually driven out of the region, but the text records that the message spread throughout the surrounding countryside regardless.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 13:13-52 narrates Paul\u2019s sermon in the synagogue at Pisidian Antioch, the Gentile response, the opposition that followed, and Paul and Barnabas\u2019s declaration that they would turn to the Gentiles.' },
    { basis: 'account', text: 'Acts 13:46-49 records Paul and Barnabas declaring, "since you thrust it aside... we are turning to the Gentiles," and notes that the word of the Lord spread throughout the whole region.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Archaeological excavation at the site near modern Yalva\u00e7 has uncovered a Roman-era temple, a colonnaded main street, a theater, and city walls, confirming Pisidian Antioch as a genuine, substantial Roman colony city consistent with Luke\u2019s narrative setting.' },
    { basis: 'disputed', text: 'The exact location and remains of the synagogue where Paul preached have not been identified with certainty among the excavated ruins; scholars continue to debate which specific structures at the site correspond to the city\u2019s first-century religious and civic life described in Acts.' },
  ],
  spiritual: 'Paul and Barnabas met real, painful rejection at Pisidian Antioch -- not abstract resistance, but organized opposition that eventually drove them from the region. Their response was not to abandon the mission but to redirect it, turning toward an audience that would receive it. A closed door became a pivot, not a stopping point.',
  application: ['Consider a closed door in your own life or ministry; where might it be meant to redirect your effort somewhere else, the way Paul and Barnabas\u2019s rejection at Pisidian Antioch redirected theirs, rather than end the effort altogether?', 'Read Acts 13:48-49 and notice that the message still spread through the whole region even after Paul and Barnabas themselves were driven out; consider what it means that an outcome you cannot see can still follow from faithfulness in a moment that looks, to you, like failure.', 'Notice Paul\u2019s sermon traces a long, specific history (Egypt, the judges, David) before ever mentioning Jesus; consider what it might look like to root your own explanation of your faith in a larger, specific story rather than an isolated claim.'],
  topics: ['Paul\u2019s missionary journeys', 'Rejection and redirection', 'The Gentile mission'], characters: ['Paul', 'Barnabas'], miracles: [], events: ['Paul Preaches at Pisidian Antioch'],
  prayerAnchors: ['turning to the gentiles', 'spread throughout'],
  scripture: [
    { reference: 'Acts 13:13-41', summary: 'In the synagogue at Pisidian Antioch, Paul traces Israel\u2019s history to Jesus and declares forgiveness of sins through him.' },
    { reference: 'Acts 13:42-49', summary: 'Gentiles respond with joy, but jealousy stirs opposition; Paul and Barnabas declare they are turning to the Gentiles.' },
    { reference: 'Acts 13:50-52', summary: 'Paul and Barnabas are driven from the region, but the message spreads throughout the surrounding countryside regardless.' },
  ],
  prayer: 'Lord, Paul and Barnabas met real rejection at Pisidian Antioch, and responded by turning to the Gentiles rather than giving up the mission. When I meet a closed door, give me that same willingness to pivot rather than quit, trusting that your word can still spread throughout a situation that looks to me like failure. Amen.',
  reflection: 'Where might a closed door in your own life be meant to redirect your effort somewhere else, rather than stop it altogether, the way Paul and Barnabas\u2019s rejection at Pisidian Antioch did for them?', reflectionQuestions: ['What does it mean that the message still spread through the whole region (Acts 13:49) even after Paul and Barnabas themselves were driven out?', 'What might it look like to root your own explanation of your faith in a longer, specific story, the way Paul\u2019s sermon traced Israel\u2019s history before ever mentioning Jesus?'],
  interestingFacts: ['Pisidian Antioch is distinct from the better-known Antioch in Syria, where believers were first called Christians (Acts 11:26).', 'Excavations near modern Yalva\u00e7, Turkey have uncovered a Roman temple, colonnaded street, theater and city walls from the ancient city.', 'Paul\u2019s declaration "we are turning to the Gentiles" (13:46) at Pisidian Antioch marks a pattern repeated throughout the rest of Acts.'],
};

const estherSusa: Pack = {
  ...base, id: 'dev-esther-susa', name: 'Susa (Esther\u2019s Palace)', country: 'Iran', region: 'Khuzestan Province, southwestern Iran', modernSetting: 'Shush, southwestern Iran, built on and around the ruins of ancient Susa, winter capital of the Persian Empire, where Esther became queen generations before Nehemiah served there',
  story: [
    'Generations before Nehemiah served as cupbearer at Susa, the same Persian winter capital was the setting for the story of Esther. After King Xerxes deposed Queen Vashti, a search was held across the empire for a new queen, and Esther -- a Jewish orphan raised by her cousin Mordecai -- was taken into the king\u2019s harem and chosen as queen, all without revealing her Jewish identity.',
    'When Haman, a powerful official, plotted the destruction of the Jewish people throughout the empire, Mordecai urged Esther to approach the king on her people\u2019s behalf, even though approaching him uninvited carried a real risk of death unless he extended his scepter. He challenged her that she may have come to the kingdom for such a time as this. Esther resolved to go, saying, "if I perish, I perish."',
    'Esther\u2019s careful approach -- a series of banquets for the king and Haman -- gave her the moment to expose Haman\u2019s plot. The king, enraged, ordered Haman executed on the very gallows Haman had built for Mordecai: the harm Haman intended for someone else became the very thing that undid him.',
    'Haman\u2019s death did not by itself undo the danger: under Persian law, the king\u2019s earlier edict authorizing the destruction of the Jewish people could not simply be revoked (Esther 8:8). Esther and Mordecai had to ask the king for a second edict, permitting the Jewish people throughout the empire to defend themselves -- which he granted. When the appointed day came, the Jewish people won a decisive victory over their enemies, and the deliverance was commemorated going forward as the festival of Purim (Esther 9:20-22).',
  ],
  heritage: [
    { basis: 'account', text: 'Esther 4:1-17 narrates Mordecai urging Esther to approach the king on behalf of her people, and Esther\u2019s resolve to go even at the risk of her life.' },
    { basis: 'account', text: 'Esther 5:1-7:10 narrates Esther\u2019s banquets, the exposure of Haman\u2019s plot, and his execution on the gallows he had built for Mordecai.' },
    { basis: 'account', text: 'Esther 8:1-17 and 9:1-22 narrate the second royal edict permitting the Jewish people to defend themselves, their deliverance on the appointed day, and the establishment of Purim to commemorate it.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Susa\u2019s real ruins lie beneath and beside the modern city of Shush in southwestern Iran, and excavations have confirmed it as a major Achaemenid Persian capital with a royal palace complex, consistent with the biblical setting of Esther\u2019s story there.' },
    { basis: 'disputed', text: 'The Persian king called "Ahasuerus" in Esther (rendered "Xerxes" in some translations) is widely identified by scholars with the historical Xerxes I, who reigned 486-465 BC, though the book of Esther itself names no independent extra-biblical source confirming Esther or Mordecai specifically, and some details of the narrative\u2019s court customs are debated among historians of the period.' },
  ],
  spiritual: 'Esther\u2019s identity remained hidden for a time, setting up a decision she eventually had to make at real, concrete risk to herself -- not an abstract act of courage, but a specific, named danger she walked into anyway. Mordecai\u2019s challenge, that she may have come to her position for exactly this purpose, reframes her whole situation as preparation rather than coincidence.',
  application: ['Consider a part of your own identity or convictions you are currently keeping hidden; what might it cost to reveal it, the way revealing her Jewish identity cost Esther something real?', 'Read Esther 4:14 slowly -- "who knows whether you have not come to the kingdom for such a time as this?" -- consider what position or circumstance in your own life might exist, in part, so you could act faithfully in a moment like this one.', 'Notice that Esther asked for three days of fasting before she acted (Esther 4:16); consider what deliberate preparation, not just impulsive courage, might look like before your own difficult or risky obedience.'],
  topics: ['Esther', 'Courage', 'Providence', 'Persia'], characters: ['Esther', 'Mordecai', 'King Xerxes', 'Haman'], miracles: [], events: ['Esther Becomes Queen', 'Esther: "For Such a Time as This"', 'Esther\u2019s Banquet and Haman\u2019s Downfall', 'The Second Edict and the Deliverance of the Jewish People'],
  prayerAnchors: ['such a time as this', 'if i perish'],
  scripture: [
    { reference: 'Esther 2:1-18', summary: 'Esther, a Jewish orphan raised by Mordecai, is chosen as Xerxes\u2019s queen without revealing her Jewish identity.' },
    { reference: 'Esther 4:1-17', summary: 'Mordecai urges Esther to approach the king for her people; she resolves to go, saying "if I perish, I perish."' },
    { reference: 'Esther 7:1-10', summary: 'At her banquet, Esther exposes Haman\u2019s plot; Haman is executed on the gallows he built for Mordecai.' },
    { reference: 'Esther 8:1-17', summary: 'Since the first edict could not be revoked, the king grants a second edict letting the Jewish people defend themselves.' },
    { reference: 'Esther 9:20-22', summary: 'After their deliverance, Mordecai establishes the festival of Purim to commemorate it for future generations.' },
  ],
  prayer: 'Lord, Esther was given a position she did not choose, at a moment she could not have planned, and still decided she had come to the kingdom for such a time as this, ready to say "if I perish, I perish." If I have been placed somewhere for a purpose I cannot yet see, give me Esther\u2019s courage -- and her patience to prepare honestly before I act, not just impulsive bravery. Amen.',
  reflection: 'What position or circumstance in your own life might exist, in part, so that you could act faithfully in a moment just like this one, the way Mordecai challenged Esther to consider?', reflectionQuestions: ['What might it cost you to reveal a part of your own identity or convictions you are currently keeping hidden, the way revealing her Jewish identity eventually cost Esther something real?', 'Esther asked for three days of fasting before she acted (4:16). What might deliberate preparation, rather than impulsive courage alone, look like before your own difficult obedience?'],
  interestingFacts: ['Esther\u2019s story and Nehemiah\u2019s both take place at Susa, generations apart, under different Persian kings -- the same real excavated site underlies both narratives.', 'The king in Esther, "Ahasuerus," is widely identified by scholars with the historical Xerxes I, who reigned 486-465 BC.', 'The book of Esther never directly names God, though the narrative\u2019s reversals are read by Jewish and Christian tradition alike as evidence of his unseen providence.', 'Because Persian royal edicts could not be revoked once issued (Esther 8:8), Haman\u2019s death alone did not cancel the danger -- a second edict was needed, which is why the festival of Purim (Esther 9:20-22) commemorates deliverance, not merely Haman\u2019s downfall.'],
};

const jezreel: Pack = {
  ...base, id: 'dev-jezreel-valley', name: 'Jezreel', country: 'Israel', region: 'Lower Galilee, overlooking the Jezreel Valley', modernSetting: 'Video note: this footage shows the broad Jezreel Valley in Lower Galilee as regional geographical context -- it is NOT footage of the excavated Tel Jezreel mound itself, where archaeologists have identified the royal enclosure traditionally connected to Naboth\u2019s vineyard',
  story: [
    'Jezreel was a royal residence of King Ahab and Queen Jezebel, set on a hill overlooking the broad, fertile valley that bears its name -- a second palace beside their capital at Samaria. It was here that one of the Old Testament\u2019s starkest stories of injustice and judgment played out.',
    'Ahab wanted Naboth\u2019s vineyard, next to the palace at Jezreel, but Naboth refused to sell his family\u2019s inheritance, as the law protected. Jezebel arranged false charges that led to Naboth\u2019s execution, and Ahab took the vineyard anyway. Elijah met Ahab there with God\u2019s judgment: in the very place dogs had licked up Naboth\u2019s blood, dogs would one day lick up Ahab\u2019s own.',
    'Jezreel reappears later in the story of Jehu\u2019s violent purge of Ahab\u2019s dynasty, where Jezebel herself meets a brutal end, thrown from a window at the very palace where Naboth\u2019s murder had been arranged years before -- the judgment Elijah pronounced finding its way, in time, to the place where the crime occurred.',
  ],
  heritage: [
    { basis: 'account', text: '1 Kings 21:1-29 narrates Naboth\u2019s refusal to sell his vineyard, Jezebel\u2019s false charges against him, his execution, and Elijah\u2019s confrontation of Ahab with God\u2019s judgment.' },
    { basis: 'account', text: '2 Kings 9:30-37 narrates Jezebel\u2019s death at Jezreel during Jehu\u2019s purge of Ahab\u2019s dynasty, fulfilling Elijah\u2019s earlier judgment.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Archaeological excavation at Tel Jezreel has uncovered a large Iron Age royal enclosure with a massive surrounding ditch and tower, consistent with a fortified royal residence of the Omride dynasty (Ahab\u2019s family), matching the site\u2019s biblical role as a royal palace beside Samaria.' },
    { basis: 'disputed', text: 'Some scholars debate the precise extent and dating of the Jezreel enclosure\u2019s construction phases, since the site was only partially excavated and its full layout compared to contemporary Samaria is not completely settled among archaeologists.' },
    { basis: 'tradition', text: 'The exact plot of ground identified as Naboth\u2019s vineyard has not been, and likely cannot be, confirmed archaeologically; its location "next to" the royal enclosure (1 Kings 21:1) is inferred from the text itself, not from an excavated boundary marker or inscription naming it.' },
  ],
  spiritual: 'Naboth held to a real, costly conviction -- the law\u2019s protection of his family\u2019s inheritance -- rather than simply yielding to what the powerful wanted, and it cost him his life. Elijah\u2019s confrontation of Ahab shows that this injustice was not hidden from God, even when it looked, for a time, like Ahab and Jezebel had gotten away with it.',
  application: ['Consider a conviction you hold that you would maintain even under real pressure to abandon it, the way Naboth held to his inheritance; what would that cost you?', 'Read 1 Kings 21:17-19 and notice that God sees and addresses an injustice that looked, from the outside, like it had simply succeeded; consider what it means to trust God\u2019s justice even in a situation that currently looks unresolved to you.', 'Notice how long the gap was between Elijah\u2019s judgment on Ahab\u2019s house and its actual fulfillment in Jehu\u2019s purge, years later; consider what patient trust in a long-delayed justice might look like for you.'],
  topics: ['Elijah', 'Justice', 'Ahab and Jezebel'], characters: ['Naboth', 'Ahab', 'Jezebel', 'Elijah', 'Jehu'], miracles: [], events: ['Naboth\u2019s Vineyard'],
  prayerAnchors: ['naboth', 'did not give in'],
  scripture: [
    { reference: '1 Kings 21:1-16', summary: 'Naboth refuses to sell his vineyard; Jezebel arranges false charges that lead to his execution.' },
    { reference: '1 Kings 21:17-29', summary: 'Elijah confronts Ahab at the vineyard with God\u2019s judgment for Naboth\u2019s murder.' },
    { reference: '2 Kings 9:30-37', summary: 'Jezebel dies at Jezreel during Jehu\u2019s purge, fulfilling Elijah\u2019s earlier judgment.' },
  ],
  prayer: 'Lord, Naboth did not give in to pressure from a king who wanted what was not his to take, even though it cost Naboth his life. Give me that same conviction when what is right costs me something real. And when injustice looks, for a season, like it has won, remind me that you see Naboth, even when no one else does, and that your justice is not fooled by how things look. Amen.',
  reflection: 'What conviction do you hold that you would maintain even under real pressure to abandon it, the way Naboth did not give in to Ahab?', reflectionQuestions: ['What does it mean to trust God\u2019s justice in a situation that currently looks, to you, like it has simply succeeded unfairly?', 'How long was the gap between Elijah\u2019s judgment on Ahab\u2019s house and its actual fulfillment years later in Jehu\u2019s purge? What might that suggest about patient trust in a long-delayed justice?'],
  interestingFacts: ['Archaeological excavation at Tel Jezreel uncovered a massive Iron Age royal enclosure with a surrounding ditch, consistent with a fortified Omride-dynasty royal residence.', 'Jezreel served as a second royal residence for Ahab\u2019s family, beside their main capital at Samaria.', 'The name "Jezreel" means "God sows" -- an ironic backdrop to the Old Testament\u2019s account of violence and injustice centered there.'],
};

const joppaPeter: Pack = {
  ...base, id: 'dev-joppa-peter-vision', name: 'Joppa', country: 'Israel', region: 'Mediterranean coast, part of modern Tel Aviv-Yafo', modernSetting: 'Old Jaffa, the ancient port city of Joppa, now part of modern Tel Aviv-Yafo on Israel\u2019s Mediterranean coast',
  story: [
    'Joppa was an ancient Mediterranean port, already old by New Testament times -- the same port where, centuries earlier, Jonah had once boarded a ship fleeing in the opposite direction from Nineveh. It was here, staying in the house of Simon the tanner by the sea, that Peter received a vision that would reshape the early church.',
    'While praying on the rooftop, hungry, Peter saw a vision of a sheet lowered from heaven containing animals his Jewish upbringing taught him were unclean, with a voice telling him three times, "what God has made clean, do not call common." Peter was still puzzling over the vision\u2019s meaning when messengers arrived from Cornelius, a Roman centurion in Caesarea, inviting him to come.',
    'Peter understood only once he arrived at Cornelius\u2019s house: the vision was never really about food. It was preparing him to cross a boundary he would otherwise never have crossed on his own, going to the home of a Gentile and declaring that God shows no partiality between Jew and Gentile.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 10:9-23 narrates Peter\u2019s vision of the sheet at Joppa, in the house of Simon the tanner, and the arrival of Cornelius\u2019s messengers.' },
    { basis: 'account', text: 'Acts 9:36-43 narrates an earlier episode at Joppa, Peter raising Tabitha (Dorcas) from death, which is why he was in the city when Cornelius\u2019s messengers found him.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Joppa (modern Jaffa) is among the oldest continuously inhabited port cities in the world, with archaeological evidence of occupation stretching back thousands of years before the New Testament period, confirming its role as a genuine, well-established Mediterranean port by Peter\u2019s time.' },
    { basis: 'tradition', text: 'A house traditionally identified as the house of Simon the tanner is still pointed out to visitors in Old Jaffa today, though, like many such traditional identifications, it reflects longstanding local veneration rather than an archaeologically provable link to the specific first-century building.' },
  ],
  spiritual: 'Peter needed three repetitions of the same vision before the message began to sink in, and even then he did not fully understand it until he saw it play out in Cornelius\u2019s house. God was patient with Peter\u2019s slow understanding of a conviction that ran deep in him, rather than expecting instant comprehension.',
  application: ['Consider a category of person you have, even without realizing it, treated as "unclean" or off-limits for God\u2019s genuine work, the way Peter\u2019s upbringing taught him about these foods; what would it look like to let that assumption be challenged?', 'Notice that Peter needed the vision repeated three times before it began to sink in (Acts 10:16); consider where you might need God\u2019s patient repetition rather than expecting yourself to understand everything on the first try.', 'Read Acts 10:34-35 and notice Peter\u2019s own conclusion, "God shows no partiality" -- consider one concrete way that conviction should change how you treat someone this week.'],
  topics: ['Peter', 'The Gentile mission', 'Joppa'], characters: ['Peter', 'Cornelius', 'Simon the tanner', 'Tabitha'], miracles: ['Peter\u2019s vision of the sheet', 'Tabitha raised from death'], events: ['Peter\u2019s Vision at Joppa'],
  prayerAnchors: ['do not call common', 'no partiality'],
  scripture: [
    { reference: 'Acts 9:36-43', summary: 'At Joppa, Peter raises Tabitha (Dorcas) from death, which is why he is in the city when Cornelius\u2019s messengers arrive.' },
    { reference: 'Acts 10:9-23', summary: 'Peter receives his vision of the sheet at Joppa and is told, "what God has made clean, do not call common."' },
    { reference: 'Acts 10:34-35', summary: 'Peter concludes, in Cornelius\u2019s house, that God shows no partiality between Jew and Gentile.' },
  ],
  prayer: 'Lord, at Joppa you told Peter, do not call common what you had made clean, and it took three repetitions before he began to understand. Give me that same patient willingness to let you reshape a conviction I have held without question, and bring me, like Peter, to say that you show no partiality. Amen.',
  reflection: 'What category of person have you, even without realizing it, treated as "unclean" or off-limits for God\u2019s genuine work, the way Peter\u2019s upbringing taught him about these foods?', reflectionQuestions: ['Why might God have repeated Peter\u2019s vision three times (Acts 10:16) rather than expecting him to understand it immediately?', 'What is one concrete way the conviction that "God shows no partiality" (Acts 10:34-35) should change how you treat someone this week?'],
  interestingFacts: ['Joppa is the same port where Jonah had boarded a ship centuries earlier, fleeing in the opposite direction from Nineveh (Jonah 1:3).', 'Joppa (modern Jaffa) is among the oldest continuously inhabited port cities in the world.', 'A house traditionally identified as Simon the tanner\u2019s is still shown to visitors in Old Jaffa today.'],
};

const mountGerizim: Pack = {
  ...base, id: 'dev-mount-gerizim', name: 'Mount Gerizim', country: 'West Bank', region: 'Overlooking Nablus (ancient Shechem)', modernSetting: 'Mount Gerizim, overlooking the city of Nablus in the West Bank, sacred to the Samaritan community, who still celebrate Passover there today',
  story: [
    'Mount Gerizim and Mount Ebal face each other across the valley where ancient Shechem once stood. Moses commanded that once Israel entered the promised land, half the tribes would stand on Gerizim to pronounce blessings for obedience, and half on Ebal to pronounce curses for disobedience -- Joshua carried this out exactly as instructed (Joshua 8:30-35).',
    'Centuries later, Gerizim became sacred specifically to the Samaritans, who built their own temple there and considered it, not Jerusalem, the proper place of worship -- a centuries-long point of estrangement between Jews and Samaritans by Jesus\u2019s own day.',
    'This is the history standing behind Jesus\u2019s conversation with the Samaritan woman at Jacob\u2019s well, nearby: she raises exactly this dispute -- "our fathers worshiped on this mountain" -- and Jesus answers that true worship will be in spirit and truth, not tied to either mountain.',
  ],
  heritage: [
    { basis: 'account', text: 'Joshua 8:30-35 narrates Israel gathering on Gerizim and Ebal to pronounce blessings and curses, exactly as Moses had commanded (Deuteronomy 27:11-13).' },
    { basis: 'account', text: 'John 4:19-24 records the Samaritan woman raising the dispute between Gerizim and Jerusalem as the proper place of worship, and Jesus\u2019s answer about worship in spirit and truth.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Archaeological excavation on Mount Gerizim has uncovered the remains of a substantial Samaritan temple complex, confirming its historical role as a genuine, major rival worship site to Jerusalem\u2019s temple, consistent with the tension the Gospel text describes.' },
    { basis: 'tradition', text: 'A small Samaritan community, numbering only a few hundred people today, continues to regard Mount Gerizim as their sacred site and still celebrates the Passover sacrifice there each year, a living continuation of a practice with roots going back more than two thousand years.' },
  ],
  spiritual: 'The dispute over which mountain was the true place of worship was centuries old and deeply felt by the time Jesus addressed it -- not an abstract theological question to the Samaritan woman, but a real, inherited conviction. Jesus did not simply declare a winner between the two mountains; he redirected the whole question toward worship in spirit and truth.',
  application: ['Consider a long-held dispute in your own life or community, like the one over Gerizim and Jerusalem, where both sides care deeply; what might it look like to let Jesus redirect the question rather than simply picking a side?', 'Read John 4:21-24 slowly and notice Jesus does not say the location never mattered, but that an hour is coming when it would no longer be the deciding factor; consider what that shift might mean for your own attachments to a particular place or practice as essential to real worship.', 'Notice that a small Samaritan community still worships on Gerizim today, centuries after Jesus\u2019s conversation there; consider what it means that a dispute this old is still, in some form, unresolved.'],
  topics: ['Samaritans', 'Worship', 'Joshua'], characters: ['Moses', 'Joshua', 'Jesus', 'The Samaritan woman'], miracles: [], events: ['Blessings and Curses at Gerizim and Ebal'],
  prayerAnchors: ['spirit and truth', 'this mountain'],
  scripture: [
    { reference: 'Deuteronomy 27:11-13', summary: 'Moses commands that six tribes stand on Gerizim for blessing and six on Ebal for curses once Israel enters the land.' },
    { reference: 'Joshua 8:30-35', summary: 'Israel gathers on Gerizim and Ebal to pronounce blessings and curses, as Moses had commanded.' },
    { reference: 'John 4:19-24', summary: 'The Samaritan woman raises the dispute over this mountain versus Jerusalem; Jesus answers that true worship is in spirit and truth.' },
  ],
  prayer: 'Lord, the dispute over this mountain was old and deeply felt, and you did not simply pick a side -- you redirected the whole question toward worship in spirit and truth. Where I am attached to a place, a practice or a side of a long-held dispute, teach me that same redirection toward what actually matters most to you. Amen.',
  reflection: 'What long-held dispute in your own life or community might need Jesus\u2019s kind of redirection, rather than simply picking a side the way the debate over this mountain was framed?', reflectionQuestions: ['What does it mean that Jesus said an hour was coming when location would no longer be the deciding factor in worship (John 4:21)?', 'What does it suggest that a small Samaritan community still worships on Gerizim today, centuries after Jesus\u2019s conversation there?'],
  interestingFacts: ['A small Samaritan community, numbering only a few hundred people today, still celebrates Passover on Mount Gerizim each year.', 'Archaeological excavation has uncovered the remains of a substantial ancient Samaritan temple complex on Mount Gerizim.', 'Mount Gerizim and Mount Ebal face each other across the valley where ancient Shechem once stood.'],
};

const thessalonicaBerea: Pack = {
  ...base, id: 'dev-thessalonica-berea', name: 'Thessalonica', country: 'Greece', region: 'Central Macedonia, now modern Thessaloniki', modernSetting: 'Modern Thessaloniki, Greece\u2019s second-largest city, built on and around the ancient Roman city of Thessalonica, with excavated Roman-era ruins throughout the modern city center',
  story: [
    'Thessalonica was a major city on the Via Egnatia, the main Roman road through Macedonia -- a strategic, well-connected place for Paul to preach. In the synagogue there, Paul reasoned from the Scriptures for three Sabbaths that the Messiah had to suffer and rise, and some Jews along with many God-fearing Greeks and leading women were persuaded.',
    'Jealousy among other Jewish leaders stirred up a mob, and the new believers had to send Paul and Silas away by night to Berea, a smaller city nearby. There, the Bereans received the message eagerly but did not simply take Paul\u2019s word for it -- they examined the Scriptures daily to see if what he said was true, a response Luke specifically praises as "more noble."',
    'Opposition eventually followed Paul to Berea too, forcing him onward again, but Paul continued writing back to both churches -- two of his New Testament letters (1 and 2 Thessalonians) grew out of this brief, difficult founding visit.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 17:1-9 narrates Paul\u2019s preaching at Thessalonica, the believers who were persuaded, and the mob that forced Paul and Silas to leave by night.' },
    { basis: 'account', text: 'Acts 17:10-15 narrates Paul and Silas\u2019s arrival at Berea, where the Bereans are praised for examining the Scriptures daily to test what Paul taught.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Excavations in modern Thessaloniki have uncovered substantial Roman-era ruins, including a forum, agora and arch, confirming the city\u2019s real scale and importance along the Via Egnatia, the major Roman road through Macedonia, consistent with its strategic role in Paul\u2019s journey.' },
    { basis: 'tradition', text: 'The exact synagogue where Paul preached at Thessalonica has not been identified archaeologically among the city\u2019s ruins; its precise location within the ancient city remains a matter of scholarly inference rather than direct excavation.' },
  ],
  spiritual: 'The Bereans are praised not for blind trust in an apostle but for testing even Paul\u2019s own teaching against Scripture, daily and eagerly -- genuine receptiveness and careful verification held together, rather than treated as opposites.',
  application: ['Consider how you typically respond to spiritual teaching you receive; do you tend toward the Bereans\u2019 combination of eager receptiveness and careful verification, or do you lean toward only one of those two?', 'Read Acts 17:11 slowly and notice the Bereans examined the Scriptures "daily," not only once; consider what a regular, ongoing practice of testing what you are taught, rather than a one-time check, might look like for you.', 'Notice that opposition followed Paul from Thessalonica to Berea and beyond; consider what it means that faithful ministry in Scripture is not protected from repeated, continuing difficulty.'],
  topics: ['Paul\u2019s missionary journeys', 'Testing teaching against Scripture', 'The Bereans'], characters: ['Paul', 'Silas', 'The Bereans'], miracles: [], events: ['Paul at Thessalonica and Berea'],
  prayerAnchors: ['examining the scriptures', 'more noble'],
  scripture: [
    { reference: 'Acts 17:1-4', summary: 'Paul reasons from the Scriptures in the synagogue at Thessalonica for three Sabbaths, and some are persuaded.' },
    { reference: 'Acts 17:5-9', summary: 'Jealousy stirs up a mob at Thessalonica, forcing the believers to send Paul and Silas away by night.' },
    { reference: 'Acts 17:10-15', summary: 'At Berea, the Bereans are praised as more noble for examining the Scriptures daily to test what Paul taught.' },
  ],
  prayer: 'Lord, the Bereans received your word eagerly and still practiced examining the Scriptures daily, and Luke calls that combination more noble, not less faithful. Give me that same eager, careful attention to your word -- open to what I am taught, but never simply trusting it without examining it for myself. Amen.',
  reflection: 'Do you tend toward the Bereans\u2019 combination of eager receptiveness and careful verification, or do you lean toward only one of those two?', reflectionQuestions: ['What would a regular, ongoing practice of examining the Scriptures "daily" (Acts 17:11), rather than a one-time check, actually look like for you?', 'What does it mean that opposition followed Paul from city to city, even after a genuinely fruitful visit like Thessalonica?'],
  interestingFacts: ['Thessalonica sat on the Via Egnatia, the main Roman road through Macedonia, making it a strategic, well-connected city for Paul\u2019s preaching.', 'Paul wrote two New Testament letters, 1 and 2 Thessalonians, to the church founded on this brief, difficult visit.', 'Modern Thessaloniki, Greece\u2019s second-largest city, is built on and around the ancient Roman city, with excavated ruins throughout its center.'],
};

const paphosCyprus: Pack = {
  ...base, id: 'dev-paphos-cyprus', name: 'Paphos', country: 'Cyprus', region: 'Southwestern coast of Cyprus', modernSetting: 'Paphos, on Cyprus\u2019s southwestern coast, including the UNESCO World Heritage archaeological site of its Roman-era ruins',
  story: [
    'Cyprus was the first stop on Paul and Barnabas\u2019s first missionary journey, sent out by the church at Antioch after fasting and prayer. Barnabas himself was originally from Cyprus, making this a natural first destination.',
    'At Paphos, on the island\u2019s western side, they encountered a Jewish sorcerer and false prophet named Bar-Jesus (also called Elymas), attached to the Roman proconsul Sergius Paulus, who opposed them and tried to turn the proconsul away from the faith. Paul confronted him directly, and Elymas was struck blind for a time.',
    'Sergius Paulus, astonished at what he had witnessed, believed -- the first named Roman official in Acts to come to faith through Paul\u2019s ministry, and a sign of the gospel\u2019s reach beginning to extend into the highest levels of Roman society.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 13:4-12 narrates Paul and Barnabas\u2019s arrival on Cyprus, the confrontation with Elymas at Paphos, and the conversion of the proconsul Sergius Paulus.' },
    { basis: 'account', text: 'Acts 13:9-11 specifically records Paul\u2019s direct words to Elymas and his being struck blind "for a time," pronounced in front of the watching proconsul.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Paphos\u2019s archaeological site, a UNESCO World Heritage site, has uncovered extensive Roman-era remains including elaborate mosaic floors and the "Tombs of the Kings" necropolis, confirming the city\u2019s real wealth and importance as the Roman administrative capital of Cyprus in Paul\u2019s day.' },
    { basis: 'disputed', text: 'An inscription from Cyprus mentioning a Roman official\u2019s name close to "Paulus" has sometimes been proposed as possible evidence for the historical Sergius Paulus, though scholars disagree on how directly this inscription connects to the specific figure named in Acts, and the identification is not considered settled.' },
  ],
  spiritual: 'Elymas actively worked to keep Sergius Paulus from hearing the gospel, and Paul confronted that opposition directly rather than working quietly around it. The proconsul\u2019s faith came not in spite of conflict but through watching that conflict resolved in front of him.',
  application: ['Consider whether you have ever needed to confront an obstacle to someone else\u2019s faith directly, the way Paul confronted Elymas, rather than simply working quietly around it.', 'Notice that Sergius Paulus believed specifically because of what he witnessed (Acts 13:12) -- consider what it means that someone\u2019s path to faith sometimes runs through watching God act in a visible, concrete situation.', 'Read Acts 13:9-11 and notice Paul\u2019s directness and specificity in confronting Elymas; consider what a direct but not unnecessarily harsh confrontation of opposition to someone else\u2019s faith might look like for you.'],
  topics: ['Paul\u2019s missionary journeys', 'Opposition to the gospel', 'Cyprus'], characters: ['Paul', 'Barnabas', 'Elymas (Bar-Jesus)', 'Sergius Paulus'], miracles: ['Elymas struck blind'], events: ['Paul and Barnabas Sent Out'],
  prayerAnchors: ['astonished', 'believed'],
  scripture: [
    { reference: 'Acts 13:1-3', summary: 'The church at Antioch, after fasting and prayer, sets apart Paul and Barnabas and sends them out.' },
    { reference: 'Acts 13:6-8', summary: 'At Paphos, the sorcerer Elymas opposes Paul and Barnabas, seeking to turn the proconsul away from the faith.' },
    { reference: 'Acts 13:9-12', summary: 'Paul confronts Elymas, who is struck blind; the proconsul Sergius Paulus, astonished, believed.' },
  ],
  prayer: 'Lord, at Paphos, Paul confronted what was actively working against someone else\u2019s faith, directly and without hesitation, and Sergius Paulus believed because of what he witnessed, astonished at what you had done. Give me that same willingness to confront an obstacle to someone else\u2019s faith honestly, and let what I do be something that actually points someone toward belief. Amen.',
  reflection: 'Have you ever needed to confront an obstacle to someone else\u2019s faith directly, the way Paul confronted Elymas, rather than simply working quietly around it?', reflectionQuestions: ['What does it mean that Sergius Paulus believed specifically because of what he witnessed (Acts 13:12), not through argument alone?', 'What would a direct but not unnecessarily harsh confrontation of opposition to someone else\u2019s faith look like for you?'],
  interestingFacts: ['Barnabas was originally from Cyprus, making it a natural first stop on his and Paul\u2019s first missionary journey.', 'Paphos\u2019s archaeological site is a UNESCO World Heritage site, with elaborate Roman-era mosaic floors still visible today.', 'Sergius Paulus is the first named Roman official in Acts recorded as coming to faith through Paul\u2019s ministry.'],
};

const lalibelaEthiopia: Pack = {
  ...base, id: 'dev-lalibela-ethiopia', name: 'Lalibela, Ethiopia', country: 'Ethiopia', region: 'Amhara, northern Ethiopian highlands', modernSetting: 'The eleven monolithic rock-hewn churches of Lalibela, carved downward into solid volcanic rock, still an active pilgrimage and worship site for the Ethiopian Orthodox Tewahedo Church',
  story: [
    'Acts 8 tells of a court official, a eunuch in charge of the treasury of the Kandake (the queen) of "the Ethiopians," who was reading Isaiah on the road from Jerusalem when Philip was sent by the Spirit to explain the passage and baptize him. In the language of Acts, "Ethiopia" named the ancient Kingdom of Kush, centered at Meroe in what is now Sudan, ruled by a line of queens who each bore the title Kandake -- a different kingdom from ancient Aksum, the highland kingdom whose territory became modern Ethiopia. Tradition credits the official with carrying the faith back to his own homeland, Kush, and Ethiopian Christianity separately traces its own formal establishment to the fourth century, when Frumentius, a shipwrecked young traveler, was later consecrated bishop and brought the Aksumite kingdom -- modern Ethiopia\u2019s direct ancestor -- into the Christian faith under King Ezana.',
    'Lalibela itself belongs to a much later chapter of that long heritage. Roughly twelve centuries after Christ, around the late twelfth and early thirteenth centuries, King Gebre Mesqel Lalibela commissioned eleven churches carved directly downward out of solid volcanic rock, intending the complex as a new, more accessible Jerusalem for Ethiopian Christians after political upheaval made pilgrimage to the real Jerusalem increasingly difficult.',
    'The churches are still active today: Ethiopian Orthodox priests and worshippers walk the same carved trenches and tunnels between them, and the site draws pilgrims especially at Genna (Ethiopian Christmas) and Timkat (Epiphany). It is one of the most striking and continuously used expressions of African Christian heritage anywhere in the world, but it is medieval heritage, built roughly 1,200 years after the events of the New Testament, not a surviving structure from biblical times itself.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 8:26-39 narrates Philip explaining Isaiah to a court official of the Kandake, queen of "the Ethiopians," and baptizing him -- the earliest biblical account connecting the region to the Christian faith.' },
    { basis: 'evidence', text: 'The "Ethiopia" of Acts 8 is the ancient Kingdom of Kush, centered at Meroe in modern Sudan, whose rulers were titled Kandake; it is historically and geographically distinct from the kingdom of Aksum in the highlands of modern Ethiopia, even though English translations render both as "Ethiopia."' },
    { basis: 'tradition', text: 'Tradition credits the baptized Kushite official with helping carry the faith back to his own homeland, though Scripture itself does not narrate what happened after he "went on his way rejoicing."' },
    { basis: 'evidence', text: 'Modern Ethiopia\u2019s own Christian history is traced instead to the fourth century AD, when Frumentius was consecrated bishop of Aksum and King Ezana adopted Christianity for the Aksumite kingdom -- a documented event, separate from and centuries after the Kushite official of Acts 8.' },
    { basis: 'evidence', text: 'The eleven rock-hewn churches of Lalibela were commissioned by King Lalibela in the late twelfth to early thirteenth century, roughly 1,200 years after the New Testament period, making them an important later chapter of Ethiopian Christian heritage rather than a biblical-era site.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'UNESCO inscribed Lalibela\u2019s rock-hewn churches as a World Heritage Site in 1978, citing their continued active use for worship and their unmatched scale as monolithic religious architecture carved from solid rock.' },
    { basis: 'tradition', text: 'Lalibela is sometimes called "the New Jerusalem," and local tradition names features of the site (a stream called the River Jordan, for example) after Jerusalem landmarks, reflecting its intended role as an accessible substitute pilgrimage site, not a claim that the biblical events themselves occurred there.' },
    { basis: 'disputed', text: 'The precise construction chronology and methods are debated among historians and archaeologists; some propose the carving took longer, or built on earlier structures, rather than being completed entirely within Lalibela\u2019s own reign as some traditional accounts suggest.' },
  ],
  spiritual: 'Ethiopia\u2019s Christian story runs in two honest, separate layers: the biblical account of a single official\u2019s encounter with Philip on a desert road, and the much later, very real medieval kingdom that built one of the most astonishing worship complexes in Christian history. Holding both layers accurately -- without collapsing one into the other -- honors the depth of African Christian heritage rather than flattening it into a single simple story.',
  application: ['Read Acts 8:26-39 slowly, noticing how an ordinary desert-road conversation became, by tradition, a seed for an entire nation\u2019s faith.', 'Consider what it means that a kingdom facing real political upheaval responded by building places of worship rather than abandoning its faith, the way Lalibela\u2019s builders did.', 'Notice how easily distinct centuries of history can blur together in a single retelling; practice naming what Scripture itself says plainly versus what later tradition or history adds.'],
  topics: ['Ethiopia', 'African Christian heritage', 'Early church expansion'], characters: ['Philip', 'The Ethiopian official', 'King Lalibela', 'Frumentius'], miracles: [], events: ['The Ethiopian official\u2019s baptism', 'The building of Lalibela\u2019s rock churches'],
  prayerAnchors: ['went on his way rejoicing', 'new Jerusalem'],
  scripture: [
    { reference: 'Acts 8:26-31', summary: 'Philip is sent to an Ethiopian official reading Isaiah on the road from Jerusalem, who does not understand the passage without help.' },
    { reference: 'Acts 8:32-35', summary: 'Philip explains that the passage points to Jesus and shares the good news with him.' },
    { reference: 'Acts 8:36-39', summary: 'The official is baptized and goes on his way rejoicing.' },
  ],
  prayer: 'Lord, you sent Philip to explain your word to one official on a desert road, and he went on his way rejoicing, carrying that joy, by tradition, as a seed planted deep in Ethiopia\u2019s own long history of faith. Centuries later, a kingdom under real pressure built Lalibela, its own new Jerusalem carved from solid rock, rather than losing heart. Give me that same willingness to seek you out honestly, like the official reading Isaiah, and that same resolve to keep building and worshiping even when circumstances make it hard. Amen.',
  reflection: 'What does it mean to you that African Christian heritage runs this deep -- all the way back to Acts 8 -- and that it has kept building and worshiping for nearly two thousand years since?', reflectionQuestions: ['The Ethiopian official could not understand Isaiah without Philip\u2019s help (Acts 8:31) -- who has played that role for you, explaining Scripture you could not have understood alone?', 'What would it look like for you to respond to real pressure or upheaval the way Lalibela\u2019s builders did, by building up your faith rather than abandoning it?'],
  interestingFacts: ['The eleven churches of Lalibela were carved downward into solid volcanic rock, not built up from stones, and are linked by a network of carved trenches and tunnels still walked by worshippers today.', 'Lalibela remains an active pilgrimage site, drawing especially large crowds for Genna (Ethiopian Christmas) and Timkat (Epiphany).', 'Lalibela\u2019s churches date to the late twelfth or early thirteenth century, roughly 1,200 years after the New Testament period -- a major, continuously used chapter of Christian history, but a medieval one, not a biblical-era site.'],
};

const aksumEthiopia: Pack = {
  ...base, id: 'dev-aksum-ethiopia', name: 'Aksum, Ethiopia', country: 'Ethiopia', region: 'Tigray, northern Ethiopian highlands', modernSetting: 'The ruins of Aksum, ancient capital of the Kingdom of Aksum, including its famous carved granite obelisks (stelae) and underground royal burial chambers, still a living town and an active pilgrimage site for the Ethiopian Orthodox Tewahedo Church',
  story: [
    '1 Kings 10 records a queen of Sheba traveling a great distance to test Solomon with hard questions, arriving "with a very great caravan" of spices, gold and precious stones, and leaving overwhelmed by his wisdom and wealth -- a real scriptural account, though Scripture itself never says precisely where Sheba was.',
    'Ethiopian tradition, recorded centuries later in the Kebra Nagast ("Glory of Kings"), identifies that queen as Makeda, queen of Aksum, and holds that her son by Solomon, Menelik I, later brought the Ark of the Covenant from Jerusalem to Aksum, where the Ethiopian Orthodox Church still teaches it rests today inside a guarded chapel at the Church of Our Lady Mary of Zion -- a claim of deep devotional importance in Ethiopia, but a tradition rather than a historically verifiable one, and one most historians outside that tradition do not accept as established fact.',
    'Aksum\u2019s own clearly documented history begins centuries after Solomon: by the fourth century AD, it had grown into a major regional power, and its king, Ezana, was converted to Christianity through Frumentius, a shipwrecked young traveler later consecrated as Aksum\u2019s first bishop -- a well-documented turning point that made Aksum one of the first kingdoms in the world to adopt Christianity as a state religion, centuries of real continuous heritage that the obelisks and underground chambers pictured in this footage predate.',
  ],
  heritage: [
    { basis: 'account', text: '1 Kings 10:1-13 records the queen of Sheba\u2019s real visit to Solomon, testing him with hard questions and marveling at his wisdom and wealth, though Scripture does not itself name her kingdom\u2019s location.' },
    { basis: 'tradition', text: 'The Kebra Nagast, an Ethiopian text compiled centuries after Solomon, identifies the queen of Sheba as Makeda of Aksum and holds that her son Menelik I later brought the Ark of the Covenant to Aksum -- a tradition of deep devotional significance in Ethiopia, not a claim Scripture itself makes or that most historians outside the tradition treat as established.' },
    { basis: 'disputed', text: 'The Ethiopian Orthodox Church teaches that the Ark of the Covenant itself still rests in a guarded chapel at Aksum\u2019s Church of Our Lady Mary of Zion; the chapel is never opened to outside inspection, so the claim remains a matter of faith and tradition rather than something historians can independently verify.' },
    { basis: 'evidence', text: 'Aksum\u2019s king Ezana was converted to Christianity in the fourth century AD through Frumentius, a shipwrecked traveler later consecrated as Aksum\u2019s first bishop -- a well-documented historical turning point, separate from and much later than Solomon\u2019s era, that made Aksum one of the first kingdoms anywhere to adopt Christianity as a state religion.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The granite obelisks (stelae) of Aksum, some over 100 feet tall and among the largest single blocks of stone ever quarried in the ancient world, marked royal graves and underground burial chambers built before Aksum\u2019s conversion to Christianity in the fourth century AD.' },
    { basis: 'evidence', text: 'UNESCO inscribed the archaeological site of Aksum as a World Heritage Site in 1980, citing its stelae, royal tombs and ruined castles as outstanding evidence of a major ancient African civilization.' },
    { basis: 'tradition', text: 'Aksum remains an active pilgrimage site for the Ethiopian Orthodox Tewahedo Church, particularly around the Church of Our Lady Mary of Zion, which tradition holds to be Ethiopia\u2019s oldest church site, though the current structures are far later rebuildings.' },
  ],
  spiritual: 'Aksum holds two different kinds of truth side by side, and the honest way to honor it is naming both clearly: a real scriptural account of a queen who traveled far to test Solomon\u2019s wisdom, and a much later, deeply held national tradition that ties her and the Ark of the Covenant itself to this specific place. Even without resolving the disputed claims, Aksum\u2019s documented fourth-century conversion stands as its own real, well-attested chapter of Christian history -- proof that genuine faith took deep root here long before the legends grew up around it.',
  application: ['Read 1 Kings 10:1-13 and consider what drove a queen to travel so far just to test Solomon\u2019s wisdom with hard questions -- what would it look like to pursue wisdom that deliberately?', 'Notice how a tradition like the Kebra Nagast can carry real devotional weight for a whole nation without being treated as Scripture itself; practice holding both respect and honest distinction.', 'Consider Ezana\u2019s documented, well-attested conversion and what it meant for an entire kingdom to adopt a new faith at its highest level -- what would it take for your own circles of influence to be shaped that thoroughly by your faith?'],
  topics: ['Ethiopia', 'African Christian heritage', 'Wisdom', 'Solomon'], characters: ['Solomon', 'The queen of Sheba', 'King Ezana', 'Frumentius'], miracles: [], events: ['The queen of Sheba\u2019s visit to Solomon', 'Aksum\u2019s conversion under King Ezana'],
  prayerAnchors: ['hard questions', 'state religion'],
  scripture: [
    { reference: '1 Kings 10:1-3', summary: 'The queen of Sheba, hearing of Solomon\u2019s fame, travels to Jerusalem with a great caravan to test him with hard questions.' },
    { reference: '1 Kings 10:6-9', summary: 'The queen tells Solomon that even the half of his wisdom and wealth had not been told to her, and blesses the Lord who set him on Israel\u2019s throne.' },
    { reference: '1 Kings 10:10-13', summary: 'The queen gives Solomon an enormous gift of spices, gold and precious stones before returning to her own land.' },
  ],
  prayer: 'Lord, a queen once traveled a great distance just to test Solomon\u2019s wisdom with hard questions, and came away overwhelmed by what she found. Centuries later, at Aksum, an entire kingdom turned to genuine faith in you under King Ezana, becoming one of the first nations on earth to adopt Christianity as a state religion -- a real, documented turning point I can hold onto even where later legend and tradition grew up around this place. Give me that same hunger the queen had for real wisdom, and let my own faith take the same deep, lasting root Aksum\u2019s did. Amen.',
  reflection: 'What would it look like for you to pursue wisdom as deliberately as the queen of Sheba pursued hers, traveling a great distance just to test it with hard questions?', reflectionQuestions: ['What does it mean that the queen left "overwhelmed," having heard only "the half" of what she found in Jerusalem (1 Kings 10:7)?', 'Aksum\u2019s conversion under King Ezana is well documented history, while the Ark-of-the-Covenant tradition is not; what helps you hold a place\u2019s devotional meaning and its historical evidence honestly, without collapsing one into the other?'],
  interestingFacts: ['Aksum\u2019s granite obelisks include one of the largest single stones ever quarried in the ancient world, over 100 feet tall, though it broke and now lies in pieces near where it fell.', 'Ethiopian tradition, recorded in the Kebra Nagast, identifies the biblical queen of Sheba as Makeda of Aksum and credits her son Menelik I with bringing the Ark of the Covenant to Aksum -- a tradition of deep devotional significance, not a claim Scripture itself makes.', 'Aksum\u2019s king Ezana adopted Christianity in the fourth century AD, making the kingdom one of the first in the world to establish Christianity as a state religion -- centuries before many European kingdoms did the same.'],
};

const cappadociaTurkey: Pack = {
  ...base, id: 'dev-cappadocia-turkey', name: 'Cappadocia', country: 'Turkey', region: 'Central Anatolia', modernSetting: 'The volcanic rock landscape of Cappadocia in central Turkey, famous today for its "fairy chimney" rock formations, often seen at sunrise from dozens of hot air balloons, and honeycombed underneath with early Christian cave churches and vast underground cities',
  story: [
    '1 Peter 1:1 addresses its letter to "God\u2019s elect, exiles scattered throughout Pontus, Galatia, Cappadocia, Asia and Bithynia" -- real, named regions of what is now Turkey, confirming Cappadocia held an actual Christian community within a generation of Jesus\u2019s death and resurrection, among the very first places outside Judea where the faith took root.',
    'By the fourth century AD, Cappadocia had produced three of the most influential theologians in early Christian history -- Basil the Great, his brother Gregory of Nyssa, and their friend Gregory of Nazianzus, together known as the Cappadocian Fathers -- whose writing helped settle the Church\u2019s core teaching on the Trinity at a time when that teaching was still sharply disputed.',
    'Across the centuries that followed, Cappadocian Christians carved thousands of churches, monasteries and entire underground cities directly into the region\u2019s soft volcanic rock, some large enough to shelter thousands of people at once -- refuges used especially in times of raids and persecution, a few of which remain in use or open to visitors today.',
  ],
  heritage: [
    { basis: 'account', text: '1 Peter 1:1 names Cappadocia directly as one of five regions holding "God\u2019s elect, exiles" -- a real, scripturally documented Christian community there within a generation of the resurrection.' },
    { basis: 'evidence', text: 'The fourth-century Cappadocian Fathers (Basil the Great, Gregory of Nyssa and Gregory of Nazianzus) are well-documented historical figures whose writing shaped the Church\u2019s settled teaching on the Trinity, a central and enduring contribution to Christian theology.' },
    { basis: 'tradition', text: 'Local tradition credits many of Cappadocia\u2019s thousands of rock-cut churches and the vast underground cities beneath the region (such as Derinkuyu and Kaymakli) to Christian communities sheltering from raids and persecution across the centuries; the exact dating and builders of specific sites are not always independently documented and rest partly on tradition.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Cappadocia\u2019s distinctive "fairy chimney" rock formations and cave dwellings were formed by the erosion of soft volcanic rock (tuff) laid down by ancient eruptions, later made habitable by hand-carving -- a process well documented by geologists and archaeologists.' },
    { basis: 'evidence', text: 'UNESCO inscribed Goreme National Park and the Rock Sites of Cappadocia as a World Heritage Site in 1985, citing its rock-cut sanctuaries as exceptional evidence of post-iconoclastic Byzantine art and its troglodyte (cave-dwelling) villages and underground cities as remarkable evidence of human settlement.' },
  ],
  spiritual: 'Cappadocia carries two kinds of real Christian history at once: a documented first-century community scattered and addressed directly by Peter, and later generations who, facing real danger, carved their worship and their shelter into the rock itself rather than abandoning either their faith or their land.',
  application: ['Read 1 Peter 1:1-2 and consider what it meant for a scattered, exiled community like Cappadocia\u2019s to be addressed directly as "God\u2019s elect" -- what does it look like to hold onto that identity when your own circumstances feel scattered or uncertain?', 'Consider the Cappadocian Fathers\u2019 patient theological work defending a core doctrine many around them disputed; what truth in your own faith would be worth that same sustained, careful defense?', 'Reflect on a community choosing to carve their worship space underground rather than stop meeting; what would it look like for your own faith to keep meeting even under real pressure?'],
  topics: ['Turkey', 'Early church history', 'Trinity', 'Persecution'], characters: ['Basil the Great', 'Gregory of Nyssa', 'Gregory of Nazianzus'], miracles: [], events: ['Pentecost', 'Peter\u2019s letter to the scattered believers', 'The Cappadocian Fathers\u2019 defense of the Trinity'],
  prayerAnchors: ['scattered', 'carved'],
  scripture: [
    { reference: '1 Peter 1:1-2', summary: 'Peter addresses his letter to God\u2019s elect, exiles scattered throughout Pontus, Galatia, Cappadocia, Asia and Bithynia.' },
    { reference: '1 Peter 1:6-7', summary: 'Peter tells the scattered believers that their faith, tested by various trials, is being refined like gold and will result in praise, glory and honor.' },
    { reference: 'Acts 2:9', summary: 'Cappadocia is named among the regions represented by Jews and converts present in Jerusalem on the day of Pentecost, carrying that message home.' },
  ],
  prayer: 'Lord, you called the scattered, exiled believers of Cappadocia "God\u2019s elect" through Peter\u2019s letter, and generations later their descendants carved their worship and shelter into the very rock rather than give up meeting together. When my own circumstances feel scattered or uncertain, remind me that you still call me chosen, and give me that same willingness to keep seeking you even when it isn\u2019t easy. Amen.',
  reflection: 'What would it look like for your own faith to keep meeting and worshiping even under real pressure, the way Cappadocia\u2019s Christians carved their churches into the rock rather than stop?', reflectionQuestions: ['What does it mean that Peter addressed a real, named, scattered community as "God\u2019s elect, exiles" rather than writing only to comfortable, settled believers?', 'The Cappadocian Fathers spent their lives on patient, careful theological work defending the Trinity; what does that kind of sustained defense of a truth look like in your own life?'],
  interestingFacts: ['1 Peter 1:1 names Cappadocia directly, among the very first places outside Judea documented as home to a Christian community.', 'The fourth-century Cappadocian Fathers -- Basil the Great, Gregory of Nyssa and Gregory of Nazianzus -- helped settle the Church\u2019s core teaching on the Trinity.', 'Cappadocia\u2019s underground cities, carved by hand into soft volcanic rock, could shelter thousands of people at once and were used especially during times of raids and persecution.'],
};

const maltaValletta: Pack = {
  ...base, id: 'dev-malta-valletta', name: 'Malta', country: 'Malta', region: 'Valletta and the Maltese islands', modernSetting: 'Valletta, Malta\u2019s fortified harbor capital, and the wider Maltese islands where tradition places the shipwreck of the apostle Paul',
  story: [
    'Acts 27 describes a violent, many-day storm that eventually wrecked the ship carrying Paul as a prisoner toward Rome, running it aground on an unnamed island; Acts 28:1 then tells us the islanders identified it as Malta.',
    'Luke records that "the islanders showed us unusual kindness," building a fire and welcoming the shipwrecked strangers in the rain and cold -- real hospitality toward people who had nothing and had just survived disaster.',
    'While gathering firewood, Paul was bitten by a viper; when he suffered no harm, the islanders took it as a sign he was a god. Paul later healed the sick father of Publius, the chief official of the island, and "the rest of the sick... were cured" -- Luke\u2019s matter-of-fact account of a real, if brief, stop on Paul\u2019s long road to Rome.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 27:27-44 narrates the storm and shipwreck that brought Paul\u2019s ship aground, and Acts 28:1 identifies the island as Malta.' },
    { basis: 'account', text: 'Acts 28:2-10 records the islanders\u2019 "unusual kindness," the viper that bit Paul without harming him, and his healing of Publius\u2019s father and other sick islanders.' },
    { basis: 'tradition', text: 'Maltese tradition identifies a specific bay (today called St. Paul\u2019s Bay) as the shipwreck site and credits Paul with personally founding Christianity on the island; Scripture itself does not name the exact bay, so the precise location rests on local tradition layered onto the real, scripturally documented event.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Valletta, Malta\u2019s capital seen in this footage, was built centuries after Paul\u2019s shipwreck, founded by the Knights of St. John in 1566; it is not itself a first-century site, though it sits on an island with a continuous, well-documented Christian presence stretching back to Paul\u2019s own era.' },
    { basis: 'evidence', text: 'Malta sits in the central Mediterranean, between Sicily and North Africa, directly on the ancient shipping routes a vessel sailing from Judea toward Rome would have traveled, the same route Luke\u2019s account describes.' },
  ],
  spiritual: 'This was never Paul\u2019s planned destination -- it was a shipwreck, a detour forced by disaster -- yet Luke takes real care to record the ordinary kindness of strangers who owed the survivors nothing, and the healing that followed from it.',
  application: ['Read Acts 28:1-10 and notice how much narrative weight Luke gives to the islanders\u2019 kindness, not only to Paul\u2019s miracle; what would it look like for you to show that same kindness to someone who has nothing to offer you back?', 'Consider that this entire stop was unplanned, a detour forced by a storm Paul had no control over; where in your own life has an unwanted detour turned out to hold something real and good?', 'Notice Paul kept serving even as a shipwrecked prisoner with every reason to simply recover; what does it look like to stay useful to the people around you even in your own hardest moments?'],
  topics: ['Paul\u2019s missionary journeys', 'Hospitality', 'Healing'], characters: ['Paul', 'Publius', 'The islanders of Malta'], miracles: ['Paul survives the viper bite', 'Paul heals Publius\u2019s father and other islanders'], events: ['Paul\u2019s shipwreck on Malta'],
  prayerAnchors: ['unusual kindness', 'shipwrecked'],
  scripture: [
    { reference: 'Acts 27:39-44', summary: 'The ship runs aground in a storm, but everyone aboard reaches land safely, just as Paul had said they would.' },
    { reference: 'Acts 28:1-6', summary: 'The islanders of Malta show the shipwrecked survivors unusual kindness; Paul is bitten by a viper but suffers no harm.' },
    { reference: 'Acts 28:7-10', summary: 'Paul heals Publius\u2019s sick father and then the rest of the island\u2019s sick, who honor the survivors highly before their departure.' },
  ],
  prayer: 'Lord, Paul never planned to come to Malta -- a storm forced it, a shipwreck with nothing good about it on the surface. Yet you used total strangers\u2019 unusual kindness, and Paul\u2019s own willingness to keep serving even as a shipwrecked prisoner, to bring real healing to that island. When my own plans are wrecked by circumstances I never chose, help me watch for the good you are still doing in the detour. Amen.',
  reflection: 'Where in your own life has an unwanted detour -- something more like a shipwreck than a plan -- turned out to hold something real and good?', reflectionQuestions: ['Luke gives real narrative weight to the islanders\u2019 ordinary kindness, not only to Paul\u2019s miracle (Acts 28:2); what would it look like for you to extend that same kindness to someone who has nothing to offer you back?', 'Paul kept serving -- healing Publius\u2019s father and others -- even as a shipwrecked prisoner with every reason to simply recover; what does staying useful to others look like in your own hardest moments?'],
  interestingFacts: ['Acts 28:1 is one of the only times the New Testament names Malta directly, identifying it as the island where Paul\u2019s storm-driven ship finally ran aground.', 'Maltese tradition specifically identifies a bay, still called St. Paul\u2019s Bay today, as the shipwreck site, though Scripture itself does not name the exact location.', 'Valletta, Malta\u2019s fortified capital seen in this footage, was founded over 1,500 years after Paul\u2019s shipwreck, by the Knights of St. John in 1566.'],
};

const grandEgyptianMuseum: Pack = {
  ...base, id: 'dev-grand-egyptian-museum', name: 'The Grand Egyptian Museum', country: 'Egypt', region: 'Giza, near Cairo', modernSetting: 'The Grand Egyptian Museum near the Giza pyramids, a vast modern museum (opened 2024) built to house Egypt\u2019s pharaonic antiquities, including colossal statues of Egypt\u2019s New Kingdom pharaohs',
  story: [
    'Genesis records Joseph rising from slavery and prison to become second-in-command over all of Egypt, and later his father Jacob and brothers settling in Goshen -- the start of Israel\u2019s centuries in Egypt, long before the pharaohs whose statues now stand in this museum ever reigned.',
    'Exodus 1 describes how, generations later, "a new king, to whom Joseph meant nothing," came to power and enslaved Joseph\u2019s descendants, fearing their growing numbers -- the beginning of the hard chapter that Moses, the plagues and the Exodus itself would eventually end.',
    'Scripture never names this later pharaoh, and the colossal royal statues displayed in this very museum, including the New Kingdom pharaohs most often discussed as candidates, represent real, historical rulers -- but which one, if any, actually confronted Moses remains genuinely debated among historians and is not something the text itself settles.',
  ],
  heritage: [
    { basis: 'account', text: 'Genesis 41-47 narrates Joseph\u2019s rise to power in Egypt and his family\u2019s settlement in Goshen, the start of Israel\u2019s long stay in Egypt.' },
    { basis: 'account', text: 'Exodus 1:8-14 describes a new king "who did not know Joseph" enslaving the Israelites, the harsh chapter that set up Moses\u2019s confrontation with Pharaoh and the Exodus.' },
    { basis: 'disputed', text: 'Scripture never names the pharaoh of the Exodus, and historians genuinely disagree on which Egyptian king, if any specific one, is meant; Ramesses II is the most popularly discussed candidate, but this remains a matter of scholarly debate, not something the biblical text or Egyptian records settle with certainty.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The Grand Egyptian Museum, which opened in 2024 near the Giza pyramids, was built specifically to house Egypt\u2019s pharaonic antiquities, including colossal statues of New Kingdom rulers like the one shown in this footage.' },
    { basis: 'disputed', text: 'Egypt\u2019s New Kingdom period (roughly the fifteenth through eleventh centuries BC) produced the pharaohs most often discussed in connection with the biblical Exodus narrative, a real and well-documented era of Egyptian history, though exactly how it connects to specific biblical events remains genuinely debated among historians.' },
  ],
  spiritual: 'This museum holds real statues of real, powerful Egyptian kings -- the kind of overwhelming, god-like royal power Moses stood in front of again and again, with nothing but God\u2019s word behind him, until that power broke and Israel walked free.',
  application: ['Read Exodus 1:8-14 and consider how total Pharaoh\u2019s power over Israel must have felt before Moses ever showed up; where in your own life does a problem feel that total and unmovable?', 'Notice that Scripture lets this pharaoh go unnamed, refusing to give him the dignity of a title it reserves for figures it wants remembered well; what does it mean that real, overwhelming power still answered to God in the end?', 'Consider Joseph\u2019s long road from slavery and prison to the second-highest seat in Egypt (Genesis 41) before any of this ever happened; where is God doing patient, unseen work in your own circumstances right now?', 'Exodus 3:7 says God saw Israel\u2019s misery in Egypt and heard their cry; consider what it means that he notices suffering long before he acts to end it.'],
  topics: ['Egypt', 'Exodus', 'Joseph', 'Moses'], characters: ['Joseph', 'Moses', 'Pharaoh'], miracles: [], events: ['Joseph\u2019s rise to power in Egypt', 'The enslavement of Israel in Egypt'],
  prayerAnchors: ['overwhelming', 'misery'],
  scripture: [
    { reference: 'Genesis 41:37-41', summary: 'Pharaoh sets Joseph over all the land of Egypt, second in authority only to himself.' },
    { reference: 'Exodus 1:8-14', summary: 'A new king, who did not know Joseph, enslaves the Israelites out of fear of their growing numbers.' },
    { reference: 'Exodus 3:7-10', summary: 'God tells Moses he has seen his people\u2019s misery in Egypt and is sending Moses to bring them out.' },
  ],
  prayer: 'Lord, the pharaohs whose statues stand in this museum held the kind of total, overwhelming power that must have made Israel\u2019s slavery in Egypt feel permanent and unmovable. Yet you saw their misery, heard their cry, and sent Moses to stand in front of exactly that kind of power with nothing but your word behind him. When my own circumstances feel that total, remind me that you still see, you still hear, and you still send help. Amen.',
  reflection: 'Where in your own life does a problem feel as total and unmovable as Pharaoh\u2019s power must have felt to Israel in Egypt?', reflectionQuestions: ['Scripture never names the pharaoh of the Exodus, denying him the dignity of a remembered title (Exodus 1:8); what does it mean to you that real, overwhelming power still had to answer to God in the end?', 'Joseph\u2019s rise to power in Egypt (Genesis 41) took years of slavery and imprisonment before it ever happened; where might God be doing patient, unseen work in your own circumstances right now?'],
  interestingFacts: ['The Grand Egyptian Museum, which opened in 2024, is one of the largest archaeological museums in the world, built specifically to house Egypt\u2019s pharaonic antiquities.', 'Scripture never names the pharaoh who enslaved Israel or the one Moses confronted; Ramesses II is the most popularly discussed candidate among historians, though the identification remains genuinely debated.', 'Joseph\u2019s rise from slavery and prison to second-in-command over all of Egypt (Genesis 41) happened centuries before the pharaoh of the Exodus, under an earlier, unrelated period of Egyptian history.'],
};

const meteoraGreece: Pack = {
  ...base, id: 'dev-meteora-greece', name: 'Meteora', country: 'Greece', region: 'Thessaly, central Greece', modernSetting: 'The monasteries of Meteora, built directly atop towering natural rock pillars in central Greece, still home to small active communities of Eastern Orthodox monks and nuns',
  story: [
    'Scripture never names Meteora -- the monasteries themselves were not built until the fourteenth century AD -- but the place carries forward the same ascetic, monastic tradition that spread through the Greek-speaking world in the centuries after the apostles, choosing deliberate separation and hardship as a path toward prayer.',
    'Monks began settling the caves and crevices of these rock pillars as early as the eleventh century, but it was in the fourteenth century, amid regional instability, that communities built full monasteries directly on top of the rock towers themselves, reachable for centuries only by long ladders or nets hauled up by rope.',
    'Of the original twenty-some monasteries built here, six remain active today, still inhabited by small communities of monks and nuns who maintain a tradition of prayer, manuscript-copying and iconography that stretches back over six centuries.',
  ],
  heritage: [
    { basis: 'account', text: '1 Timothy 4:7-8 and Hebrews 12:1\u2019s call to discipline and endurance in the life of faith are frequently invoked by Orthodox monastic tradition, including at Meteora, as scriptural grounding for a life deliberately set apart for prayer, though Scripture itself does not describe monasticism as a system.' },
    { basis: 'tradition', text: 'Orthodox tradition credits monks beginning as early as the eleventh century AD with first settling the caves of Meteora\u2019s rock pillars, later building full monasteries atop the rocks themselves starting in the fourteenth century; the precise earliest dates rest on monastery tradition and later chronicles rather than contemporary first-hand records.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'UNESCO inscribed Meteora as a World Heritage Site in 1988, citing both its exceptional natural rock formations and its outstanding architecture and wall paintings as evidence of the monastic communities\u2019 long history there.' },
    { basis: 'evidence', text: 'For centuries, the only way to reach several of Meteora\u2019s monasteries was by long removable ladders or by nets and baskets hauled up by rope and windlass, a deliberate choice that kept the communities physically separated from the world below; steps and bridges were only cut into the rock in the twentieth century.' },
    { basis: 'disputed', text: 'Of the original twenty-some monasteries built at Meteora, only six remain active today; exact historical counts of how many existed at the tradition\u2019s peak vary somewhat between sources.' },
  ],
  spiritual: 'For centuries, reaching these monasteries meant trusting your whole body to a net or a rope ladder hundreds of feet in the air -- a vivid, physical form of the same trust monastic life asked of these communities every day: that a life given wholly to prayer, cut off from easy comfort, was worth the real difficulty of getting there.',
  application: ['Consider that for centuries the only way into these monasteries was a rope-hauled net or a removable ladder; what would it mean for your own faith to require that much deliberate trust rather than easy access?', 'Read 1 Timothy 4:7-8 on training yourself for godliness; what discipline in your own life, however small, might function like Meteora\u2019s rock pillars -- a chosen separation that makes room for real growth?', 'Reflect on six centuries of continuous prayer, manuscript-copying and worship in one place; what would it look like for your own faith practices to be built for that kind of endurance rather than only short-term momentum?'],
  topics: ['Greece', 'Monasticism', 'Discipline', 'Early church history'], characters: ['Paul', 'Timothy'], miracles: [], events: ['The founding of the Meteora monasteries'],
  prayerAnchors: ['rope', 'set apart'],
  scripture: [
    { reference: '1 Timothy 4:7-8', summary: 'Paul tells Timothy to train himself for godliness, since bodily training has limited value but godliness holds promise for this life and the next.' },
    { reference: 'Hebrews 12:1', summary: 'Believers are called to lay aside every weight and run with endurance the race set before them.' },
    { reference: 'Matthew 6:6', summary: 'Jesus instructs his followers to pray in a private, set-apart place, rather than to be seen by others.' },
  ],
  prayer: 'Lord, for centuries the monks and nuns of Meteora trusted their whole bodies to a rope-hauled net just to reach a life set apart for prayer, choosing real difficulty over easy comfort. I so often choose the comfortable path instead. Give me that same willingness to be set apart for you, even when it costs something real to get there. Amen.',
  reflection: 'What would it mean for your own faith to require that kind of deliberate trust and difficulty, rather than easy, comfortable access?', reflectionQuestions: ['For centuries, reaching Meteora\u2019s monasteries meant trusting a rope-hauled net or a removable ladder hundreds of feet up; what does that say about how much these communities valued being set apart?', '1 Timothy 4:7-8 calls believers to train themselves for godliness; what discipline in your own life functions like Meteora\u2019s rock pillars -- a chosen separation that makes room for real growth?'],
  interestingFacts: ['For centuries, several of Meteora\u2019s monasteries could only be reached by long removable ladders or by nets and baskets hauled up by rope and windlass; steps were cut into the rock only in the twentieth century.', 'Of the original twenty-some monasteries built atop Meteora\u2019s rock pillars, only six remain active today, still inhabited by monks and nuns.', 'UNESCO inscribed Meteora as a World Heritage Site in 1988, citing both its rock formations and its monasteries\u2019 architecture and wall paintings.'],
};

const abunaYemataGuh: Pack = {
  ...base, id: 'dev-abuna-yemata-guh', name: 'Abuna Yemata Guh', country: 'Ethiopia', region: 'Gheralta Mountains, Tigray', modernSetting: 'A monolithic Ethiopian Orthodox Tewahedo church carved into the face of a sheer sandstone cliff in the Gheralta Mountains of Tigray, reachable only by a barefoot climb up an exposed rock face hundreds of feet above the valley floor',
  story: [
    'Scripture never mentions this specific mountain -- it lies in Ethiopia, far outside the Holy Land -- but it stands as real, lasting evidence of how early and how deeply Christianity took root in Ethiopia, among the oldest Christian nations on earth.',
    'Ethiopian tradition holds that the church was founded by Abba Yem\u2019ata, one of the Nine Saints, a group of monks (traditionally dated to the fifth and sixth centuries AD) credited with spreading monasticism and strengthening Christian teaching across the Ethiopian highlands after Aksum\u2019s fourth-century conversion under King Ezana.',
    'The church\u2019s location itself is part of its witness: carved into a cliff face deliberately difficult to reach, it reflects an ascetic tradition that prized hardship and separation from the world as a path toward God -- the same impulse that drove monks into the Egyptian desert in the same centuries.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 8:26-39 records an Ethiopian court official, baptized by Philip on the road from Jerusalem to Gaza, traditionally remembered as Christianity\u2019s first contact with Ethiopia -- centuries before Aksum\u2019s own formal conversion under King Ezana and the later monastic expansion that produced this church.' },
    { basis: 'tradition', text: 'Ethiopian tradition credits Abba Yem\u2019ata, one of the Nine Saints, with founding this church; the Nine Saints are traditionally dated to the fifth and sixth centuries AD, but, like much early Ethiopian monastic history, their individual biographies rest on tradition recorded well after their lifetimes rather than on contemporary documentation.' },
    { basis: 'evidence', text: 'The Nine Saints are credited by Ethiopian tradition and widely accepted by historians as having strengthened Christian monasticism and teaching across the Ethiopian highlands in the centuries after Aksum\u2019s fourth-century conversion under King Ezana (see [[dev-aksum-ethiopia]]), part of the same real, early wave of Ethiopian Christianity.' },
    { basis: 'evidence', text: 'The church\u2019s interior frescoes, depicting Christ, the apostles and other biblical figures, have been dated by art historians to a range spanning roughly the eleventh through fifteenth centuries AD, reflecting many centuries of continuous use and renewal rather than a single building moment.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The church is carved directly into a sandstone cliff face in the Gheralta Mountains, part of a wider regional tradition of rock-hewn churches across Tigray that also produced the famous churches of Lalibela further south.' },
    { basis: 'evidence', text: 'Reaching the church requires an exposed, largely handhold-and-foothold climb up a near-vertical rock face with a sheer drop, traditionally made barefoot and without modern safety equipment; it is often described as one of the most dangerous church approaches in the world.' },
  ],
  spiritual: 'This church was never meant to be convenient to reach, and that was the point: the climb itself was part of the devotion, a physical echo of the same impulse that sent monks into the desert in these same centuries, choosing difficulty and separation from the world as a path toward God.',
  application: ['Consider what it means that generations of worshippers chose a genuinely dangerous climb as part of their devotion rather than removing the difficulty; what in your own faith have you tried to make easier that was never meant to be easy?', 'Read about the Nine Saints and the fourth-through-sixth-century spread of Ethiopian monasticism; notice how much real, early Christian history exists far outside the familiar geography of the Holy Land.', 'Notice how this church\u2019s frescoes were added and renewed across many centuries (11th-15th century AD); consider what it means for a single place of worship to be shaped by that many generations of continuous use.'],
  topics: ['Ethiopia', 'African Christian heritage', 'Monasticism'], characters: ['Abba Yem\u2019ata', 'Philip', 'The Ethiopian official'], miracles: [], events: ['Philip baptizes the Ethiopian official', 'The spread of Ethiopian monasticism under the Nine Saints'],
  prayerAnchors: ['cliff face', 'barefoot'],
  scripture: [
    { reference: 'Acts 8:26-39', summary: 'Philip baptizes an Ethiopian court official on the road to Gaza, traditionally remembered as Christianity\u2019s first contact with Ethiopia.' },
    { reference: 'Matthew 7:13-14', summary: 'Jesus describes the way that leads to life as narrow, with few who find it -- a passage often connected devotionally to this church\u2019s deliberately difficult approach.' },
    { reference: 'Hebrews 11:38', summary: 'Describing people of faith the world was not worthy of, wandering in deserts, mountains, dens and caves -- language that echoes the ascetic monastic tradition that produced this church.' },
  ],
  prayer: 'Lord, generations of worshippers climbed a genuinely dangerous cliff face barefoot, treating the difficulty itself as part of their devotion to you. I so often try to make my own faith more convenient and comfortable instead. Give me the same willingness to let hard things be hard, and to find you there anyway. Amen.',
  reflection: 'What in your own faith have you tried to make easier or more convenient, when the difficulty itself might have been part of the point?', reflectionQuestions: ['What does it mean that this church\u2019s location was chosen deliberately to be hard to reach, rather than in spite of the difficulty?', 'The Nine Saints spread Ethiopian monasticism in the centuries right after Aksum\u2019s conversion (see [[dev-aksum-ethiopia]]); what does it change for you to see this much real, early Christian history outside the familiar geography of the Holy Land?'],
  interestingFacts: ['Reaching the church requires a largely handhold-and-foothold climb up a near-vertical cliff face, traditionally made barefoot, with a sheer drop of hundreds of feet.', 'Ethiopian tradition credits Abba Yem\u2019ata, one of the Nine Saints, with founding the church in the fifth or sixth century AD, in the wave of monasticism that followed Aksum\u2019s conversion under King Ezana.', 'The church\u2019s interior frescoes have been dated by art historians to roughly the eleventh through fifteenth centuries AD, showing many centuries of continuous use and renewal.'],
};

const kedelitGebreMenfesKidus: Pack = {
  ...base, id: 'dev-kedelit-gebre-menfes-kidus', name: 'Kedelit Abune Gebre Menfes Kidus', country: 'Ethiopia', region: 'Wollo, northern Ethiopia', modernSetting: 'An ancient Ethiopian Orthodox Tewahedo cave church built into a natural rock shelter in the Wollo highlands, home to a small community of monks and recently damaged by seasonal floodwater',
  story: [
    'Scripture never names this particular cave church -- it lies in Ethiopia\u2019s Wollo highlands, far outside the Holy Land -- but, like Abuna Yemata Guh further north (see [[dev-abuna-yemata-guh]]), it stands as real, lasting evidence of how early and how deeply Christianity took root in Ethiopia, among the oldest Christian nations on earth.',
    'The church is dedicated to Abune Gebre Menfes Kidus, a revered ascetic saint of the Ethiopian Orthodox Tewahedo Church remembered in tradition for a life of extreme fasting, prayer and withdrawal from the world, spent largely in caves and wilderness rather than settled monasteries.',
    'When seasonal floodwater recently damaged the cave church, footage of the flooded interior circulated widely among Ethiopian Orthodox believers online, a reminder that living, still-used places of ancient worship remain vulnerable to the same natural forces as any other structure, and that communities continue caring for them today.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 8:26-39 records an Ethiopian court official, baptized by Philip on the road from Jerusalem to Gaza, traditionally remembered as Christianity\u2019s first contact with Ethiopia -- centuries before the monastic, cave-dwelling tradition that produced churches like this one.' },
    { basis: 'tradition', text: 'Ethiopian Orthodox tradition remembers Abune Gebre Menfes Kidus as an ascetic saint devoted to severe fasting and prayer in caves and wilderness; as with much early Ethiopian monastic history, his biography rests on tradition recorded well after his lifetime rather than on contemporary documentation.' },
    { basis: 'evidence', text: 'Rock-cut and cave churches across Ethiopia\u2019s northern highlands, including this one, reflect a wider and well-documented regional tradition of monastic withdrawal into caves and cliffs, the same tradition that produced the more famous churches of Lalibela and Abuna Yemata Guh.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The church is built into a natural rock shelter rather than carved entirely from solid rock, a construction style distinct from -- but part of the same regional tradition as -- the fully rock-hewn churches of Lalibela and Tigray.' },
    { basis: 'evidence', text: 'Seasonal flooding recently damaged the cave church\u2019s interior, prompting an online appeal from the surrounding monastic community for support to repair it, a reminder that this is a living place of worship still in active use, not an abandoned ruin.' },
  ],
  spiritual: 'This cave church was built for a life that chose hardship and withdrawal on purpose, and it remains, even now, vulnerable to the same floods and weather as any other building -- a reminder that ancient devotion was never immune to ordinary hardship, only shaped by how it responded to it.',
  application: ['Consider what it means that a place built for extreme withdrawal and asceticism still depends on an ordinary human community to maintain and repair it after a flood; what does that teach you about how even the most hardened-looking devotion still needs support from others?', 'Read about Abune Gebre Menfes Kidus\u2019s tradition of severe fasting and prayer in caves; consider what your own life might look like with even a small fraction of that same deliberate withdrawal from distraction.', 'Notice how this church\u2019s flood damage was shared so that a wider community could respond and help repair it; consider what it looks like, in your own life, to let others see your hardship rather than hiding it.'],
  topics: ['Ethiopia', 'African Christian heritage', 'Monasticism'], characters: ['Abune Gebre Menfes Kidus', 'Philip', 'The Ethiopian official'], miracles: [], events: ['Philip baptizes the Ethiopian official', 'The spread of Ethiopian cave-monasticism'],
  prayerAnchors: ['withdrawal', 'ordinary human community'],
  scripture: [
    { reference: 'Acts 8:26-39', summary: 'Philip baptizes an Ethiopian court official on the road to Gaza, traditionally remembered as Christianity\u2019s first contact with Ethiopia.' },
    { reference: 'Matthew 6:6', summary: 'Jesus tells his followers to pray in a secret place, away from public view -- language often connected devotionally to Ethiopia\u2019s cave-dwelling ascetic tradition.' },
    { reference: 'Hebrews 11:38', summary: 'Describing people of faith the world was not worthy of, wandering in deserts, mountains, dens and caves -- language that echoes the ascetic monastic tradition that produced this church.' },
  ],
  prayer: 'Lord, Abune Gebre Menfes Kidus chose a life of deliberate withdrawal, fasting and prayer in caves, far from comfort or convenience. I so rarely choose that kind of hardship on purpose. And when floodwater damaged even this place built for such devotion, it was an ordinary human community that came to its aid. Teach me both: the willingness to embrace real difficulty in my own devotion, and the humility to let others help carry it when I cannot. Amen.',
  reflection: 'What would it look like, in your own life, to let others see your hardship and help carry it, rather than hiding it the way this flood-damaged cave church was shared openly for repair?', reflectionQuestions: ['What does it mean that a place built for extreme withdrawal and asceticism still depends on an ordinary human community to maintain and repair it?', 'Ethiopian Christianity traces back to Philip and the Ethiopian official in Acts 8, centuries before this cave church was ever built (see [[dev-abuna-yemata-guh]]); what does it change for you to see this much real, early Christian history outside the familiar geography of the Holy Land?'],
  interestingFacts: ['The church is dedicated to Abune Gebre Menfes Kidus, an ascetic saint remembered in Ethiopian Orthodox tradition for a life of severe fasting and prayer spent largely in caves and wilderness.', 'It is built into a natural rock shelter, part of the same wider Ethiopian tradition of cave and rock-hewn monastic churches that also produced Lalibela and Abuna Yemata Guh.', 'Seasonal flooding recently damaged the cave church\u2019s interior, prompting an online appeal from its monastic community for help with repairs.'],
};

const miletusPaul: Pack = {
  ...base, id: 'dev-miletus-ephesian-elders', name: 'Miletus', country: 'Turkey', region: 'Near modern Didim, western Anatolia', modernSetting: 'The excavated ruins of ancient Miletus near modern Didim, Turkey, including a well-preserved Roman-era theater that once seated thousands',
  story: [
    'On his way to Jerusalem near the end of his third missionary journey, Paul sailed past Ephesus deliberately, to avoid the delay of a stop there, but he called the elders of the Ephesian church to meet him instead at Miletus, a port city further down the coast.',
    'Paul\u2019s farewell to them is the only speech in Acts given to a group of church leaders rather than a defense before officials or a crowd, and its tone is personal and direct. He reminded them of his example and ministry among them, and told them plainly that he did not expect to see their faces again.',
    'He warned that after he left, "savage wolves" would come in among the flock, not sparing it, and that even some from among their own number would rise up distorting the truth to draw disciples after themselves. He commended them, finally, to God and to the word of his grace, able to build them up, and the elders wept as they said their goodbyes.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 20:17-27 narrates Paul calling the Ephesian elders to Miletus and reminding them of his example and ministry among them.' },
    { basis: 'account', text: 'Acts 20:28-38 records Paul\u2019s warning of savage wolves to come, his commendation of the elders to God and the word of his grace, and their weeping at the parting.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Excavations at Miletus have uncovered a large, well-preserved Roman-era theater that once seated an estimated 15,000 people, along with Roman baths and other substantial civic structures, confirming the city\u2019s real scale and importance as a major port in Paul\u2019s day.' },
    { basis: 'disputed', text: 'Miletus\u2019s harbor long ago silted up due to sediment from the nearby Meander River, and scholars debate exactly how the ancient coastline and port facilities Paul himself would have used compared to the inland ruins visible at the site today.' },
  ],
  spiritual: 'Paul spent his last time with this group of leaders not on new instruction but on an honest warning about what would come after he was gone -- a harder, more vulnerable kind of farewell than simply offering encouragement alone.',
  application: ['Consider the people you have invested in most deeply; would you have the honesty to give them this kind of warning farewell, the way Paul did for the Ephesian elders, rather than only encouragement?', 'Read Acts 20:28-31 slowly and notice Paul warns about danger from both outside ("savage wolves") and from within their own number; consider which of those two sources of danger you are more alert to watching for in your own life or community.', 'Notice the elders wept and embraced Paul, grieving most that they would not see his face again (20:37-38); consider what it means to grieve a real loss honestly rather than rushing past it.'],
  topics: ['Paul\u2019s missionary journeys', 'Church leadership', 'Farewell'], characters: ['Paul', 'The Ephesian elders'], miracles: [], events: ['Paul\u2019s Farewell to the Ephesian Elders'],
  prayerAnchors: ['savage wolves', 'word of his grace'],
  scripture: [
    { reference: 'Acts 20:17-21', summary: 'Paul calls the Ephesian elders to Miletus and reminds them of his example and ministry among them.' },
    { reference: 'Acts 20:28-31', summary: 'Paul warns the elders that savage wolves will come among the flock after he leaves, not sparing it.' },
    { reference: 'Acts 20:32-38', summary: 'Paul commends the elders to God and the word of his grace; they weep and embrace him at their parting.' },
  ],
  prayer: 'Lord, Paul warned the Ephesian elders that savage wolves would come after he left, and spent his last time with them not on comfortable encouragement but on honest warning. Give me that same honesty with the people I have invested in most deeply, and commend them, as Paul did, to you and to the word of his grace, able to build them up long after I am gone. Amen.',
  reflection: 'Would you have the honesty to give the people you have invested in most deeply this kind of warning farewell, the way Paul did for the Ephesian elders, rather than only encouragement?', reflectionQuestions: ['Paul warns of danger both from outside ("savage wolves") and from within their own number (Acts 20:29-30) -- which of those two sources of danger are you more alert to watching for?', 'What does it mean to grieve a real loss honestly, the way the Ephesian elders wept at Paul\u2019s parting, rather than rushing past it?'],
  interestingFacts: ['The theater at Miletus once seated an estimated 15,000 people, confirmed by archaeological excavation.', 'Miletus\u2019s ancient harbor has long since silted up due to sediment from the nearby Meander River, leaving the ruins inland from the modern coastline.', 'Paul\u2019s speech to the Ephesian elders at Miletus is the only farewell speech in Acts addressed to a group of church leaders rather than a defense before officials.'],
};

const ezraWaterGate: Pack = {
  ...base, id: 'dev-ezra-water-gate', name: 'Jerusalem (Ezra\u2019s Return)', country: 'Israel', region: 'Old City of Jerusalem', modernSetting: 'The Western Wall and Temple Mount area of Jerusalem\u2019s Old City, the general area where the Water Gate -- where Ezra read the Law aloud to the returned exiles -- once stood',
  story: [
    'Decades after the first group of exiles returned under Cyrus\u2019s decree, Ezra, a priest and scribe, led another group of exiles back to Jerusalem. Scripture is specific about why his teaching carried weight: he had set his heart first to study the Law of the Lord, then to practice it himself, and only then to teach it to others.',
    'Once Nehemiah\u2019s wall was complete, the gathered people themselves asked Ezra to bring out the Book of the Law and read it publicly at the Water Gate. Levites moved through the crowd and gave the sense of what was read, so the people actually understood it, not merely hearing the words.',
    'The people wept as they understood what they were hearing, confronted with how far they had drifted -- but Ezra and the leaders told them this was a day for joy, not grief: "the joy of the Lord is your strength." They went on to celebrate the Feast of Booths exactly as prescribed, a celebration not observed this fully since the days of Joshua.',
  ],
  heritage: [
    { basis: 'account', text: 'Ezra 7:1-10 records Ezra\u2019s return to Jerusalem, crediting his effectiveness as a teacher to having set his heart to study, practice, and then teach the Law.' },
    { basis: 'account', text: 'Nehemiah 8:1-18 narrates the public reading of the Law at the Water Gate, the people\u2019s weeping and subsequent joy, and the celebration of the Feast of Booths.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Archaeological and textual study of Jerusalem\u2019s Old City walls and gates confirms a Water Gate existed in this era near the City of David, consistent with Nehemiah\u2019s own detailed description of the rebuilt wall\u2019s gates.' },
    { basis: 'disputed', text: 'Scholars debate the exact modern location of the ancient Water Gate itself, since it has not been pinpointed by excavation; this pack\u2019s footage shows the wider Western Wall and Temple Mount area of the Old City as general geographical context, not an excavated remnant of the gate itself.' },
  ],
  spiritual: 'The text is specific about the order behind Ezra\u2019s effectiveness: study, then practice, then teaching -- his own lived experience of the Law came before his public instruction of it to others, not alongside or after.',
  application: ['Consider something you know a great deal about but have not yet fully practiced yourself; what would it look like to let your own practice catch up before you teach or model it for someone else, the way Ezra did?', 'Read Nehemiah 8:8 and notice the specific emphasis on the people actually understanding what was read, not merely hearing the words recited; consider the difference in your own spiritual life between familiarity with Scripture and real understanding of it.', 'Notice that the people\u2019s natural response to understanding the Law was weeping, yet they were told this was a day for joy; consider how genuine grief over your own shortcomings and genuine joy in God\u2019s grace might coexist in your own life, rather than one replacing the other.'],
  topics: ['Ezra', 'The Law', 'Joy', 'Return from exile'], characters: ['Ezra', 'Nehemiah', 'The Levites'], miracles: [], events: ['Ezra Returns and Teaches the Law', 'The Law Is Read Aloud'],
  prayerAnchors: ['joy of the lord', 'gave the sense'],
  scripture: [
    { reference: 'Ezra 7:1-10', summary: 'Ezra leads another group of exiles back to Jerusalem, having set his heart to study, practice, and teach the Law.' },
    { reference: 'Nehemiah 8:1-8', summary: 'Ezra reads the Law publicly at the Water Gate, and the Levites give the sense so the people understand it.' },
    { reference: 'Nehemiah 8:9-12', summary: 'The people weep at understanding the Law but are told this is a day for joy, for the joy of the Lord is their strength.' },
  ],
  prayer: 'Lord, Ezra set his heart to study your Law, then to practice it, and only then to teach it -- in that order. Help me close the gap between what I know and what I actually live, before I try to teach or model it for someone else. And when your word confronts me honestly, as the Levites gave the sense of it to the returned exiles at the Water Gate, let the joy of the Lord be my strength, not only my grief. Amen.',
  reflection: 'What is something you know a great deal about but have not yet fully practiced yourself, the way Ezra set his heart to study, then practice, before he ever taught?', reflectionQuestions: ['What is the difference, in your own spiritual life, between familiarity with Scripture and the kind of real understanding Nehemiah 8:8 describes?', 'How might genuine grief over your own shortcomings and genuine joy in God\u2019s grace coexist in your own life, rather than one replacing the other?'],
  interestingFacts: ['Nehemiah 8:8 specifically notes the Levites "gave the sense" of the Law as they read it, emphasizing understanding over the ceremonial act of reading alone.', 'The Feast of Booths celebrated after this reading had not been observed this fully since the days of Joshua, according to Nehemiah 8:17.', 'Ezra 7:10 credits Ezra\u2019s effectiveness to a specific order: he set his heart to study the Law, then to practice it, and only then to teach it.'],
};

const damascusSaul: Pack = {
  ...base, id: 'dev-damascus-sauls-conversion', name: 'Damascus', country: 'Syria', region: 'Old City of Damascus', modernSetting: 'The Old City of Damascus, Syria, among the oldest continuously inhabited cities in the world, including the street still called "Straight"',
  story: [
    'Saul set out for Damascus carrying letters authorizing him to arrest followers of Jesus there -- an active, determined persecutor of the early church, not a bystander. On the road, a light from heaven suddenly flashed around him, and he fell to the ground, hearing a voice: "Saul, Saul, why do you persecute me?"',
    'Blinded by the encounter, Saul was led by the hand into Damascus, where he neither ate nor drank for three days. Meanwhile, God spoke to a disciple named Ananias in a vision, instructing him to go to Saul on the street called Straight -- a real, specific Damascus street, still known by that name today.',
    'Ananias, understandably afraid given Saul\u2019s reputation, went anyway, laid hands on him, and Saul\u2019s sight was restored. He was baptized, and almost immediately began proclaiming in the synagogues that Jesus is the Son of God -- the same man who had come to arrest believers, now one of them.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 9:1-19 narrates Saul\u2019s encounter on the road to Damascus, his blindness, and Ananias\u2019s obedience in restoring his sight and baptizing him.' },
    { basis: 'account', text: 'Galatians 1:13-17 is Paul\u2019s own later retelling of this same conversion, in his own words, confirming the event from his own hand.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Damascus is widely regarded as one of the oldest continuously inhabited cities in the world, with archaeological evidence of settlement going back thousands of years before this event, and the street called Straight (Via Recta) remains a real, identifiable street in the Old City today.' },
    { basis: 'disputed', text: 'Scholars debate the exact modern location of Ananias\u2019s house and the specific spot of Saul\u2019s encounter on the road; traditional sites are venerated in Damascus today, but the text itself does not pinpoint an exact location beyond "near Damascus" and "the street called Straight."' },
  ],
  spiritual: 'Ananias had every reason, by reputation alone, to fear Saul -- and said so directly to God in his vision. His obedience came not from having his fear removed, but from trusting God\u2019s specific instruction more than his own fear.',
  application: ['Is there someone you have written off as unreachable, the way Saul\u2019s reputation as a persecutor might have marked him, that God might still be able to dramatically change?', 'Read Acts 9:13-14 and notice Ananias voices his fear to God directly rather than hiding it; consider whether you tend to voice your own fear honestly in prayer before obeying, or try to suppress it first.', 'Consider that Paul later retold this same conversion himself in Galatians 1:13-17, in his own words, decades afterward; what single moment in your own life would you still be retelling, in your own words, years later?'],
  topics: ['Paul\u2019s conversion', 'Ananias', 'Obedience despite fear'], characters: ['Saul (Paul)', 'Ananias', 'Jesus'], miracles: ['Saul\u2019s blindness and restored sight'], events: ['Saul\u2019s Conversion on the Road to Damascus'],
  prayerAnchors: ['why do you persecute me', 'street called straight'],
  scripture: [
    { reference: 'Acts 9:1-9', summary: 'Saul encounters a blinding light on the road to Damascus and hears, "why do you persecute me?"' },
    { reference: 'Acts 9:10-19', summary: 'Ananias, though afraid, obeys God\u2019s instruction to find Saul on the street called Straight and restores his sight.' },
    { reference: 'Galatians 1:13-17', summary: 'Paul retells this same conversion in his own words, years later, in his letter to the Galatians.' },
  ],
  prayer: 'Lord, you met Saul on the road to Damascus and asked him directly, why do you persecute me -- and you sent Ananias to find him on the street called Straight, though Ananias was afraid. Give me Ananias\u2019s honesty in voicing my own fear to you, and his obedience in going anyway, trusting your specific instruction more than my own caution. Amen.',
  reflection: 'Is there someone you have written off as unreachable, the way Saul\u2019s reputation as a persecutor might have marked him, that God might still be able to dramatically change?', reflectionQuestions: ['Do you tend to voice your own fear honestly in prayer before obeying, the way Ananias voiced his fear of Saul directly to God, or do you try to suppress it first?', 'What single moment in your own life would you still be retelling, in your own words, years later, the way Paul retold his Damascus road conversion in Galatians 1?'],
  interestingFacts: ['The street called Straight (Via Recta) is a real, identifiable street in Damascus\u2019s Old City today.', 'Damascus is widely regarded as one of the oldest continuously inhabited cities in the world.', 'Paul\u2019s conversion is recounted three separate times in Acts (chapters 9, 22, and 26), plus again in his own words in Galatians 1 -- more retellings than almost any other event in the book.'],
};

const antiochSyria: Pack = {
  ...base, id: 'dev-antioch-syria-sent-out', name: 'Antioch (Syria)', country: 'Turkey', region: 'Modern Antakya, Hatay Province, southern Turkey', modernSetting: 'Modern Antakya in Turkey\u2019s Hatay Province, built on and around the site of ancient Syrian Antioch, which suffered severe earthquake damage in 2023',
  story: [
    'Antioch in Syria (not to be confused with Pisidian Antioch, visited later on this same journey) was the early church\u2019s major early missionary-sending center, and the place where believers were first called "Christians" (Acts 11:26). It was a large, diverse, cosmopolitan city, and its church reflected that diversity in its own leadership.',
    'While the church at Antioch was worshiping and fasting, the Holy Spirit said, "set apart for me Barnabas and Saul for the work to which I have called them." The church responded with more fasting and prayer, then laid hands on them and sent them off -- a deliberate, prayerful commissioning, not either man simply deciding to go on his own.',
    'From Antioch, Paul and Barnabas began what became the first of Paul\u2019s missionary journeys, traveling first to Cyprus and then on into Asia Minor -- a sending that would eventually reach much of the Roman world.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 11:19-26 narrates the founding of the church at Antioch and the first use of the name "Christians" for its believers.' },
    { basis: 'account', text: 'Acts 13:1-3 narrates the Holy Spirit setting apart Paul and Barnabas at Antioch, and the church\u2019s fasting, prayer, and commissioning before sending them out.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Ancient Antioch was one of the largest cities in the Roman world, and its ruins lie beneath and around modern Antakya, Turkey; the modern city suffered severe damage in the devastating 2023 earthquake that struck the region.' },
    { basis: 'disputed', text: 'Scholars debate exactly why believers at Antioch were first called "Christians" there specifically (Acts 11:26) rather than in Jerusalem or elsewhere; proposals include the city\u2019s unusual ethnic diversity and its distance from the Jerusalem church\u2019s original Jewish context, but the text itself does not explain the reason directly.' },
  ],
  spiritual: 'The decision to send Paul and Barnabas came from the gathered church discerning together during fasting and prayer, not from either man simply deciding to go on his own -- a deliberate, communal commissioning for significant ministry work.',
  application: ['Where in your own life might an important step benefit from shared discernment with others in prayer, the way Antioch\u2019s church discerned together before sending Paul and Barnabas, rather than deciding entirely on your own?', 'Read Acts 13:2-3 and notice the specific pattern: worship and fasting, then the Spirit\u2019s instruction, then more fasting and prayer, then commissioning; consider what a similarly deliberate process might look like before your own next significant step.', 'Consider that believers were first called "Christians" at Antioch, a name initially likely used by outsiders, not chosen by the believers themselves; what does it mean that an identity so central to faith today began as something other people called them?'],
  topics: ['The early church', 'Commissioning', 'Antioch'], characters: ['Barnabas', 'Saul (Paul)', 'The Antioch church'], miracles: [], events: ['Paul and Barnabas Sent Out'],
  prayerAnchors: ['set apart for me', 'fasting and prayer'],
  scripture: [
    { reference: 'Acts 11:19-26', summary: 'The church at Antioch is founded, and its believers are first called "Christians."' },
    { reference: 'Acts 13:1-3', summary: 'The Holy Spirit says, "set apart for me Barnabas and Saul"; the church responds with fasting and prayer before sending them.' },
    { reference: 'Acts 13:4-5', summary: 'Sent out by the Holy Spirit, Paul and Barnabas travel down to Seleucia and sail from there to Cyprus, beginning the first missionary journey.' },
  ],
  prayer: 'Lord, at Antioch your church gathered in worship and fasting and prayer, and you said, set apart for me Barnabas and Saul, for the work I have called them to. Give your church today that same deliberate, communal discernment before significant steps, and give me the humility to seek it with others rather than deciding entirely on my own. Amen.',
  reflection: 'Where in your own life might an important step benefit from shared discernment with others in prayer, the way Antioch\u2019s church discerned together before sending Paul and Barnabas?', reflectionQuestions: ['What might a deliberate process of worship, fasting, instruction, and commissioning, like the one at Antioch (Acts 13:2-3), look like before your own next significant step?', 'What does it mean that believers were first called "Christians" at Antioch, likely a name used initially by outsiders rather than chosen by the believers themselves?'],
  interestingFacts: ['Believers were first called "Christians" at Antioch (Acts 11:26), not in Jerusalem.', 'Ancient Antioch was one of the largest cities in the Roman world; its ruins lie beneath and around modern Antakya, Turkey.', 'Modern Antakya suffered severe damage in the devastating 2023 earthquake that struck the region.'],
};

const puteoliPaul: Pack = {
  ...base, id: 'dev-puteoli-paul-journey-rome', name: 'Puteoli', country: 'Italy', region: 'Bay of Naples, now modern Pozzuoli', modernSetting: 'Modern Pozzuoli on the Bay of Naples, Italy, including its excavated Roman amphitheater and harbor-area ruins',
  story: [
    'After the shipwreck and three months on Malta, Paul\u2019s voyage toward Rome resumed on another ship, finally landing at Puteoli, a major port on the Bay of Naples and one of the busiest harbors in the Roman world -- the last stop before the final leg overland to Rome itself.',
    'At Puteoli, Paul found believers already present and was invited to stay with them for seven days -- a sign the gospel had already reached this far-flung Roman port city independently of Paul\u2019s own journey there.',
    'From Puteoli, Paul continued toward Rome, and believers from the city came out to meet him along the way, as far as the Forum of Appius and Three Taverns. Seeing them, Paul "thanked God and took courage" -- a small, human detail of real encouragement near the end of a long and difficult journey.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 28:13-14 narrates Paul\u2019s arrival at Puteoli and the seven days he spent there with the believers he found already present.' },
    { basis: 'account', text: 'Acts 28:15 records believers from Rome coming out to meet Paul on the road, and his thanking God and taking courage at the sight of them.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Puteoli (modern Pozzuoli) was one of the principal ports of the Roman world in Paul\u2019s day, confirmed by extensive excavated harbor structures, an amphitheater, and other substantial Roman-era remains still visible in the modern town.' },
    { basis: 'disputed', text: 'The text does not say how the Puteoli believers Paul found already there first heard the gospel; scholars can only infer that the gospel had spread through ordinary travel and trade along Roman shipping routes well ahead of Paul\u2019s own arrival, not through any specific recorded mission.' },
  ],
  spiritual: 'Paul, a prisoner near the end of a genuinely difficult and dangerous journey, was visibly encouraged by the simple presence of fellow believers coming out to meet him -- "he thanked God and took courage" at seeing people, not at a change in his circumstances.',
  application: ['Consider the last time you were encouraged simply by other believers showing up for you, the way Paul was at seeing the believers from Rome come out to meet him, rather than by any change in your actual circumstances.', 'Notice that Paul found believers already at Puteoli before he ever arrived there himself (Acts 28:14); consider where the gospel may already be quietly present in a place you assumed needed you to bring it.', 'Read Acts 28:15 slowly and notice the specific phrase "he thanked God and took courage" -- consider one person whose presence in your life you could specifically thank God for today.'],
  topics: ['Paul\u2019s journey to Rome', 'Encouragement', 'Fellowship'], characters: ['Paul', 'Believers at Puteoli and Rome'], miracles: [], events: ['Paul in Rome'],
  prayerAnchors: ['thanked god and took courage', 'seven days'],
  scripture: [
    { reference: 'Acts 28:11-14', summary: 'Paul\u2019s voyage resumes after Malta; he lands at Puteoli and stays seven days with believers already there.' },
    { reference: 'Acts 28:15-16', summary: 'Believers from Rome meet Paul on the road; he thanks God and takes courage, then arrives in Rome.' },
    { reference: 'Acts 28:30-31', summary: 'Paul spends two full years in Rome under guard, proclaiming the kingdom of God and teaching about Jesus Christ with all boldness.' },
  ],
  prayer: 'Lord, Paul stayed seven days with believers he found already at Puteoli, and near the end of his long and difficult journey, he thanked God and took courage simply at the sight of fellow believers who came out to meet him. Let me notice and give thanks for the people you have placed in my own life for exactly that kind of encouragement, and let me be that same encouragement to someone else who is near the end of their own hard stretch. Amen.',
  reflection: 'When were you last encouraged simply by other believers showing up for you, the way Paul was encouraged at seeing believers from Rome come out to meet him, rather than by any change in your circumstances?', reflectionQuestions: ['Where might the gospel already be quietly present in a place you assumed needed you to bring it, the way Paul found believers already at Puteoli before he ever arrived?', 'Who is one person whose presence in your life you could specifically thank God for today, the way Paul thanked God at seeing the believers from Rome?'],
  interestingFacts: ['Puteoli (modern Pozzuoli) was one of the busiest ports in the Roman world, the last stop by sea before Paul\u2019s final overland journey to Rome.', 'Believers from Rome walked out to meet Paul as far as the Forum of Appius and Three Taverns, roughly 30 and 40 miles from the city.', 'Pozzuoli\u2019s excavated Roman amphitheater and harbor-area ruins are still visible in the modern town today.'],
};

const lystraPaul: Pack = {
  ...base, id: 'dev-lystra-paul-stoned', name: 'Lystra', country: 'Turkey', region: 'Konya Province, central Turkey (traditionally identified with the site now called Kilistra)', modernSetting: 'The rural ruins near Hatunsaray, Konya Province, Turkey, traditionally associated with ancient Lystra, including the nearby cave-dwelling site now called Kilistra',
  story: [
    'At Lystra, Paul healed a man lame from birth, who had never walked -- and the crowd, awestruck, began shouting that Paul and Barnabas were gods come down in human form, trying to offer sacrifices to them. Paul and Barnabas tore their clothes in horror, insisting they were only men bringing good news, not objects of worship.',
    'The same crowd\u2019s mood then turned violently, stirred up by opponents who had followed from Antioch and Iconium: they stoned Paul, dragged him out of the city, and left him for dead. Remarkably, Paul got up and went back into the city, then left the next day for Derbe.',
    'Lystra was also home to a young disciple named Timothy, whose sincere faith -- inherited from his grandmother Lois and mother Eunice -- Paul would later recall by name, and whom Paul took along as a companion on his next journey.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 14:8-18 narrates the healing of the lame man at Lystra and the crowd\u2019s attempt to worship Paul and Barnabas as gods.' },
    { basis: 'account', text: 'Acts 14:19-20 records Paul being stoned and left for dead at Lystra, then getting up and returning to the city.' },
    { basis: 'account', text: '2 Timothy 1:5 and Acts 16:1-3 identify Lystra as Timothy\u2019s home, and 2 Timothy 3:10-11 has Paul recalling his own persecutions there by name.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Ancient Lystra\u2019s exact mound site near modern Hatunsaray has seen only limited, relatively recent excavation; the nearby rock-cut dwellings at Kilistra are a related but historically distinct Byzantine-era site, often visited and filmed together with the Lystra tradition because of their proximity.' },
    { basis: 'disputed', text: 'Scholars debate how much of the crowd\u2019s specific religious reaction (identifying Paul as Hermes and Barnabas as Zeus, per Acts 14:12) reflects a genuine local cult tradition at Lystra itself versus a general pattern Luke records across the region; the text itself does not explain the reaction\u2019s precise local origin.' },
  ],
  spiritual: 'Paul and Barnabas had every reason to accept a crowd\u2019s eager worship, yet immediately tore their clothes and refused it, redirecting all credit to God -- a sharp contrast with how quickly the same crowd turned to violence once persuaded otherwise by others.',
  application: ['Where might you be tempted to quietly accept credit or admiration that actually belongs to God, the way Paul and Barnabas immediately refused it at Lystra?', 'Read Acts 14:19-20 and notice Paul returns to the very city that just stoned him, rather than avoiding it entirely; where might God be asking you to return to a place or relationship that has genuinely hurt you?', 'Consider that Timothy\u2019s faith at Lystra came to him through his grandmother and mother (2 Timothy 1:5) before Paul ever arrived; who passed faith on to you long before any single dramatic moment did?'],
  topics: ['Paul and Barnabas', 'Timothy', 'Suffering for the gospel'], characters: ['Paul', 'Barnabas', 'Timothy', 'The lame man'], miracles: ['Healing of the man lame from birth'], events: ['Paul Is Stoned at Lystra'],
  prayerAnchors: ['tore their clothes', 'got up and went back'],
  scripture: [
    { reference: 'Acts 14:8-18', summary: 'Paul heals a man lame from birth; the crowd tries to worship Paul and Barnabas as gods, and they refuse, tearing their clothes.' },
    { reference: 'Acts 14:19-20', summary: 'Paul is stoned and left for dead, then gets up and returns to the city.' },
    { reference: '2 Timothy 1:5', summary: 'Paul recalls the sincere faith that first lived in Timothy\u2019s grandmother Lois and mother Eunice.' },
  ],
  prayer: 'Lord, when the crowd at Lystra tried to worship Paul and Barnabas as gods, they tore their clothes and refused it immediately, insisting all credit belonged to you. Keep me that quick to redirect any praise or credit toward you rather than quietly keeping it for myself. And like Paul, who got up and went back into the very city that had just stoned him, give me the strength to return to hard places rather than only run from them. Amen.',
  reflection: 'Where might you be tempted to quietly accept credit or admiration that actually belongs to God, the way Paul and Barnabas immediately refused it at Lystra?', reflectionQuestions: ['Where might God be asking you to return to a place or relationship that has genuinely hurt you, the way Paul returned to Lystra after being stoned there?', 'Who passed faith on to you long before any single dramatic moment did, the way Timothy\u2019s faith came through his grandmother Lois and mother Eunice?'],
  interestingFacts: ['The crowd at Lystra identified Barnabas as Zeus and Paul as Hermes (Acts 14:12), likely because Paul was the main speaker.', 'Timothy, from Lystra, became one of Paul\u2019s closest companions and the recipient of two of his New Testament letters.', 'The nearby rock-cut dwellings at Kilistra, often filmed together with the Lystra tradition, are themselves a historically distinct, later Byzantine-era site.'],
};

const troasPaul: Pack = {
  ...base, id: 'dev-troas-eutychus-macedonian-call', name: 'Troas', country: 'Turkey', region: 'Dalyan, Çanakkale Province, northwestern Turkey', modernSetting: 'The archaeological ruins of Alexandria Troas near Dalyan, Çanakkale Province, Turkey, a short drive from the site of ancient Troy',
  story: [
    'At Troas, a major port city near the site of ancient Troy, Paul had a vision in the night of a man from Macedonia pleading, "Come over to Macedonia and help us." Concluding God was calling them there, Paul and his companions set sail at once -- the gospel\u2019s first recorded crossing from Asia into Europe.',
    'On a later visit to Troas, Paul kept the believers there talking long into the night, since he was leaving the next day. A young man named Eutychus, sitting in a third-story window, sank into a deep sleep and fell out, and was picked up dead.',
    'Paul went down, threw himself on the young man, and declared, "Do not be alarmed, for his life is in him." He then went back upstairs, continued talking until daylight, and the people took Eutychus home alive, greatly comforted.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 16:8-10 narrates Paul\u2019s vision at Troas of a man from Macedonia and the decision to cross into Europe.' },
    { basis: 'account', text: 'Acts 20:6-12 narrates Paul\u2019s later visit to Troas, Eutychus\u2019s fall, and his being raised.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Alexandria Troas was one of the largest and wealthiest cities in the Roman world in Paul\u2019s day, confirmed by extensive excavated remains (an aqueduct, a bath complex, a theater and city walls) across a roughly 400-hectare site, still being excavated today.' },
    { basis: 'disputed', text: 'The text does not identify the specific building where the believers gathered on the third floor; its exact location within ancient Troas is not knowable from the account itself, since the city\u2019s residential quarters have not been excavated to that level of detail.' },
  ],
  spiritual: 'Paul\u2019s vision at Troas redirected an entire missionary strategy overnight -- the gospel\u2019s crossing into Europe traces back to a single night\u2019s vision and a decision made "at once" (Acts 16:10), not a long-planned campaign.',
  application: ['Consider how quickly Paul and his companions acted on the Macedonian vision -- "at once" (Acts 16:10); where might you be delaying a clear prompting rather than responding right away?', 'Read Acts 20:9-12 and notice the believers\u2019 willingness to keep listening long into the night, even after a genuine tragedy interrupted the gathering; what does unhurried, undistracted attention to teaching look like in your own life?', 'Paul\u2019s declaration "his life is in him" (Acts 20:10) came before any visible change; where might you need to speak or act in hope before the outcome is yet visible?'],
  topics: ['The Macedonian call', 'Eutychus', 'Paul\u2019s missionary journeys'], characters: ['Paul', 'Eutychus', 'The believers at Troas'], miracles: ['Eutychus raised from the dead'], events: ['Eutychus Raised From the Dead'],
  prayerAnchors: ['come over to macedonia', 'his life is in him'],
  scripture: [
    { reference: 'Acts 16:6-10', summary: 'Paul sees a vision of a man from Macedonia pleading for help, and the group sets sail for Europe at once.' },
    { reference: 'Acts 20:7-12', summary: 'Eutychus falls from a third-story window during Paul\u2019s long teaching and is raised after Paul declares his life is in him.' },
    { reference: '2 Corinthians 2:12-13', summary: 'Paul later recalls that a door was opened for him at Troas, though he went on to Macedonia still anxious not to find Titus there.' },
  ],
  prayer: 'Lord, at Troas you redirected Paul\u2019s entire mission overnight with a single vision -- come over to Macedonia and help us -- and he acted on it at once, not after long delay. Give me that same readiness to respond quickly to what you make clear, rather than putting it off. And when Eutychus fell, Paul declared his life is in him before anything visible had changed; give me that same hope to speak over a situation that looks finished, trusting you before the outcome is yet seen. Amen.',
  reflection: 'Where might you be delaying a clear prompting from God rather than responding right away, the way Paul and his companions acted on the Macedonian vision at once?', reflectionQuestions: ['What does unhurried, undistracted attention to teaching or Scripture look like in your own life, the way the believers at Troas kept listening long into the night?', 'Where might you need to speak or act in hope before the outcome is yet visible, the way Paul declared Eutychus\u2019s life was in him before anything had visibly changed?'],
  interestingFacts: ['The vision at Troas marks the gospel\u2019s first recorded crossing from Asia into Europe.', 'Alexandria Troas was one of the largest Roman cities in Asia Minor, with an excavated site spanning roughly 400 hectares, much of it still overgrown and unexcavated.', 'Eutychus\u2019s name means "fortunate" in Greek -- a detail often noted given how the story ends.'],
};

const lyddaAeneas: Pack = {
  ...base, id: 'dev-lydda-peter-heals-aeneas', name: 'Lydda', country: 'Israel', region: 'Central Israel, on the coastal plain southeast of Tel Aviv', modernSetting: 'Modern Lod, Israel, including the Greek Orthodox Church of Saint George, traditionally venerated as the burial place of the martyr Saint George',
  story: [
    'While traveling among the believers, Peter came down to visit the saints living at Lydda, an ancient town on the coastal plain. There he found a man named Aeneas, bedridden and paralyzed for eight years.',
    'Peter said to him plainly, "Aeneas, Jesus Christ heals you; get up and make your bed" -- and Aeneas got up immediately. The healing was not framed as Peter\u2019s own power, but as Jesus Christ himself acting through him.',
    'News of the healing spread, and all the residents of Lydda and the nearby plain of Sharon who saw Aeneas turned to the Lord as a result -- a single, quiet healing in a town most of its own era barely recorded, becoming the catalyst for a much wider turning toward faith.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 9:32-35 narrates Peter\u2019s visit to Lydda, the healing of Aeneas, and the resulting turn toward faith among the town\u2019s residents.' },
    { basis: 'tradition', text: 'Lydda (modern Lod) is also venerated in Christian tradition as the birthplace and burial place of the martyr Saint George, whose tomb is shown today beneath the Greek Orthodox Church of Saint George in Lod -- a separate tradition from the Acts 9 account, not part of the biblical text itself.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Lydda sat on a major crossroads of ancient trade routes on the coastal plain, and the site has been continuously inhabited under various names (Lod, Lydda, Diospolis) for roughly 3,500 years.' },
    { basis: 'disputed', text: 'The exact historical basis for Lydda\u2019s association with Saint George\u2019s martyrdom is debated by historians, since contemporary first-century documentation of his life is extremely limited; this pack treats it explicitly as venerated church tradition, not a claim the biblical text itself makes.' },
  ],
  spiritual: 'Peter is careful to credit the healing directly to Jesus Christ, not to himself -- "Jesus Christ heals you" -- even as he is the one physically present and speaking; the miracle\u2019s wider impact on the town follows directly from that attribution, not from Peter\u2019s own reputation.',
  application: ['Peter named Jesus, not himself, as the one healing Aeneas; where in your own life might you be tempted to let credit for something good quietly attach to you rather than to God?', 'Read Acts 9:35 and notice how one specific, localized healing became the reason "all" who saw it turned to the Lord; where might God be using something small and specific in your own life to reach people well beyond it?', 'Aeneas had been bedridden for eight years before Peter ever arrived; is there a long-standing, seemingly unresolved situation in your own life you have stopped actively bringing to God?'],
  topics: ['Peter\u2019s ministry', 'Healing', 'The early church'], characters: ['Peter', 'Aeneas'], miracles: ['Healing of Aeneas'], events: ['Peter Heals Aeneas at Lydda'],
  prayerAnchors: ['jesus christ heals you', 'get up and make your bed'],
  scripture: [
    { reference: 'Acts 9:32-35', summary: 'Peter heals the paralyzed Aeneas at Lydda, declaring that Jesus Christ heals him, and the town turns to the Lord.' },
    { reference: 'Acts 9:36-43', summary: 'Immediately after Lydda, Peter is called to nearby Joppa, where he raises Tabitha (Dorcas) from death.' },
    { reference: 'Acts 9:31', summary: 'Luke notes that the church throughout the region was at peace and growing, the setting just before Peter\u2019s visit to Lydda.' },
  ],
  prayer: 'Lord, at Lydda, Peter said to Aeneas, Jesus Christ heals you; get up and make your bed -- naming you, not himself, as the one healing him -- and a whole town turned toward you because of it. Keep me quick to point to you rather than to myself whenever something good happens through me. And for whatever in my own life has been bedridden for years, like Aeneas, waiting for someone to simply say get up -- let me bring it to you honestly again today. Amen.',
  reflection: 'Where in your own life might you be tempted to let credit for something good quietly attach to you rather than to God, the way Peter made sure to name Jesus Christ, not himself, as the one healing Aeneas?', reflectionQuestions: ['Where might God be using something small and specific in your own life to reach people well beyond it, the way one healing at Lydda turned a whole town toward the Lord?', 'Is there a long-standing, seemingly unresolved situation in your own life, like Aeneas\u2019s eight years of paralysis, that you have stopped actively bringing to God?'],
  interestingFacts: ['Lydda is one of the oldest continuously inhabited sites in the region, with roughly 3,500 years of recorded settlement under various names.', 'Peter\u2019s healing of Aeneas at Lydda directly precedes, in the same chapter, his raising of Tabitha at nearby Joppa (Acts 9:36-43).', 'The modern Church of Saint George in Lod stands on a site venerated since the Byzantine era as the martyr\u2019s burial place, a separate tradition from the Acts 9 account.'],
};

const syracuseVoyage: Pack = {
  ...base, id: 'dev-syracuse-paul-voyage-rome', name: 'Syracuse', country: 'Italy', region: 'Sicily, at the harbor of modern Siracusa', modernSetting: 'Modern Siracusa, Sicily, including the ancient ruins and coastline around Ortigia island',
  story: [
    'After three months wintering on Malta following the shipwreck, Paul and his companions set sail again toward Rome on an Alexandrian ship that had also wintered there, bearing the figurehead of the twin gods Castor and Pollux.',
    'Their first stop was Syracuse, a major Greek-founded harbor city on the eastern coast of Sicily, where they put in and stayed for three days -- a brief, unremarkable-sounding pause, yet still part of the long, carefully recorded itinerary of Paul\u2019s final journey to stand trial in Rome.',
    'Luke records this leg of the voyage with the same careful, eyewitness detail he gives the shipwreck itself -- specific ports, specific numbers of days -- a style of writing (sometimes called the "we" passages) that many scholars take as evidence Luke himself traveled with Paul on this journey.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 28:11-12 records the ship\u2019s departure from Malta after three months and its three-day stop at Syracuse.' },
    { basis: 'account', text: 'Acts 28:1-10 narrates the shipwreck, viper bite, and three-month stay on Malta that immediately precedes this leg of the voyage.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Syracuse was one of the most powerful and important Greek cities in the ancient Mediterranean, founded centuries before Paul\u2019s voyage; its harbor and the ruins on Ortigia island are extensively excavated and documented today.' },
    { basis: 'disputed', text: 'The text gives no reason for the three-day stop at Syracuse specifically; scholars generally assume ordinary resupply or weather-related delay common to ancient grain-ship voyages, not any stated purpose in the account itself.' },
  ],
  spiritual: 'Luke\u2019s plain, detailed record of an unremarkable three-day stop is itself a reminder that most of any long journey, even one as consequential as Paul\u2019s journey to Rome, is made of ordinary, undramatic legs -- not every day of faithfulness is a dramatic one.',
  application: ['Paul\u2019s voyage to Rome included long, quiet, undramatic legs like this three-day stop at Syracuse; where in your own life might faithfulness look like simply continuing a journey rather than a dramatic moment?', 'Luke\u2019s careful, specific record-keeping (Acts 28:11-12) suggests he valued ordinary detail, not only dramatic events; consider keeping your own honest record of an ordinary season rather than waiting only to record the dramatic ones.'],
  topics: ['Paul\u2019s journey to Rome', 'Perseverance'], characters: ['Paul', 'Luke'], miracles: [], events: ['Paul in Rome'],
  prayerAnchors: ['three days', 'wintering'],
  scripture: [
    { reference: 'Acts 28:11-12', summary: 'Paul\u2019s voyage resumes after three months on Malta; the ship puts in at Syracuse for three days.' },
    { reference: 'Acts 28:1-6', summary: 'The preceding shipwreck on Malta, and Paul\u2019s survival of a viper bite, that led to the three-month wait before this leg of the voyage.' },
    { reference: 'Acts 27:1', summary: 'The voyage to Rome begins under the centurion Julius, the broader journey of which Syracuse is one late leg.' },
  ],
  prayer: 'Lord, after three months of wintering and waiting, Paul\u2019s voyage to Rome continued through Syracuse, where they stayed three days -- just a quiet pause on a long journey toward something far larger. Help me trust you in the undramatic, waiting stretches of my own life, not only in the moments that feel consequential. Keep me faithful in the ordinary legs of the journey, the way Luke faithfully recorded even this brief stop. Amen.',
  reflection: 'Where in your own life might faithfulness look like simply continuing a journey rather than a single dramatic moment, the way Paul\u2019s three quiet days at Syracuse were still part of his larger journey to Rome?', reflectionQuestions: ['What does it look like to value and record an ordinary season of your life honestly, the way Luke carefully recorded even this unremarkable three-day stop?', 'Paul had already survived a shipwreck and a viper bite before this quiet stop at Syracuse; how do you tend to treat the calm stretches that follow a genuinely hard season?'],
  interestingFacts: ['Syracuse was founded by Greek colonists roughly 2,700 years before Paul\u2019s voyage and was once one of the largest cities in the ancient world.', 'The Alexandrian grain ship Paul sailed on bore the figurehead of Castor and Pollux, twin gods considered protectors of sailors in Greco-Roman religion.', 'Luke\u2019s detailed, first-person-plural ("we") style in this section of Acts is widely taken by scholars as evidence he personally traveled with Paul on this voyage.'],
};

const rhegiumVoyage: Pack = {
  ...base, id: 'dev-rhegium-paul-voyage-rome', name: 'Rhegium', country: 'Italy', region: 'Calabria, at the Strait of Messina, modern Reggio Calabria', modernSetting: 'Modern Reggio Calabria, Italy, on the Strait of Messina facing Sicily',
  story: [
    'From Syracuse, Paul\u2019s ship made a circuit and arrived at Rhegium, a port city at the narrow Strait of Messina separating the Italian mainland from Sicily -- the kind of tricky, current-driven passage ancient sailors navigated carefully, often waiting for favorable wind.',
    'After one day at Rhegium, a south wind sprang up -- exactly the wind needed to carry the ship north along the Italian coast -- and on the following day they arrived at Puteoli, the last port before the final overland leg to Rome.',
    'The brief, practical detail of waiting for the right wind is a small but real picture of a journey governed by real weather and real geography, not glossed over or rushed past even this close to the account\u2019s dramatic conclusion in Rome.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 28:13 records the ship\u2019s arrival at Rhegium, the one-day wait, and the south wind that carried them on to Puteoli.' },
    { basis: 'account', text: 'Acts 28:12 records the preceding stop at Syracuse, the leg of the voyage immediately before Rhegium.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The Strait of Messina, where Rhegium sits, is a genuinely difficult stretch of water for ancient sailing ships due to strong currents, and ancient sailors are well documented waiting at Rhegium for a favorable wind before attempting the crossing north.' },
    { basis: 'disputed', text: 'It is debated among scholars exactly what "made a circuit" (Acts 28:13) describes about the route from Syracuse to Rhegium; some propose it reflects navigating around the strait\u2019s currents rather than sailing straight across, though the precise route is not stated in the text itself.' },
  ],
  spiritual: 'The ship\u2019s one-day wait at Rhegium for the right wind is a small, practical reminder that even a journey under God\u2019s clear providence still moved through ordinary, patient waiting on real conditions, not instant transport.',
  application: ['The ship waited one day at Rhegium for the south wind before the final leg to Puteoli; where in your own life are you waiting for the right conditions rather than forcing a situation before its time?', 'Consider that Rhegium was the next-to-last stop before Rome -- the destination was near, yet the text still records this one ordinary day of waiting; notice the waiting seasons that come even near the end of a long pursuit.'],
  topics: ['Paul\u2019s journey to Rome', 'Waiting on God', 'Providence'], characters: ['Paul', 'Luke'], miracles: [], events: ['Paul in Rome'],
  prayerAnchors: ['south wind', 'one day'],
  scripture: [
    { reference: 'Acts 28:13', summary: 'The ship arrives at Rhegium, waits one day, and a south wind carries them on to Puteoli.' },
    { reference: 'Acts 28:14-16', summary: 'From Puteoli, Paul finally reaches Rome itself, the destination of this long voyage.' },
    { reference: 'Acts 27:9-10', summary: 'Earlier in the same voyage, Paul warned that sailing on was dangerous given the season -- a reminder the journey as a whole was genuinely governed by real wind and weather throughout.' },
  ],
  prayer: 'Lord, at Rhegium, Paul\u2019s ship waited just one day until a south wind sprang up to carry it on toward Rome. Teach me that same patience -- to wait for your timing even when the destination feels close, rather than forcing my own way forward. Thank you for the ordinary winds and small providences that carry me toward what you have planned, even when I cannot yet see the whole journey. Amen.',
  reflection: 'Where in your own life are you waiting for the right conditions rather than forcing a situation before its time, the way the ship waited one day at Rhegium for the south wind?', reflectionQuestions: ['Rhegium was the next-to-last stop before Rome, yet the text still records an ordinary day of waiting there; where might you need to notice and accept a waiting season even near the end of a long pursuit?', 'The south wind that carried the ship on was an ordinary, explainable weather pattern, yet Luke records it as part of a journey under God\u2019s providence; where might you be overlooking God\u2019s hand in something that has a perfectly ordinary explanation?'],
  interestingFacts: ['The Strait of Messina at Rhegium is narrow enough that ancient sailors could see Sicily\u2019s coast clearly from the Italian mainland, yet its currents made the crossing genuinely hazardous without the right wind.', 'Rhegium (modern Reggio Calabria) still sits directly on this strait today, facing Sicily across the water.', 'From Rhegium, the ship reached Puteoli in just two days with the south wind -- the final sea leg before Paul\u2019s overland journey into Rome itself.'],
};

const salamisCyprus: Pack = {
  ...base, id: 'dev-salamis-cyprus-first-journey', name: 'Salamis', country: 'Cyprus', region: 'Eastern coast of Cyprus, near modern Famagusta', modernSetting: 'The archaeological site of ancient Salamis near Famagusta, North Cyprus, including its Roman-era theater and gymnasium ruins',
  story: [
    'Sent out from Antioch by the Holy Spirit, Paul (still called Saul at this point) and Barnabas, with John Mark assisting them, sailed to Cyprus -- Barnabas\u2019s home island -- and landed first at Salamis, a major port city on its eastern coast.',
    'At Salamis, they proclaimed the word of God in the Jewish synagogues -- the first recorded stop of what became Paul\u2019s first missionary journey, beginning, as so many of his journeys did, in the synagogue before moving outward.',
    'From Salamis they went on through the whole island to Paphos on the western coast, where the dramatic encounter with the sorcerer Elymas and the Roman proconsul Sergius Paulus took place -- but Salamis was the quiet, unremarked first landing where the journey actually began.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 13:4-5 records Paul and Barnabas sailing to Cyprus and proclaiming the word of God in the synagogues at Salamis.' },
    { basis: 'account', text: 'Acts 13:13 notes John Mark\u2019s role on this journey, later departing at Perga (the next leg after Cyprus).' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Salamis was the largest city on ancient Cyprus and a major commercial port; its excavated ruins, including a large Roman-era gymnasium and theater, are extensively documented today.' },
    { basis: 'disputed', text: 'It is debated among scholars exactly how long Paul and Barnabas stayed at Salamis before moving on, since Acts 13:4-5 gives no specific duration, only that they "proclaimed the word of God" there before continuing through the island.' },
  ],
  spiritual: 'Luke records the specific, intentional strategy of beginning in the synagogues at each new place -- Salamis included -- a consistent pattern across Paul\u2019s journeys of going first to those who already had the Scriptures before turning to the wider Gentile world.',
  application: ['Paul and Barnabas began their first missionary journey quietly, in ordinary synagogue preaching at Salamis, not with the dramatic confrontation that came later at Paphos; where might God be asking you to begin something significant in an ordinary, unremarked way?', 'Consider that Barnabas was returning to his own home island (Cyprus) to share the gospel there; is there a place with personal significance to you where you have not yet considered sharing your own faith?'],
  topics: ['Paul\u2019s first missionary journey', 'Barnabas', 'Evangelism'], characters: ['Paul', 'Barnabas', 'John Mark'], miracles: [], events: ['Paul and Barnabas Sent Out'],
  prayerAnchors: ['proclaimed the word of god', 'synagogues'],
  scripture: [
    { reference: 'Acts 13:1-3', summary: 'The church at Antioch, led by the Holy Spirit, sets apart Barnabas and Saul and sends them out.' },
    { reference: 'Acts 13:4-5', summary: 'Paul and Barnabas sail to Cyprus and proclaim the word of God in the synagogues at Salamis.' },
    { reference: 'Acts 13:6-12', summary: 'They continue through the island to Paphos, where Sergius Paulus believes after the confrontation with the sorcerer Elymas.' },
  ],
  prayer: 'Lord, at Salamis, Paul and Barnabas proclaimed the word of God in the synagogues -- the quiet, ordinary first step of a journey that would go on to change the world. Teach me that same faithfulness in small, unremarkable beginnings, not only in the dramatic moments further down the road. Send me, like Barnabas returning to his own home island, to the places that are personally mine to reach. Amen.',
  reflection: 'Where might God be asking you to begin something significant in an ordinary, unremarked way, the way Paul and Barnabas began their first missionary journey quietly in the synagogues at Salamis?', reflectionQuestions: ['Is there a place with personal significance to you, the way Cyprus was Barnabas\u2019s own home island, where you have not yet considered sharing your own faith?', 'Paul and Barnabas went first to the synagogues at Salamis before moving to the wider population; who are the people already closest to the truth in your own life that you might need to speak to first?'],
  interestingFacts: ['Salamis was the largest and most important city on ancient Cyprus before Paphos became the Roman administrative capital of the island.', 'Barnabas was a native of Cyprus (Acts 4:36), making Salamis and Paphos a homecoming of sorts for him on this journey.', 'The excavated ruins at Salamis include a large Roman-era gymnasium and theater, among the most visited ancient sites in North Cyprus today.'],
};

const pergaPaul: Pack = {
  ...base, id: 'dev-perga-paul-first-journey', name: 'Perga', country: 'Turkey', region: 'Pamphylia, near modern Antalya', modernSetting: 'The archaeological site of ancient Perge near Aksu, Antalya Province, Turkey, including its well-preserved Roman theater, stadium, and colonnaded street',
  story: [
    'From Paphos on Cyprus, Paul and his companions sailed to Perga in Pamphylia, on the southern coast of modern Turkey -- the first mainland stop of Paul\u2019s first missionary journey, and the point where the group\u2019s makeup changed.',
    'It was at Perga that John Mark left them and returned to Jerusalem, a departure Paul apparently regarded seriously enough that it later caused a sharp disagreement between Paul and Barnabas before their second journey (Acts 15:37-39).',
    'From Perga, Paul and Barnabas continued on to Pisidian Antioch, but Luke also records, almost in passing at the end of the journey (Acts 14:25), that Paul preached the word at Perga itself on the return trip before sailing home from nearby Attalia.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 13:13 records the group\u2019s arrival at Perga from Paphos and John Mark\u2019s departure back to Jerusalem.' },
    { basis: 'account', text: 'Acts 14:25 records Paul preaching the word at Perga on the return leg of the same journey, before sailing from Attalia.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Perge was a major city of ancient Pamphylia, and its excavated ruins -- including a well-preserved Roman theater, stadium, and colonnaded street -- are among the most extensive classical sites in Turkey today.' },
    { basis: 'disputed', text: 'Scholars continue to debate John Mark\u2019s exact reason for leaving the group at Perga, since Acts 13:13 states only that he left, not why; proposals range from homesickness to disagreement over the mission\u2019s direction, but the text itself does not say.' },
  ],
  spiritual: 'Perga marks a real human disappointment inside an otherwise world-changing mission -- John Mark\u2019s departure mattered enough to Paul that it later caused real conflict with Barnabas, yet Mark himself was eventually restored to usefulness in ministry (2 Timothy 4:11).',
  application: ['John Mark\u2019s departure at Perga caused real, lasting tension between Paul and Barnabas (Acts 15:37-39), yet Mark was later restored to full usefulness (2 Timothy 4:11); where in your own life might someone who disappointed you once deserve a second look rather than a permanent verdict?', 'Consider that Luke records Paul still preaching at Perga on the return leg of the journey (Acts 14:25), after the disappointment of Mark\u2019s departure earlier in the same city; where might you need to return to a place of past disappointment rather than avoid it?'],
  topics: ['Paul\u2019s first missionary journey', 'John Mark', 'Reconciliation'], characters: ['Paul', 'Barnabas', 'John Mark'], miracles: [], events: ['Paul and Barnabas Sent Out'],
  prayerAnchors: ['preached the word', 'left them'],
  scripture: [
    { reference: 'Acts 13:13', summary: 'The group arrives at Perga from Paphos, and John Mark leaves them to return to Jerusalem.' },
    { reference: 'Acts 14:24-26', summary: 'On the return leg, Paul preached the word at Perga, then sailed from Attalia back to Antioch.' },
    { reference: '2 Timothy 4:11', summary: 'Years later, Paul calls for Mark specifically, saying he is useful to him for ministry -- a restoration after the earlier departure at Perga.' },
  ],
  prayer: 'Lord, at Perga, John Mark left them, and that departure caused real pain and conflict later between two faithful servants of yours -- yet Paul himself still returned to Perga and preached the word there later in the same journey. Teach me to hold both the real disappointment of being let down and the real hope of restoration, trusting that you are not finished with anyone, including me, after a single failure. Amen.',
  reflection: 'Where in your own life might someone who disappointed you once deserve a second look rather than a permanent verdict, the way John Mark -- who left Paul at Perga -- was later called useful for ministry by that same Paul?', reflectionQuestions: ['Where might you need to return to a place of past disappointment rather than avoid it, the way Paul still preached at Perga on the return leg of the same journey where Mark had left him?', 'Years after the conflict his departure caused, Paul calls Mark useful to him for ministry (2 Timothy 4:11); who is someone you once wrote off that you might need to reconsider today?'],
  interestingFacts: ['Perge\u2019s excavated Roman theater, stadium, and colonnaded street are among the best-preserved classical ruins in Turkey.', 'John Mark, whose departure at Perga caused lasting tension, is traditionally credited as the author of the Gospel of Mark.', 'Luke records Paul preaching at Perga twice: once only implicitly, by the group\u2019s arrival there (Acts 13:13), and explicitly on the return leg of the same journey (Acts 14:25).'],
};

const mountEbal: Pack = {
  ...base, id: 'dev-mount-ebal-joshua-altar', name: 'Mount Ebal', country: 'West Bank', region: 'Overlooking Nablus (ancient Shechem), facing Mount Gerizim', modernSetting: 'Mount Ebal, overlooking the city of Nablus in the West Bank, facing Mount Gerizim across the valley of ancient Shechem',
  story: [
    'Mount Ebal, facing Gerizim across the valley of ancient Shechem, was designated the mountain of curses -- the place where six tribes of Israel stood to pronounce the consequences of disobedience to the Law, while six stood on Gerizim for blessing (Deuteronomy 27:11-13).',
    'But Ebal was not only the mountain of curses: it was also where Joshua built an altar of uncut stones, exactly as Moses had commanded, and offered burnt offerings and peace offerings to the Lord -- then had the Law written on the stones and read aloud to the whole assembly, foreigners included (Joshua 8:30-35).',
    'In the 1980s, archaeologists excavated a large stone structure on Mount Ebal that some identify as the remains of this very altar; more recently, a small folded lead tablet recovered from material at the site has become the subject of active scholarly debate over whether it bears an early inscribed curse formula -- a genuinely disputed claim, not a settled one.',
  ],
  heritage: [
    { basis: 'account', text: 'Joshua 8:30-35 narrates Joshua building an altar on Mount Ebal, offering sacrifices, and reading the Law aloud to all Israel, exactly as Moses had commanded (Deuteronomy 27:4-8).' },
    { basis: 'account', text: 'Deuteronomy 27:11-13 designates Ebal as the mountain from which six tribes would pronounce the curses for disobedience.' },
  ],
  historicalContext: [
    { basis: 'disputed', text: 'It is debated among scholars whether the large stone structure archaeologist Adam Zertal excavated on Mount Ebal in the 1980s is genuinely the Iron Age altar described in Joshua 8; some propose the identification fits, but not every scholar accepts it.' },
    { basis: 'disputed', text: 'It is actively debated among scholars whether a small folded lead tablet recovered from wet-sifted material at the Mount Ebal site genuinely bears a readable, ancient Hebrew curse-formula inscription; some researchers propose this reading, but the claim has not achieved scholarly consensus, and this pack treats it explicitly as a disputed, unresolved claim.' },
  ],
  spiritual: 'Ebal, the mountain of curses, was also the mountain where Joshua built an altar for sacrifice and the Law was read aloud to everyone, Israelite and foreigner alike -- judgment and the means of atonement and instruction stood on the very same ground.',
  application: ['Consider that the mountain of curses was also where Joshua built an altar and offered sacrifice -- judgment and the provision for atonement stood on the same ground; where in your own life do you need to hold both the reality of consequence and the reality of grace together, rather than only one?', 'Joshua had the Law read aloud to the whole assembly, "including the foreigner" (Joshua 8:35) -- not a private ceremony for insiders only; consider who in your own life might need to be included, not excluded, from something meaningful to you.'],
  topics: ['Joshua', 'The Law', 'Blessing and curse'], characters: ['Moses', 'Joshua'], miracles: [], events: ['Blessings and Curses at Gerizim and Ebal'],
  prayerAnchors: ['built an altar', 'uncut stones'],
  scripture: [
    { reference: 'Deuteronomy 27:4-8', summary: 'Moses commands that Israel build an altar of uncut stones on Mount Ebal once they enter the land.' },
    { reference: 'Joshua 8:30-35', summary: 'Joshua builds the altar on Mount Ebal, offers sacrifices, and reads all the words of the Law to the whole assembly.' },
    { reference: 'Deuteronomy 27:11-13', summary: 'Moses designates Ebal as the mountain from which six tribes pronounce the curses for disobedience.' },
  ],
  prayer: 'Lord, on Ebal, the mountain of curses, Joshua still built an altar of uncut stones and read your Law aloud to everyone, including the foreigner among them. Let me hold both truths together in my own life: the real weight of consequence, and the real provision you make for atonement and inclusion, never one without the other. Amen.',
  reflection: 'Where in your own life do you need to hold both the reality of consequence and the reality of grace together, the way judgment and the altar stood on the very same mountain at Ebal?', reflectionQuestions: ['Who in your own life might need to be included, not excluded, from something meaningful to you, the way Joshua had the Law read aloud to the whole assembly, "including the foreigner" (Joshua 8:35)?', 'The Mount Ebal curse-tablet claim remains genuinely disputed among scholars; how do you distinguish a real archaeological finding from a claim that is still being actively debated, in this and other cases?'],
  interestingFacts: ['Mount Ebal and Mount Gerizim face each other directly across the valley where ancient Shechem once stood.', 'Archaeologist Adam Zertal excavated a large stone structure on Mount Ebal in the 1980s that he identified as an Iron Age altar.', 'A small folded lead tablet recovered from the Mount Ebal site is the subject of active, unresolved scholarly debate over whether it bears an ancient inscribed curse formula.'],
};

const derbePaul: Pack = {
  ...base, id: 'dev-derbe-paul-first-journey', name: 'Derbe', country: 'Turkey', region: 'Karaman Province, south-central Turkey', modernSetting: 'The archaeological mound near Karaman, Turkey, generally identified as ancient Derbe',
  story: [
    'After Paul was stoned and left for dead at Lystra, he got up, went back into the city, and the next day left for Derbe with Barnabas -- the farthest point reached on his first missionary journey before the group began retracing their steps homeward.',
    'Luke records simply that at Derbe, "they preached the gospel to that city and made many disciples" -- a quiet, encouraging note after the violence at Lystra, and the turning point where the journey began heading back through the very cities they had already visited.',
    'Derbe is also named later as the hometown of a man called Gaius, one of several companions traveling with Paul on a much later journey (Acts 20:4) -- the text documents only that connection by name and hometown, not when or how Gaius came to faith.',
  ],
  heritage: [
    { basis: 'account', text: 'Acts 14:20-21 records Paul and Barnabas arriving at Derbe after Lystra, preaching the gospel, and making many disciples there.' },
    { basis: 'account', text: 'Acts 20:4 names a Gaius of Derbe among several companions traveling with Paul on a later journey; the text states only his name and hometown, not his conversion story.' },
  ],
  historicalContext: [
    { basis: 'disputed', text: 'Derbe\u2019s precise location was debated for decades; most scholars now propose it sat at a mound (Kerti Hüyük) near Karaman, based on an inscription discovered in the area naming the city, though full certainty is limited by how little of the site has been excavated.' },
    { basis: 'disputed', text: 'It is debated whether the Gaius of Derbe named in Acts 20:4 was one of the disciples made on this first visit (Acts 14:21); some readers propose the connection as a reasonable inference, but Acts never explicitly links the two passages, so the text itself does not confirm it.' },
  ],
  spiritual: 'After the violence at Lystra, Derbe is recorded with striking plainness -- no drama, no conflict, simply that they preached and many became disciples; not every place Paul visited produced a dramatic story, but every place still produced real fruit.',
  application: ['After the violence of being stoned at Lystra, Paul\u2019s time at Derbe is recorded with simple, undramatic fruitfulness -- "they preached the gospel... and made many disciples"; where in your own life might faithfulness look quiet and ordinary rather than dramatic, right after a hard season?', 'A man named Gaius of Derbe appears years later as one of Paul\u2019s traveling companions (Acts 20:4); consider the lasting, long-term fruit a single visit or conversation can have, even when you cannot trace its exact path.'],
  topics: ['Paul\u2019s first missionary journey', 'Discipleship'], characters: ['Paul', 'Barnabas', 'Gaius of Derbe'], miracles: [], events: ['Paul and Barnabas Sent Out'],
  prayerAnchors: ['made many disciples', 'preached the gospel'],
  scripture: [
    { reference: 'Acts 14:19-20', summary: 'Paul is stoned and left for dead at Lystra, then gets up and goes on to Derbe the next day.' },
    { reference: 'Acts 14:21', summary: 'At Derbe, Paul and Barnabas preach the gospel and make many disciples.' },
    { reference: 'Acts 20:4', summary: 'A Gaius of Derbe is later named among several men traveling with Paul, years after this first visit; the text does not state when he came to faith.' },
  ],
  prayer: 'Lord, after the violence Paul faced at Lystra, Derbe is recorded with simple, quiet fruitfulness -- they preached the gospel and made many disciples, nothing more dramatic than that. Let me trust that ordinary faithfulness, right after a hard season, still produces real and lasting fruit, even when I cannot trace its exact path. Amen.',
  reflection: 'Where in your own life might faithfulness look quiet and ordinary rather than dramatic, right after a hard season, the way Paul\u2019s time at Derbe followed immediately after being stoned at Lystra?', reflectionQuestions: ['A Gaius of Derbe appears years later traveling with Paul (Acts 20:4), though Acts never says exactly when he came to faith; where in your own life might you be tempted to assume a connection the evidence does not actually confirm?', 'Derbe was the farthest point of Paul\u2019s first journey before turning back; where in your own life have you reached a far point and had to retrace your steps, and what did you learn on the way back that you could not have learned going forward?'],
  interestingFacts: ['Derbe\u2019s location was debated for decades before most scholars settled on a mound near Karaman, Turkey, based on an inscription naming the city found nearby.', 'Derbe was the farthest point of Paul\u2019s first missionary journey before the group began retracing their route homeward.', 'A man named Gaius of Derbe is named among Paul\u2019s traveling companions years later (Acts 20:4); Acts does not state whether this is the same period or circumstance as the disciples made at Derbe in Acts 14:21.'],
};

const mountTabor: Pack = {
  ...base, id: 'dev-mount-tabor-transfiguration', name: 'Mount Tabor', country: 'Israel', region: 'Lower Galilee, near Nazareth', modernSetting: 'Mount Tabor in Lower Galilee, Israel, traditionally venerated as the site of the Transfiguration, including the Church of the Transfiguration at its summit',
  story: [
    'Jesus took Peter, James and John up a high mountain by themselves, and was transfigured before them: his face shone like the sun, and his clothes became dazzling white. Moses and Elijah appeared, talking with him -- the Law and the Prophets, standing alongside the one both had pointed toward.',
    'Peter, overwhelmed, offered to build three shelters, not fully grasping what he was seeing. Then a bright cloud overshadowed them, and a voice from the cloud said, "This is my beloved Son, with whom I am well pleased; listen to him" -- the same words spoken at Jesus\u2019s baptism, now repeated at this turning point before his journey toward Jerusalem and the cross.',
    'When the moment ended, the disciples saw only Jesus. Coming down the mountain, he told them to tell no one what they had seen until after the Son of Man had risen from the dead -- a glimpse of glory deliberately kept private until its proper time.',
  ],
  heritage: [
    { basis: 'account', text: 'Matthew 17:1-8 (also Mark 9:2-8 and Luke 9:28-36) narrates the Transfiguration: Jesus\u2019s appearance changes, Moses and Elijah appear, and a voice from the cloud speaks.' },
    { basis: 'tradition', text: 'Mount Tabor has been venerated since at least the fourth century as the traditional site of the Transfiguration, though the Gospels themselves name only "a high mountain" without specifying which one.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The current Church of the Transfiguration at Mount Tabor\u2019s summit, completed in 1924, stands on the remains of earlier Byzantine and Crusader-era churches built on the same site, confirming centuries of continuous veneration there.' },
    { basis: 'disputed', text: 'Scholars debate whether Mount Tabor or Mount Hermon (near Caesarea Philippi, where the preceding events in the Gospel narrative are set) better fits the Gospels\u2019 geography, since the text itself does not name the mountain; this pack follows the long-standing traditional identification while noting it is not textually certain.' },
  ],
  spiritual: 'The same voice that spoke "this is my beloved Son" at Jesus\u2019s baptism, before his ministry began, speaks again here, before his journey to the cross begins -- bracketing his public ministry with the same divine affirmation at both ends.',
  application: ['Peter wanted to stay on the mountain and build shelters, but the moment was not meant to be prolonged or institutionalized -- it was meant to be carried back down into ordinary life; where might you be tempted to cling to a spiritual high rather than let it strengthen you for what comes next?', 'The voice said "listen to him" -- not "worship him from a distance" or "admire him," but listen; consider one specific area of your life where you have not yet actually listened to what Jesus has said.', 'Jesus told the disciples to keep what they saw private until after the resurrection; consider what it means that not every spiritual experience is meant to be shared immediately, but held and understood first.'],
  topics: ['The Transfiguration', 'Peter, James and John', 'Moses and Elijah'], characters: ['Jesus', 'Peter', 'James', 'John', 'Moses', 'Elijah'], miracles: ['The Transfiguration'], events: ['The Transfiguration'],
  prayerAnchors: ['listen to him', 'dazzling white'],
  scripture: [
    { reference: 'Matthew 17:1-8', summary: 'Jesus is transfigured before Peter, James and John; Moses and Elijah appear, and a voice from the cloud calls Jesus the beloved Son and says, "listen to him."' },
    { reference: 'Mark 9:2-8', summary: 'Mark\u2019s account of the same event, noting Jesus\u2019s clothes became dazzling white, whiter than anyone on earth could bleach them.' },
    { reference: 'Luke 9:28-36', summary: 'Luke\u2019s account adds that Moses and Elijah spoke with Jesus about his coming departure, which he was about to accomplish in Jerusalem.' },
  ],
  prayer: 'Lord, on the mountain, Jesus\u2019s clothes became dazzling white, and a voice called him your beloved Son, saying simply, listen to him -- not merely admire him from a distance. Teach me to actually listen, not just admire, and to let his glory strengthen me for the ordinary road ahead rather than something I only want to stay and gaze at. Amen.',
  reflection: 'Where might you be tempted to cling to a spiritual high rather than let it strengthen you for what comes next, the way Peter wanted to stay on the mountain and build shelters?', reflectionQuestions: ['What is one specific area of your life where you have not yet actually listened to what Jesus has said, given the voice\u2019s instruction was simply "listen to him"?', 'What does it mean that not every spiritual experience is meant to be shared immediately, given Jesus told the disciples to keep what they saw private until after the resurrection?'],
  interestingFacts: ['The current Church of the Transfiguration at Mount Tabor\u2019s summit was completed in 1924 and stands on the remains of earlier Byzantine and Crusader churches.', 'The Gospels themselves never name the specific mountain of the Transfiguration; Mount Tabor is a tradition dating to at least the fourth century.', 'The voice from the cloud echoes almost word for word the voice heard at Jesus\u2019s baptism (Matthew 3:17), bracketing his public ministry at both ends.'],
};

const bethsaidaPeter: Pack = {
  ...base, id: 'dev-bethsaida-peter-andrew-philip', name: 'Bethsaida', country: 'Israel', region: 'Northeastern shore of the Sea of Galilee', modernSetting: 'The archaeological site of et-Tell (or nearby Araj), near the northeastern shore of the Sea of Galilee, generally identified as ancient Bethsaida',
  story: [
    'Bethsaida was the hometown of Peter, Andrew and Philip -- three of Jesus\u2019s twelve disciples all came from this single fishing village on the Sea of Galilee, a striking concentration for such a small place.',
    'It was near Bethsaida that Jesus healed a blind man in a particularly gradual, two-stage miracle: Jesus spit on the man\u2019s eyes, and he first saw people "like trees, walking," then Jesus touched his eyes again and his sight was fully restored -- one of the few healings in the Gospels that did not happen instantly.',
    'Jesus also pronounced a specific, sobering judgment on Bethsaida along with Chorazin and Capernaum, saying that if the miracles done there had been done in Tyre and Sidon, those cities would have repented -- naming real unbelief in a place that had seen real, undeniable miracles.',
  ],
  heritage: [
    { basis: 'account', text: 'John 1:44 and John 12:21 identify Bethsaida as the hometown of Peter, Andrew and Philip.' },
    { basis: 'account', text: 'Mark 8:22-26 narrates the gradual, two-stage healing of a blind man near Bethsaida.' },
    { basis: 'account', text: 'Matthew 11:21 and Luke 10:13 record Jesus\u2019s pronouncement of judgment on Bethsaida for its unbelief despite the miracles performed there.' },
  ],
  historicalContext: [
    { basis: 'disputed', text: 'It is debated among archaeologists whether Bethsaida\u2019s exact location is the mound of et-Tell, the identification most have historically favored, or nearby el-Araj, which a more recent excavation has proposed as an alternative candidate; the matter remains actively researched.' },
    { basis: 'disputed', text: 'Because two sites both claim to be ancient Bethsaida, with ongoing excavation at both, this pack does not assert a single settled identification, consistent with the genuine, unresolved state of the archaeological debate.' },
  ],
  spiritual: 'The blind man\u2019s healing happened in two distinct stages, not instantly -- a rare, deliberately gradual miracle that pictures how spiritual sight itself can come into clearer and clearer focus over time, rather than all at once.',
  application: ['The blind man at Bethsaida first saw indistinctly -- "people, like trees, walking" -- before his sight was fully restored; where in your own spiritual life might you need to keep trusting a gradual process rather than expect everything to become clear all at once?', 'Jesus pronounced real judgment on Bethsaida specifically because of the miracles it had seen without responding in repentance; consider what it means to have witnessed real evidence of God\u2019s work in your own life and ask honestly whether you have actually responded to it.'],
  topics: ['Peter, Andrew and Philip', 'Healing', 'Unbelief'], characters: ['Jesus', 'Peter', 'Andrew', 'Philip', 'The blind man'], miracles: ['Healing of the blind man at Bethsaida'], events: ['Healing the Blind Man at Bethsaida'],
  prayerAnchors: ['trees, walking', 'fully restored'],
  scripture: [
    { reference: 'John 1:44', summary: 'Bethsaida is identified as the hometown of Philip, Andrew and Peter.' },
    { reference: 'Mark 8:22-26', summary: 'Jesus heals a blind man near Bethsaida in two stages: first seeing people "like trees, walking," then his sight is fully restored.' },
    { reference: 'Matthew 11:20-24', summary: 'Jesus pronounces judgment on Bethsaida, Chorazin and Capernaum for their unbelief despite the miracles performed there.' },
  ],
  prayer: 'Lord, at Bethsaida, a blind man\u2019s sight came back in stages -- first blurred, seeing people like trees, walking, and then fully restored. Teach me to trust your gradual work in my own life rather than demand everything become clear all at once. And where I have seen real evidence of your work and not yet fully responded, convict me honestly, the way you confronted Bethsaida\u2019s own unbelief. Amen.',
  reflection: 'Where in your own spiritual life might you need to keep trusting a gradual process rather than expect everything to become clear all at once, the way the blind man at Bethsaida first saw only indistinctly?', reflectionQuestions: ['Have you witnessed real evidence of God\u2019s work in your own life, and have you actually responded to it, given Jesus\u2019s specific judgment on Bethsaida for seeing miracles without repenting?', 'Three of the twelve disciples came from the same small village of Bethsaida; what does it suggest that God sometimes concentrates significant calling in one unremarkable, ordinary place rather than spreading it evenly?'],
  interestingFacts: ['Three of Jesus\u2019s twelve disciples -- Peter, Andrew and Philip -- all came from the single fishing village of Bethsaida.', 'The healing of the blind man near Bethsaida (Mark 8:22-26) is one of the few healings in the Gospels that happened in two distinct stages rather than instantly.', 'Bethsaida\u2019s exact location remains debated between two excavated sites, et-Tell and el-Araj, both still under active archaeological research.'],
};

const kursiGerasene: Pack = {
  ...base, id: 'dev-kursi-gerasene-demoniac', name: 'Kursi', country: 'Israel', region: 'Eastern shore of the Sea of Galilee', modernSetting: 'Kursi National Park, on the eastern shore of the Sea of Galilee, traditionally identified with the region of the Gerasenes',
  story: [
    'Jesus and his disciples crossed the Sea of Galilee to the region of the Gerasenes, on the eastern shore. There a man possessed by a legion of demons met them, living among the tombs, so violent and uncontrollable that no chains could hold him -- crying out and cutting himself with stones, night and day.',
    'Jesus commanded the demons to come out, and at their request, allowed them to enter a large herd of pigs feeding nearby. The entire herd rushed down the steep bank into the sea and drowned. When the townspeople came to see what had happened, they found the man sitting, clothed and in his right mind -- and were afraid.',
    'Rather than welcome Jesus, the people of the region begged him to leave. The healed man asked to go with Jesus, but Jesus instead sent him home, telling him to tell his own family how much the Lord had done for him -- and he went away proclaiming it throughout the region.',
  ],
  heritage: [
    { basis: 'account', text: 'Mark 5:1-20 (also Matthew 8:28-34 and Luke 8:26-39) narrates Jesus healing the man possessed by a legion of demons, and the herd of pigs rushing into the sea.' },
    { basis: 'tradition', text: 'Byzantine Christians built a large monastery and church at Kursi in the fifth century to commemorate this miracle, identifying the site with the "region of the Gerasenes" or "Gergesenes" named in the Gospels.' },
  ],
  historicalContext: [
    { basis: 'disputed', text: 'It is debated among scholars exactly which ancient town the Gospels\u2019 "Gerasenes," "Gadarenes" or "Gergesenes" (the manuscripts vary) refers to, since the well-known city of Gerasa lies roughly 30 miles from the Sea of Galilee -- too far for the narrative\u2019s steep lakeside bank; Kursi is one of several proposed sites closer to the shore.' },
    { basis: 'evidence', text: 'Excavations at Kursi since the 1970s have uncovered the remains of a substantial Byzantine-era monastery, church and chapel, confirming that early Christians venerated this specific site as the location of the miracle, whatever its historical-era name may have been.' },
  ],
  spiritual: 'The healed man wanted to follow Jesus away from his home, but Jesus sent him back to the very people and place he came from -- proof that some callings are to go, and some are to stay and tell what God has done exactly where you already are.',
  application: ['The healed man was told to go home and tell his own family and community what had been done for him, rather than follow Jesus elsewhere; is there a story of what God has done in your life that you are meant to tell the people closest to you, rather than somewhere more distant?', 'The townspeople\u2019s response to a genuine miracle was fear and a request that Jesus leave, not gratitude; consider a time when you responded to something good God was doing with fear or resistance rather than welcome, because of what it cost you or disrupted.'],
  topics: ['The Gerasene Demoniac', 'Deliverance', 'Sent Home'], characters: ['Jesus', 'The Gerasene man'], miracles: ['Healing of the Gerasene demoniac'], events: ['The Gerasene Demoniac'],
  prayerAnchors: ['in his right mind', 'tell'],
  scripture: [
    { reference: 'Mark 5:1-20', summary: 'Jesus heals a man possessed by a legion of demons in the region of the Gerasenes, and sends the demons into a herd of pigs that rushes into the sea.' },
    { reference: 'Matthew 8:28-34', summary: 'Matthew\u2019s account names two demon-possessed men, both living among the tombs, and the townspeople\u2019s response begging Jesus to leave.' },
    { reference: 'Luke 8:26-39', summary: 'Luke\u2019s account adds that the healed man wanted to stay with Jesus, but was sent home instead to declare what God had done for him.' },
  ],
  prayer: 'Lord, a man once lived among the tombs, uncontrollable, until you made him new -- sitting there afterward, clothed and in his right mind. Whatever controls me that feels beyond my own power to break, I bring it to you. And when you heal me, give me the courage to go back and tell the people closest to me what you have done, rather than only wanting to run toward something new and distant. Amen.',
  reflection: 'Is there a story of what God has done in your life that you are meant to tell the people closest to you, rather than somewhere more distant, the way Jesus sent the healed man home instead of letting him follow?', reflectionQuestions: ['Consider a time when you responded to something good God was doing with fear or resistance rather than welcome, the way the townspeople of the Gerasenes responded to the miracle by asking Jesus to leave.', 'What costs you about a genuine change God wants to make in your life or in someone close to you -- a loss, like the owners of the herd of pigs, that makes you want to resist the change rather than receive it?'],
  interestingFacts: ['Byzantine Christians built a substantial monastery, church and chapel at Kursi in the fifth century specifically to commemorate this miracle.', 'Excavations at Kursi since the 1970s uncovered these Byzantine-era remains, confirming centuries of continuous veneration at this specific site.', 'The exact town named in the Gospels -- "Gerasenes," "Gadarenes" or "Gergesenes," depending on the manuscript -- remains debated among scholars; Kursi is one of several proposed identifications closer to the Sea of Galilee\u2019s shore than the well-known city of Gerasa.'],
};

const jairusDaughter: Pack = {
  ...base, id: 'dev-jairus-daughter-raised', name: 'Capernaum: Jairus\u2019s Daughter', country: 'Israel', region: 'Galilee', modernSetting: 'The ruins of the ancient synagogue at Capernaum, on the northwest shore of the Sea of Galilee, the kind of building where a synagogue leader like Jairus would have served',
  story: [
    'Jairus, a leader of the local synagogue, fell at Jesus\u2019s feet and begged him urgently to come heal his dying twelve-year-old daughter. Jesus went with him, but the crowd pressed in so thickly that progress was slow -- and along the way, a woman who had suffered twelve years of bleeding touched Jesus\u2019s cloak in secret and was instantly healed, delaying the journey further.',
    'While Jesus was still speaking with her, messengers arrived from Jairus\u2019s house with devastating news: the girl had already died, and there was no longer any point troubling the teacher. But Jesus told Jairus plainly, "Do not fear, only believe," and continued on anyway.',
    'At the house, Jesus put out the mourners who were already wailing, took only Peter, James, John and the girl\u2019s parents inside, and told her, "Little girl, I say to you, arise." She got up immediately and walked around, to everyone\u2019s utter amazement -- and Jesus, attentive to the ordinary need even after the miracle, told them to give her something to eat.',
  ],
  heritage: [
    { basis: 'account', text: 'Mark 5:21-24 and 5:35-43 (also Matthew 9:18-26 and Luke 8:40-56) narrate Jairus\u2019s plea, the delay caused by the healing of the bleeding woman, and the raising of Jairus\u2019s daughter.' },
    { basis: 'evidence', text: 'The white limestone synagogue whose ruins stand at Capernaum today was built in a later century over the black basalt foundations of an earlier first-century synagogue, the kind of building where a local leader like Jairus would have served.' },
  ],
  historicalContext: [
    { basis: 'disputed', text: 'It is debated among archaeologists exactly how much of the present visible synagogue structure, rather than its older basalt foundation beneath it, dates to Jesus\u2019s own lifetime, since the standing limestone walls are now generally dated centuries later.' },
    { basis: 'evidence', text: 'The Gospels do not name Capernaum directly in this specific story, but it fits the general setting of Jesus\u2019s Galilean ministry, which Matthew says was centered in Capernaum after he left Nazareth.' },
  ],
  spiritual: 'Jesus tells Jairus "do not fear, only believe" at the exact moment the news of his daughter\u2019s death seems to make faith pointless -- the command is given not before the crisis, but inside the worst of it.',
  application: ['What situation in your own life currently feels like it has moved past the point where faith could still matter, the way Jairus\u2019s daughter\u2019s death seemed to make Jesus\u2019s coming pointless?', 'After the miracle, Jesus\u2019s first practical instruction was to give the girl something to eat -- a small, ordinary need attended to right alongside the extraordinary one; where might you need to trust God with both the dramatic need in your life and the small, practical one beside it?'],
  topics: ['Raising Jairus\u2019s Daughter', 'Faith Amid Fear', 'Jesus and Children'], characters: ['Jesus', 'Jairus', 'Jairus\u2019s daughter', 'Peter', 'James', 'John'], miracles: ['Raising Jairus\u2019s daughter', 'Healing of the woman with the flow of blood'], events: ['Raising Jairus\u2019s Daughter'],
  prayerAnchors: ['only believe', 'something to eat'],
  scripture: [
    { reference: 'Mark 5:21-24', summary: 'Jairus, a synagogue leader, begs Jesus to come heal his dying daughter.' },
    { reference: 'Mark 5:35-43', summary: 'Jesus arrives after the girl has died, says "do not fear, only believe," and raises her, then tells them to give her something to eat.' },
    { reference: 'Luke 8:49-56', summary: 'Luke\u2019s account of the same episode, noting the crowd\u2019s mixture of weeping and later astonishment.' },
  ],
  prayer: 'Lord, to a father who had just heard the worst possible news, you said simply, do not fear, only believe. When my own situation feels like it has moved past the point where faith could still matter, remind me that this is exactly where you spoke those words before. And in whatever miracle you do in my life, do not let me miss the small, practical need right beside it, the way you remembered to say, give her something to eat. Amen.',
  reflection: 'What situation in your own life currently feels like it has moved past the point where faith could still matter, the way Jairus\u2019s daughter\u2019s death seemed to make Jesus\u2019s coming pointless?', reflectionQuestions: ['Where might you need to trust God with both a dramatic need in your life and a small, practical one right alongside it, the way Jesus both raised the girl and remembered to have her fed?', 'The healing of the bleeding woman delayed Jesus\u2019s arrival at Jairus\u2019s house, perhaps costing his daughter\u2019s life in the meantime -- have you ever resented an interruption that later turned out to matter as much as, or more than, what it delayed?'],
  interestingFacts: ['The white limestone synagogue whose ruins stand at Capernaum today was built over the black basalt foundations of an earlier, first-century synagogue -- the kind of building where a local leader like Jairus would have served.', 'This account is one of the few "sandwiched" stories in Mark\u2019s Gospel, where one narrative (the woman with the flow of blood) is interrupted in the middle of another (Jairus\u2019s daughter), a literary technique scholars note Mark uses deliberately elsewhere.', 'Jesus\u2019s final instruction after the miracle -- to give the girl something to eat -- is a small, practical detail the text preserves alongside the miracle itself.'],
};

const tyreSyrophoenician: Pack = {
  ...base, id: 'dev-tyre-syrophoenician-woman', name: 'Tyre', country: 'Lebanon', region: 'Phoenician coast, south Lebanon', modernSetting: 'The modern city of Tyre (Sour), Lebanon, built on and around the ruins of the ancient Phoenician port city, including its UNESCO-listed Roman-era remains',
  story: [
    'Jesus withdrew to the region of Tyre, outside Jewish territory altogether, where a Gentile woman -- a Syrophoenician, Mark specifies -- came and begged him to cast a demon out of her daughter.',
    'Jesus first responded with a hard saying: "Let the children be fed first, for it is not right to take the children\u2019s bread and throw it to the dogs." Rather than leaving offended, she persisted: "Yes, Lord, yet even the dogs under the table eat the children\u2019s crumbs."',
    'Jesus commended her answer directly -- "For this statement you may go your way; the demon has left your daughter" -- and healed the girl from a distance, without ever seeing her. This encounter is one of the clearest moments in Mark\u2019s Gospel where Jesus\u2019s ministry visibly reaches beyond Israel to a Gentile, foreshadowing the wider Gentile mission that follows later in the New Testament.',
  ],
  heritage: [
    { basis: 'account', text: 'Mark 7:24-30 (also Matthew 15:21-28) narrates Jesus\u2019s encounter with the Syrophoenician woman in the region of Tyre, and the healing of her daughter from a distance.' },
    { basis: 'evidence', text: 'Tyre was a major, ancient Phoenician port city, already famous for centuries by Jesus\u2019s time; its extensive Roman-era remains, including a hippodrome and necropolis, are inscribed as a UNESCO World Heritage Site today.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Mark explicitly identifies the woman as a Syrophoenician by birth, a Gentile, marking this account as a deliberate departure from Jesus\u2019s more typical ministry within Jewish territory.' },
    { basis: 'disputed', text: 'Scholars have long debated how to read Jesus\u2019s initial, seemingly harsh "dogs" comment -- whether as a real rebuff he is persuaded past, a deliberate test of her faith, or a proverb he expected her to answer -- since the text itself does not explain his intent, only his response once she answers.' },
    { basis: 'disputed', text: 'It is debated how much weight to put on "persistence" as the lesson of this account: Matthew\u2019s own text names what Jesus commends as "great faith" (Matthew 15:28), not persistence specifically, and some readers propose persistence as the natural application while others caution that it is an interpretive emphasis layered onto the Gospel\u2019s own stated word.' },
  ],
  spiritual: 'This woman does not take Jesus\u2019s hard initial answer as a final no, but keeps engaging honestly until she is heard; Jesus himself names what he commends as her great faith, and her daughter is healed from a distance, without Jesus ever seeing the girl himself.',
  application: ['Is there a prayer you gave up on too quickly after an answer that felt discouraging at first, the way this woman could have walked away after Jesus\u2019s first response?', 'This is one of the clearest moments where Jesus\u2019s ministry reaches beyond Israel to a Gentile; where in your own life might you need to expect God\u2019s mercy to reach further, to someone or somewhere you assumed was outside it?'],
  topics: ['The Syrophoenician Woman', 'Persistent Faith', 'Gentile Mission'], characters: ['Jesus', 'The Syrophoenician woman', 'Her daughter'], miracles: ['Healing of the Syrophoenician woman\u2019s daughter'], events: ['The Syrophoenician Woman\u2019s Faith'],
  prayerAnchors: ['crumbs', 'healed from a distance'],
  scripture: [
    { reference: 'Mark 7:24-30', summary: 'A Gentile woman from the region of Tyre persists past Jesus\u2019s initial hard answer, and her daughter is healed from a distance.' },
    { reference: 'Matthew 15:21-28', summary: 'Matthew\u2019s account of the same encounter, where Jesus commends her as having "great faith."' },
    { reference: 'Matthew 11:21-22', summary: 'Jesus elsewhere names Tyre and Sidon as cities that would have repented if they had seen the miracles done in Galilee -- a separate reference showing Tyre\u2019s place in Jesus\u2019s teaching.' },
  ],
  prayer: 'Lord, a Gentile woman in Tyre asked only for crumbs, and you healed from a distance because of her persistence. Give me that same honest persistence in my own prayers, especially the ones I have been tempted to give up on after a discouraging first answer. And remind me that your mercy was always meant to reach further than I assume it does. Amen.',
  reflection: 'Is there a prayer you gave up on too quickly after an answer that felt discouraging at first, the way this woman could have walked away after Jesus\u2019s first response?', reflectionQuestions: ['Where in your own life might you need to expect God\u2019s mercy to reach further, to someone or somewhere you assumed was outside it, the way this encounter reached a Gentile woman outside Jewish territory?', 'How do you read Jesus\u2019s initial "dogs" comment to this woman -- as a real test, a proverb, or something else -- and does your reading change how you understand his character here?'],
  interestingFacts: ['Tyre\u2019s extensive Roman-era remains, including a hippodrome and necropolis, are inscribed today as a UNESCO World Heritage Site.', 'Mark specifically identifies the woman as "Syrophoenician by birth" -- distinguishing the region\u2019s Phoenician population from the separate Phoenicians of Roman North Africa, called "Carthaginian" or "Punic."', 'Jesus elsewhere names Tyre and Sidon together as cities that would have repented if they had witnessed the miracles done in the Galilean towns that rejected him (Matthew 11:21-22).'],
};

const beitSheanDecapolis: Pack = {
  ...base, id: 'dev-beit-shean-decapolis', name: 'Beit She\u2019an (Scythopolis)', country: 'Israel', region: 'Jordan Valley, northern Israel', modernSetting: 'The extensively excavated Roman-Byzantine city of Beit She\u2019an (ancient Scythopolis), the best-preserved of the ten cities of the Decapolis, including its colonnaded main street and Roman theater',
  story: [
    'The Decapolis -- "ten cities" -- was a loose cluster of mostly Greek-influenced cities on the eastern and southern fringes of Galilee, Gentile territory bordering Jewish Galilee rather than a single town; Mark 7:31 places Jesus\u2019s travels specifically through this region.',
    'In the region of the Decapolis, people brought Jesus a man who was deaf and had a speech impediment. Jesus took him aside privately, away from the crowd, put his fingers in the man\u2019s ears, touched his tongue, looked up to heaven, and said "Ephphatha" -- "be opened."',
    'Immediately the man\u2019s ears were opened, his tongue was loosed, and he spoke plainly. The crowd, astonished, declared, "He has done all things well; he even makes the deaf hear and the mute speak" -- language echoing Isaiah\u2019s prophecy of what God\u2019s coming kingdom would look like.',
  ],
  heritage: [
    { basis: 'account', text: 'Mark 7:31-37 narrates Jesus healing a deaf man with a speech impediment in the region of the Decapolis, taking him aside privately before healing him.' },
    { basis: 'evidence', text: 'Beit She\u2019an (ancient Scythopolis) is the best-preserved and most extensively excavated of the Decapolis cities, with a well-preserved Roman theater, bathhouse, and colonnaded main street still standing today.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The Decapolis cities were predominantly Greek in culture and population, making this region, unlike most of Jesus\u2019s Galilean ministry, substantially Gentile territory.' },
    { basis: 'disputed', text: 'It is debated exactly which ten cities made up "the Decapolis" at any given time, since ancient sources do not give a single fixed list; Scythopolis (Beit She\u2019an) is the one most consistently named across them, and the only Decapolis city located west of the Jordan River.' },
  ],
  spiritual: 'Jesus takes this man aside privately, away from the watching crowd, before healing him -- a quiet, individual attentiveness inside a region and a miracle both large enough to become public news.',
  application: ['Jesus took this man aside privately rather than healing him in front of the crowd; where might you need a quieter, more private kind of attention from God right now, rather than a public display?', 'The healed man\u2019s own community had no official standing in the story -- it was Gentile territory on Galilee\u2019s edge -- yet Jesus still crossed into it personally for this one man; who in your own life might you need to go out of your way for, in a place you do not usually go?'],
  topics: ['Healing', 'The Decapolis', 'Jesus\u2019s compassion'], characters: ['Jesus', 'The deaf man'], miracles: ['Healing the deaf man of the Decapolis'], events: ['Healing the Deaf Man of the Decapolis'],
  prayerAnchors: ['be opened', 'all things well'],
  scripture: [
    { reference: 'Mark 7:31-37', summary: 'In the region of the Decapolis, Jesus heals a deaf man with a speech impediment, taking him aside privately and saying "Ephphatha -- be opened."' },
    { reference: 'Isaiah 35:5-6', summary: 'Isaiah prophesies that in the day of God\u2019s coming, "the ears of the deaf shall be unstopped... and the tongue of the mute sing for joy" -- language the crowd\u2019s own response in Mark 7:37 directly echoes.' },
    { reference: 'Mark 7:36-37', summary: 'Jesus orders the crowd to tell no one, but the news spreads anyway, and the crowd declares, "He has done all things well."' },
  ],
  prayer: 'Lord, in the region of the Decapolis, you took one deaf man aside privately and said, "be opened" -- and he heard and spoke plainly. There are places in my own life that still feel closed and silent. Say to me what you said to him, and let me trust that you have done, and will keep doing, all things well. Amen.',
  reflection: 'Where might you need a quieter, more private kind of attention from God right now, rather than a public display, the way Jesus took this man aside alone before healing him?', reflectionQuestions: ['Who in your own life might you need to go out of your way for, in a place you do not usually go, the way Jesus personally crossed into Gentile territory for this one man?', 'The crowd\u2019s response -- "he has done all things well" -- echoes Isaiah\u2019s prophecy of God\u2019s coming kingdom; where in your own life would you want to say the same of something God has done?'],
  interestingFacts: ['Beit She\u2019an is the best-preserved of the Decapolis cities and the only one located west of the Jordan River.', 'Mark preserves the actual Aramaic word Jesus spoke, "Ephphatha," one of several places in his Gospel where Jesus\u2019s own spoken words are recorded directly rather than only translated into Greek.', 'The Decapolis cities were predominantly Greek in culture, making this region substantially Gentile territory bordering Jewish Galilee.'],
};

const callOfFirstDisciples: Pack = {
  ...base, id: 'dev-call-first-disciples-lake', name: 'Sea of Galilee (Call of the First Disciples)', country: 'Israel', region: 'Galilee', modernSetting: 'The northwestern shore of the Sea of Galilee near Capernaum, where fishing boats still put out from the same waters Peter, James and John worked as their trade',
  story: [
    'Jesus was teaching by the Sea of Galilee when the crowd pressed in, so he got into Simon Peter\u2019s boat and asked him to push out a little from shore, then taught the crowd from the water.',
    'Afterward, he told Peter to put out into deep water and let down the nets for a catch -- after a whole night of catching nothing. Peter objected, but obeyed anyway: "because you say so, I will let down the nets."',
    'The catch was so large it began to break the nets, requiring a second boat to help haul it in -- and both boats began to sink under the weight. Peter fell at Jesus\u2019s knees: "Go away from me, Lord; I am a sinful man!" Jesus answered, "Don\u2019t be afraid; from now on you will fish for people." Peter, James and John left everything and followed him.',
  ],
  heritage: [
    { basis: 'account', text: 'Luke 5:1-11 narrates the miraculous catch of fish and the calling of Peter, James and John on the Sea of Galilee.' },
    { basis: 'account', text: 'Luke notes this calling came after some earlier contact with Jesus already described at Peter\u2019s own house (Luke 4:38-39), suggesting a relationship that had already begun.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'First-century fishing on the Sea of Galilee was commercial work done from small wooden boats with linen nets, an industry whose scale is confirmed by the excavated first-century "Jesus boat" found nearby and still on display at Kibbutz Ginosar.' },
    { basis: 'disputed', text: 'It is debated among scholars how this calling in Luke 5 relates to the briefer, earlier-sounding calling scenes in Matthew 4:18-22 and Mark 1:16-20; some propose Luke records a later, more developed moment in an ongoing relationship, others a different telling of the same event.' },
  ],
  spiritual: 'Peter\u2019s honest response to this miracle is not excitement but a sense of his own unworthiness -- "Depart from me, for I am a sinful man" -- and Jesus answers that confession not with correction, but with a calling.',
  application: ['Peter obeys an instruction that made no practical sense to him -- "because you say so" -- after a whole night of failure doing it his own way; where might you need that same kind of obedience despite your own exhaustion or doubt?', 'Peter\u2019s first response to God\u2019s power was not celebration but an honest sense of his own unworthiness; does an encounter with God\u2019s power in your own life tend to draw out gratitude, fear, humility, or some mix of all three?'],
  topics: ['The Call of the Disciples', 'Obedience', 'Peter'], characters: ['Jesus', 'Peter', 'James', 'John'], miracles: ['The miraculous catch of fish'], events: ['The Call of the First Disciples'],
  prayerAnchors: ['because you say so', 'fish for people'],
  scripture: [
    { reference: 'Luke 5:1-11', summary: 'After a night of catching nothing, Peter obeys Jesus\u2019s instruction to let down the nets again, hauls in an overwhelming catch, and leaves everything with James and John to follow Jesus.' },
    { reference: 'Luke 4:38-39', summary: 'Luke records an earlier encounter at Peter\u2019s own house, where Jesus heals Peter\u2019s mother-in-law -- suggesting the relationship predates the dramatic calling at the lake.' },
    { reference: 'Matthew 4:18-22', summary: 'Matthew\u2019s own account of the calling of Peter, Andrew, James and John beside the Sea of Galilee, who leave their nets immediately to follow Jesus.' },
  ],
  prayer: 'Lord, Peter obeyed you, "because you say so," after a whole night of catching nothing on his own, and you called him to fish for people instead. Give me that same willingness to try again at your word rather than give up at my own exhaustion. And when I see your power at work, let my honest sense of being unworthy turn, as Peter\u2019s did, into following you rather than running from you. Amen.',
  reflection: 'Where might you need that same kind of obedience despite your own exhaustion or doubt, the way Peter let down the nets again "because you say so" after a night of catching nothing?', reflectionQuestions: ['Does an encounter with God\u2019s power in your own life tend to draw out gratitude, fear, humility, or some mix of all three, the way it drew out Peter\u2019s honest sense of his own unworthiness?', 'Peter, James and John left a working, profitable catch of fish still in the boat to follow Jesus; what is the hardest thing you have ever had to leave behind, mid-success, to follow a clear calling?'],
  interestingFacts: ['A real first-century fishing boat, nicknamed the "Jesus boat," was discovered in the mud of the Sea of Galilee in 1986 during a drought and is now preserved and displayed at Kibbutz Ginosar nearby.', 'Peter, James and John were likely in a partnership together as commercial fishermen before this calling (Luke 5:10 calls James and John Peter\u2019s "partners").', 'The Sea of Galilee sits about 700 feet below sea level, making it the lowest freshwater lake on Earth.'],
};

const nazarethRejection: Pack = {
  ...base, id: 'dev-nazareth-rejection-synagogue', name: 'Nazareth (Rejection at the Synagogue)', country: 'Israel', region: 'Galilee', modernSetting: 'The Synagogue Church in Nazareth, traditionally built over the site of the first-century synagogue where Jesus grew up attending and later preached',
  story: [
    'Returning to his hometown of Nazareth, Jesus went to the synagogue on the Sabbath, as was his custom, and stood up to read. He was handed the scroll of Isaiah and read: "The Spirit of the Lord is on me, because he has anointed me to proclaim good news to the poor."',
    'He sat down and said simply, "Today this scripture is fulfilled in your hearing." At first the people spoke well of him, amazed at his words -- but then he pointed out that Elijah was sent not to any widow in Israel but to one in Sidon, and Elisha healed not any leper in Israel but Naaman, a Syrian.',
    'The congregation\u2019s amazement turned instantly to fury at the suggestion that God\u2019s favor had never been limited to Israel alone. They drove him out of town and to the edge of a cliff, intending to throw him off -- but he simply walked through the crowd and went on his way.',
  ],
  heritage: [
    { basis: 'account', text: 'Luke 4:16-30 narrates Jesus reading from Isaiah in the Nazareth synagogue, declaring the prophecy fulfilled, and the crowd\u2019s violent turn against him.' },
    { basis: 'evidence', text: 'The Synagogue Church in Nazareth is traditionally venerated as standing over the site of the first-century synagogue of Jesus\u2019s own hometown, though the surviving structure itself is medieval and later.' },
  ],
  historicalContext: [
    { basis: 'disputed', text: 'Whether the physical remains beneath the current Synagogue Church genuinely preserve first-century synagogue foundations is debated among archaeologists, since the site has been rebuilt multiple times across the centuries and conclusive first-century evidence is limited.' },
    { basis: 'evidence', text: 'Jesus cites two specific Old Testament examples -- Elijah sent to a widow in Sidon (1 Kings 17), Elisha healing Naaman the Syrian (2 Kings 5) -- both outsiders to Israel, which is specifically what provokes the crowd\u2019s fury (Luke 4:25-29).' },
  ],
  spiritual: 'The same crowd moves from admiration to attempted murder within a single scene, the moment Jesus says something they did not want to hear -- a sharp reminder that genuine faith is tested less by what pleases us than by what challenges an assumption we hold.',
  application: ['Have you ever watched your own regard for someone shift that quickly once they challenged an assumption you held, the way this crowd\u2019s admiration for Jesus turned instantly to rage?', 'Jesus\u2019s own hometown, the place that should have known him best, is where he faced his sharpest early rejection; where have you faced the hardest resistance not from strangers, but from people who thought they already knew you?'],
  topics: ['Rejection', 'Nazareth', 'Jesus\u2019s ministry begins'], characters: ['Jesus'], miracles: [], events: ['Rejection at Nazareth'],
  prayerAnchors: ['fulfilled in your hearing', 'walked through the crowd'],
  scripture: [
    { reference: 'Luke 4:16-21', summary: 'Jesus reads from Isaiah in the Nazareth synagogue and declares the prophecy of good news to the poor fulfilled that very day.' },
    { reference: 'Luke 4:22-30', summary: 'The congregation\u2019s initial amazement turns to fury once Jesus cites Elijah and Elisha being sent to Gentiles, and they try to throw him off a cliff; he walks through the crowd unharmed.' },
    { reference: 'Isaiah 61:1-2', summary: 'The passage Jesus reads aloud, prophesying one anointed to proclaim good news to the poor and freedom to the captives.' },
  ],
  prayer: 'Lord, you stood up in your hometown synagogue and declared the scripture fulfilled in your hearing, and the very same crowd that admired those words turned to fury and tried to kill you for them -- yet you walked through the crowd unharmed and went on your way. Give me the courage to keep speaking what is true even when it costs me the good opinion of people who thought they already knew me. Amen.',
  reflection: 'Where have you faced the hardest resistance not from strangers, but from people who thought they already knew you, the way Jesus faced his sharpest early rejection in his own hometown?', reflectionQuestions: ['Have you ever watched your own regard for someone shift that quickly once they challenged an assumption you held, the way this crowd\u2019s admiration for Jesus turned instantly to rage?', 'Jesus\u2019s examples of Elijah and Elisha both involve God\u2019s mercy reaching outsiders; where might you resist the idea that God\u2019s favor could reach someone you assume is outside it?'],
  interestingFacts: ['The Synagogue Church in Nazareth is traditionally venerated as standing over the site of the first-century synagogue of Jesus\u2019s own hometown.', 'Luke places this episode at the very start of Jesus\u2019s public ministry, making it a kind of programmatic preview of the resistance his ministry would continue to face.', 'The cliff traditionally associated with this episode, known as Mount Precipice, overlooks the Jezreel Valley on the edge of modern Nazareth.'],
};

const elijahMantleElisha: Pack = {
  ...base, id: 'dev-jordan-elijah-mantle-elisha', name: 'The Jordan River (Elijah and Elisha)', country: 'Israel', region: 'Jordan Valley', modernSetting: 'The Jordan River near its traditional crossing points, the same river Elijah and Elisha crossed together shortly before Elijah was taken up to heaven (2 Kings 2)',
  story: [
    'After his own despair at Horeb, where God spoke to Elijah not in the wind, earthquake or fire but in a still small voice, God instructed Elijah to anoint Elisha as his successor.',
    'Elijah found Elisha plowing with twelve yoke of oxen and threw his cloak over him -- a wordless gesture Elisha immediately understood. Elisha asked only to kiss his parents goodbye first, then slaughtered his oxen, used the plowing equipment itself as fuel for a farewell meal for the people, and left everything to follow and serve Elijah.',
    'Elisha\u2019s decisive, costly break with his old life -- burning the very tools of his former trade -- became the model for what it meant to answer God\u2019s call without half-measures, a calling whose full story continues later at this same river, when Elijah is taken up to heaven and his mantle falls to Elisha alone (2 Kings 2:1-14).',
  ],
  heritage: [
    { basis: 'account', text: '1 Kings 19:19-21 narrates Elijah throwing his cloak over Elisha while Elisha is plowing, and Elisha\u2019s complete, decisive break with his former life to follow him.' },
    { basis: 'account', text: '2 Kings 2:1-14 narrates Elijah and Elisha\u2019s final journey together, crossing the Jordan River on dry ground before Elijah is taken up to heaven and his mantle falls to Elisha.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Twelve yoke of oxen, as Elisha was plowing with, represented substantial agricultural wealth in the ancient world, underlining how much he gave up to follow Elijah.' },
    { basis: 'disputed', text: 'The precise location where Elijah was taken up to heaven along the Jordan is not fixed by the text itself and is debated among different traditional sites; this pack treats the Jordan River generally, not any single pinpointed spot.' },
  ],
  spiritual: 'Elisha does not hesitate once he understands what Elijah\u2019s gesture means, even though it costs him his entire former way of life -- he does not merely leave his oxen behind, he destroys the equipment itself, closing the door on any easy return.',
  application: ['What has God clearly called you to that you have been slow to respond to as decisively as Elisha does here, burning his own plowing equipment so there was no easy way back?', 'Elisha asked only to kiss his parents goodbye before leaving everything -- a small, human request granted even in the middle of a total, costly obedience; where might faithfulness still leave room for a proper goodbye, rather than requiring you to sever every tie at once?'],
  topics: ['Elijah', 'Elisha', 'Calling', 'Costly obedience'], characters: ['Elijah', 'Elisha'], miracles: [], events: ['Elijah Passes His Mantle to Elisha'],
  prayerAnchors: ['threw his cloak', 'left everything'],
  scripture: [
    { reference: '1 Kings 19:19-21', summary: 'Elijah throws his cloak over Elisha, who is plowing with oxen, and Elisha leaves everything -- burning his plowing equipment as a farewell meal -- to follow and serve him.' },
    { reference: '2 Kings 2:1-14', summary: 'Elijah and Elisha cross the Jordan River on dry ground together; Elijah is taken up to heaven in a whirlwind, and his mantle falls to Elisha.' },
    { reference: '1 Kings 19:19-20', summary: 'Elisha asks only to kiss his parents goodbye before following Elijah -- a small, human request granted even in the middle of total obedience.' },
  ],
  prayer: 'Lord, the moment you threw his cloak over him, Elisha left everything to follow you, burning the very tools of his old life so there was no easy way back. Give me that same decisiveness when you call me, even when it costs me something real. And like Elisha asking only to say goodbye to his parents first, let me trust that obeying you fully still leaves room for the people I love. Amen.',
  reflection: 'What has God clearly called you to that you have been slow to respond to as decisively as Elisha does here, burning his own plowing equipment so there was no easy way back?', reflectionQuestions: ['Where might faithfulness still leave room for a proper goodbye, rather than requiring you to sever every tie at once, the way Elisha was granted time to kiss his parents goodbye before leaving everything?', 'Elijah and Elisha\u2019s story at the Jordan does not end with this calling -- it continues years later when Elijah is taken up to heaven at this same river; where in your own life has a single costly decision opened into a much longer story than you expected at the time?'],
  interestingFacts: ['Twelve yoke of oxen, as Elisha was plowing with, represented substantial agricultural wealth in the ancient world.', 'Elisha used his own plowing equipment as fuel to cook a farewell meal for the people -- a deliberate, symbolic act of closing the door on his old trade.', 'The same Jordan River crossing associated with this calling reappears years later in 2 Kings 2, when Elijah and Elisha cross it together just before Elijah is taken up to heaven.'],
};

const cleansingTemple: Pack = {
  ...base, id: 'dev-cleansing-the-temple-western-wall', name: 'Jerusalem (Cleansing the Temple)', country: 'Israel', region: 'Old City, Jerusalem', modernSetting: 'The Western Wall, the last visible remnant of the retaining walls of the Second Temple complex Jesus entered and cleansed in Jerusalem',
  story: [
    'Entering the temple courts in Jerusalem, Jesus found money changers and sellers of sacrificial animals conducting business -- a system that existed to let worshippers coming from across the ancient world exchange currency and buy approved sacrifices for temple offerings.',
    'Jesus drove them out, overturning the tables of the money changers and the seats of those selling doves, declaring, "It is written, \u2019My house will be called a house of prayer,\u2019 but you are making it \u2019a den of robbers.\u2019"',
    'Immediately afterward, Matthew records, the blind and the lame came to him there in the temple, and he healed them -- the same space just cleared of commerce becoming, in the same breath, a place of healing.',
  ],
  heritage: [
    { basis: 'account', text: 'Matthew 21:12-17 narrates Jesus driving out the money changers and sellers from the temple courts, then healing the blind and lame who come to him there.' },
    { basis: 'evidence', text: 'The Western Wall is the last visible remnant of the massive retaining walls Herod the Great built to expand the Temple Mount platform; it stood during the time of Jesus\u2019s ministry and remains Judaism\u2019s holiest accessible prayer site today.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The money-changing and animal sales Jesus disrupts existed to let worshippers exchange foreign currency and purchase sacrifices for temple offerings -- a legitimate original purpose Jesus\u2019s objection targets for how it had come to operate, not for existing at all.' },
    { basis: 'disputed', text: 'Scholars debate exactly how widespread or systemic the specific abuses Jesus confronted were versus how much this was a prophetic, symbolic act primarily announcing coming judgment on the temple system itself; the Gospels do not resolve the question either way.' },
  ],
  spiritual: 'Jesus\u2019s anger here is directed at something meant for genuine worship that had quietly become about convenience and profit instead -- and in the very next breath, the same cleared space becomes a place where the blind and lame are healed.',
  application: ['Where in your own life or church practice might something meant for genuine worship have quietly become more about convenience or profit instead, the way the temple courts had?', 'The same space Jesus cleared of commerce immediately became a place of healing; where might clearing out something unhelpful in your own life make room for something genuinely good to happen instead?'],
  topics: ['Cleansing the Temple', 'Worship', 'Jesus\u2019s authority'], characters: ['Jesus'], miracles: ['Healing the blind and lame in the temple'], events: ['Cleansing the Temple'],
  prayerAnchors: ['house of prayer', 'healed them'],
  scripture: [
    { reference: 'Matthew 21:12-13', summary: 'Jesus drives out the money changers and sellers from the temple courts, declaring that his Father\u2019s house of prayer had been made a den of robbers.' },
    { reference: 'Matthew 21:14-17', summary: 'Immediately afterward, the blind and the lame come to Jesus in the temple, and he heals them.' },
    { reference: 'Isaiah 56:7', summary: 'The prophecy Jesus quotes, that God\u2019s house would be called "a house of prayer for all nations."' },
  ],
  prayer: 'Lord, you cleared the temple courts, declaring your Father\u2019s house a house of prayer, not a den of robbers, and then, in that same cleared space, healed them -- the blind and the lame who came to you. Show me where something in my own life or faith has drifted from its real purpose, and make room in me, the way you made room there, for genuine healing instead. Amen.',
  reflection: 'Where might clearing out something unhelpful in your own life make room for something genuinely good to happen instead, the way the temple courts became a place of healing immediately after Jesus cleared them?', reflectionQuestions: ['Where in your own life or church practice might something meant for genuine worship have quietly become more about convenience or profit instead?', 'Jesus\u2019s quoted prophecy calls God\u2019s house "a house of prayer for all nations" -- not just for one group; where might your own sense of who belongs in worship need to widen?'],
  interestingFacts: ['The Western Wall is the last visible remnant of the massive retaining walls Herod the Great built to expand the Temple Mount platform in Jesus\u2019s own era.', 'Jesus quotes two different Old Testament passages together in this single rebuke -- Isaiah 56:7 ("house of prayer") and Jeremiah 7:11 ("den of robbers") -- joining a promise with a warning.', 'The Western Wall remains Judaism\u2019s holiest accessible prayer site today, visited continuously by worshippers since well before modern times.'],
};

const hezekiahTunnel: Pack = {
  ...base, id: 'dev-hezekiah-tunnel-siege', name: 'Hezekiah\u2019s Tunnel', country: 'Israel (City of David, Jerusalem)', region: 'Jerusalem', modernSetting: 'Hezekiah\u2019s Tunnel, an excavated 1,750-foot underground water channel beneath the City of David in Jerusalem, still flowing with water today and open for visitors to wade through',
  story: [
    'As the Assyrian king Sennacherib besieged Jerusalem, his officials mocked God\u2019s ability to save the city, listing other nations whose gods had failed to stop Assyria\u2019s advance -- a direct, public challenge to the uniqueness of Israel\u2019s God.',
    'King Hezekiah took the threatening letter itself into the temple and spread it out before the Lord in prayer, pleading specifically that God\u2019s unique power, not merely Jerusalem\u2019s survival, be vindicated before the watching nations.',
    'Through the prophet Isaiah, God promised deliverance, and in a single night the Assyrian army was devastated, forcing Sennacherib to withdraw without taking the city -- while separately, in preparation for the very same siege, Hezekiah had already carved a tunnel to secure Jerusalem\u2019s water supply from outside the city walls (2 Kings 20:20).',
  ],
  heritage: [
    { basis: 'account', text: '2 Kings 18:13-19:37 narrates Sennacherib\u2019s siege of Jerusalem, Hezekiah\u2019s prayer in the temple, and the Assyrian army\u2019s sudden devastation in a single night.' },
    { basis: 'evidence', text: 'Hezekiah\u2019s Tunnel, a real 1,750-foot channel carved through solid rock to bring water from the Gihon Spring inside Jerusalem\u2019s walls, is explicitly credited to Hezekiah in 2 Kings 20:20 and confirmed by the Siloam Inscription found inside it, describing the two work crews meeting in the middle.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The Assyrian field commander\u2019s taunt explicitly dismisses God as no different from the gods of nations Assyria had already conquered (2 Kings 18:33-35) -- the narrative\u2019s resolution directly answers that specific challenge to God\u2019s unique power, not merely the military threat itself.' },
    { basis: 'evidence', text: 'The Siloam Inscription, an ancient Hebrew inscription carved inside the tunnel describing its construction, was discovered in 1880 and is now held at the Istanbul Archaeology Museum; it remains one of the most significant ancient Hebrew inscriptions ever found, directly corroborating the biblical account of the tunnel\u2019s construction.' },
    { basis: 'disputed', text: 'It is debated among scholars whether Hezekiah\u2019s Tunnel was carved specifically in direct, hurried preparation for Sennacherib\u2019s siege, as 2 Chronicles 32:2-4 suggests, or as part of a longer, ongoing program of Jerusalem water-system improvements; the precise timeline is not fully settled.' },
  ],
  spiritual: 'Hezekiah brings a real, concrete threat directly to God in prayer rather than only to his own advisors or strategy -- and alongside that prayer, he had also taken real, practical action years in advance, carving a tunnel to secure the city\u2019s water before the siege ever began.',
  application: ['What threat or worry in your own life might you need to lay out honestly before God the way Hezekiah laid out that letter, rather than carrying it alone?', 'Hezekiah\u2019s prayer and his practical preparation -- the tunnel built before the siege -- worked together, not against each other; where in your own life might faithful prayer and faithful preparation both be needed, rather than one standing in for the other?'],
  topics: ['Hezekiah', 'Prayer', 'Deliverance'], characters: ['Hezekiah', 'Isaiah', 'Sennacherib'], miracles: ['The devastation of the Assyrian army'], events: ['Hezekiah and the Assyrian Siege'],
  prayerAnchors: ['spread it out', 'in a single night'],
  scripture: [
    { reference: '2 Kings 18:28-35', summary: 'The Assyrian field commander publicly mocks God\u2019s ability to save Jerusalem, listing other conquered nations\u2019 failed gods.' },
    { reference: '2 Kings 19:14-19', summary: 'Hezekiah takes the threatening letter into the temple and prays, asking specifically that God\u2019s unique power be shown to all the kingdoms of the earth.' },
    { reference: '2 Kings 19:35-37', summary: 'In a single night, the Assyrian army is devastated, and Sennacherib withdraws and is later killed by his own sons.' },
  ],
  prayer: 'Lord, Hezekiah took a real, public threat, spread it out before you in the temple, and prayed that your power, not just his own survival, be shown to a watching world -- and you answered in a single night. Teach me to bring my own threats and worries directly to you rather than carrying them alone, and to trust that you are at work even in the years of quiet preparation nobody sees. Amen.',
  reflection: 'What threat or worry in your own life might you need to lay out honestly before God the way Hezekiah laid out that letter, rather than carrying it alone?', reflectionQuestions: ['Where in your own life might faithful prayer and faithful preparation both be needed, rather than one standing in for the other, the way Hezekiah both prayed and had already built the tunnel before the siege?', 'The Assyrian commander\u2019s taunt was answered specifically, not just generally -- God\u2019s unique power was vindicated before the watching nations; where might you need God\u2019s specific character, not just a general outcome, to be proven true in your own circumstances?'],
  interestingFacts: ['Hezekiah\u2019s Tunnel still flows with real water today and remains open for visitors to wade through its full 1,750-foot length.', 'The Siloam Inscription, discovered inside the tunnel in 1880, describes the two work crews that carved it from opposite ends meeting in the middle -- a remarkable engineering feat for its time, now held at the Istanbul Archaeology Museum.', 'The tunnel carries water from the Gihon Spring to the Pool of Siloam, connecting this siege narrative directly to the later healing of the man born blind (John 9), who was sent to wash in that same pool.'],
};

const triumphalEntry: Pack = {
  ...base, id: 'dev-triumphal-entry-mount-of-olives', name: 'Mount of Olives (The Triumphal Entry)', country: 'Israel', region: 'Jerusalem', modernSetting: 'The traditional Palm Sunday road descending from the Mount of Olives into Jerusalem\u2019s Old City, still walked today as a pilgrimage route',
  story: [
    'As Jesus approached Jerusalem from the Mount of Olives, he sent two disciples ahead to bring a donkey, deliberately fulfilling Zechariah\u2019s centuries-old prophecy of a king coming "humble, and mounted on a donkey" rather than on a warhorse.',
    'Crowds spread their cloaks on the road, and others cut branches and spread them before him, shouting "Hosanna to the Son of David! Blessed is he who comes in the name of the Lord!" -- an unmistakably royal, messianic welcome.',
    'The same crowd whose enthusiasm filled this road would turn within days; Luke even records that as Jesus came in sight of the city on this descent, he wept over it, foreseeing its coming destruction (Luke 19:41-44) -- celebration and lament present in the very same scene.',
  ],
  heritage: [
    { basis: 'account', text: 'Matthew 21:1-11 narrates Jesus entering Jerusalem on a donkey as crowds spread cloaks and palm branches before him, shouting "Hosanna."' },
    { basis: 'account', text: 'Luke 19:41-44 records Jesus weeping over Jerusalem as he came in sight of the city on this same descent, foreseeing its coming destruction.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Matthew explicitly connects this entry to Zechariah 9:9\u2019s prophecy of a king "humble, and mounted on a donkey" (Matthew 21:4-5), a specific, deliberate fulfillment the Gospel writer wants his readers to notice.' },
    { basis: 'evidence', text: 'The traditional road descending from the Mount of Olives into Jerusalem\u2019s Old City is still walked today as a pilgrimage route, offering a real, unobstructed view down toward the city much like the one Luke describes.' },
    { basis: 'disputed', text: 'It is debated among scholars how literally to read Matthew\u2019s description of Jesus riding "on a donkey, and on a colt, the foal of a donkey" (21:7), since Zechariah\u2019s original prophecy names only one animal; some propose Matthew describes two animals present but one ridden, others a Hebrew poetic parallelism describing a single donkey.' },
  ],
  spiritual: 'This crowd\u2019s loud welcome did not survive the following week intact -- and in the very same scene where Jesus receives their praise, Luke records him weeping over the city whose celebration would turn so quickly.',
  application: ['Has your own enthusiasm for God ever been more dependent on a specific, hoped-for outcome than you realized at the time, the way this crowd\u2019s "Hosanna" gave way so quickly once Jesus did not meet their expectations?', 'Jesus wept over the very city celebrating him, seeing what was coming that the crowd could not yet see; where might you need to hold both celebration and honest grief together, rather than only one?'],
  topics: ['The Triumphal Entry', 'Palm Sunday', 'Jesus\u2019s kingship'], characters: ['Jesus'], miracles: [], events: ['The Triumphal Entry'],
  prayerAnchors: ['Hosanna', 'wept over it'],
  scripture: [
    { reference: 'Matthew 21:1-11', summary: 'Jesus enters Jerusalem riding a donkey, fulfilling Zechariah\u2019s prophecy, as crowds welcome him shouting "Hosanna to the Son of David."' },
    { reference: 'Luke 19:41-44', summary: 'As Jesus comes in sight of Jerusalem on this same descent, he weeps over the city, foreseeing its coming destruction.' },
    { reference: 'Zechariah 9:9', summary: 'The prophecy of a king coming to Jerusalem "humble, and mounted on a donkey," which Matthew identifies this entry as fulfilling.' },
  ],
  prayer: 'Lord, the same road that carried your triumphant welcome into Jerusalem also carried the moment you saw that city and wept over it, in the very same hour. Teach me to hold both truths at once: real joy in what you are doing, and honest grief over what still breaks your heart. Let my own "Hosanna" be real enough to survive a week that does not go the way I hoped. Amen.',
  reflection: 'Where might you need to hold both celebration and honest grief together, rather than only one, the way Jesus wept over the very city that was celebrating him on this same road?', reflectionQuestions: ['Has your own enthusiasm for God ever been more dependent on a specific, hoped-for outcome than you realized at the time, the way this crowd\u2019s "Hosanna" gave way so quickly once Jesus did not meet their expectations?', 'Matthew is careful to connect this entry to a centuries-old prophecy in Zechariah; where in your own life have you recognized, only in hindsight, that God had been preparing something for far longer than you realized?'],
  interestingFacts: ['The traditional Palm Sunday road descending from the Mount of Olives into Jerusalem\u2019s Old City is still walked today as a pilgrimage route, especially during Holy Week.', 'Luke places Jesus\u2019s weeping over Jerusalem (Luke 19:41-44) within the very same descent as the triumphal entry itself -- celebration and lament in the same scene.', 'The palm branches crowds waved carried their own political weight in the period: they had earlier appeared on coins minted during the Maccabean revolt as a symbol of Jewish national hope and liberation.'],
};

const doubtingThomas: Pack = {
  ...base, id: 'dev-doubting-thomas-upper-room', name: 'Jerusalem (Doubting Thomas)', country: 'Israel', region: 'Mount Zion, Jerusalem', modernSetting: 'The Cenacle (Upper Room) on Mount Zion in Jerusalem\u2019s Old City, the traditional site of the Last Supper and, by extension, the room where the risen Jesus appeared to his gathered disciples',
  story: [
    'On the evening of the resurrection, Jesus appeared to the disciples gathered behind locked doors -- but Thomas was not with them. When the others told him, "We have seen the Lord," Thomas refused to believe without the same evidence they had: "Unless I see the nail marks in his hands and put my finger where the nails were, and put my hand into his side, I will not believe."',
    'A week later, the disciples were in the house again, Thomas with them this time, doors still locked. Jesus came and stood among them: "Peace be with you." Then, turning directly to Thomas, he said, "Put your finger here; see my hands. Reach out your hand and put it into my side. Stop doubting and believe."',
    'Thomas did not need to actually touch the wounds before responding -- the text simply records his declaration: "My Lord and my God!" Jesus\u2019s closing words reach past this single scene to every later reader: "Blessed are those who have not seen and yet have believed."',
  ],
  heritage: [
    { basis: 'account', text: 'John 20:24-29 narrates Thomas\u2019s initial refusal to believe the resurrection without physical evidence, and Jesus\u2019s appearance a week later meeting that exact request.' },
    { basis: 'evidence', text: 'The Cenacle on Mount Zion is traditionally identified as the site of the Last Supper and, by extension, this later resurrection appearance to the gathered disciples, though the standing structure today is medieval, built over the traditional location.' },
  ],
  historicalContext: [
    { basis: 'disputed', text: 'Whether the exact physical room identified today as the Cenacle stands precisely on the first-century location is debated among scholars, since the structure itself dates from the Crusader period, built over an earlier tradition whose own archaeological footprint is limited.' },
    { basis: 'evidence', text: 'John\u2019s Gospel is explicit that the doors were locked both times Jesus appeared to the gathered disciples (John 20:19, 20:26), underscoring that his resurrected presence was not bound by ordinary physical constraints.' },
  ],
  spiritual: 'Jesus does not rebuke Thomas for wanting real evidence -- he meets him with exactly the evidence he asked for, and Thomas\u2019s doubt becomes one of the most direct declarations of Jesus\u2019s divinity in the entire Gospel: "My Lord and my God."',
  application: ['What honest doubt of your own might you need to bring directly to God, rather than suppress out of a sense that doubting itself is unacceptable, the way Thomas brought his specific, concrete doubt rather than pretending to believe?', 'Jesus\u2019s final words here reach specifically past Thomas to "those who have not seen and yet have believed" -- to every reader who comes after; what does it mean to you that this blessing was spoken directly with you in mind?'],
  topics: ['Doubting Thomas', 'Faith', 'The Resurrection'], characters: ['Jesus', 'Thomas'], miracles: [], events: ['Doubting Thomas'],
  prayerAnchors: ['stop doubting', 'my Lord and my God'],
  scripture: [
    { reference: 'John 20:24-25', summary: 'Absent when Jesus first appeared, Thomas declares he will not believe without seeing and touching Jesus\u2019s wounds himself.' },
    { reference: 'John 20:26-29', summary: 'A week later, Jesus appears again and invites Thomas to do exactly that, leading Thomas to declare, "My Lord and my God!"' },
    { reference: 'John 20:19-20', summary: 'On the evening of the resurrection, Jesus appears to the disciples behind locked doors, showing them his hands and side.' },
  ],
  prayer: 'Lord, you did not rebuke Thomas for wanting real evidence -- you met him with exactly what he asked for, said "stop doubting and believe," and let him answer, "My Lord and my God!" Let me bring my own honest doubts directly to you rather than hide them, trusting that you meet real questions rather than punish them. And thank you for the blessing you spoke over those of us who believe without having seen. Amen.',
  reflection: 'What honest doubt of your own might you need to bring directly to God, rather than suppress out of a sense that doubting itself is unacceptable, the way Thomas brought his specific, concrete doubt?', reflectionQuestions: ['What does it mean to you that Jesus\u2019s final blessing here -- "blessed are those who have not seen and yet have believed" -- was spoken directly with every later reader, including you, in mind?', 'Thomas\u2019s declaration, "My Lord and my God," is one of the most direct statements of Jesus\u2019s divinity in the Gospels, born out of his own doubt rather than in spite of it; where might your own honest questions lead you somewhere deeper rather than away from faith?'],
  interestingFacts: ['The Cenacle on Mount Zion is traditionally identified as both the site of the Last Supper and this resurrection appearance to the gathered disciples, though the standing structure today dates from the Crusader period.', 'John is careful to note the doors were locked both times Jesus appeared to the group, underscoring that his resurrected body was not bound by ordinary physical constraints.', '"Doubting Thomas" has become a common English phrase for a habitual skeptic, drawn directly from this single Gospel episode.'],
};

// 2026-12-23 new LocationPack proposals (see content/sourcing/2026-12-23-authentic-travel-batch-01.md):
// built to receive authentic international travel Reels that had no matching existing pack. Each
// distinguishes direct biblical narrative from broader historical-context destinations and marks
// disputed identifications as disputed, per the strategic correction's "never invent a biblical
// connection to justify a popular tourist destination" instruction.
const jerusalemOldCity: Pack = {
  ...base, id: 'dev-jerusalem-old-city', name: 'Jerusalem\u2019s Old City', country: 'Israel (East Jerusalem)', region: 'Jerusalem', category: 'Places',
  modernSetting: 'The walled Old City of Jerusalem, divided today into the Christian, Jewish, Muslim and Armenian Quarters, with the Via Dolorosa and ancient stone streets still in daily use',
  identificationStatus: 'documented', coordinates: { lat: 31.7767, lng: 35.2345 },
  story: [
    'Jerusalem sits at the center of the biblical story from Genesis to Revelation. David made it his capital, Solomon built the first Temple on its highest hill, and prophets wept over it and longed for its peace. By the first century, its narrow stone streets carried pilgrims from across the Roman world to the Temple for the great feasts.',
    'It was into these same streets that Jesus rode on a donkey while crowds spread palm branches and shouted "Hosanna," and through them that he was later led to his trial and crucifixion. Luke records that Jesus himself wept over the city, grieving that it did not recognize "the things that make for peace." Weeks after the resurrection, the Holy Spirit fell on believers gathered in Jerusalem at Pentecost, and the church was born in these same streets.',
    'Walking the Old City today means stepping over layers of history: Herodian paving stones beneath Ottoman walls, Crusader arches over Byzantine foundations, all within a space smaller than many modern neighborhoods. Four distinct quarters, Christian, Jewish, Muslim and Armenian, share the same walled city, each carrying its own centuries of memory.',
  ],
  heritage: [
    { basis: 'account', text: 'Luke 19:41-44 says Jesus wept over Jerusalem as he approached it, grieving that it did not recognize the things that make for peace.' },
    { basis: 'account', text: 'Matthew 21:8-11 describes crowds spreading palm branches and cloaks on the road as Jesus entered the city, shouting "Hosanna to the Son of David."' },
    { basis: 'account', text: 'Acts 2:1-4 places the first outpouring of the Holy Spirit at Pentecost in Jerusalem, where the earliest church began.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Archaeologists have uncovered Herodian-period paving stones, stairs and drainage channels beneath the Old City\u2019s later Ottoman-era walls and streets, confirming first-century construction on a massive scale.' },
    { basis: 'tradition', text: 'The Via Dolorosa, the traditional route of Jesus\u2019s walk to the crucifixion, was fixed by pilgrim custom over many centuries rather than by a single first-century record, and its exact path has shifted more than once in Christian tradition.' },
  ],
  spiritual: 'Jerusalem holds both grief and hope together: a city Jesus wept over and the city where the church was born. Walking its streets reminds believers that God\u2019s redemptive story runs through real, physical, ordinary places, not somewhere abstract.',
  application: ['Pray for the peace of Jerusalem, as the Psalms command, naming specific needs for the city and its people.', 'Notice where your own life carries both sorrow and hope together, the way Jerusalem\u2019s history does, and bring both honestly to God.'],
  topics: ['Jerusalem', 'Holy Week', 'Pentecost', 'Pilgrimage'], characters: ['Jesus', 'The disciples'], miracles: [], events: ['Triumphal entry', 'Pentecost'],
  prayerAnchors: ['peace of jerusalem', 'wept over'],
  scripture: [
    { reference: 'Luke 19:41-44', summary: 'Jesus weeps over Jerusalem as he approaches the city, grieving that it did not recognize the things that make for peace.' },
    { reference: 'Matthew 21:8-11', summary: 'Crowds spread palm branches and cloaks as Jesus enters Jerusalem, shouting "Hosanna to the Son of David."' },
    { reference: 'Acts 2:1-4', summary: 'The Holy Spirit falls on the gathered believers in Jerusalem at Pentecost, and the church is born.' },
  ],
  prayer: 'Lord Jesus, you wept over Jerusalem even as you rode toward it in triumph, grieving for a peace the city could not yet see. Teach me to carry both sorrow and hope the way you did. I pray for the peace of Jerusalem, for its people of every quarter, and for the day your kingdom\u2019s peace is known fully in this city and in my own heart. Amen.',
  reflection: 'Where in your life do sorrow and hope sit side by side, the way they do in Jerusalem\u2019s story?',
  reflectionQuestions: ['What would it mean to pray for the peace of Jerusalem by name this week, rather than only in general terms?', 'Jesus wept over a city that did not recognize what would bring it peace -- where might you need him to open your own eyes similarly?'],
  interestingFacts: ['The Old City\u2019s roughly one square kilometer is divided into four quarters: Christian, Jewish, Muslim and Armenian.', 'Herodian-era paving stones have been excavated beneath later Ottoman and Crusader construction throughout the Old City.', 'The Via Dolorosa\u2019s exact route has been revised more than once across Christian history as pilgrim tradition developed.'],
};

const telMegiddo: Pack = {
  ...base, id: 'dev-tel-megiddo', name: 'Tel Megiddo', country: 'Israel', region: 'Jezreel Valley, northern Israel', category: 'Archaeological discoveries',
  modernSetting: 'Tel Megiddo National Park, a UNESCO World Heritage archaeological mound overlooking the Jezreel Valley, with more than twenty layers of ancient settlement excavated in its tell',
  identificationStatus: 'documented', coordinates: { lat: 32.5853, lng: 35.1828 },
  story: [
    'Megiddo sat on the ancient highway linking Egypt to Mesopotamia, making it one of the most fought-over cities in the ancient Near East. Whoever controlled Megiddo controlled trade and troop movement through the Jezreel Valley, and the city changed hands across thousands of years of recorded battles.',
    'The Bible names Megiddo as one of the cities King Solomon fortified with his chariot forces, and it later became the place where good King Josiah of Judah was killed in battle against Pharaoh Necho of Egypt, a death so devastating that 2 Chronicles says all Judah and Jerusalem mourned him.',
    'Megiddo\u2019s violent history gave its name to one of the most famous words in the Bible: Revelation pictures the forces of the world gathering for a final battle at a place called "Armageddon," from the Hebrew Har Megiddo, meaning "Mount Megiddo." Today visitors climb the excavated mound and look out over the same valley, where more than twenty layers of ancient cities lie beneath their feet.',
  ],
  heritage: [
    { basis: 'account', text: '1 Kings 9:15 lists Megiddo among the cities King Solomon fortified and garrisoned with chariots and horses.' },
    { basis: 'account', text: '2 Kings 23:29-30 and 2 Chronicles 35:20-24 record King Josiah\u2019s death in battle at Megiddo against Pharaoh Necho of Egypt, and the mourning that followed across Judah.' },
    { basis: 'account', text: 'Revelation 16:16 names "Armageddon," from the Hebrew Har Megiddo ("Mount Megiddo"), as the gathering place pictured for a final end-times battle.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Excavations at Tel Megiddo have uncovered more than twenty distinct layers of settlement, massive gate structures, grain silos and an elaborate underground water system cut through solid rock.' },
    { basis: 'disputed', text: 'Archaeologists continue to debate whether the large six-chambered gate uncovered at Megiddo dates specifically to Solomon\u2019s 10th-century-BC reign or to a later king, since some scholars propose a lower chronology that would place it a century or more afterward.' },
  ],
  spiritual: 'Megiddo\u2019s long, violent history, fought over again and again for its strategic value, becomes in Revelation a picture of history\u2019s final reckoning. The same valley that saw Josiah\u2019s death and centuries of war points forward to a day when conflict itself comes to an end under God\u2019s final judgment.',
  application: ['Consider what "battles" in your own life feel like they repeat without resolution, and bring them to God as the final word rather than carrying them alone.', 'Reflect on Josiah\u2019s reputation as a reforming king cut down in an unexpected battle, and what it means to remain faithful even when life ends in ways that seem to make no sense.'],
  topics: ['Megiddo', 'Armageddon', 'King Josiah', 'End times'], characters: ['Solomon', 'King Josiah', 'Pharaoh Necho'], miracles: [], events: ['Solomon fortifies Megiddo', 'Josiah\u2019s death in battle', 'Armageddon (Revelation)'],
  prayerAnchors: ['final word', 'mount megiddo'],
  scripture: [
    { reference: '1 Kings 9:15', summary: 'Solomon fortifies Megiddo among the cities built with forced labor.' },
    { reference: '2 Kings 23:29-30', summary: 'King Josiah of Judah is killed in battle at Megiddo against Pharaoh Necho of Egypt.' },
    { reference: 'Revelation 16:16', summary: 'The forces of the world are pictured gathering for battle at a place called Armageddon, "Mount Megiddo."' },
  ],
  prayer: 'Lord of history, you were present at Megiddo through Solomon\u2019s building and Josiah\u2019s death, and Revelation pictures you as the final word over every battle fought on Mount Megiddo and anywhere else. Let me trust you with the fights in my own life that feel unresolved, believing that you, not any outcome I can see, will have the final word. Amen.',
  reflection: 'What unresolved "battle" in your life might you entrust to God\u2019s final word rather than your own effort to win it?',
  reflectionQuestions: ['Josiah was a faithful reforming king who still died in a battle that seemed senseless -- how do you hold faithfulness and suffering together?', 'What does it mean to you that Scripture pictures even history\u2019s final battle as something God, not any army, brings to its end?'],
  interestingFacts: ['Megiddo sat on the ancient trade and military highway linking Egypt and Mesopotamia, making it one of history\u2019s most fought-over cities.', 'Archaeologists have identified more than twenty distinct layers of ancient settlement at Tel Megiddo, spanning thousands of years.', '"Armageddon" in Revelation 16:16 comes from the Hebrew "Har Megiddo," meaning "Mount Megiddo."'],
};

const karnakTemple: Pack = {
  ...base, id: 'dev-karnak-temple-thebes', name: 'Karnak: the Great Temple of Ancient Thebes', country: 'Egypt', region: 'Upper Egypt (Luxor, ancient Thebes)', category: 'Archaeological discoveries',
  modernSetting: 'Karnak Temple Complex in modern Luxor, Egypt -- the largest religious building complex ever constructed, raised over roughly two thousand years by successive pharaohs chiefly in honor of the god Amun',
  identificationStatus: 'traditional', coordinates: { lat: 25.7188, lng: 32.6573 },
  story: [
    'Karnak was never a single building but a vast temple complex built up, expanded and rebuilt by generation after generation of pharaohs across nearly two thousand years, on the east bank of the Nile at ancient Thebes. Its Hypostyle Hall alone holds 134 massive stone columns, some over twenty meters tall, covered floor to ceiling in carved inscriptions.',
    'Karnak itself is not named in Scripture, but the city it belonged to was. Hebrew prophets spoke directly about Thebes, which they called "No" or "No-Amon," meaning the city of the god Amun -- the very god Karnak\u2019s temples were built to honor. The prophet Nahum points to Thebes\u2019s fall to the Assyrians as proof that no city, however secure it seemed, stood beyond God\u2019s judgment, and Jeremiah and Ezekiel both name the city among the places God would judge.',
    'Walking through Karnak\u2019s colonnaded halls today, visitors stand in the physical remains of the very city the prophets singled out by name, even though the temple precinct itself is never mentioned directly. It is a reminder that biblical prophecy often addressed real political powers of its day, not distant or abstract ones.',
  ],
  heritage: [
    { basis: 'account', text: 'Nahum 3:8-10 names Thebes ("No") directly, recalling that it fell to invaders despite its defenses of river and rampart, as a warning that Nineveh would face the same judgment.' },
    { basis: 'account', text: 'Jeremiah 46:25 and Ezekiel 30:14-16 both name "No" or "No Amon" (Thebes) among the Egyptian cities God pronounces judgment over.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Egyptologists identify the biblical "No" or "No-Amon" with ancient Thebes, the city whose religious center was the Karnak temple complex, dedicated to the god Amun whose name the Hebrew title preserves.' },
    { basis: 'disputed', text: 'Karnak itself, one part of ancient Thebes alongside Luxor Temple and the tombs across the Nile, is not named individually in any biblical text, so while scholars are confident the prophets meant the city of Thebes, it is a broader historical-context connection rather than a direct reference to this specific temple complex.' },
  ],
  spiritual: 'Karnak stands as physical proof that the prophets were naming real, powerful places their first hearers would have recognized, not vague symbols. A city built to honor Amun, one of history\u2019s most dominant religious centers, still fell, exactly as the prophets said every merely human power eventually outlasts nothing forever.',
  application: ['Consider what "Karnak" in your own life, something that looks permanently secure, might need to be held with the same humility the prophets asked of Thebes and Nineveh.', 'Let the scale of Karnak\u2019s ruins remind you that no city, however vast its achievement, outlasts God\u2019s purposes.'],
  topics: ['Ancient Egypt', 'Thebes', 'Nahum', 'Biblical prophecy against nations'], characters: ['Nahum', 'Jeremiah', 'Ezekiel'], miracles: [], events: ['Thebes\u2019s fall to Assyria'],
  prayerAnchors: ['outlasts', 'no city'],
  scripture: [
    { reference: 'Nahum 3:8-10', summary: 'Nahum points to Thebes\u2019s own fall as proof that no city, however secure, escapes God\u2019s judgment.' },
    { reference: 'Jeremiah 46:25', summary: 'God pronounces judgment on Amon of Thebes, Pharaoh and Egypt\u2019s other gods and kings.' },
    { reference: 'Ezekiel 30:14-16', summary: 'Ezekiel names Thebes ("No") among the Egyptian cities that will face devastation.' },
  ],
  prayer: 'Lord, Karnak\u2019s columns remind me that even the mightiest city can fall, for no city stands beyond your judgment, however secure it seems. Keep me from putting ultimate trust in anything built by human hands, and let my confidence rest instead in what truly outlasts every empire: your unchanging purposes. Amen.',
  reflection: 'What in your own life functions like Karnak, impressively built but ultimately not beyond God\u2019s judgment?',
  reflectionQuestions: ['Nahum pointed to Thebes\u2019s fall as proof no city stands forever -- what does that mean for whatever feels most secure in your own life?', 'How does it change your reading of prophecy to know the places named, like Thebes, were real cities people of that time could have visited, much like Karnak today?'],
  interestingFacts: ['Karnak\u2019s Hypostyle Hall contains 134 massive columns, some over twenty meters tall, covered in carved inscriptions.', 'The complex was expanded by successive pharaohs over roughly two thousand years, making it one of the largest religious sites ever built.', 'Hebrew prophets referred to Thebes as "No" or "No-Amon" -- "Amon" preserving the name of the god Amun, to whom Karnak\u2019s main temple was dedicated.'],
};

const petraJordan: Pack = {
  ...base, id: 'dev-petra-jordan', name: 'Petra: the Rock-Cut City of Edom', country: 'Jordan', region: 'Southern Jordan, ancient Edom', category: 'Archaeological discoveries',
  modernSetting: 'Petra Archaeological Park near Wadi Musa, Jordan -- a city of tombs and temples carved into rose-colored sandstone cliffs, reached on foot through the narrow gorge of the Siq',
  identificationStatus: 'disputed', coordinates: { lat: 30.3285, lng: 35.4444 },
  story: [
    'Long before Petra\u2019s famous carved facades existed, this region of rugged sandstone canyons in southern Jordan was the territory of Edom, the nation descended from Esau, Jacob\u2019s brother. The Old Testament speaks repeatedly of Edom\u2019s rocky, defensible homeland and of a stronghold called "Sela," the Hebrew word for "rock."',
    'The city visitors walk through today was built centuries later by the Nabataeans, Arab traders who carved monumental tombs and temples, including the iconic Treasury, directly into the cliff faces starting around the 4th century BC, long after the biblical kingdom of Edom had faded. Many visitors and some scholars have traditionally connected this dramatic rock city with the biblical Sela, though that identification is debated rather than settled.',
    'Whatever the precise connection to Sela, Petra sits firmly within the wider territory the Bible calls Edom, a people and place that Israel\u2019s prophets addressed repeatedly, sometimes in judgment, always acknowledging their real, rugged homeland carved into the rock.',
  ],
  heritage: [
    { basis: 'account', text: '2 Kings 14:7 records Judah\u2019s King Amaziah capturing "Sela" ("the rock") from Edom and renaming it Joktheel.' },
    { basis: 'account', text: 'Obadiah\u2019s short prophecy against Edom pictures a people who "live in the clefts of the rock" and say in their pride, "Who can bring me down to the ground?" (Obadiah 1:3)' },
    { basis: 'account', text: 'Isaiah 16:1 refers to tribute sent "from Sela, across the desert," naming the same rock stronghold in Edom\u2019s territory.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'The monumental city visible at Petra today, including the Treasury and the Monastery, was carved chiefly by the Nabataeans from roughly the 4th century BC onward, centuries after the biblical kingdom of Edom.' },
    { basis: 'disputed', text: 'Whether biblical Sela refers specifically to the site of Petra or to a different rock stronghold elsewhere in Edom\u2019s territory is debated among scholars, since no inscription at Petra itself confirms the identification, and some researchers argue a nearby site fits the biblical description better.' },
  ],
  spiritual: 'Edom\u2019s prophets warned a proud, seemingly unreachable people living among cliffs carved into solid rock that no fortress, however well-defended, puts anyone beyond God\u2019s reach. Petra\u2019s stunning defensibility makes that warning vivid in a way few other places can.',
  application: ['Where has security, position or achievement tempted you toward the pride Obadiah describes, the sense that nothing could "bring you down"?', 'Let Petra\u2019s layered history, Edomite, Nabataean, Roman, remind you that every human kingdom eventually passes, while God\u2019s purposes endure.'],
  topics: ['Edom', 'Obadiah', 'Nabataeans', 'Ancient Jordan'], characters: ['King Amaziah'], miracles: [], events: ['Amaziah\u2019s capture of Sela'],
  prayerAnchors: ['bring me down', 'carved into'],
  scripture: [
    { reference: '2 Kings 14:7', summary: 'King Amaziah of Judah captures Sela ("the rock") from Edom and renames it Joktheel.' },
    { reference: 'Obadiah 1:3', summary: 'Edom\u2019s pride in its rock-cut, seemingly unreachable homeland is challenged as no defense against God\u2019s judgment.' },
    { reference: 'Isaiah 16:1', summary: 'Tribute is sent "from Sela, across the desert," naming the same Edomite rock stronghold.' },
  ],
  prayer: 'Lord, Edom\u2019s pride was "carved into" solid rock, cliffs so defensible its people asked, "Who can bring me down to the ground?" Yet you reached even there. Search out any pride in me that feels carved into stone, impossible to reach, and bring me down gently into humility before you instead. Amen.',
  reflection: 'Where might God be asking you to come down from an elevated, well-defended sense of security?',
  reflectionQuestions: ['Obadiah challenges Edom\u2019s confidence that its rock fortress made it untouchable -- what "fortress" of your own might deserve the same challenge?', 'How does learning that Petra\u2019s famous facades postdate the biblical Edom change how you read Scripture\u2019s references to this region?'],
  interestingFacts: ['Petra\u2019s Treasury facade is carved directly into sandstone cliffs and is reached by walking through the narrow Siq gorge.', 'The Nabataeans, Arab traders who built Petra\u2019s monuments, thrived roughly from the 4th century BC to the 2nd century AD.', 'The Hebrew word "Sela," meaning "rock," is the term the Old Testament uses for a stronghold in Edom\u2019s territory, traditionally but not conclusively linked to Petra.'],
};

const masada: Pack = {
  ...base, id: 'dev-masada', name: 'Masada: Herod\u2019s Desert Fortress', country: 'Israel', region: 'Judean Desert, near the Dead Sea', category: 'Archaeological discoveries',
  modernSetting: 'Masada National Park, a flat-topped rock plateau rising above the western shore of the Dead Sea, reached by cable car or the winding Snake Path',
  identificationStatus: 'documented', coordinates: { lat: 31.3157, lng: 35.3534 },
  story: [
    'Herod the Great, the same king who rebuilt the Jerusalem Temple and who the Gospels record ordering the massacre of infants in Bethlehem, built Masada in the first century BC as a fortified desert palace and refuge, carving storerooms, bathhouses and a tiered palace into the edge of a sheer desert cliff above the Dead Sea.',
    'A century later, during the Jewish Revolt against Rome, a group of Jewish rebels known as the Sicarii seized Masada and held it as their last stronghold after Jerusalem and its Temple had already fallen in 70 AD. The Roman historian Josephus records that Roman legions besieged the plateau for months, building a massive earthen ramp still visible today, until the defenders\u2019 position became hopeless.',
    'According to Josephus, rather than surrender, the defenders chose mass suicide the night before the Romans breached the walls in 73 or 74 AD. Masada has since become a byword in Jewish memory for the cost of the Temple\u2019s destruction and the end of the revolt that began in the very city Jesus wept over, saying it did not know the things that would bring it peace.',
  ],
  heritage: [
    { basis: 'account', text: 'Luke 19:41-44 records Jesus weeping over Jerusalem and foretelling that Roman armies would one day encircle the city and "not leave one stone on another," a prophecy fulfilled when the Temple fell in 70 AD, the same war whose final chapter played out at Masada.' },
    { basis: 'account', text: 'Matthew 2:16 records Herod the Great, Masada\u2019s builder, ordering the massacre of young boys in Bethlehem after the magi\u2019s visit, the same ambitious and ruthless king whose fortress still stands above the Dead Sea.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Archaeological excavation at Masada has uncovered Herod\u2019s elaborate tiered northern palace, storerooms, a synagogue, and the Roman siege ramp and camps still visible at the base of the plateau, confirming the site described by the first-century historian Josephus.' },
    { basis: 'disputed', text: 'Some historians question details of Josephus\u2019s account of the mass suicide itself, since he was not present and relied on the testimony of a small number of survivors; the broader siege and the fortress\u2019s fall to Rome are not in serious dispute.' },
  ],
  spiritual: 'Masada stands as the final, grim postscript to the war Jesus foresaw when he wept over Jerusalem, a reminder that the Temple\u2019s destruction he foretold was not an abstract judgment but a real catastrophe whose last act played out on this desert cliff.',
  application: ['Jesus wept over a city that "did not know the things that make for peace" (Luke 19:42) -- where in your own life might you be missing what truly brings peace until it is too late?', 'Herod built Masada as an insurance policy against losing power; what defenses are you building in your own life instead of trusting God with your security?'],
  topics: ['Jewish Revolt', 'Herod the Great', 'Jerusalem\u2019s destruction', 'Josephus'], characters: ['Herod the Great'], miracles: [], events: ['The siege and fall of Masada, 73/74 AD'],
  prayerAnchors: ['make for peace', 'wept over'],
  scripture: [
    { reference: 'Luke 19:41-44', summary: 'Jesus weeps over Jerusalem, foretelling that enemies would one day encircle it and leave not one stone on another.' },
    { reference: 'Matthew 2:16', summary: 'Herod the Great, Masada\u2019s builder, orders the massacre of young boys in Bethlehem.' },
    { reference: 'Matthew 24:1-2', summary: 'Jesus foretells the Temple\u2019s destruction to his disciples, a prophecy fulfilled in the same war that ended at Masada.' },
  ],
  prayer: 'Lord, you wept over a city that did not know what would make for peace, and that war ended on a desert cliff with nothing left but ruins and memory. Teach me to recognize what truly brings peace before it is too late, and to trust you with my security rather than building my own Masada. Amen.',
  reflection: 'Jesus\u2019s tears over Jerusalem came before its fall, not after -- what warning might you be tempted to dismiss today that deserves your full attention now?',
  reflectionQuestions: ['Herod built an almost impregnable fortress, yet it fell; what "impregnable" security are you trusting in besides God?', 'How does knowing the Jewish Revolt\u2019s last chapter played out here change how you read Jesus\u2019s prophecy over Jerusalem in Luke 19 and Matthew 24?'],
  interestingFacts: ['Herod the Great built Masada\u2019s palace complex, carving storerooms, bathhouses and a three-tiered palace into the cliff face in the first century BC.', 'The Roman siege ramp built to breach Masada\u2019s walls during the Jewish Revolt is still visible at the base of the plateau today, one of the best-preserved Roman siege works in the world.', 'Masada was named a UNESCO World Heritage Site in 2001 for its well-preserved Herodian architecture and the completeness of the Roman siege works surrounding it.'],
};

const rows: Row[] = [
  { id: 'dev-gethsemane-olive-harvest', title: 'Gethsemane: the olive press in autumn', url: 'https://www.youtube.com/shorts/2hyRFNAJ2js', creator: 'Christian Media Center - English', profile: 'https://www.youtube.com/@ChristianMediaCenterEnglish', method: OEMBED.youtube, pack: gethsemane },
  { id: 'dev-mount-of-olives-short', title: 'The Mount of Olives above Jerusalem', url: 'https://www.youtube.com/shorts/0sh42flfjkw', creator: 'Holy Christian Places', profile: 'https://www.youtube.com/@HolyChristianPlaces', method: OEMBED.youtube, pack: mountOfOlives },
  { id: 'dev-golgotha-tiktok', title: 'Golgotha inside the Holy Sepulchre', url: 'https://www.tiktok.com/@lasrutasdeandre/video/7494510998678670598', creator: '@lasrutasdeandre', profile: 'https://www.tiktok.com/@lasrutasdeandre', method: OEMBED.tiktok, pack: golgotha },
  { id: 'dev-nativity-grotto-tiktok', title: 'The Grotto of the Nativity in Bethlehem', url: 'https://www.tiktok.com/@eastern.christians/video/7450472447817633042', creator: '@eastern.christians', profile: 'https://www.tiktok.com/@eastern.christians', method: OEMBED.tiktok, pack: nativity },
  { id: 'dev-sea-of-galilee-fb', title: 'The Sea of Galilee, where miracles happened', url: 'https://www.facebook.com/i24newsEN/videos/the-sea-of-miracles-sea-of-galilee/241605744481474/', creator: 'i24NEWS English (Facebook Page)', profile: 'https://www.facebook.com/i24newsEN', method: OEMBED.facebook, pack: sea },
  { id: 'dev-galilee-storm-fb', title: 'Clouds and rainbows over the Sea of Galilee', url: 'https://www.facebook.com/HolyLandPilgrim/videos/rain-clouds-and-rainbows-over-the-sea-of-galilee/313748719588869/', creator: 'HolyLandPilgrim (Facebook Page)', profile: 'https://www.facebook.com/HolyLandPilgrim', method: OEMBED.facebook, pack: galileeStorm },
  { id: 'dev-galilee-shore-fb', title: 'Drone view of the Galilee shore', url: 'https://www.facebook.com/ChristiansUnitedforIsrael/videos/amazing-drone-footage-over-the-sea-of-galilee/485140749869966/', creator: 'Christians United for Israel (Facebook Page)', profile: 'https://www.facebook.com/ChristiansUnitedforIsrael', method: OEMBED.facebook, pack: galileeShore },
  { id: 'dev-bethlehem-tiktok-2', title: 'Bethlehem, the town of David', url: 'https://www.tiktok.com/@viajeporconta/video/7220068054150008070', creator: '@viajeporconta', profile: 'https://www.tiktok.com/@viajeporconta', method: OEMBED.tiktok, pack: bethlehemNotNazareth },
  { id: 'dev-capernaum-short', title: 'Capernaum and a boat ride on the lake', url: 'https://www.youtube.com/shorts/LKthZMewFQs', creator: 'christvisua', profile: 'https://www.youtube.com/@christvisua', method: OEMBED.youtube, pack: capernaum },
  { id: 'dev-galilee-ancient-short', title: 'Ancient wonders of the Sea of Galilee', url: 'https://www.youtube.com/shorts/gngOh2hFEEs', creator: 'Patheos', profile: 'https://www.youtube.com/@PatheosOfficial', method: OEMBED.youtube, pack: galileeAncient },
  { id: 'dev-fb-galilee-boat-holylandspirit', title: 'The ancient Galilee Boat, carried by the Sea for thousands of years', url: 'https://www.facebook.com/reel/40032329816357892/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: galileeAncient },
  // Owner-supplied Facebook Reels (content/sourcing/owner-7-reels.md in the private content repo), added after
  // Priority-1 playback testing confirmed each one genuinely plays. Reel #1 ("Video Unavailable", a genuine
  // Facebook-side content-ownership restriction) and reel #2 (a /posts/ photo post, format 'photo' -- not
  // actually a video Reel at all, despite earlier loosely calling it "played") are both deliberately excluded:
  // the vertical-only video standard (isVerticalEligible) only accepts facebook format 'reel'.
  { id: 'dev-fb-owner-sodom-1', title: 'Gomorrah, by the Dead Sea', url: 'https://www.facebook.com/reel/2050358702333009/', creator: 'Walk with Grace', profile: 'https://www.facebook.com/', method: OEMBED.facebook, pack: sodom },
  { id: 'dev-fb-owner-sodom-2', title: 'Sodom and Gomorrah', url: 'https://www.facebook.com/reel/4300926116831998/', creator: 'Dimitris.Tours Holy Land', profile: 'https://www.facebook.com/', method: OEMBED.facebook, pack: sodom },
  { id: 'dev-fb-owner-jacobswell', title: 'Jacob\u2019s Well, Sychar', url: 'https://www.facebook.com/reel/1434884874952368/', creator: 'Dimitris.Tours Holy Land', profile: 'https://www.facebook.com/', method: OEMBED.facebook, pack: samaritanWell },
  { id: 'dev-fb-owner-gethsemane', title: 'The Garden of Gethsemane', url: 'https://www.facebook.com/reel/1670572740769505/', creator: 'Dimitris.Tours Holy Land', profile: 'https://www.facebook.com/', method: OEMBED.facebook, pack: gethsemane },
  { id: 'dev-fb-owner-ascension', title: 'Chapel of the Ascension', url: 'https://www.facebook.com/reel/1841841017217239/', creator: 'Visit Israel From Your Home', profile: 'https://www.facebook.com/', method: OEMBED.facebook, pack: mountOfOlives },
  { id: 'dev-fb-mount-of-olives-overlook', title: 'Mount of Olives, Jerusalem', url: 'https://www.facebook.com/reel/1190169150153820/', creator: 'Visit Israel From Your Home', profile: 'https://www.facebook.com/', method: OEMBED.facebook, pack: mountOfOlives },
  { id: 'dev-fb-mount-of-olives-annie-israel-diary', title: 'Beautiful view of Jerusalem from Mount of Olives', url: 'https://www.facebook.com/reel/1532675348881777/', creator: 'Annie Israel Diary', profile: 'https://www.facebook.com/profile.php?id=100076593692226', method: OEMBED.facebook, pack: mountOfOlives },
  { id: 'dev-fb-mount-of-olives-visitisrael-cemetery', title: 'Mount of Olives Jerusalem, overlooking the ancient Jewish Cemetery', url: 'https://www.facebook.com/reel/4635720013362255/', creator: 'Visit Israel From Your Home', profile: 'https://www.facebook.com/', method: OEMBED.facebook, pack: mountOfOlives },
  // 2026-12-23 correction: the 23 Facebook Reels sourced 2026-12-22/23 (dramatized/animated/AI Bible-story
  // retellings and one The Chosen movie clip) were removed from this active dev feed per the explicit
  // 2026-12-23 strategic correction: FaithScroll's Facebook content must be authentic documentary/educational
  // material (real location footage, archaeologists, historians, tour guides), never movie clips, cinematic
  // reenactments, animated retellings or AI-generated scenes, regardless of engagement. The full removed list
  // and its replacement with authentic content is recorded in content/sourcing/ in the private content repo.
  // 2026-12-23 authentic-travel sourcing batch 1 (see content/sourcing/2026-12-23-authentic-travel-batch-01.md
  // in the private content repo for full engagement records): real creator/tourism-board location footage,
  // verified against the revised engagement floor (>=10,000 likes/reactions, >=100 comments), integrated here
  // only where it genuinely matches an existing LocationPack.
  { id: 'dev-fb-upperroom-lastsupper-room', title: 'Room of the Last Supper, Jerusalem', url: 'https://www.facebook.com/reel/1213103494475398/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: upperRoom },
  { id: 'dev-fb-nazareth-annunciation', title: 'Nazareth, the Church of the Annunciation', url: 'https://www.facebook.com/reel/1194566243230796/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: nazareth },
  { id: 'dev-fb-golgotha-garden-tomb', title: 'The Garden Tomb, Jerusalem', url: 'https://www.facebook.com/reel/1280093517278756/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: golgotha },
  { id: 'dev-fb-golgotha-garden-tomb-2', title: 'The Garden Tomb: a quiet garden, a meaningful stop in Jerusalem', url: 'https://www.facebook.com/reel/1630416885444801/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: golgotha },
  { id: 'dev-fb-golgotha-garden-tomb-3', title: 'Walking through the quiet garden where tradition holds Jesus\u2019 burial is remembered', url: 'https://www.facebook.com/reel/1519908065671186/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: golgotha },
  { id: 'dev-fb-golgotha-garden-tomb-4', title: 'Where tradition holds that Jesus was buried after His crucifixion', url: 'https://www.facebook.com/reel/2903077340057815/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: golgotha },
  { id: 'dev-golgotha-garden-tomb-inside-short', title: 'Inside the Burial Site of Jesus: The Garden Tomb, Jerusalem', url: 'https://www.youtube.com/shorts/8VO6VI8WiPo', creator: 'Walk the Bible', profile: 'https://www.youtube.com/@WalktheBible', method: OEMBED.youtube, pack: golgotha },
  { id: 'dev-fb-nativity-annie', title: 'The Church of the Nativity, Bethlehem', url: 'https://www.facebook.com/reel/1839398640604188/', creator: 'Annie Israel Diary', profile: 'https://www.facebook.com/profile.php?id=100076593692226', method: OEMBED.facebook, pack: nativity },
  { id: 'dev-fb-bethlehem-christmas-parade', title: 'Christmas parade in Bethlehem', url: 'https://www.facebook.com/reel/1187171790457601/', creator: 'Eastern Christians', profile: 'https://www.facebook.com/Eastern.christians', method: OEMBED.facebook, pack: nativity },
  { id: 'dev-fb-beitjala-stnicholas', title: 'The Feast of Saint Nicholas, Beit Jala', url: 'https://www.facebook.com/reel/1043511045463952/', creator: 'Eastern Christians', profile: 'https://www.facebook.com/Eastern.christians', method: OEMBED.facebook, pack: nativity },
  { id: 'dev-fb-bethlehem-door-of-humility', title: 'Bethlehem, Where Jesus Was Born', url: 'https://www.facebook.com/reel/4798246403832300/', creator: 'Visit Israel From Your Home', profile: 'https://www.facebook.com/', method: OEMBED.facebook, pack: nativity },
  { id: 'dev-fb-bethlehem-artzabox', title: 'Come with us to Bethlehem, where Christmas began', url: 'https://www.facebook.com/reel/1197558536558491/', creator: 'Artzabox - Experience Israel', profile: 'https://www.facebook.com/artzabox', method: OEMBED.facebook, pack: nativity },
  { id: 'dev-fb-bethlehem-nativity-grotto-entrance', title: 'Bethlehem! Church of Nativity!', url: 'https://www.facebook.com/reel/1929734271544967/', creator: 'Visit Israel From Your Home', profile: 'https://www.facebook.com/', method: OEMBED.facebook, pack: nativity },  { id: 'dev-fb-abuna-yemata-guh', title: 'The barefoot climb to Abuna Yemata Guh', url: 'https://www.facebook.com/reel/967411578968567/', creator: 'Reta Alemu', profile: 'https://www.facebook.com/retaalemutesfaye', method: OEMBED.facebook, pack: abunaYemataGuh },
  { id: 'dev-fb-cappadocia-balloons', title: 'Sunrise over Cappadocia', url: 'https://www.facebook.com/reel/1655413846077295/', creator: 'Cappadocia/Turkey', profile: 'https://www.facebook.com/Cappadociacalling', method: OEMBED.facebook, pack: cappadociaTurkey },
  { id: 'dev-fb-cappadocia-balloon-inflating', title: 'A sunrise you\u2019ll never forget', url: 'https://www.facebook.com/reel/29277545558593931/', creator: 'Cappadocia/Turkey', profile: 'https://www.facebook.com/Cappadociacalling', method: OEMBED.facebook, pack: cappadociaTurkey },
  { id: 'dev-fb-cappadocia-447am', title: '4:47am in Cappadocia', url: 'https://www.facebook.com/reel/3076721229340492/', creator: 'Cappadocia/Turkey', profile: 'https://www.facebook.com/Cappadociacalling', method: OEMBED.facebook, pack: cappadociaTurkey },
  { id: 'dev-fb-malta-valletta', title: 'Valletta, Malta', url: 'https://www.facebook.com/reel/1731126615391475/', creator: 'Visit Malta', profile: 'https://www.facebook.com/visitmalta', method: OEMBED.facebook, pack: maltaValletta },
  { id: 'dev-fb-grand-egyptian-museum', title: 'Inside the Grand Egyptian Museum', url: 'https://www.facebook.com/reel/847664480947196/', creator: 'Travel Egypt Vibes - Visit Egypt', profile: 'https://www.facebook.com/travelegyptvibes', method: OEMBED.facebook, pack: grandEgyptianMuseum },
  { id: 'dev-fb-meteora-aerial', title: 'A monastery atop the rocks of Meteora', url: 'https://www.facebook.com/reel/1214352451042020/', creator: 'Meteora / Kalabaka / Greece', profile: 'https://www.facebook.com/MeteoraKalampakaGreece', method: OEMBED.facebook, pack: meteoraGreece },
  { id: 'dev-fb-meteora-cliffside', title: 'Perched above a sheer drop at Meteora', url: 'https://www.facebook.com/reel/2037565903604781/', creator: 'Meteora / Kalabaka / Greece', profile: 'https://www.facebook.com/MeteoraKalampakaGreece', method: OEMBED.facebook, pack: meteoraGreece },
  { id: 'dev-fb-kedelit-gebre-menfes-kidus', title: 'Inside a flood-damaged ancient cave church', url: 'https://www.facebook.com/reel/1155243492378529/', creator: 'Lalibela', profile: 'https://www.facebook.com/St.lalibela', method: OEMBED.facebook, pack: kedelitGebreMenfesKidus },
  { id: 'dev-fb-kedelit-priest-staff', title: 'A priest at the ancient Kedelit cave church', url: 'https://www.facebook.com/reel/2373613379747528/', creator: 'Lalibela', profile: 'https://www.facebook.com/St.lalibela', method: OEMBED.facebook, pack: kedelitGebreMenfesKidus },
  { id: 'dev-fb-shepherds-field-jaimashi', title: 'Shepherds\u2019 Field, Bethlehem', url: 'https://www.facebook.com/reel/2097015954281489/', creator: 'Jaimashi Kancha', profile: 'https://www.facebook.com/israel.revelationrai', method: OEMBED.facebook, pack: ruthShepherdsField },
  { id: 'dev-fb-gethsemane-olives-detail', title: 'The ancient olive trees of Gethsemane', url: 'https://www.facebook.com/reel/1586091839473059/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: gethsemane },
  { id: 'dev-fb-gethsemane-standing-where-jesus-prayed', title: 'Garden of Gethsemane, Jerusalem', url: 'https://www.facebook.com/reel/1598035004959206/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: gethsemane },
  { id: 'dev-fb-gethsemane-the-night-before', title: 'The Garden of Gethsemane, where Jesus prayed before His crucifixion', url: 'https://www.facebook.com/reel/1010597854783913/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: gethsemane },
  { id: 'dev-fb-gethsemane-where-jesus-prayed-arrest', title: 'Where Jesus prayed the night of His arrest', url: 'https://www.facebook.com/reel/2337676269985373/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: gethsemane },
  { id: 'dev-fb-gethsemane-foot-of-mount-of-olives', title: 'At the foot of the Mount of Olives: the Garden of Gethsemane', url: 'https://www.facebook.com/reel/1059554819769827/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: gethsemane },
  { id: 'dev-fb-gethsemane-why-did-jesus-choose', title: 'Why did Jesus choose to pray in the Garden of Gethsemane?', url: 'https://www.facebook.com/reel/1073885931340126/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: gethsemane },
  { id: 'dev-gethsemane-betrayed-short', title: 'Where Jesus was betrayed: Garden of Gethsemane, Jerusalem', url: 'https://www.youtube.com/shorts/8a-NnRmsgHI', creator: 'Walk the Bible', profile: 'https://www.youtube.com/@WalktheBible', method: OEMBED.youtube, pack: gethsemane },
  { id: 'dev-ig-gethsemane-sanjit-kidron-olives', title: 'Ancient olive groves in the Kidron Valley', url: 'https://www.instagram.com/reels/DhK5tbyJisI/', creator: 'Sanjit Gurung', profile: 'https://www.instagram.com/sanjit_urion/', method: OEMBED.instagram, pack: gethsemane },
  { id: 'dev-ig-gethsemane-sanjit-church-all-nations', title: 'The Church of All Nations at Gethsemane', url: 'https://www.instagram.com/reels/DhF3G5GoMTD/', creator: 'Sanjit Gurung', profile: 'https://www.instagram.com/sanjit_urion/', method: OEMBED.instagram, pack: gethsemane },
  { id: 'dev-fb-ephesus-keilah', title: 'Ephesus, where Paul wrote to the church', url: 'https://www.facebook.com/reel/1464209322131368/', creator: 'Keilah Jude', profile: 'https://www.facebook.com/KeilahJude', method: OEMBED.facebook, pack: ephesus },
  { id: 'dev-fb-josephs-granaries-giza', title: 'The Pyramids of Giza, Egypt', url: 'https://www.facebook.com/reel/854422320328260/', creator: 'Travel Egypt with aladdin', profile: 'https://www.facebook.com/profile.php?id=100063832974059', method: OEMBED.facebook, pack: josephGranaries },
  // 2026-12-23 authentic-travel sourcing batch 2 (see content/sourcing/2026-12-23-authentic-travel-batch-01.md):
  { id: 'dev-fb-capernaum-spirit-holyland', title: 'Capernaum, the Town of Jesus', url: 'https://www.facebook.com/reel/2122025025102503/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: capernaum },
  { id: 'dev-fb-capernaum-ruthalfaro', title: 'Singing at the synagogue of Capernaum', url: 'https://www.facebook.com/reel/1174065885278968/', creator: 'Ruth Alfaro', profile: 'https://www.facebook.com/Ruth.Alfaro.Oficial', method: OEMBED.facebook, pack: capernaum },
  { id: 'dev-fb-capernaum-advent-holylandspirit', title: 'Capernaum, on the shores of the Sea of Galilee', url: 'https://www.facebook.com/reel/3114307205583403/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: capernaum },
  { id: 'dev-fb-capernaum-town-of-jesus-2', title: 'Capernaum, Galilee: the town of Jesus', url: 'https://www.facebook.com/reel/2236657013841059/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: capernaum },
  { id: 'dev-fb-capernaum-stand-inside-stories', title: 'Capernaum: where you don\u2019t just hear the stories, you stand inside them', url: 'https://www.facebook.com/reel/1399749755546419/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: capernaum },
  // 2026-12-23 authentic-travel sourcing batch 3: new LocationPacks built for 5 previously-pending Reels
  // (see content/sourcing/2026-12-23-authentic-travel-batch-01.md in the private content repo).
  { id: 'dev-fb-jerusalem-oldcity-mornings', title: 'Early mornings in Jerusalem\u2019s Old City', url: 'https://www.facebook.com/reel/8844517009006778/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: jerusalemOldCity },
  { id: 'dev-fb-jerusalem-oldcity-market', title: 'Walking through the Old City of Jerusalem', url: 'https://www.facebook.com/reel/1168881702303891/', creator: 'Visit Israel From Your Home', profile: 'https://www.facebook.com/theAppleOfGodsEyeIsraelLover', method: OEMBED.facebook, pack: jerusalemOldCity },
  { id: 'dev-fb-jerusalem-christmas-tree', title: 'Christmas officially begins in Jerusalem', url: 'https://www.facebook.com/reel/41490147710584351/', creator: 'Artzabox - Experience Israel', profile: 'https://www.facebook.com/artzabox', method: OEMBED.facebook, pack: jerusalemOldCity },
  { id: 'dev-fb-jerusalem-sending-our-love', title: 'Sending our love from Jerusalem', url: 'https://www.facebook.com/reel/704516265519306/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: jerusalemOldCity },
  { id: 'dev-fb-jerusalem-take-me-to', title: 'Take me to Jerusalem', url: 'https://www.facebook.com/reel/1694397921843263/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: jerusalemOldCity },
  { id: 'dev-fb-jerusalem-visitisrael-magnificent', title: 'Magnificent city of Jerusalem', url: 'https://www.facebook.com/reel/1895970694786105/', creator: 'Visit Israel From Your Home', profile: 'https://www.facebook.com/', method: OEMBED.facebook, pack: jerusalemOldCity },
  { id: 'dev-fb-jerusalem-visitisrael-oldcity', title: 'Walking the Old City streets of Jerusalem', url: 'https://www.facebook.com/reel/1522782243061933/', creator: 'Visit Israel From Your Home', profile: 'https://www.facebook.com/', method: OEMBED.facebook, pack: jerusalemOldCity },
  { id: 'dev-fb-jerusalem-visitisrael-ancient-olive', title: 'An ancient olive tree in Jerusalem', url: 'https://www.facebook.com/reel/1649319103081808/', creator: 'Visit Israel From Your Home', profile: 'https://www.facebook.com/', method: OEMBED.facebook, pack: jerusalemOldCity },
  { id: 'dev-ig-jerusalem-sanjit-eternal-capital', title: 'Jerusalem, Eternal Capital of Israel', url: 'https://www.instagram.com/reels/DCecZwPNsJE/', creator: 'Sanjit Gurung', profile: 'https://www.instagram.com/sanjit_urion/', method: OEMBED.instagram, pack: jerusalemOldCity },
  { id: 'dev-ig-jerusalem-sanjit-damascus-gate', title: 'Old City Jerusalem by the Damascus Gate', url: 'https://www.instagram.com/reels/C-YGQs3t_FK/', creator: 'Sanjit Gurung', profile: 'https://www.instagram.com/sanjit_urion/', method: OEMBED.instagram, pack: jerusalemOldCity },
  { id: 'dev-ig-jerusalem-sanjit-golden-stones', title: 'Golden stones and timeless history in Jerusalem', url: 'https://www.instagram.com/reels/DhVNayAFl-i/', creator: 'Sanjit Gurung', profile: 'https://www.instagram.com/sanjit_urion/', method: OEMBED.instagram, pack: jerusalemOldCity },
  { id: 'dev-ig-jerusalem-sanjit-damascus-gate-night', title: 'The Damascus Gate at evening', url: 'https://www.instagram.com/reels/Dg5k5wMhSWe/', creator: 'Sanjit Gurung', profile: 'https://www.instagram.com/sanjit_urion/', method: OEMBED.instagram, pack: jerusalemOldCity },
  { id: 'dev-fb-tel-megiddo-armageddon', title: 'Tel Megiddo, site of Armageddon', url: 'https://www.facebook.com/reel/2735262033514114/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: telMegiddo },
  { id: 'dev-fb-tel-megiddo-ruins-2', title: 'The place that gave Armageddon its name', url: 'https://www.facebook.com/reel/2107284419898655/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: telMegiddo },
  { id: 'dev-fb-karnak-temple-overegypt', title: 'Karnak Temple, ancient Thebes', url: 'https://www.facebook.com/reel/1044349941636682/', creator: 'Over Egypt', profile: 'https://www.facebook.com/overegypt', method: OEMBED.facebook, pack: karnakTemple },
  { id: 'dev-fb-petra-treasury', title: 'Petra, arriving at the Treasury', url: 'https://www.facebook.com/reel/822241902245310/', creator: 'Petra - Jordan', profile: 'https://www.facebook.com/Petra.Jordan', method: OEMBED.facebook, pack: petraJordan },
  { id: 'dev-fb-petra-magic', title: 'Walking the Siq into Petra', url: 'https://www.facebook.com/reel/2549184878905616/', creator: 'Petra - Jordan', profile: 'https://www.facebook.com/Petra.Jordan', method: OEMBED.facebook, pack: petraJordan },
  { id: 'dev-fb-petra-treasury-afterrain', title: 'The Treasury after the rain', url: 'https://www.facebook.com/reel/1663513691906488/', creator: 'Petra - Jordan', profile: 'https://www.facebook.com/Petra.Jordan', method: OEMBED.facebook, pack: petraJordan },
  { id: 'dev-fb-petra-only-here', title: 'Inside a rock-cut chamber at Petra', url: 'https://www.facebook.com/reel/1491385882955800/', creator: 'Petra - Jordan', profile: 'https://www.facebook.com/Petra.Jordan', method: OEMBED.facebook, pack: petraJordan },
  { id: 'dev-fb-petra-rainy-siq', title: 'A Rainy Day in Petra', url: 'https://www.facebook.com/reel/1148992821362888/', creator: 'Petra - Jordan', profile: 'https://www.facebook.com/Petra.Jordan', method: OEMBED.facebook, pack: petraJordan },
  { id: 'dev-fb-petra-right-now', title: 'Petra right now', url: 'https://www.facebook.com/reel/1171212835330656/', creator: 'Petra - Jordan', profile: 'https://www.facebook.com/Petra.Jordan', method: OEMBED.facebook, pack: petraJordan },
  { id: 'dev-fb-galilee-advent-holylandspirit', title: 'The Sea of Galilee at sunrise', url: 'https://www.facebook.com/reel/1199742382580955/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: sea },
  { id: 'dev-fb-bethphage-holylandspirit', title: 'Bethphage, on the Mount of Olives', url: 'https://www.facebook.com/reel/1484194899761955/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: triumphalEntry },
  { id: 'dev-triumphal-entry-golden-gate-short', title: 'The Golden Gate: where the Messiah enters Jerusalem', url: 'https://www.youtube.com/shorts/D9cQ6Q371bg', creator: 'Walk the Bible', profile: 'https://www.youtube.com/@WalktheBible', method: OEMBED.youtube, pack: triumphalEntry },
  // 2026-12-23 authentic-travel sourcing batch 4: expanded search by destination name rather than
  // Christian/biblical keywords, per instruction (see content/sourcing/2026-12-23-authentic-travel-batch-01.md).
  { id: 'dev-fb-damascus-old-city-mysyria', title: 'Old Damascus, the street called Straight', url: 'https://www.facebook.com/reel/1191014660267812/', creator: 'MY SYRIA', profile: 'https://www.facebook.com/mysyriaofficial', method: OEMBED.facebook, pack: damascusSaul },
  { id: 'dev-fb-smyrna-agora-bermina', title: 'Smyrna\u2019s ancient agora, Izmir', url: 'https://www.facebook.com/reel/1324617569854999/', creator: 'Bermina Channel', profile: 'https://www.facebook.com/profile.php?id=61587954716313', method: OEMBED.facebook, pack: smyrna },
  // 2026-12-23 batch 5: owner-approved integration of 1 primary-tier find (new Lalibela pack) and
  // 3 secondary-tier candidates, per content/sourcing/2026-12-23-authentic-travel-batch-01.md.
  { id: 'dev-fb-lalibela-jessmelu', title: 'The rock-hewn churches of Lalibela, Ethiopia', url: 'https://www.facebook.com/reel/3549173755233945/', creator: 'Jess Melu', profile: 'https://www.facebook.com/jessmelu1', method: OEMBED.facebook, pack: lalibelaEthiopia },
  { id: 'dev-fb-lalibela-feast-procession', title: 'Celebrating the feast of Saint Lalibela', url: 'https://www.facebook.com/reel/1514461117485324/', creator: 'Lalibela', profile: 'https://www.facebook.com/St.lalibela', method: OEMBED.facebook, pack: lalibelaEthiopia },
  { id: 'dev-fb-aksum-retaalemu', title: 'The underground burial chambers of the Obelisks of Axum', url: 'https://www.facebook.com/reel/1229176922161770/', creator: 'Reta Alemu', profile: 'https://www.facebook.com/retaalemutesfaye', method: OEMBED.facebook, pack: aksumEthiopia },
  { id: 'dev-fb-corinth-keilahjude', title: 'Ancient Corinth, Greece', url: 'https://www.facebook.com/reel/1668624661025937/', creator: 'Keilah Jude', profile: 'https://www.facebook.com/KeilahJude', method: OEMBED.facebook, pack: corinth },
  { id: 'dev-fb-patmos-drivethruhistory', title: 'The Cave of Revelation, Patmos', url: 'https://www.facebook.com/reel/596799073411966/', creator: 'Drive Thru History (Dave Stotts)', profile: 'https://www.facebook.com/drivethruhistory', method: OEMBED.facebook, pack: patmos },
  { id: 'dev-fb-malta-stpauls-ruchiranuwan', title: 'St. Paul\u2019s church, Malta', url: 'https://www.facebook.com/reel/1584345532870028/', creator: 'Ruchira Nuwan', profile: 'https://www.facebook.com/of.gods1', method: OEMBED.facebook, pack: maltaShipwreck },
  // 2026-12-23 batch 7: African Christian heritage and Paul's missionary journeys/Persia sourcing pass,
  // under standing owner approval for both engagement tiers (content/sourcing/2026-12-23-authentic-travel-batch-01.md).
  // Note: a qualifying Axum obelisks Reel (Reta Alemu) was found but held back rather than attached to this
  // Lalibela pack -- Axum's obelisks are a distinct, earlier Aksumite-era site, and forcing it into the
  // Lalibela pack would be the "inaccurate association" the owner's instructions warn against. Logged for a
  // separate Axum LocationPack proposal instead.
  { id: 'dev-fb-philippi-ruins-ferriol', title: 'The Archaeological Site of Philippi', url: 'https://www.facebook.com/reel/669846208806665/', creator: 'Jonathan S. Ferriol', profile: 'https://www.facebook.com/bishopjsf14', method: OEMBED.facebook, pack: philippi },
  { id: 'dev-fb-persepolis-gateofnations', title: 'Persepolis, the Gate of All Nations', url: 'https://www.facebook.com/reel/1565800468339344/', creator: 'Iran | \u0627\u06cc\u0631\u0627\u0646', profile: 'https://www.facebook.com/Iran', method: OEMBED.facebook, pack: persepolisCyrus },
  { id: 'dev-fb-thessaloniki-andekora', title: 'Thessaloniki, by the waterfront', url: 'https://www.facebook.com/reel/2951601998540243/', creator: 'Andekora Greece', profile: 'https://www.facebook.com/byandekora', method: OEMBED.facebook, pack: thessalonicaBerea },
  { id: 'dev-cana-wedding-church', title: 'Wedding Church at Cana, Jesus\u2019s first miracle', url: 'https://www.youtube.com/shorts/D4KSR0MQzOg', creator: 'Vlad Vlogs', profile: 'https://www.youtube.com/results?search_query=Vlad+Vlogs', method: OEMBED.youtube, pack: canaPack },
  { id: 'dev-fb-cana-dimitristours', title: 'The stone water jars at Cana, where Jesus turned water into wine', url: 'https://www.facebook.com/reel/1009320041009117/', creator: 'dimitris_tours (Jerusalem Tour Guide)', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.facebook, pack: canaPack },
  { id: 'dev-jordan-baptism-short', title: 'The Jordan River, the baptismal site of Jesus', url: 'https://www.youtube.com/shorts/pvWjquvWqlQ', creator: 'kingsmedia tv', profile: 'https://www.youtube.com/results?search_query=kingsmedia+tv', method: OEMBED.youtube, pack: jordanPack },
  { id: 'dev-fb-jordan-visitisrael', title: 'Jordan River Baptismal Site of Jesus (Yardenit)', url: 'https://www.facebook.com/reel/1499421104465319/', creator: 'Visit Israel From Your Home', profile: 'https://www.facebook.com/theAppleOfGodsEyeIsraelLover', method: OEMBED.facebook, pack: jordanPack },
  { id: 'dev-fb-jordan-yardenit-advent', title: 'Advent Calendar Day 2: Yardenit, the baptismal site on the Jordan River', url: 'https://www.facebook.com/reel/1720504186334928/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: jordanPack },
  { id: 'dev-fb-beatitudes-holylandspirit', title: 'Standing where Jesus taught the Beatitudes', url: 'https://www.facebook.com/reel/1469133281833727/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: beatitudesPack },
  { id: 'dev-fb-beatitudes-advent-holylandspirit', title: 'The Mount of Beatitudes, overlooking the Sea of Galilee', url: 'https://www.facebook.com/reel/1679022727285735/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: beatitudesPack },
  { id: 'dev-beatitudes-short', title: 'The Mount of Beatitudes', url: 'https://www.youtube.com/shorts/l9Y7hH_LN2M', creator: 'Liberty Baptist Church of Rock Falls, IL', profile: 'https://www.youtube.com/results?search_query=Liberty+Baptist+Church+Rock+Falls', method: OEMBED.youtube, pack: beatitudesPack },
  { id: 'dev-fb-tabgha-artzabox', title: 'Where Jesus performed the miracle of the Fish & Loaves, Tabgha', url: 'https://www.facebook.com/reel/1697047488219579/', creator: 'Artzabox - Experience Israel', profile: 'https://www.facebook.com/artzabox', method: OEMBED.facebook, pack: feeding5000Pack },
  { id: 'dev-tabgha-multiplication', title: 'Church of the Multiplication, Tabgha', url: 'https://www.youtube.com/shorts/p2rvx4YC1sY', creator: 'Walk the Bible', profile: 'https://www.youtube.com/results?search_query=Walk+the+Bible', method: OEMBED.youtube, pack: feeding5000Pack },
  { id: 'dev-elah-david-goliath', title: 'The Valley of Elah, where David fought Goliath', url: 'https://www.youtube.com/shorts/xIAt8s8nVBg', creator: 'Journey to Holyland', profile: 'https://www.youtube.com/results?search_query=Journey+to+Holyland', method: OEMBED.youtube, pack: elah },
  { id: 'dev-patmos-cave-apocalypse', title: 'The Cave of the Apocalypse, Patmos', url: 'https://www.youtube.com/shorts/KWxdVBM2xZI', creator: 'Yacht Life \u2022 Travel \u2022 Life at Sea', profile: 'https://www.youtube.com/results?search_query=Yacht+Life+Travel+Life+at+Sea', method: OEMBED.youtube, pack: patmos },
  { id: 'dev-mount-of-temptation-short', title: 'Mount of Temptation, where Jesus fasted 40 days', url: 'https://www.youtube.com/shorts/2jn36K16fZE', creator: 'christvisua', profile: 'https://www.youtube.com/@christvisua', method: OEMBED.youtube, pack: temptation },
  { id: 'dev-fb-judean-wilderness-holylandspirit', title: 'The Judean Wilderness', url: 'https://www.facebook.com/reel/1927600928217817/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: temptation },
  { id: 'dev-mount-sinai-short', title: 'Saint Catherine\u2019s Monastery at Mount Sinai', url: 'https://www.youtube.com/shorts/yH0wdLGP0iQ', creator: 'Holy Land with Paul & Laura', profile: 'https://www.youtube.com/results?search_query=Holy+Land+with+Paul+and+Laura', method: OEMBED.youtube, pack: sinai },
  { id: 'dev-fb-sinai-easternchristians', title: 'Sunrise at the summit of Mount Sinai', url: 'https://www.facebook.com/reel/2300348843775039/', creator: 'Eastern Christians', profile: 'https://www.facebook.com/Eastern.christians', method: OEMBED.facebook, pack: sinai },
  { id: 'dev-mount-nebo-short', title: 'Mount Nebo, where Moses saw the Promised Land', url: 'https://www.youtube.com/shorts/Wak22Idb7O4', creator: 'TolsCreates', profile: 'https://www.youtube.com/results?search_query=TolsCreates', method: OEMBED.youtube, pack: nebo },
  { id: 'dev-bethany-lazarus-short', title: 'Bethany, Tomb of Lazarus', url: 'https://www.youtube.com/shorts/OAb-i5dzVzs', creator: 'HolyLandSite', profile: 'https://www.youtube.com/results?search_query=HolyLandSite', method: OEMBED.youtube, pack: bethanyLazarus },
  { id: 'dev-garden-tomb-short', title: 'The Garden Tomb, Jerusalem', url: 'https://www.youtube.com/shorts/6wuMgYaMZjc', creator: 'Walk the Bible', profile: 'https://www.youtube.com/results?search_query=Walk+the+Bible', method: OEMBED.youtube, pack: golgotha },
  { id: 'dev-mount-carmel-muhraka-short', title: 'Up Mount Carmel to the Muhraka monastery', url: 'https://www.youtube.com/shorts/KeIqosUCuOE', creator: 'Come To Israel', profile: 'https://www.youtube.com/results?search_query=Come+To+Israel', method: OEMBED.youtube, pack: mountCarmel },
  { id: 'dev-ig-mount-carmel-sanjit-cliffs', title: 'Mount Carmel: cliffs above the coast', url: 'https://www.instagram.com/reels/DhGXbUvwMda/', creator: 'Sanjit Gurung', profile: 'https://www.instagram.com/sanjit_urion/', method: OEMBED.instagram, pack: mountCarmel },
  { id: 'dev-nativity-church-short', title: 'Bethlehem: the Church of the Nativity', url: 'https://www.youtube.com/shorts/Ut91_fcCsaQ', creator: 'Ed Fischer', profile: 'https://www.youtube.com/results?search_query=Ed+Fischer', method: OEMBED.youtube, pack: nativity },
  { id: 'dev-nativity-birth-story-short', title: 'Jesus\u2019 Birth Story, Bethlehem: the hidden room under the Church', url: 'https://www.youtube.com/shorts/dRLNMhAEVWw', creator: 'Walk the Bible', profile: 'https://www.youtube.com/@WalktheBible', method: OEMBED.youtube, pack: nativity },
  { id: 'dev-nativity-birth-place-short', title: 'Jesus\u2019 Birth Place, Bethlehem: going down into the Grotto', url: 'https://www.youtube.com/shorts/TfHsaVRDzH0', creator: 'Walk the Bible', profile: 'https://www.youtube.com/@WalktheBible', method: OEMBED.youtube, pack: nativity },
  { id: 'dev-fb-nativity-visitisrael-welcome', title: 'Welcome to Bethlehem! Where Jesus was born, Church of Nativity', url: 'https://www.facebook.com/reel/1690604239119323/', creator: 'Visit Israel From Your Home', profile: 'https://www.facebook.com/', method: OEMBED.facebook, pack: nativity },
  { id: 'dev-fb-nativity-visitisrael-birthplace', title: 'Birthplace of Jesus, Church of Nativity', url: 'https://www.facebook.com/reel/1008544638604777/', creator: 'Visit Israel From Your Home', profile: 'https://www.facebook.com/', method: OEMBED.facebook, pack: nativity },
  { id: 'dev-fb-nativity-visitisrael-placeborn', title: 'A place where Jesus was born', url: 'https://www.facebook.com/reel/29835670339399861/', creator: 'Visit Israel From Your Home', profile: 'https://www.facebook.com/', method: OEMBED.facebook, pack: nativity },
  { id: 'dev-ig-nativity-sanjit-manger-square', title: 'Christmas in Manger Square, Bethlehem', url: 'https://www.instagram.com/reels/Dg71fqgtyzx/', creator: 'Sanjit Gurung', profile: 'https://www.instagram.com/sanjit_urion/', method: OEMBED.instagram, pack: nativity },
  { id: 'dev-galilee-walked-water-short', title: 'The Sea of Galilee, where Jesus walked on water', url: 'https://www.youtube.com/shorts/9I0CbjFs7xo', creator: 'Discovering Israel', profile: 'https://www.youtube.com/results?search_query=Discovering+Israel', method: OEMBED.youtube, pack: sea },
  { id: 'dev-fb-sea-of-galilee-sunrise-holylandspirit', title: 'Where Jesus began His ministry: Sea of Galilee', url: 'https://www.facebook.com/reel/1063809996608412/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: sea },
  { id: 'dev-fb-sea-of-galilee-aerial-iam', title: 'I am the Galilee', url: 'https://www.facebook.com/reel/1934358070547785/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: sea },
  { id: 'dev-fb-sea-of-galilee-living-pages', title: 'The Sea of Galilee: the living pages of the Bible', url: 'https://www.facebook.com/reel/1713365185948067/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: sea },
  { id: 'dev-fb-sea-of-galilee-ten-biblical-sites', title: 'This is the Sea of Galilee: home to more than 10 major biblical and Christian sites', url: 'https://www.facebook.com/reel/1087340240416668/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: sea },
  { id: 'dev-jericho-walls-short', title: 'The archaeology of Tel Jericho (Tell es-Sultan)', url: 'https://www.youtube.com/shorts/dKA1-hJ68ls', creator: 'Walk the Bible', profile: 'https://www.youtube.com/results?search_query=Walk+the+Bible', method: OEMBED.youtube, pack: jerichoPack },
  { id: 'dev-fb-jericho-piolopasyal', title: 'The excavated ruins at Tell es-Sultan, ancient Jericho', url: 'https://www.facebook.com/reel/1713098360445804/', creator: 'Piolo Pasyal Israel', profile: 'https://www.facebook.com/profile.php?id=61592532155404', method: OEMBED.facebook, pack: jerichoPack },
  { id: 'dev-siloam-pool-short', title: 'The Pool of Siloam, Jerusalem', url: 'https://www.youtube.com/shorts/7QqCg2PaCNw', creator: 'Walk the Bible', profile: 'https://www.youtube.com/results?search_query=Walk+the+Bible', method: OEMBED.youtube, pack: siloam },
  { id: 'dev-bethesda-pool-short', title: 'What they found at the Pool of Bethesda', url: 'https://www.youtube.com/shorts/l-MAcDxNXnU', creator: 'Earth Wanderer 4K', profile: 'https://www.youtube.com/results?search_query=Earth+Wanderer+4K', method: OEMBED.youtube, pack: bethesda },
  { id: 'dev-emmaus-road-short', title: 'Emmaus-Nicopolis, where Jesus appeared to two disciples', url: 'https://www.youtube.com/shorts/UCReTnB6aKs', creator: 'kingsmedia tv', profile: 'https://www.youtube.com/results?search_query=kingsmedia+tv', method: OEMBED.youtube, pack: emmaus },
  { id: 'dev-fb-emmaus-nicopolis-holylandspirit', title: 'Emmaus Nicopolis, where joy turned despair into hope', url: 'https://www.facebook.com/reel/1498203825345540/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: emmaus },
  { id: 'dev-areopagus-short', title: 'Mars Hill (the Areopagus), Athens', url: 'https://www.youtube.com/shorts/20w7oWz3tm4', creator: 'Thomas Institute', profile: 'https://www.youtube.com/results?search_query=Thomas+Institute+Walk+the+Bible', method: OEMBED.youtube, pack: areopagus },
  { id: 'dev-ephesus-short', title: 'Ephesus, ancient city of Asia Minor', url: 'https://www.youtube.com/shorts/jMTMIvsy5PY', creator: 'Artemis Vault', profile: 'https://www.youtube.com/results?search_query=Artemis+Vault', method: OEMBED.youtube, pack: ephesus },
  { id: 'dev-philippi-short', title: 'The archaeological site of Philippi', url: 'https://www.youtube.com/shorts/kx03D58yy4U', creator: 'NEMOEARTH', profile: 'https://www.youtube.com/results?search_query=NEMOEARTH', method: OEMBED.youtube, pack: philippi },
  { id: 'dev-ur-of-the-chaldeans-short', title: 'Ur of the Chaldees: Woolley\u2019s excavation', url: 'https://www.youtube.com/shorts/FsmAHDAYAKA', creator: 'Scriptorium', profile: 'https://www.youtube.com/results?search_query=Scriptorium', method: OEMBED.youtube, pack: ur },
  { id: 'dev-cave-of-machpelah-short', title: 'The Tomb of Abraham, Isaac and Jacob', url: 'https://www.youtube.com/shorts/6gibXmUHmmA', creator: 'JMC Kancha holyland Vlogs', profile: 'https://www.youtube.com/results?search_query=JMC+Kancha+holyland+Vlogs', method: OEMBED.youtube, pack: hebron },
  { id: 'dev-beersheba-well-short', title: 'Abraham\u2019s Well, Beersheba', url: 'https://www.youtube.com/shorts/c2beZXp7pZA', creator: 'CBN Israel', profile: 'https://www.youtube.com/results?search_query=CBN+Israel', method: OEMBED.youtube, pack: beersheba },
  { id: 'dev-josephs-granaries-short', title: 'Drone footage at the Pyramid of Khafre', url: 'https://www.youtube.com/shorts/EmvbFe2MDF8', creator: 'History Piece', profile: 'https://www.youtube.com/results?search_query=History+Piece', method: OEMBED.youtube, pack: josephGranaries },
  { id: 'dev-city-of-david-short', title: 'Beneath Jerusalem: the City of David excavation', url: 'https://www.youtube.com/shorts/KYWlfLCPKSc', creator: 'David Ha\u2019ivri', profile: 'https://www.youtube.com/results?search_query=David+Haivri+Israel+Tour+Guide', method: OEMBED.youtube, pack: cityOfDavid },
  { id: 'dev-fb-pilgrimage-road-city-of-david', title: 'The ancient Pilgrimage Road, open for the first time in 2,000 years', url: 'https://www.facebook.com/reel/1006102782422050/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: cityOfDavid },
  { id: 'dev-fb-qumran-dead-sea-scrolls', title: 'Qumran: the story of the Dead Sea Scrolls', url: 'https://www.facebook.com/reel/3053464928185714/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: qumran },
  { id: 'dev-fb-city-of-david-3000-years', title: 'Walking through 3000 years of history in the City of David', url: 'https://www.facebook.com/reel/2137939440393993/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: cityOfDavid },
  { id: 'dev-ig-city-of-david-sanjit-temple-mount', title: 'Temple Mount overlooking the City of David', url: 'https://www.instagram.com/reels/C6b0em3stlw/', creator: 'Sanjit Gurung', profile: 'https://www.instagram.com/sanjit_urion/', method: OEMBED.instagram, pack: cityOfDavid },
  { id: 'dev-solomons-temple-model-short', title: 'Solomon\u2019s Temple: the Met Museum model', url: 'https://www.youtube.com/shorts/cLp5_RRtnms', creator: 'Live Walking NYC', profile: 'https://www.youtube.com/results?search_query=Live+Walking+NYC', method: OEMBED.youtube, pack: solomonsTemple },
  { id: 'dev-solomons-temple-mount-short', title: 'Temple Mount: Solomon\u2019s Temple stood here', url: 'https://www.youtube.com/shorts/Kiu0WZiz6Ak', creator: 'Walk the Bible', profile: 'https://www.youtube.com/@WalktheBible', method: OEMBED.youtube, pack: solomonsTemple },
  { id: 'dev-babylon-ruins-short', title: 'The ancient ruins of Babylon', url: 'https://www.youtube.com/shorts/nQXi54NeJDw', creator: 'native ty food', profile: 'https://www.youtube.com/results?search_query=native+ty+food', method: OEMBED.youtube, pack: babylonRuins },
  { id: 'dev-nazareth-house-short', title: 'Aerial view of Nazareth', url: 'https://www.youtube.com/shorts/0KGo6Gj2kd4', creator: 'Journey to Holyland', profile: 'https://www.youtube.com/results?search_query=Journey+to+Holyland', method: OEMBED.youtube, pack: nazareth },
  { id: 'dev-ig-nazareth-sanjit-hometown', title: 'Nazareth, the humble hometown of Jesus', url: 'https://www.instagram.com/reels/DhOFX3LRQ6v/', creator: 'Sanjit Gurung', profile: 'https://www.instagram.com/sanjit_urion/', method: OEMBED.instagram, pack: nazareth },
  { id: 'dev-ig-nazareth-sanjit-hilltop-trail', title: 'An aerial view of a Nazareth hilltop trail', url: 'https://www.instagram.com/reels/DhBhblcQsC8/', creator: 'Sanjit Gurung', profile: 'https://www.instagram.com/sanjit_urion/', method: OEMBED.instagram, pack: nazareth },
  { id: 'dev-corinth-short', title: 'Exploring ancient Corinth', url: 'https://www.youtube.com/shorts/87FvQ5n9Ipo', creator: 'Roadmap2Adventures', profile: 'https://www.youtube.com/results?search_query=Roadmap2Adventures', method: OEMBED.youtube, pack: corinth },
  { id: 'dev-rome-pauls-journey-short', title: 'Where Paul\u2019s journey ended: Rome', url: 'https://www.youtube.com/shorts/_BbnuidXTfI', creator: 'The World Explored', profile: 'https://www.youtube.com/results?search_query=The+World+Explored', method: OEMBED.youtube, pack: rome },
  { id: 'dev-eden-tigris-euphrates-short', title: 'Where Civilization Began \u2013 Confluence of the Tigris & Euphrates', url: 'https://www.youtube.com/shorts/FR8amwElAS0', creator: 'AYidsTravels', profile: 'https://www.youtube.com/results?search_query=AYidsTravels', method: OEMBED.youtube, pack: eden },
  { id: 'dev-red-sea-crossing-short', title: 'Egypt\u2019s Red Sea from Above & Below', url: 'https://www.youtube.com/shorts/ylkULGvVLpk', creator: 'Nemo Below', profile: 'https://www.youtube.com/results?search_query=Nemo+Below', method: OEMBED.youtube, pack: redSeaCrossing },
  { id: 'dev-wilderness-journey-short', title: 'This is Sinai: desert, mountains and the Red Sea coast', url: 'https://www.youtube.com/shorts/lpVca8YB1cw', creator: 'Map Masr', profile: 'https://www.youtube.com/results?search_query=Map+Masr', method: OEMBED.youtube, pack: wildernessJourney },
  { id: 'dev-upper-room-cenacle-short', title: 'The Cenacle (The Upper Room), Jerusalem', url: 'https://www.youtube.com/shorts/EFzuvjag3z8', creator: 'Discovering Israel', profile: 'https://www.youtube.com/results?search_query=Discovering+Israel', method: OEMBED.youtube, pack: upperRoom },
  { id: 'dev-fb-mount-zion-three-stops', title: '3 holy locations on Mount Zion you must visit', url: 'https://www.facebook.com/reel/1132540032435616/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: upperRoom },
  { id: 'dev-smyrna-izmir-short', title: 'The Agora of Smyrna at Night, Izmir', url: 'https://www.youtube.com/shorts/te5cVQPgI5Q', creator: 'DroneUfuk', profile: 'https://www.youtube.com/results?search_query=DroneUfuk', method: OEMBED.youtube, pack: smyrna },
  { id: 'dev-pergamum-bergama-short', title: 'Pergamon: Ancient Acropolis City Above Bergama', url: 'https://www.youtube.com/shorts/6wc6KpKBYt4', creator: 'ALYS Tours', profile: 'https://www.youtube.com/results?search_query=ALYS+Tours', method: OEMBED.youtube, pack: pergamum },
  { id: 'dev-sardis-sart-short', title: 'Hidden Symbol of the Gospel on the Sardis Synagogue Floor', url: 'https://www.youtube.com/shorts/Ty4hQ3xmkMc', creator: 'Living Passages', profile: 'https://www.youtube.com/results?search_query=Living+Passages', method: OEMBED.youtube, pack: sardis },
  { id: 'dev-philadelphia-alasehir-short', title: 'Exploring Turkey: Alaşehir, ancient Philadelphia', url: 'https://www.youtube.com/shorts/394EvH155Hk', creator: 'Mafe Caspillan', profile: 'https://www.youtube.com/results?search_query=Mafe+Caspillan', method: OEMBED.youtube, pack: philadelphiaChurch },
  { id: 'dev-laodicea-denizli-short', title: 'Laodicea: the Second Largest Ancient City in Turkey', url: 'https://www.youtube.com/shorts/gIc5XThXoi4', creator: '2Geographers', profile: 'https://www.youtube.com/results?search_query=2Geographers', method: OEMBED.youtube, pack: laodicea },
  { id: 'dev-thyatira-akhisar-short', title: 'Exploring Akhisar, Turkey', url: 'https://www.youtube.com/shorts/9btJk96-6y4', creator: 'Mafe Caspillan', profile: 'https://www.youtube.com/results?search_query=Mafe+Caspillan', method: OEMBED.youtube, pack: thyatira },
  { id: 'dev-ararat-noah-short', title: 'Mount Ararat: Turkiye\u2019s Legendary Mountain and the Mystery of Noah\u2019s Ark', url: 'https://www.youtube.com/shorts/YdzPvz0t5wA', creator: 'Explore Anatolia', profile: 'https://www.youtube.com/results?search_query=Explore+Anatolia', method: OEMBED.youtube, pack: araratNoah },
  { id: 'dev-tower-of-babel-short', title: 'Walking Through the Ruins of Ancient Babylon', url: 'https://www.youtube.com/shorts/swqxf_wixHI', creator: 'Froglegs Podcast', profile: 'https://www.youtube.com/results?search_query=Froglegs+Podcast', method: OEMBED.youtube, pack: towerOfBabel },
  { id: 'dev-bethel-beitin-short', title: 'Hiking in Ramallah, Palestine', url: 'https://www.youtube.com/shorts/B8JVeR6qF6o', creator: 'Discover', profile: 'https://www.youtube.com/@meediscover', method: OEMBED.youtube, pack: bethel },
  { id: 'dev-harran-beehive-short', title: 'Harran Beehive Houses Are One-of-a-Kind', url: 'https://www.youtube.com/shorts/j_AamJeyD1U', creator: 'Traveling Faze', profile: 'https://www.youtube.com/results?search_query=Traveling+Faze', method: OEMBED.youtube, pack: harran },
  { id: 'dev-en-gedi-oasis-short', title: 'Walking the Path to Ein Gedi, King David\u2019s Oasis Hideout', url: 'https://www.youtube.com/shorts/cifVXPGfZws', creator: 'Jimmy McLoud', profile: 'https://www.youtube.com/results?search_query=Jimmy+McLoud', method: OEMBED.youtube, pack: enGedi },
  { id: 'dev-shiloh-tabernacle-short', title: 'Touring Tel Shiloh', url: 'https://www.youtube.com/shorts/Aa0LAKgVJCs', creator: 'Armstrong Institute of Biblical Archaeology', profile: 'https://www.youtube.com/results?search_query=Armstrong+Institute+of+Biblical+Archaeology', method: OEMBED.youtube, pack: shiloh },
  { id: 'dev-fb-shiloh-tabernacle-holylandspirit', title: 'Ancient Shiloh, where the Tabernacle stood for 369 years', url: 'https://www.facebook.com/reel/2330848501101932/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: shiloh },
  { id: 'dev-persepolis-cyrus-short', title: 'This Is Iran, Persepolis, a Great Civilization', url: 'https://www.youtube.com/shorts/2Hz7Dq1SevE', creator: 'ra57.3458', profile: 'https://www.youtube.com/results?search_query=Persepolis+Iran', method: OEMBED.youtube, pack: persepolisCyrus },
  { id: 'dev-kadesh-barnea-short', title: 'Wilderness of Zin - The wilderness route of the Israelites going to Kadesh Barnea', url: 'https://www.youtube.com/shorts/fD2AByC_MgU', creator: 'kingsmedia tv', profile: 'https://www.youtube.com/@kingsmediatv9085', method: OEMBED.youtube, pack: kadeshBarnea },
  { id: 'dev-gideon-harod-spring-short', title: 'What Makes Gideon Spring a Must-See in Israel', url: 'https://www.youtube.com/shorts/fshscBgt5jo', creator: 'Shalom Adventure TV', profile: 'https://www.youtube.com/@shalomadventuretv', method: OEMBED.youtube, pack: gideonHarod },
  { id: 'dev-samson-sorek-valley-short', title: 'Sorek River in the Judean Mountains, Israel', url: 'https://www.youtube.com/shorts/DDAUTvawm5o', creator: 'Discovering Israel', profile: 'https://www.youtube.com/@DiscoveringIsrael', method: OEMBED.youtube, pack: samsonSorek },
  { id: 'dev-nineveh-mosul-short', title: 'This is the Ancient Biblical City of Nineveh', url: 'https://www.youtube.com/shorts/1sqdgXWTRsY', creator: 'Hudson and Emily', profile: 'https://www.youtube.com/@HudsonAndEmily', method: OEMBED.youtube, pack: ninevehMosul },
  { id: 'dev-fb-nineveh-iraqplaces', title: 'A tour at the walls of Nineveh, Mosul', url: 'https://www.facebook.com/reel/4297185623828919/', creator: 'IRAQ Places', profile: 'https://www.facebook.com/IRAQPLACESOFFICIAL', method: OEMBED.facebook, pack: ninevehMosul },
  { id: 'dev-fb-iraq-cuneiform-relief', title: 'Cuneiform traces carved into an Iraqi cliffside', url: 'https://www.facebook.com/reel/1021212094390285/', creator: 'IRAQ Places', profile: 'https://www.facebook.com/IRAQPLACESOFFICIAL', method: OEMBED.facebook, pack: ninevehMosul },
  { id: 'dev-fb-iraq-museum-nabu-statue', title: 'The statue of Nabu, found in ancient Kalhu', url: 'https://www.facebook.com/reel/2303433763552749/', creator: 'IRAQ Places', profile: 'https://www.facebook.com/IRAQPLACESOFFICIAL', method: OEMBED.facebook, pack: ninevehMosul },
  { id: 'dev-jerusalem-walls-nehemiah-short', title: 'Ramparts Walk, Old City Jerusalem', url: 'https://www.youtube.com/shorts/1JF4wRk6jFQ', creator: 'Journey to Holyland', profile: 'https://www.youtube.com/@Sanjitisrael1992', method: OEMBED.youtube, pack: jerusalemWalls },
  { id: 'dev-ruth-shepherds-field-short', title: 'The Hills of Bethlehem, the Shepherds\u2019 Fields', url: 'https://www.youtube.com/shorts/DgRjw94Bcbk', creator: 'Journey to Holyland', profile: 'https://www.youtube.com/@Sanjitisrael1992', method: OEMBED.youtube, pack: ruthShepherdsField },
  { id: 'dev-ig-shepherds-field-sanjit-ancient', title: 'Ancient shepherds\u2019 fields between Jerusalem and Bethlehem', url: 'https://www.instagram.com/reels/DhIfct8P_Ax/', creator: 'Sanjit Gurung', profile: 'https://www.instagram.com/sanjit_urion/', method: OEMBED.instagram, pack: ruthShepherdsField },
  { id: 'dev-nehemiah-susa-short', title: 'Shush Castle: Palace of Darius', url: 'https://www.youtube.com/shorts/-TQM9cy4Uy0', creator: 'Vatan Collective', profile: 'https://www.youtube.com/@vatan.collective', method: OEMBED.youtube, pack: nehemiahSusa },
  { id: 'dev-caesarea-maritima-short', title: 'Caesarea | Shalom Israel Tours', url: 'https://www.youtube.com/shorts/a-ZSccvrV1E', creator: 'Shalom Israel Tours', profile: 'https://www.youtube.com/@ShalomIsraelTours', method: OEMBED.youtube, pack: caesareaMaritima },
  { id: 'dev-fb-caesarea-maritima-ruins', title: 'Caesarea: Israel\u2019s ultimate masterpiece', url: 'https://www.facebook.com/reel/1557986145333531/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: caesareaMaritima },
  { id: 'dev-fb-caesarea-maritima-perfect-day', title: 'How to spend the perfect day in Caesarea', url: 'https://www.facebook.com/reel/26539831075709371/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: caesareaMaritima },
  { id: 'dev-ig-caesarea-sanjit-coast', title: 'An aerial view of the Caesarea coast', url: 'https://www.instagram.com/reels/DhIvoOOhaTi/', creator: 'Sanjit Gurung', profile: 'https://www.instagram.com/sanjit_urion/', method: OEMBED.instagram, pack: caesareaMaritima },
  { id: 'dev-caesarea-philippi-banias-short', title: 'Israel Facts: The Banias Spring at the Foot of Mount Hermon', url: 'https://www.youtube.com/shorts/5kqLBFrUVdw', creator: 'Israel Unfiltered Official', profile: 'https://www.youtube.com/@IsraelUnfilteredOfficial', method: OEMBED.youtube, pack: caesareaPhilippi },
  { id: 'dev-fb-caesarea-philippi-holylandspirit', title: 'Caesarea Philippi, where Peter declared Jesus as the Messiah', url: 'https://www.facebook.com/reel/1657681212581922/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: caesareaPhilippi },
  { id: 'dev-fb-tel-dan-holylandspirit', title: 'Tel Dan, where biblical history meets the springs of the Jordan', url: 'https://www.facebook.com/reel/1107565255329736/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: telDan },
  { id: 'dev-fb-magdala-holylandspirit', title: 'Visiting the ancient town of Magdala, home of Mary Magdalene', url: 'https://www.facebook.com/reel/2607643416372797/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: magdala },
  { id: 'dev-fb-magdala-shores-of-galilee', title: 'On the shores of the Sea of Galilee lies Magdala', url: 'https://www.facebook.com/reel/2022775501678546/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: magdala },
  { id: 'dev-malta-shipwreck-short', title: 'Where the Apostle Paul Stayed on the Island of Malta!', url: 'https://www.youtube.com/shorts/AtnxQiBl11A', creator: 'Evan Schwaegerle', profile: 'https://www.youtube.com/@EvanSchwaegerle', method: OEMBED.youtube, pack: maltaShipwreck },
  { id: 'dev-pisidian-antioch-short', title: 'Antioch of Pisidia, Historical Landmark in Turkey', url: 'https://www.youtube.com/shorts/7o4NxEEXvCY', creator: 'Portage Learning', profile: 'https://www.youtube.com/@portagelearning', method: OEMBED.youtube, pack: pisidianAntioch },
  { id: 'dev-esther-susa-short', title: 'Apadana Palace of Xerxes (Ahasuerus), Shush/Susa, Iran', url: 'https://www.youtube.com/shorts/UjWmBsg5gRM', creator: 'AYidsTravels', profile: 'https://www.youtube.com/@ayidstravels', method: OEMBED.youtube, pack: estherSusa },
  { id: 'dev-jezreel-valley-short', title: 'The Great View Of Jezreel Valley', url: 'https://www.youtube.com/shorts/b81axwmoKS8', creator: 'JadeYol DIARIES', profile: 'https://www.youtube.com/@jadeyoldiaries', method: OEMBED.youtube, pack: jezreel },
  { id: 'dev-ig-jezreel-sanjit-from-nazareth', title: 'The Jezreel Valley, seen from above Nazareth', url: 'https://www.instagram.com/reels/DhDgynyhD4s/', creator: 'Sanjit Gurung', profile: 'https://www.instagram.com/sanjit_urion/', method: OEMBED.instagram, pack: jezreel },
  { id: 'dev-joppa-peter-vision-short', title: 'Walking Old Jaffa', url: 'https://www.youtube.com/shorts/5fMnetjYatI', creator: 'My Walks. Israel', profile: 'https://www.youtube.com/@mywalks.israel', method: OEMBED.youtube, pack: joppaPeter },
  { id: 'dev-mount-gerizim-short', title: 'Mount Gerizim, Israelites Ceremonies of Blessings Took Place', url: 'https://www.youtube.com/shorts/_51WLpnkxwI', creator: 'NOEL U. Pinoy Explorer', profile: 'https://www.youtube.com/@noelugale.pinoyexplorer', method: OEMBED.youtube, pack: mountGerizim },
  { id: 'dev-thessalonica-berea-short', title: 'Walking Through Thessaloniki\u2019s Ancient Roman Ruins', url: 'https://www.youtube.com/shorts/25ZzapEuXHg', creator: 'City Walk Travels', profile: 'https://www.youtube.com/@CityWalkTravels', method: OEMBED.youtube, pack: thessalonicaBerea },
  { id: 'dev-paphos-cyprus-short', title: 'Archaeological Site of the Tombs of the Kings, Paphos, Cyprus', url: 'https://www.youtube.com/shorts/afDp5zYKRBo', creator: 'Know My Trips', profile: 'https://www.youtube.com/@KnowMyTrips', method: OEMBED.youtube, pack: paphosCyprus },
  { id: 'dev-miletus-ephesian-elders-short', title: 'Miletus Ancient City: Theatre and Roman Baths', url: 'https://www.youtube.com/shorts/98U70sYkBGE', creator: 'Creaos Travel Agency', profile: 'https://www.youtube.com/@CreaosTravelAgency', method: OEMBED.youtube, pack: miletusPaul },
  { id: 'dev-ezra-water-gate-short', title: 'Why Do People Pray at the Western Wall?', url: 'https://www.youtube.com/shorts/-VlGbAhR0I4', creator: 'GTI Biblical Study Tours', profile: 'https://www.youtube.com/@gtitours', method: OEMBED.youtube, pack: ezraWaterGate },
  { id: 'dev-damascus-sauls-conversion-short', title: 'Old But Gold: Damascus & Umayyad Mosque, A Walk Through History', url: 'https://www.youtube.com/shorts/APNYvWb5ORI', creator: 'Diva Soul Vlog', profile: 'https://www.youtube.com/@divasoul-vlog', method: OEMBED.youtube, pack: damascusSaul },
  { id: 'dev-antioch-syria-sent-out-short', title: 'Hatay, Turkey: Ancient Antioch & K\u00fcnefe', url: 'https://www.youtube.com/shorts/CQHxtR8DMrE', creator: 'Anatolia in a Minute', profile: 'https://www.youtube.com/@1minAnatolia', method: OEMBED.youtube, pack: antiochSyria },
  { id: 'dev-antioch-syria-st-peter-cave-short', title: 'St. Peter Cave Church in Antakya | One of the Oldest Christian Churches in the World', url: 'https://www.youtube.com/shorts/kyLqFLWhL5A', creator: 'Explore Anatolia', profile: 'https://www.youtube.com/@exploreanatoliatours', method: OEMBED.youtube, pack: antiochSyria },
  { id: 'dev-puteoli-paul-journey-rome-short', title: 'Exploring the Ancient Ruins of Puteoli', url: 'https://www.youtube.com/shorts/B3c5tt01538', creator: 'Bible Visheshangal', profile: 'https://www.youtube.com/@biblevisheshangal', method: OEMBED.youtube, pack: puteoliPaul },
  { id: 'dev-lystra-paul-stoned-short', title: 'Kilistra Ancient City: Konya\u2019s Historical Treasure', url: 'https://www.youtube.com/shorts/-AHNyk3WwH8', creator: 'YolumdaDunya', profile: 'https://www.youtube.com/@Yolumdadunya07', method: OEMBED.youtube, pack: lystraPaul },
  { id: 'dev-troas-eutychus-macedonian-call-short', title: 'Alexandria Troas', url: 'https://www.youtube.com/shorts/606SfzDEWBA', creator: 'Savas Zembillas', profile: 'https://www.youtube.com/@BishopSavas', method: OEMBED.youtube, pack: troasPaul },
  { id: 'dev-lydda-peter-heals-aeneas-short', title: 'Holy Oil From The Tomb of St George in Lydda', url: 'https://www.youtube.com/shorts/3Xwc0x-QxfA', creator: 'AssyrianEasternOrthodox', profile: 'https://www.youtube.com/@AssyrianEasternOrthodox', method: OEMBED.youtube, pack: lyddaAeneas },
  { id: 'dev-syracuse-paul-voyage-rome-short', title: 'Ancient ruins and sunlit coast of Syracuse!', url: 'https://www.youtube.com/shorts/4wJRS0PjjSQ', creator: 'Wonderful Places', profile: 'https://www.youtube.com/@wonderfulplacesYT', method: OEMBED.youtube, pack: syracuseVoyage },
  { id: 'dev-rhegium-paul-voyage-rome-short', title: 'Reggio Calabria along the Strait of Messina', url: 'https://www.youtube.com/shorts/a0005Xzuras', creator: 'Karen\u2019s Travel', profile: 'https://www.youtube.com/@Karens-Travel', method: OEMBED.youtube, pack: rhegiumVoyage },
  { id: 'dev-salamis-cyprus-first-journey-short', title: 'Salamis, Cyprus \u2014 A Quiet Walk Through Ancient History', url: 'https://www.youtube.com/shorts/6iaaV6TGiMk', creator: 'Walkscape', profile: 'https://www.youtube.com/@walkscapemoments', method: OEMBED.youtube, pack: salamisCyprus },
  { id: 'dev-perga-paul-first-journey-short', title: 'Perge Ancient City (Apostle Paul, Alexander The Great, and others were here)', url: 'https://www.youtube.com/shorts/A0jMRDKP_Iw', creator: 'The Remote Traveller', profile: 'https://www.youtube.com/@TheRemoteTraveller', method: OEMBED.youtube, pack: pergaPaul },
  { id: 'dev-mount-ebal-joshua-altar-short', title: 'Filmed from Mount Ebal \u2013 Overlooking Shechem (Nablus)', url: 'https://www.youtube.com/shorts/6Ro49yc18S8', creator: 'Hebrew Truth - Netanel Barak', profile: 'https://www.youtube.com/@nybarak', method: OEMBED.youtube, pack: mountEbal },
  { id: 'dev-derbe-paul-first-journey-short', title: 'Derbe\u2019s Location: Discovering the Ancient City in Turkey', url: 'https://www.youtube.com/shorts/bY1u0SfR5h0', creator: '7xSeventy', profile: 'https://www.youtube.com/@7xseventy90', method: OEMBED.youtube, pack: derbePaul },
  { id: 'dev-mount-tabor-transfiguration-short', title: 'Mount Tabor | Mount of Transfiguration | Israel', url: 'https://www.youtube.com/shorts/aAGCxMWzeK0', creator: 'Walk the Bible', profile: 'https://www.youtube.com/@WalktheBible', method: OEMBED.youtube, pack: mountTabor },
  { id: 'dev-bethsaida-peter-andrew-philip-short', title: 'The town of Bethsaida', url: 'https://www.youtube.com/shorts/E0xSgc1tEB0', creator: 'Philip john ch', profile: 'https://www.youtube.com/@Philipjohnch', method: OEMBED.youtube, pack: bethsaidaPeter },
  { id: 'dev-kursi-gerasene-demoniac-short', title: 'KURSI SEA OF GALILEE', url: 'https://www.youtube.com/shorts/_lQe2oLxd0c', creator: 'Jefferson Bajenting', profile: 'https://www.youtube.com/@jeffersonbajenting7295', method: OEMBED.youtube, pack: kursiGerasene },
  { id: 'dev-jairus-daughter-raised-short', title: 'Capernaum Synagogue Ruins: Where Jesus Taught', url: 'https://www.youtube.com/shorts/8hlZnPFn9j8', creator: 'Artza box - Experience Israel', profile: 'https://www.youtube.com/@artzabox', method: OEMBED.youtube, pack: jairusDaughter },
  { id: 'dev-tyre-syrophoenician-woman-short', title: 'Day 16: Tyre \ud83c\udf05 Roman Ruins at Sunset \u2014 Season 1: Lebanon', url: 'https://www.youtube.com/shorts/Ali6hFgK8xw', creator: 'Three Couples One World', profile: 'https://www.youtube.com/@ThreeCouplesOneWorld', method: OEMBED.youtube, pack: tyreSyrophoenician },
  { id: 'dev-beit-shean-decapolis-short', title: '2nd century AD Roman theater in Beit She\u2019an - Israel', url: 'https://www.youtube.com/shorts/8JecVIK4bc8', creator: 'Tour & Travel', profile: 'https://www.youtube.com/@TourAndTravelTV', method: OEMBED.youtube, pack: beitSheanDecapolis },
  { id: 'dev-call-first-disciples-lake-short', title: 'Capernaum: The Town of Jesus | Part 2', url: 'https://www.youtube.com/shorts/V9QzwGfyslg', creator: 'Gabriella Lee', profile: 'https://www.youtube.com/@thegabilee', method: OEMBED.youtube, pack: callOfFirstDisciples },
  { id: 'dev-nazareth-rejection-synagogue-short', title: 'The Synagogue of Jesus in Nazareth, Israel', url: 'https://www.youtube.com/shorts/7CphiEr2zA4', creator: 'The Holy Land, by Zahi Shaked', profile: 'https://www.youtube.com/@zahishaked', method: OEMBED.youtube, pack: nazarethRejection },
  { id: 'dev-ig-nazareth-rejection-sanjit-overlook', title: 'An aerial view of Mount Precipice, Nazareth', url: 'https://www.instagram.com/reels/DhDoks0pSFn/', creator: 'Sanjit Gurung', profile: 'https://www.instagram.com/sanjit_urion/', method: OEMBED.instagram, pack: nazarethRejection },
  { id: 'dev-ig-nazareth-rejection-sanjit-walking', title: 'Walking the trail at Mount Precipice', url: 'https://www.instagram.com/reels/Dg7lyx2PSSI/', creator: 'Sanjit Gurung', profile: 'https://www.instagram.com/sanjit_urion/', method: OEMBED.instagram, pack: nazarethRejection },
  { id: 'dev-ig-golgotha-dimitris-anointing-stone', title: 'The Anointing Stone, Church of the Holy Sepulchre', url: 'https://www.instagram.com/reels/Cz6d0hMI4Bg/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: golgotha },
  { id: 'dev-ig-golgotha-dimitris-edicule', title: 'POV: visiting the sacred Tomb of Jesus', url: 'https://www.instagram.com/reels/DfcNRz1MNCK/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: golgotha },
  { id: 'dev-ig-golgotha-dimitris-prison-chapel', title: 'The Prison of Christ chapel, Church of the Holy Sepulchre', url: 'https://www.instagram.com/reels/DfXIO45sexk/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: golgotha },
  { id: 'dev-ig-nativity-dimitris-grotto-interior', title: 'Inside the Church of the Nativity, Bethlehem', url: 'https://www.instagram.com/reels/DhSrShhB7w2/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: nativity },
  { id: 'dev-ig-nativity-dimitris-grotto-entrance', title: 'The Grotto where Jesus Christ was born', url: 'https://www.instagram.com/reels/DhQQ2Q4IRN_/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: nativity },
  { id: 'dev-ig-nativity-dimitris-bethlehem-streets', title: 'Walking through the little town of Bethlehem', url: 'https://www.instagram.com/reels/DhOBP8bh8LI/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: nativity },
  { id: 'dev-ig-nazareth-dimitris-christmas-tree', title: 'Christmas in Nazareth, hometown of Jesus', url: 'https://www.instagram.com/reels/DhLX9NGhD57/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: nazareth },
  { id: 'dev-ig-nazareth-dimitris-house-of-mary', title: 'The House of Mary, Basilica of the Annunciation', url: 'https://www.instagram.com/reels/DhF3IlQhBwC/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: nazareth },
  { id: 'dev-ig-nazareth-dimitris-marys-well', title: 'The Spring of Nazareth, where Mary drew water', url: 'https://www.instagram.com/reels/DhDcd4bxtIj/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: nazareth },
  { id: 'dev-ig-nazareth-dimitris-1st-century-village', title: '1st century Nazareth, where Jesus grew up', url: 'https://www.instagram.com/reels/DghwuHWNQls/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: nazareth },
  { id: 'dev-ig-shepherds-field-dimitris-flock', title: 'Shepherds\u2019 Field near Bethlehem', url: 'https://www.instagram.com/reels/DguvgMCtBS3/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: ruthShepherdsField },
  { id: 'dev-ig-jerusalem-dimitris-christmas-tree', title: 'A magical evening in the heart of Jerusalem', url: 'https://www.instagram.com/reels/Dgzy1NLIptb/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: jerusalemOldCity },
  { id: 'dev-ig-city-of-david-dimitris-pilgrimage-road', title: 'The 2,000-year-old Pilgrimage Road Jesus walked on', url: 'https://www.instagram.com/reels/DgkVAYetG-x/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: cityOfDavid },
  { id: 'dev-ig-triumphal-entry-dimitris-golden-gate', title: 'The Eastern (Golden) Gate, Jerusalem', url: 'https://www.instagram.com/reels/Dgcgn_no2hx/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: triumphalEntry },
  { id: 'dev-ig-triumphal-entry-dimitris-bethphage', title: 'Bethphage, where the triumphal entry began', url: 'https://www.instagram.com/reels/Df4lcZ7MUOK/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: triumphalEntry },
  { id: 'dev-ig-samaritan-well-dimitris-jacobs-well', title: 'Jacob\u2019s Well, where Jesus met the Samaritan woman', url: 'https://www.instagram.com/reels/DgNK6qfoxZz/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: samaritanWell },
  { id: 'dev-ig-bethany-lazarus-dimitris-tomb-sign', title: 'The Tomb of Lazarus, Bethany', url: 'https://www.instagram.com/reels/DgCxMeJI-na/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: bethanyLazarus },
  { id: 'dev-ig-bethany-lazarus-dimitris-courtyard', title: 'POV: visiting Bethany where Jesus raised Lazarus', url: 'https://www.instagram.com/reels/Df9sruEsqBt/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: bethanyLazarus },
  { id: 'dev-ig-feeding5000-dimitris-tabgha-springs', title: 'The area of the Seven Springs, Tabgha', url: 'https://www.instagram.com/reels/DfuR23zshqP/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: feeding5000Pack },
  { id: 'dev-ig-sea-dimitris-walked-on-water', title: 'The Sea of Galilee, where Jesus walked on the water', url: 'https://www.instagram.com/reels/Dfr3Vuwss3F/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: sea },
  { id: 'dev-ig-ephesus-keilahjude-library-of-celsus', title: 'Hello from Ephesus (Yes! The place in the Bible)', url: 'https://www.instagram.com/reels/DaRbhBnOq2V/', creator: 'Keilah Jude', profile: 'https://www.instagram.com/keilahjude/', method: OEMBED.instagram, pack: ephesus },
  { id: 'dev-ig-ephesus-bery-library-carvings', title: 'Ephesus, Turkiye: the Library of Celsus', url: 'https://www.instagram.com/reels/C3vKt4QIpOM/', creator: 'Bery Istanbul Tips', profile: 'https://www.instagram.com/beryistanbultips/', method: OEMBED.instagram, pack: ephesus },
  { id: 'dev-ig-petra-kelsey-arriving-treasury', title: 'POV: you arrive at one of the seven wonders of the world', url: 'https://www.instagram.com/reels/C1wYA0mLMPZ/', creator: 'Kelsey in London', profile: 'https://www.instagram.com/kelseyinlondon/', method: OEMBED.instagram, pack: petraJordan },
  { id: 'dev-ig-lalibela-abaystudio-bete-giyorgis', title: 'Bete Giyorgis, Lalibela: a candlelit festival from above', url: 'https://www.instagram.com/reels/DTOJ63mjqnp/', creator: 'AbayStudio', profile: 'https://www.instagram.com/abaystudio/', method: OEMBED.instagram, pack: lalibelaEthiopia },
  { id: 'dev-ig-lalibela-amhara-culture-procession', title: 'A festival procession in Lalibela', url: 'https://www.instagram.com/reels/DKVGyaiSTPx/', creator: 'Amhara \u12a0\u121b\u122b', profile: 'https://www.instagram.com/amhara_culture/', method: OEMBED.instagram, pack: lalibelaEthiopia },
  { id: 'dev-ig-qumran-dimitris-isaiah-scroll', title: 'The 2,100-year-old Great Isaiah Scroll returns to public view', url: 'https://www.instagram.com/reels/DbvKDapMqgY/', creator: 'dimitris_tours', profile: 'https://www.instagram.com/dimitris_tours/', method: OEMBED.instagram, pack: qumran },
  { id: 'dev-ig-pergamum-arkeolojievreni-acropolis', title: 'Pergamon: the ancient city of wisdom, art and power', url: 'https://www.instagram.com/reels/DekRKI1x9k0/', creator: 'arkeolojievreni', profile: 'https://www.instagram.com/arkeolojievreni/', method: OEMBED.instagram, pack: pergamum },
  { id: 'dev-jordan-elijah-mantle-elisha-short', title: 'The Jordan River 2024 | Israel', url: 'https://www.youtube.com/shorts/4DZz6cWi6TU', creator: 'ByFaith Media', profile: 'https://www.youtube.com/@ByFaithMedia', method: OEMBED.youtube, pack: elijahMantleElisha },
  { id: 'dev-cleansing-the-temple-western-wall-short', title: 'The Holiest Prayer Site in Judaism \ud83e\udd4a The Western Wall, Jerusalem', url: 'https://www.youtube.com/shorts/0oBPSGM2bk4', creator: 'Elijah Tours & Travel', profile: 'https://www.youtube.com/@elijahtourstravel7482', method: OEMBED.youtube, pack: cleansingTemple },
  { id: 'dev-fb-westernwall-world-beneath-plaza', title: 'The world beneath the Western Wall Plaza', url: 'https://www.facebook.com/reel/2518634621972886/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: cleansingTemple },
  { id: 'dev-fb-masada-pov', title: 'POV: you are finally visiting Masada', url: 'https://www.facebook.com/reel/2466063130571271/', creator: 'Spirit of the Holy Land', profile: 'https://www.facebook.com/HolyLandSpirit', method: OEMBED.facebook, pack: masada },
  { id: 'dev-hezekiah-tunnel-siege-short', title: 'Hezekiah\u2019s Tunnel | Jerusalem', url: 'https://www.youtube.com/shorts/_z28ZuPYDeo', creator: 'Walk the Bible', profile: 'https://www.youtube.com/@WalktheBible', method: OEMBED.youtube, pack: hezekiahTunnel },
  { id: 'dev-triumphal-entry-mount-of-olives-short', title: 'The Mount of Olives, Jerusalem. Walking where Jesus Walked.', url: 'https://www.youtube.com/shorts/1tLgkmrLgcc', creator: 'Laxmi Rai', profile: 'https://www.youtube.com/@LaxmiRai-p8b', method: OEMBED.youtube, pack: triumphalEntry },
  { id: 'dev-doubting-thomas-upper-room-short', title: 'Room of the Last Supper Jerusalem Israel 2025', url: 'https://www.youtube.com/shorts/56bLFBJveFc', creator: 'Marcio Tour Guide Israel', profile: 'https://www.youtube.com/@Marcio.Israel', method: OEMBED.youtube, pack: doubtingThomas },
];

function ref(url: string): MediaRef {
  const r = parseMediaUrl(url);
  if (!r) throw new Error(`Dev location URL not parseable: ${url}`);
  return r;
}

/**
 * Fifty-five development posts about real biblical places: the original ten (YouTube Shorts 4, TikTok 3, Facebook
 * videos 3 -- landscape videos, not confirmed Reels, Instagram 0, no Instagram Reel could be found or verified
 * without a Meta login; see docs/24) plus 5 owner-supplied Facebook Reels (content/sourcing/owner-7-reels.md in
 * the private content repo), added once Priority-1 playback testing confirmed each one genuinely plays as a
 * real video Reel (format 'reel', not the landscape-video or photo-post formats the vertical-only standard
 * withholds), plus 40 YouTube Shorts found by directly discovering real video URLs (searching exact event,
 * location and Scripture names, not travel-aggregator pages) once that aggregator method was retired for new
 * discovery. Each was confirmed relevant by fetching its own watch page directly -- real title, real channel.
 * A Short's own /shorts/ URL establishes YouTube classifies it as a Short, but not that it actually renders
 * in portrait with no black borders or bad cropping inside this app's own embed -- that is only established
 * by individually opening and watching the post live (see the live-verification notes below).
 * Eight reuse the app's own existing, already-written packs (Cana, the Jordan River, the Mount of Beatitudes,
 * the feeding of the five thousand, Golgotha for a second Garden Tomb-focused video, the Bethlehem nativity pack,
 * the Sea of Galilee pack, and the Jericho pack); thirty-two (Valley of Elah, Patmos, the Mount of Temptation,
 * Mount Sinai, Mount Nebo, Bethany/Lazarus's tomb, Mount Carmel/Muhraka, the Pool of Siloam, the Pool of Bethesda,
 * Emmaus, the Areopagus, Ephesus, Philippi, Ur of the Chaldeans, the Cave of Machpelah/Hebron, Beersheba, Joseph's
 * granaries in Egypt, the City of David, Solomon's Temple, Babylon, Nazareth, Corinth, Rome, the Garden of Eden,
 * the Exodus/Red Sea crossing, the wilderness journey, the Upper Room/Cenacle, and four more of the seven
 * churches of Revelation -- Smyrna, Pergamum, Sardis, Philadelphia and Laodicea) are newly written because no
 * pack existed yet for those canonical events.
 *
 * Individual live-playback verification in the iOS Simulator (Priority 2, 2026-12-18) found that all three of the
 * app's TikTok dev entries ('dev-golgotha-tiktok', 'dev-nativity-grotto-tiktok', 'dev-bethlehem-tiktok-2')
 * reproducibly fail to load ("TikTok's player loaded but never confirmed playback"), and that
 * 'dev-galilee-ancient-short' reproducibly opens its YouTube channel page instead of playing. All four are now
 * listed in UNSUITABLE below (kept in `rows` for provenance, hidden from the feed) and replaced with working
 * YouTube Shorts for the same locations. All TikTok dev entries are excluded from the active feed on this basis
 * until physical-iPhone testing resolves whether this is a Simulator-only limitation or affects real devices too
 * -- do not re-test the same TikTok failures again in the Simulator; that determination needs a physical device.
 *
 * INSTAGRAM (2026-12-24): root-caused why every Instagram entry shows "Watch this reel in the app" instead of
 * playing inline. It is NOT a FaithScroll WebView/origin bug (ruled out directly: navigating a real, logged-out
 * Chrome browser straight to Instagram's own domain, no app, no referrer tricks, to the exact iframe URL
 * embed.js itself generates for a Reel -- `https://www.instagram.com/reels/{code}/embed/captioned/` -- returns
 * Instagram's own "Sorry, this page isn't available" 404, confirmed on two different reels from two different
 * creators, while the ordinary permalink for the same reel loads and plays fine logged-out). Instagram's embed
 * iframe endpoint itself is broken/unavailable platform-wide for Reels right now, independent of origin, WebView
 * or referrer -- the "watch in app" card is embed.js's own documented fallback UI for exactly this failure, not
 * a FaithScroll error. There is no alternative officially-documented Instagram player endpoint (unlike TikTok's
 * `/player/v1/`), so the hosted-origin-page fix built for TikTok cannot help here: that fix only ever solved a
 * missing-origin problem, and Instagram's failure happens even with a genuine origin. All Instagram dev entries
 * are therefore excluded from the active feed below (every row, not re-stated per id) until Instagram's embed
 * endpoint is confirmed working again; their records, creators and packs are fully preserved.
 * The dev feed's own "Watched" tracking (src/feed/viewTracker.ts, src/db/library.ts's confirmed_ms column) now
 * requires the provider's own player to have reported a genuine playback status, not mere screen-dwell time, so
 * a post stuck on a provider error card can no longer be marked Watched; Discover's PostRow shows "Viewed"
 * instead when a post was opened and on screen a while but playback was never confirmed.
 */
/**
 * Lengths in seconds as reported by each provider's own player (the media element inside the official embed) on 2026-12-15.
 * The Facebook video 'dev-galilee-shore-fb' never rendered a playable player in testing, so it has no duration.
 */
const DURATION_SEC: Record<string, number> = {
  'dev-gethsemane-olive-harvest': 70, 'dev-mount-of-olives-short': 22, 'dev-golgotha-tiktok': 24, 'dev-nativity-grotto-tiktok': 35,
  'dev-sea-of-galilee-fb': 180, 'dev-galilee-storm-fb': 16, 'dev-bethlehem-tiktok-2': 83, 'dev-capernaum-short': 20, 'dev-galilee-ancient-short': 49,
};
/** Marked unsuitable by staff policy: not worth debugging. Hidden from the feed until a replacement video is chosen in the dashboard. */
const UNSUITABLE: Record<string, string> = {
  'dev-galilee-shore-fb': 'The embedded Facebook player never rendered a playable video in testing (probably restricted for embedding). Replace it with another video.',
  'dev-golgotha-tiktok': 'TikTok disabled platform-wide by owner policy (2026-12-23): confirmed, reproducible playback failure in the Simulator -- "Couldn\u2019t load this post -- TikTok\u2019s player loaded but never confirmed playback" -- on both the first attempt and a retry. Golgotha remains covered by the working dev-garden-tomb-short (same pack). All TikTok videos stay out of the active feed until reliable playback is established; not counted toward the playable milestone.',
  'dev-nativity-grotto-tiktok': 'TikTok disabled platform-wide by owner policy (2026-12-23): same reproducible TikTok playback failure as dev-golgotha-tiktok. Replaced for Bethlehem/Nativity coverage by dev-nativity-church-short (a working YouTube Short).',
  'dev-bethlehem-tiktok-2': 'TikTok disabled platform-wide by owner policy (2026-12-23): same reproducible TikTok playback failure as dev-golgotha-tiktok. Replaced for Bethlehem coverage by dev-nativity-church-short (a working YouTube Short).',
  'dev-galilee-ancient-short': 'Confirmed, reproducible failure this session: tapping play navigates the embed into this video\u2019s YouTube channel page instead of playing the Short, on two separate attempts with different tap coordinates. Replaced for Sea of Galilee coverage by dev-galilee-walked-water-short.',
  'dev-antioch-syria-sent-out-short': 'Confirmed this session: live Simulator playback shows this is a graphics/infographic travel-statistics video ("THE BASICS" country facts, "GETTING THERE & AROUND" transit info), not real location footage of Antioch, despite being a legitimate, official, portrait YouTube Short. Replaced for Antioch (Syria) coverage by dev-antioch-syria-st-peter-cave-short.',
  'dev-sea-of-galilee-fb': 'Excluded pending resolved authorization, not a playback issue: docs/02-embedding-permissions-and-restrictions.md (item 7) finds Facebook\u2019s plugin docs describe embedding on websites, and leaves native-app (WebView) use of the Facebook embed unconfirmed. oEmbed returning HTTP 200 only confirms the video is technically embeddable, not that Meta\u2019s terms permit this use. Re-include once that is confirmed in writing or by counsel.',
  'dev-galilee-storm-fb': 'Same unresolved native-app Facebook-embedding authorization as dev-sea-of-galilee-fb (docs/02, item 7); not a playback issue.',
  'dev-gethsemane-olive-harvest': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 1.4K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-mount-of-olives-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 45K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-capernaum-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 662K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-cana-wedding-church': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 3K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-jordan-baptism-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 604 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-beatitudes-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 2.4K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-tabgha-multiplication': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 974 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-elah-david-goliath': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 10K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-mount-of-temptation-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 27K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-mount-sinai-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 4.2K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-mount-nebo-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 9.2K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-mount-carmel-muhraka-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 35 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-nativity-church-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 915 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-jericho-walls-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 2.9K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-siloam-pool-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 21K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-bethesda-pool-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 21K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-emmaus-road-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 522 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-areopagus-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 6.2K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-ephesus-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 6.3K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-philippi-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 307 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-ur-of-the-chaldeans-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 1.7K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-cave-of-machpelah-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 1K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-beersheba-well-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 328 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-city-of-david-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 13K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-solomons-temple-model-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 3.5K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-babylon-ruins-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 17K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-nazareth-house-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 77K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-corinth-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 9.4K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-rome-pauls-journey-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 73 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-eden-tigris-euphrates-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 21K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-red-sea-crossing-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 1.3K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-wilderness-journey-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 102 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-smyrna-izmir-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 107 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-pergamum-bergama-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 257 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-sardis-sart-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 669 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-philadelphia-alasehir-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 1.6K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-laodicea-denizli-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 577 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-thyatira-akhisar-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 1.5K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-ararat-noah-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 4.6K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-tower-of-babel-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 1.4K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-bethel-beitin-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 4.3K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-harran-beehive-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 1.9K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-en-gedi-oasis-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 884 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-shiloh-tabernacle-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 3.3K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-persepolis-cyrus-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 1.2K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-kadesh-barnea-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 575 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-gideon-harod-spring-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 79 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-samson-sorek-valley-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 7.9K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-nineveh-mosul-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 25K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-ruth-shepherds-field-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 13K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-nehemiah-susa-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 64 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-caesarea-maritima-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 131 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-caesarea-philippi-banias-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 77 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-malta-shipwreck-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 2.4K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-pisidian-antioch-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 1.3K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-esther-susa-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 8.9K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-jezreel-valley-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 574 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-joppa-peter-vision-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 2.1K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-mount-gerizim-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 298 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-thessalonica-berea-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 433 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-paphos-cyprus-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 212 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-miletus-ephesian-elders-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 214 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-ezra-water-gate-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 1.1K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-damascus-sauls-conversion-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 2.4K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-antioch-syria-st-peter-cave-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 2.3K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-puteoli-paul-journey-rome-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 1.4K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-lystra-paul-stoned-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 242 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-troas-eutychus-macedonian-call-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 377 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-lydda-peter-heals-aeneas-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 7K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-syracuse-paul-voyage-rome-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 3.9K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-rhegium-paul-voyage-rome-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 2.8K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-salamis-cyprus-first-journey-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 1.2K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-perga-paul-first-journey-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 3.9K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-mount-ebal-joshua-altar-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 677 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-derbe-paul-first-journey-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 808 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-mount-tabor-transfiguration-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 3.6K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-bethsaida-peter-andrew-philip-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 1.2K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-kursi-gerasene-demoniac-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 34 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-jairus-daughter-raised-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 2.6K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-tyre-syrophoenician-woman-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 1.2K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-beit-shean-decapolis-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 486 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-call-first-disciples-lake-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 506 views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-nazareth-rejection-synagogue-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 1.7K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-jordan-elijah-mantle-elisha-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 90K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-cleansing-the-temple-western-wall-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 2K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-hezekiah-tunnel-siege-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 16K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-triumphal-entry-mount-of-olives-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 1.6K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-doubting-thomas-upper-room-short': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 25K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-patmos-cave-apocalypse': 'Below the new 1,000,000 verified-view minimum adopted 2026-12-23: 1.2K views on YouTube as of 2026-12-23. Hidden from the active feed pending a higher-performing, authentic Short for this location; full record kept in the private content repo\'s YouTube library review.',
  'dev-fb-patmos-drivethruhistory': 'Quality review, 2026-12-23: confirmed on Facebook\u2019s own player to be landscape (16:9) footage, not native vertical -- it would show letterboxed with black bars in FaithScroll\u2019s vertical feed, which the owner\u2019s quality standards exclude. Hidden pending a native-vertical replacement for Patmos; this leaves the patmos pack with no active video, matching the owner\u2019s instruction that quantity is not the goal.',
};

/**
 * Instagram's own embed iframe endpoint is down platform-wide for Reels (see the INSTAGRAM note above) --
 * independent of any one post, so every Instagram row shares this single reason rather than restating it
 * per id the way UNSUITABLE does for one-off exclusions.
 */
const INSTAGRAM_EMBED_DOWN =
  'Instagram disabled platform-wide (2026-12-24): confirmed, reproducible failure of Instagram\u2019s own embed ' +
  'iframe endpoint (`/reels/{code}/embed/captioned/`), independent of FaithScroll -- a real, logged-out browser ' +
  'navigated directly to Instagram\u2019s own domain gets Instagram\u2019s own "Sorry, this page isn\u2019t available" ' +
  '404 for this URL, on multiple different reels/creators, while the same reel\u2019s ordinary permalink loads and ' +
  'plays fine. Not a WebView/origin bug and not fixable the way the TikTok hosted-embed-page fix was: that fix ' +
  'solved a missing-origin problem, and this failure happens even with a genuine origin. All Instagram videos ' +
  'stay out of the active feed until Instagram\u2019s own embed endpoint is confirmed working again; not counted ' +
  'toward the playable milestone. Records, creators and packs are kept, not deleted.';

export const DEV_LOCATION_POSTS: Post[] = rows.map((r, i) => {
  const media = ref(r.url);
  const platform = ({ youtube: 'YouTube', tiktok: 'TikTok', instagram: 'Instagram', facebook: 'Facebook', authorized: 'Photo slideshow' } as const)[media.provider];
  return {
    id: r.id, title: r.title, media, creator: { name: r.creator, profileUrl: r.profile }, sourcePlatform: platform,
    verification: { status: 'oembed-verified' as const, checkedOn: CHECKED_ON, method: r.method },
    biblicalLocation: r.pack.name, pack: r.pack, devOnly: true, rank: i - 100,
    ...(DURATION_SEC[r.id] ? { durationSec: DURATION_SEC[r.id], durationSource: 'official' as const } : {}),
    ...(UNSUITABLE[r.id]
      ? { unsuitable: UNSUITABLE[r.id] }
      : media.provider === 'instagram'
        ? { unsuitable: INSTAGRAM_EMBED_DOWN }
        : {}),
  };
});

/**
 * Technical probe only (src/screens/ProbeScreen.tsx) for FaithScroll's OWN native player
 * (src/media/NativeVideo.tsx): a royalty-free 1080x1920 sample clip (samplelib.com, whose licence page states the
 * content was made for this purpose and "you are welcome to do whatever you want" with it \u2014 confirmed
 * 2026-12-17). It is NOT a biblical-location video, carries no `biblicalLocation`/`pack`, and is deliberately not
 * a `Post`: it never enters `POSTS`, so it cannot reach the feed, Discover, a chronological journey or a
 * geographical collection, in development or in production.
 */
export const NATIVE_VIDEO_PROBE: AuthorizedVideo = {
  url: 'https://samplelib.com/vertical/sample-vertical-10s.mp4',
  alt: 'Royalty-free vertical sample footage, used only to test FaithScroll\u2019s own native video player.',
  credit: 'samplelib.com sample footage',
  licence: 'Site states the content was produced for this purpose and free to use for any purpose (not a named open licence)',
  sourceUrl: 'https://samplelib.com/sample-vertical-video.html',
  rightsConfirmed: true,
  confirmedBy: 'FaithScroll engineering (technical reference only, not biblical content)',
  confirmedOn: '2026-12-17',
  permittedModifications: 'none (used unedited, for playback testing only)',
  commercialUseConfirmed: true,
};
