import type { AuthorizedVideo, LocationPack, MediaRef, Post } from '../types';
import { parseMediaUrl } from '../media/registry';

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
];

function ref(url: string): MediaRef {
  const r = parseMediaUrl(url);
  if (!r) throw new Error(`Dev location URL not parseable: ${url}`);
  return r;
}

/**
 * Fifteen development posts about real biblical places: the original ten (YouTube Shorts 4, TikTok 3, Facebook
 * videos 3 -- landscape videos, not confirmed Reels, Instagram 0, no Instagram Reel could be found or verified
 * without a Meta login; see docs/24) plus 5 owner-supplied Facebook Reels (content/sourcing/owner-7-reels.md in
 * the private content repo), added once Priority-1 playback testing confirmed each one genuinely plays as a
 * real video Reel (format 'reel', not the landscape-video or photo-post formats the vertical-only standard
 * withholds).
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
};

export const DEV_LOCATION_POSTS: Post[] = rows.map((r, i) => {
  const media = ref(r.url);
  const platform = ({ youtube: 'YouTube', tiktok: 'TikTok', instagram: 'Instagram', facebook: 'Facebook', authorized: 'Photo slideshow' } as const)[media.provider];
  return {
    id: r.id, title: r.title, media, creator: { name: r.creator, profileUrl: r.profile }, sourcePlatform: platform,
    verification: { status: 'oembed-verified' as const, checkedOn: CHECKED_ON, method: r.method },
    biblicalLocation: r.pack.name, pack: r.pack, devOnly: true, rank: i - 100,
    ...(DURATION_SEC[r.id] ? { durationSec: DURATION_SEC[r.id], durationSource: 'official' as const } : {}),
    ...(UNSUITABLE[r.id] ? { unsuitable: UNSUITABLE[r.id] } : {}),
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
