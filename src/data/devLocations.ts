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

// Four of the real, existing base LOCATIONS packs (not dev-only -- cana, jordan, beatitudes and
// feeding5000 are already fully written, reviewed-quality packs used elsewhere in the app) extended
// with the two extra fields this dev-only Pack type needs. Reused directly rather than rewritten, since
// they already distinguish traditional/disputed identification exactly as this file's own packs do.
const canaPack: Pack = { ...LOCATIONS.cana, country: 'Israel (Galilee)', interestingFacts: ['The Franciscan Wedding Church in Kafr Kanna is the traditional site, but Khirbet Qana, about 14 km north of Nazareth, is a serious competing candidate with its own first-century remains.', 'Many couples still travel to Kafr Kanna specifically to renew their wedding vows at the church.', 'The church displays a large stone jar said to resemble the six stone water jars described in John 2:6.'], reflectionQuestions: [...LOCATIONS.cana.reflectionQuestions ?? [], 'What would it look like to trust Jesus\u2019s word the way the wedding servants did, before seeing the outcome?'] };
const jordanPack: Pack = { ...LOCATIONS.jordan, country: 'Israel / Jordan (West and East Bank of the Jordan River, near Jericho)', interestingFacts: ['Qasr al-Yahud (west bank) and Al-Maghtas (east bank, UNESCO-listed since 2015) are two neighboring, competing baptism-site candidates on opposite banks of the same river.', 'The western-bank site was mined during a past conflict and was only fully demined and reopened to pilgrims in recent years.', 'The river at this traditional site is far narrower today than in antiquity, after decades of upstream water diversion.'], reflectionQuestions: [...LOCATIONS.jordan.reflectionQuestions ?? [], 'How does it change things to know the Father spoke his love over Jesus before Jesus had done any public ministry at all?'] };
const beatitudesPack: Pack = { ...LOCATIONS.beatitudes, country: 'Israel (Galilee)', interestingFacts: ['The present octagonal church, built in 1938, has eight sides -- one for each of the eight Beatitudes in Matthew 5.', 'The hillside location, not a single marked spot, is itself the traditional setting: ancient preachers likely used the natural, amphitheater-like slope to be heard by a crowd.', 'The church and its surrounding gardens overlook the Sea of Galilee toward Capernaum and Tabgha.'], reflectionQuestions: [...LOCATIONS.beatitudes.reflectionQuestions ?? [], 'Which single Beatitude feels hardest for you to actually live out this week, and why?'] };
const feeding5000Pack: Pack = { ...LOCATIONS.feeding5000, country: 'Israel (Galilee, Tabgha)', interestingFacts: ['The Byzantine-era mosaic floor of loaves and fish inside the Church of the Multiplication is one of the most photographed mosaics in the Holy Land.', 'The church was severely damaged by arson in 2015 and has since been restored and reopened.', 'Tabgha sits a short walk from both Capernaum and the Mount of Beatitudes, clustering three Gospel settings closely together.'], reflectionQuestions: [...LOCATIONS.feeding5000.reflectionQuestions ?? [], 'What small, seemingly insufficient thing could you offer God today, trusting him to multiply it?'] };
const jerichoPack: Pack = { ...LOCATIONS.jericho, country: 'West Bank (Jericho)', interestingFacts: ['Tell es-Sultan, the ancient mound beside modern Jericho, is among the oldest continuously settled places known, with occupation going back about 10,000 years.', 'UNESCO inscribed Tell es-Sultan as a World Heritage Site in 2023.', 'A large old sycamore tree in modern Jericho is shown to visitors as "Zacchaeus\u2019s tree" -- a pilgrim tradition, not a documented historical claim.'], reflectionQuestions: [...LOCATIONS.jericho.reflectionQuestions ?? [], 'Where in your own life might God be calling you out of a tree, like Zacchaeus, into an encounter you did not expect?'] };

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
  ...base, id: 'dev-josephs-granaries-egypt', name: 'Joseph in Egypt', country: 'Egypt', region: 'Nile Valley', modernSetting: 'The pyramids and storage structures of ancient Egypt, long popularly but inaccurately associated with Joseph\u2019s seven years of grain storage',
  story: [
    'Sold into slavery by his own brothers, Joseph rose from an Egyptian prison to become the official in charge of surviving a famine that would stretch across the whole region. Pharaoh, moved by Joseph\u2019s God-given interpretation of his dreams, put him in charge of storing surplus grain during seven years of plenty, to prepare for seven years of severe famine.',
    'The plan worked exactly as Joseph predicted, and when the famine reached Canaan, it was this very stored grain that brought Joseph\u2019s own brothers to Egypt to buy food -- setting up one of Scripture\u2019s most striking reconciliation stories, where Joseph forgives the brothers who once sold him into slavery.',
    'A popular legend, repeated for centuries, claims the Great Pyramids of Giza were actually built as Joseph\u2019s grain storehouses. This is a widely held misconception, not a historical finding: the pyramids were built as royal tombs centuries before Joseph\u2019s likely lifetime, and their solid internal construction would have made them useless as granaries in any case. Real evidence for large-scale Egyptian grain storage comes instead from separate, purpose-built granary structures and administrative records from the period.',
  ],
  heritage: [
    { basis: 'account', text: 'Genesis 41 narrates Joseph\u2019s rise to power, his interpretation of Pharaoh\u2019s dreams, and his plan to store grain through seven years of plenty before seven years of famine.' },
    { basis: 'account', text: 'Genesis 42-45 narrates the famine reaching Canaan, Joseph\u2019s brothers coming to Egypt for grain, and Joseph eventually revealing himself and forgiving them.' },
    { basis: 'disputed', text: 'The popular claim that the Great Pyramids were built as Joseph\u2019s granaries is a long-repeated legend, not a scholarly finding; most Egyptologists date the pyramids\u2019 construction centuries before Joseph\u2019s likely timeframe, and their design (solid stone interiors with narrow passages) is inconsistent with large-scale grain storage.' },
  ],
  historicalContext: [
    { basis: 'evidence', text: 'Ancient Egyptian administrative records and archaeology confirm the practical reality of organized state grain storage and famine management in this general period, even though it is not tied to the specific pyramid structures.' },
    { basis: 'evidence', text: 'Egyptian officials with titles resembling Joseph\u2019s described role (overseer of granaries, second to Pharaoh) are independently attested in Egyptian sources from various periods, lending plausibility to the kind of office Genesis describes, without confirming Joseph\u2019s own historicity directly.' },
  ],
  spiritual: 'Joseph names the meaning of his own suffering directly to the brothers who caused it: "you intended to harm me, but God intended it for good." He does not minimize what was done to him, but reframes its ultimate purpose without excusing the wrong.',
  application: ['Read Genesis 50:20 slowly, and consider a painful chapter of your own story where you might, like Joseph, eventually be able to say God intended it for good without pretending the wrong itself didn\u2019t happen.', 'Notice how long Joseph\u2019s reconciliation with his brothers takes -- years of testing and process, not an instant decision -- before he reveals himself and forgives them.', 'Where popular legend (like the pyramid-granary claim) has replaced a less dramatic but more solid truth in your own understanding of faith, let this be a small reminder to check sources rather than repeat what is simply widely believed.'],
  topics: ['Joseph', 'Forgiveness', 'God\u2019s providence'], characters: ['Joseph', 'Pharaoh', 'Joseph\u2019s brothers'], miracles: [], events: ['Pharaoh\u2019s Dreams Interpreted', 'Joseph Reveals Himself to His Brothers'],
  prayerAnchors: ['you intended to harm me', 'seven years of famine'],
  scripture: [
    { reference: 'Genesis 41:14-40', summary: 'Joseph interprets Pharaoh\u2019s dreams and is put in charge of storing grain through seven years of plenty before seven years of famine.' },
    { reference: 'Genesis 42:1-8', summary: 'Famine reaches Canaan, and Joseph\u2019s brothers come to Egypt to buy grain, not recognizing him.' },
    { reference: 'Genesis 50:15-21', summary: 'Joseph reassures his brothers after their father\u2019s death: "you intended to harm me, but God intended it for good."' },
  ],
  prayer: 'Lord, Joseph was sold into slavery by his own brothers, and prepared a nation through seven years of famine before he could say to them, "you intended to harm me, but God intended it for good." I carry my own chapters of real harm done to me. Teach me, in your timing and not before, to trust that you can bring good even from what was genuinely wrong, without ever pretending the wrong itself was fine. Amen.',
  reflection: 'Is there a painful chapter of your own story where you might, like Joseph, eventually be able to say God intended it for good, without pretending the wrong itself didn\u2019t happen?', reflectionQuestions: ['How long did Joseph\u2019s own process of testing and reconciliation take before he revealed himself to his brothers -- what does that suggest about your own timeline for forgiveness?', 'Why might a dramatic but false explanation (like the pyramid-granary legend) spread more easily than a less exciting, better-evidenced one?'],
  interestingFacts: ['Most Egyptologists date the Great Pyramids\u2019 construction centuries before Joseph\u2019s likely biblical timeframe, and their solid stone interiors would have made poor grain storage in any case.', 'Ancient Egyptian officials held titles resembling "overseer of granaries" and "second to the king" in various periods, showing the kind of office Genesis describes was a real category of position.', 'Genesis 50:20\u2019s line, "you intended to harm me, but God intended it for good," is one of the most quoted verses in the whole Joseph narrative.'],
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
  { id: 'dev-cana-wedding-church', title: 'Wedding Church at Cana, Jesus\u2019s first miracle', url: 'https://www.youtube.com/shorts/D4KSR0MQzOg', creator: 'Vlad Vlogs', profile: 'https://www.youtube.com/results?search_query=Vlad+Vlogs', method: OEMBED.youtube, pack: canaPack },
  { id: 'dev-jordan-baptism-short', title: 'The Jordan River, the baptismal site of Jesus', url: 'https://www.youtube.com/shorts/pvWjquvWqlQ', creator: 'kingsmedia tv', profile: 'https://www.youtube.com/results?search_query=kingsmedia+tv', method: OEMBED.youtube, pack: jordanPack },
  { id: 'dev-beatitudes-short', title: 'The Mount of Beatitudes', url: 'https://www.youtube.com/shorts/l9Y7hH_LN2M', creator: 'Liberty Baptist Church of Rock Falls, IL', profile: 'https://www.youtube.com/results?search_query=Liberty+Baptist+Church+Rock+Falls', method: OEMBED.youtube, pack: beatitudesPack },
  { id: 'dev-tabgha-multiplication', title: 'Church of the Multiplication, Tabgha', url: 'https://www.youtube.com/shorts/p2rvx4YC1sY', creator: 'Walk the Bible', profile: 'https://www.youtube.com/results?search_query=Walk+the+Bible', method: OEMBED.youtube, pack: feeding5000Pack },
  { id: 'dev-elah-david-goliath', title: 'The Valley of Elah, where David fought Goliath', url: 'https://www.youtube.com/shorts/xIAt8s8nVBg', creator: 'Journey to Holyland', profile: 'https://www.youtube.com/results?search_query=Journey+to+Holyland', method: OEMBED.youtube, pack: elah },
  { id: 'dev-patmos-cave-apocalypse', title: 'The Cave of the Apocalypse, Patmos', url: 'https://www.youtube.com/shorts/KWxdVBM2xZI', creator: 'Yacht Life \u2022 Travel \u2022 Life at Sea', profile: 'https://www.youtube.com/results?search_query=Yacht+Life+Travel+Life+at+Sea', method: OEMBED.youtube, pack: patmos },
  { id: 'dev-mount-of-temptation-short', title: 'Mount of Temptation, where Jesus fasted 40 days', url: 'https://www.youtube.com/shorts/2jn36K16fZE', creator: 'christvisua', profile: 'https://www.youtube.com/@christvisua', method: OEMBED.youtube, pack: temptation },
  { id: 'dev-mount-sinai-short', title: 'Saint Catherine\u2019s Monastery at Mount Sinai', url: 'https://www.youtube.com/shorts/yH0wdLGP0iQ', creator: 'Holy Land with Paul & Laura', profile: 'https://www.youtube.com/results?search_query=Holy+Land+with+Paul+and+Laura', method: OEMBED.youtube, pack: sinai },
  { id: 'dev-mount-nebo-short', title: 'Mount Nebo, where Moses saw the Promised Land', url: 'https://www.youtube.com/shorts/Wak22Idb7O4', creator: 'TolsCreates', profile: 'https://www.youtube.com/results?search_query=TolsCreates', method: OEMBED.youtube, pack: nebo },
  { id: 'dev-bethany-lazarus-short', title: 'Bethany, Tomb of Lazarus', url: 'https://www.youtube.com/shorts/OAb-i5dzVzs', creator: 'HolyLandSite', profile: 'https://www.youtube.com/results?search_query=HolyLandSite', method: OEMBED.youtube, pack: bethanyLazarus },
  { id: 'dev-garden-tomb-short', title: 'The Garden Tomb, Jerusalem', url: 'https://www.youtube.com/shorts/6wuMgYaMZjc', creator: 'Walk the Bible', profile: 'https://www.youtube.com/results?search_query=Walk+the+Bible', method: OEMBED.youtube, pack: golgotha },
  { id: 'dev-mount-carmel-muhraka-short', title: 'Up Mount Carmel to the Muhraka monastery', url: 'https://www.youtube.com/shorts/KeIqosUCuOE', creator: 'Come To Israel', profile: 'https://www.youtube.com/results?search_query=Come+To+Israel', method: OEMBED.youtube, pack: mountCarmel },
  { id: 'dev-nativity-church-short', title: 'Bethlehem: the Church of the Nativity', url: 'https://www.youtube.com/shorts/Ut91_fcCsaQ', creator: 'Ed Fischer', profile: 'https://www.youtube.com/results?search_query=Ed+Fischer', method: OEMBED.youtube, pack: nativity },
  { id: 'dev-galilee-walked-water-short', title: 'The Sea of Galilee, where Jesus walked on water', url: 'https://www.youtube.com/shorts/9I0CbjFs7xo', creator: 'Discovering Israel', profile: 'https://www.youtube.com/results?search_query=Discovering+Israel', method: OEMBED.youtube, pack: sea },
  { id: 'dev-jericho-walls-short', title: 'The archaeology of Tel Jericho (Tell es-Sultan)', url: 'https://www.youtube.com/shorts/dKA1-hJ68ls', creator: 'Walk the Bible', profile: 'https://www.youtube.com/results?search_query=Walk+the+Bible', method: OEMBED.youtube, pack: jerichoPack },
  { id: 'dev-siloam-pool-short', title: 'The Pool of Siloam, Jerusalem', url: 'https://www.youtube.com/shorts/7QqCg2PaCNw', creator: 'Walk the Bible', profile: 'https://www.youtube.com/results?search_query=Walk+the+Bible', method: OEMBED.youtube, pack: siloam },
  { id: 'dev-bethesda-pool-short', title: 'What they found at the Pool of Bethesda', url: 'https://www.youtube.com/shorts/l-MAcDxNXnU', creator: 'Earth Wanderer 4K', profile: 'https://www.youtube.com/results?search_query=Earth+Wanderer+4K', method: OEMBED.youtube, pack: bethesda },
  { id: 'dev-emmaus-road-short', title: 'Emmaus-Nicopolis, where Jesus appeared to two disciples', url: 'https://www.youtube.com/shorts/UCReTnB6aKs', creator: 'kingsmedia tv', profile: 'https://www.youtube.com/results?search_query=kingsmedia+tv', method: OEMBED.youtube, pack: emmaus },
  { id: 'dev-areopagus-short', title: 'Mars Hill (the Areopagus), Athens', url: 'https://www.youtube.com/shorts/20w7oWz3tm4', creator: 'Thomas Institute', profile: 'https://www.youtube.com/results?search_query=Thomas+Institute+Walk+the+Bible', method: OEMBED.youtube, pack: areopagus },
  { id: 'dev-ephesus-short', title: 'Ephesus, ancient city of Asia Minor', url: 'https://www.youtube.com/shorts/jMTMIvsy5PY', creator: 'Artemis Vault', profile: 'https://www.youtube.com/results?search_query=Artemis+Vault', method: OEMBED.youtube, pack: ephesus },
  { id: 'dev-philippi-short', title: 'The archaeological site of Philippi', url: 'https://www.youtube.com/shorts/kx03D58yy4U', creator: 'NEMOEARTH', profile: 'https://www.youtube.com/results?search_query=NEMOEARTH', method: OEMBED.youtube, pack: philippi },
  { id: 'dev-ur-of-the-chaldeans-short', title: 'Ur of the Chaldees: Woolley\u2019s excavation', url: 'https://www.youtube.com/shorts/FsmAHDAYAKA', creator: 'Scriptorium', profile: 'https://www.youtube.com/results?search_query=Scriptorium', method: OEMBED.youtube, pack: ur },
  { id: 'dev-cave-of-machpelah-short', title: 'The Tomb of Abraham, Isaac and Jacob', url: 'https://www.youtube.com/shorts/6gibXmUHmmA', creator: 'JMC Kancha holyland Vlogs', profile: 'https://www.youtube.com/results?search_query=JMC+Kancha+holyland+Vlogs', method: OEMBED.youtube, pack: hebron },
  { id: 'dev-beersheba-well-short', title: 'Abraham\u2019s Well, Beersheba', url: 'https://www.youtube.com/shorts/c2beZXp7pZA', creator: 'CBN Israel', profile: 'https://www.youtube.com/results?search_query=CBN+Israel', method: OEMBED.youtube, pack: beersheba },
  { id: 'dev-josephs-granaries-short', title: 'Drone footage at the Pyramid of Khafre', url: 'https://www.youtube.com/shorts/EmvbFe2MDF8', creator: 'History Piece', profile: 'https://www.youtube.com/results?search_query=History+Piece', method: OEMBED.youtube, pack: josephGranaries },
  { id: 'dev-city-of-david-short', title: 'Beneath Jerusalem: the City of David excavation', url: 'https://www.youtube.com/shorts/KYWlfLCPKSc', creator: 'David Ha\u2019ivri', profile: 'https://www.youtube.com/results?search_query=David+Haivri+Israel+Tour+Guide', method: OEMBED.youtube, pack: cityOfDavid },
  { id: 'dev-solomons-temple-model-short', title: 'Solomon\u2019s Temple: the Met Museum model', url: 'https://www.youtube.com/shorts/cLp5_RRtnms', creator: 'Live Walking NYC', profile: 'https://www.youtube.com/results?search_query=Live+Walking+NYC', method: OEMBED.youtube, pack: solomonsTemple },
  { id: 'dev-babylon-ruins-short', title: 'The ancient ruins of Babylon', url: 'https://www.youtube.com/shorts/nQXi54NeJDw', creator: 'native ty food', profile: 'https://www.youtube.com/results?search_query=native+ty+food', method: OEMBED.youtube, pack: babylonRuins },
  { id: 'dev-nazareth-house-short', title: 'Aerial view of Nazareth', url: 'https://www.youtube.com/shorts/0KGo6Gj2kd4', creator: 'Journey to Holyland', profile: 'https://www.youtube.com/results?search_query=Journey+to+Holyland', method: OEMBED.youtube, pack: nazareth },
  { id: 'dev-corinth-short', title: 'Exploring ancient Corinth', url: 'https://www.youtube.com/shorts/87FvQ5n9Ipo', creator: 'Roadmap2Adventures', profile: 'https://www.youtube.com/results?search_query=Roadmap2Adventures', method: OEMBED.youtube, pack: corinth },
  { id: 'dev-rome-pauls-journey-short', title: 'Where Paul\u2019s journey ended: Rome', url: 'https://www.youtube.com/shorts/_BbnuidXTfI', creator: 'The World Explored', profile: 'https://www.youtube.com/results?search_query=The+World+Explored', method: OEMBED.youtube, pack: rome },
  { id: 'dev-eden-tigris-euphrates-short', title: 'Where Civilization Began \u2013 Confluence of the Tigris & Euphrates', url: 'https://www.youtube.com/shorts/FR8amwElAS0', creator: 'AYidsTravels', profile: 'https://www.youtube.com/results?search_query=AYidsTravels', method: OEMBED.youtube, pack: eden },
  { id: 'dev-red-sea-crossing-short', title: 'Egypt\u2019s Red Sea from Above & Below', url: 'https://www.youtube.com/shorts/ylkULGvVLpk', creator: 'Nemo Below', profile: 'https://www.youtube.com/results?search_query=Nemo+Below', method: OEMBED.youtube, pack: redSeaCrossing },
  { id: 'dev-wilderness-journey-short', title: 'This is Sinai: desert, mountains and the Red Sea coast', url: 'https://www.youtube.com/shorts/lpVca8YB1cw', creator: 'Map Masr', profile: 'https://www.youtube.com/results?search_query=Map+Masr', method: OEMBED.youtube, pack: wildernessJourney },
  { id: 'dev-upper-room-cenacle-short', title: 'The Cenacle (The Upper Room), Jerusalem', url: 'https://www.youtube.com/shorts/EFzuvjag3z8', creator: 'Discovering Israel', profile: 'https://www.youtube.com/results?search_query=Discovering+Israel', method: OEMBED.youtube, pack: upperRoom },
  { id: 'dev-smyrna-izmir-short', title: 'The Agora of Smyrna at Night, Izmir', url: 'https://www.youtube.com/shorts/te5cVQPgI5Q', creator: 'DroneUfuk', profile: 'https://www.youtube.com/results?search_query=DroneUfuk', method: OEMBED.youtube, pack: smyrna },
  { id: 'dev-pergamum-bergama-short', title: 'Pergamon: Ancient Acropolis City Above Bergama', url: 'https://www.youtube.com/shorts/6wc6KpKBYt4', creator: 'ALYS Tours', profile: 'https://www.youtube.com/results?search_query=ALYS+Tours', method: OEMBED.youtube, pack: pergamum },
  { id: 'dev-sardis-sart-short', title: 'Hidden Symbol of the Gospel on the Sardis Synagogue Floor', url: 'https://www.youtube.com/shorts/Ty4hQ3xmkMc', creator: 'Living Passages', profile: 'https://www.youtube.com/results?search_query=Living+Passages', method: OEMBED.youtube, pack: sardis },
  { id: 'dev-philadelphia-alasehir-short', title: 'Exploring Turkey: Alaşehir, ancient Philadelphia', url: 'https://www.youtube.com/shorts/394EvH155Hk', creator: 'Mafe Caspillan', profile: 'https://www.youtube.com/results?search_query=Mafe+Caspillan', method: OEMBED.youtube, pack: philadelphiaChurch },
  { id: 'dev-laodicea-denizli-short', title: 'Laodicea: the Second Largest Ancient City in Turkey', url: 'https://www.youtube.com/shorts/gIc5XThXoi4', creator: '2Geographers', profile: 'https://www.youtube.com/results?search_query=2Geographers', method: OEMBED.youtube, pack: laodicea },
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
  'dev-golgotha-tiktok': 'Confirmed, reproducible playback failure in the Simulator this session: "Couldn\u2019t load this post -- TikTok\u2019s player loaded but never confirmed playback", on both the first attempt and a retry. Golgotha remains covered by the working dev-garden-tomb-short (same pack). Needs physical-device re-testing before being trusted again; not counted toward the playable milestone.',
  'dev-nativity-grotto-tiktok': 'Same reproducible TikTok playback failure as dev-golgotha-tiktok, confirmed this session. Replaced for Bethlehem/Nativity coverage by dev-nativity-church-short (a working YouTube Short).',
  'dev-bethlehem-tiktok-2': 'Same reproducible TikTok playback failure as dev-golgotha-tiktok, confirmed this session. Replaced for Bethlehem coverage by dev-nativity-church-short (a working YouTube Short).',
  'dev-galilee-ancient-short': 'Confirmed, reproducible failure this session: tapping play navigates the embed into this video\u2019s YouTube channel page instead of playing the Short, on two separate attempts with different tap coordinates. Replaced for Sea of Galilee coverage by dev-galilee-walked-water-short.',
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
