import type { LocationPack } from '../types';
import { DEPTH } from './depth';

/**
 * Original educational content. Each statement is tagged:
 *  - account:  what the biblical text itself says
 *  - tradition: what a church/community tradition holds (not provable from the text)
 *  - evidence: what archaeology / ancient non-biblical sources support
 * Scripture entries are references plus an original summary. Quotation marks are used only for very short, widely shared phrases;
 * longer wording is paraphrased, and licensed passages live in `passage` fields with attribution (src/scripture/license.ts).
 * NOTE: this content was drafted with AI assistance and has NOT had human theological, biblical or scholarly review.
 * Nothing here is marked reviewed (`review` is absent). It is development content until named reviewers are recorded (docs/15).
 */
type BasePack = Omit<LocationPack, 'story' | 'application' | 'topics' | 'prayerAnchors' | 'prayer' | 'category' | 'characters' | 'miracles' | 'events' | 'language'>;

const BASE: Record<string, BasePack> = {
  capernaum: {
    id: 'capernaum',
    name: 'Capernaum',
    region: 'Galilee',
    modernSetting: 'Northwest shore of the Sea of Galilee, Israel (ruins managed by the Franciscans)',
    modernName: 'Kfar Nahum (Tell Hum)',
    identificationStatus: 'documented',
    coordinates: { lat: 32.8793, lng: 35.5744 },
    relatedLocationIds: ['galilee', 'feeding5000', 'beatitudes'],
    heritage: [
      { basis: 'account', text: 'After leaving Nazareth, Jesus made Capernaum his base in Galilee (Matthew 4:13; 9:1, "his own city").' },
      { basis: 'account', text: 'The Gospels place several miracles here: a man with an unclean spirit freed in the synagogue, Peter’s mother-in-law healed, a paralysed man lowered through a roof, and a Roman centurion’s servant healed.' },
      { basis: 'tradition', text: 'Franciscan and wider Christian tradition identifies a house venerated since the early centuries as the home of Simon Peter.' },
    ],
    historicalContext: [
      { basis: 'evidence', text: 'Capernaum was a modest fishing and farming village on a road toward the Golan; excavations show small basalt-stone houses around courtyards.' },
      { basis: 'disputed', text: 'The imposing white limestone synagogue visible today is generally dated to the 4th–5th century AD. Some scholars propose that earlier black basalt foundations beneath it belong to a first-century synagogue; others disagree, and the question is debated.' },
      { basis: 'disputed', text: 'An octagonal Byzantine church was built over a room that was honoured as a “house-church” in the early centuries. Many link it to Peter’s house, but that identification is an interpretation that some scholars question, and it cannot be demonstrated.' },
    ],
    spiritual: 'Capernaum shows God at work in ordinary places: a fishing village, a family kitchen, a crowded rooftop. The miracles here are rarely spectacles; they are acts of mercy for specific people. They invite us to bring the people and burdens of our own "ordinary" lives to Jesus, and to ask whether we are, like the friends of the paralysed man, willing to carry someone else to him.',
    scripture: [
      { reference: 'Mark 1:21-28', summary: 'Jesus teaches with authority in the synagogue and frees a man from an unclean spirit.' },
      { reference: 'Mark 2:1-12', summary: 'Four friends lower a paralysed man through the roof; Jesus forgives and heals him.', eventId: 'capernaum.paralytic' },
      { reference: 'Matthew 8:5-13', summary: 'A centurion’s faith in the power of Jesus’s word leads to his servant’s healing.', eventId: 'capernaum.centurion' },
      { reference: 'Matthew 11:23-24', summary: 'A sober warning: great privilege brings great responsibility.', eventId: 'capernaum.warning' },
    ],
    reflection: 'Who in your life might you "lower through the roof" to Jesus in prayer this week?',
    reflectionQuestions: ['Whose need could you carry to Jesus today, the way the friends carried their companion?'],
  },

  feeding5000: {
    id: 'feeding5000',
    name: 'Tabgha (Feeding of the 5,000)',
    region: 'Galilee',
    modernSetting: 'Northwest shore of the Sea of Galilee near Capernaum; Church of the Multiplication (Benedictine)',
    modernName: 'Tabgha',
    identificationStatus: 'traditional',
    coordinates: { lat: 32.8712, lng: 35.5514 },
    relatedLocationIds: ['capernaum', 'galilee', 'beatitudes'],
    heritage: [
      { basis: 'account', text: 'The feeding of the five thousand is the only miracle recorded in all four Gospels. Five barley loaves and two fish, offered by a boy in John’s account, feed the crowd with twelve baskets left over.' },
      { basis: 'account', text: 'Luke places the event near Bethsaida; Mark and Matthew say only that it was a "desolate place". The Gospels do not name Tabgha.' },
      { basis: 'tradition', text: 'From at least the 4th century, Christian pilgrims have honoured Tabgha (from Greek Heptapegon, "seven springs") as the site, and a rock beneath the altar is revered as the table of the miracle.' },
    ],
    historicalContext: [
      { basis: 'evidence', text: 'The pilgrim Egeria, travelling in the 380s, describes a place by the lake associated with the loaves and fish, showing veneration was already established.' },
      { basis: 'evidence', text: 'Excavations uncovered a 5th-century Byzantine church with a famous floor mosaic of a basket of loaves flanked by two fish; the present church (1982) follows the Byzantine plan.' },
      { basis: 'evidence', text: 'Barley loaves were the staple food of the poor in first-century Galilee, which gives the "boy’s lunch" detail a realistic setting.' },
    ],
    spiritual: 'The miracle begins with something small being offered. Jesus does not ignore the crowd’s hunger or dismiss the disciples’ limited resources; he takes, blesses, breaks and gives. It is a picture of how God multiplies small, surrendered gifts, and it points forward to the bread of life that Jesus teaches about in John 6.',
    scripture: [
      { reference: 'John 6:1-15', summary: 'A boy’s five loaves and two fish feed a crowd; nothing is wasted.' },
      { reference: 'Mark 6:30-44', summary: 'Jesus has compassion on the crowd like sheep without a shepherd.', eventId: 'feeding5000' },
      { reference: 'Luke 9:10-17', summary: 'The disciples distribute the food; twelve baskets remain.', eventId: 'feeding5000' },
      { reference: 'John 6:35', summary: 'Jesus names himself the bread of life.', eventId: 'feeding5000.bread-of-life' },
    ],
    reflection: 'What small thing do you hold back because it seems too little to matter?',
    reflectionQuestions: ['What do you have in your hands today that you could offer, however small?'],
  },

  galilee: {
    id: 'galilee',
    name: 'Sea of Galilee',
    region: 'Galilee',
    modernSetting: 'Freshwater lake in northern Israel, about 210 m below sea level (also called Lake Kinneret or Lake of Gennesaret)',
    modernName: 'Lake Kinneret',
    identificationStatus: 'documented',
    coordinates: { lat: 32.8325, lng: 35.5908 },
    relatedLocationIds: ['capernaum', 'feeding5000', 'beatitudes', 'jordan'],
    heritage: [
      { basis: 'account', text: 'Jesus called fishermen (Simon, Andrew, James and John) from these shores, taught from a boat, calmed a storm, and walked on the water toward his disciples.' },
      { basis: 'account', text: 'After the resurrection, Jesus appears to the disciples on this shore, cooks breakfast, and restores Peter (John 21).' },
      { basis: 'tradition', text: 'Churches at Tabgha, including the Chapel of the Primacy of Peter, mark traditional sites for the post-resurrection breakfast and the commissioning of Peter.' },
    ],
    historicalContext: [
      { basis: 'evidence', text: 'The lake is about 21 km long and 13 km wide. Cool air funnelling down the surrounding hills can whip up sudden, violent storms, which matches the Gospel accounts.' },
      { basis: 'evidence', text: 'First-century Galilee supported a large fishing industry; Josephus and archaeological remains of harbours and fish-salting sites support this picture.' },
      { basis: 'evidence', text: 'In 1986 a wooden fishing boat from roughly the 1st century BC–1st century AD was found in the lake mud. It shows what boats of Jesus’s time looked like; nothing connects it to Jesus himself, despite its popular nickname.' },
    ],
    spiritual: 'The lake is where fear meets the voice of Christ. In the storm, the disciples are not spared the wind, but they are not alone with it. Peter’s few steps on the water and his sinking show both the possibility and the fragility of faith, and Jesus’s reaching hand shows that rescue is nearer than failure.',
    scripture: [
      { reference: 'Mark 4:35-41', summary: 'Jesus calms the storm; "Who then is this?"' },
      { reference: 'Matthew 14:22-33', summary: 'Jesus walks on the water; Peter steps out, sinks and is caught.', eventId: 'galilee.walking-on-water' },
      { reference: 'Luke 5:1-11', summary: 'A miraculous catch and the call to be fishers of people.', eventId: 'galilee.miraculous-catch' },
      { reference: 'John 21:1-14', summary: 'Breakfast on the shore with the risen Jesus.', eventId: 'galilee.breakfast' },
    ],
    reflection: 'What is the "storm" you are in right now, and what would it mean to hear Jesus say "it is I; do not be afraid"?',
    reflectionQuestions: ['Which fear has been steering your decisions, and what would trusting Jesus in the boat look like?'],
  },

  gethsemane: {
    id: 'gethsemane',
    name: 'Garden of Gethsemane',
    region: 'Judea / Jerusalem',
    modernSetting: 'Foot of the Mount of Olives, across the Kidron Valley from the Old City of Jerusalem; Church of All Nations',
    modernName: 'Gat Shmanim, East Jerusalem',
    identificationStatus: 'traditional',
    coordinates: { lat: 31.7793, lng: 35.2396 },
    relatedLocationIds: ['jerusalem'],
    heritage: [
      { basis: 'account', text: 'On the night before his crucifixion, Jesus took his disciples to Gethsemane, prayed in anguish ("not my will, but yours"), and was arrested after Judas’s betrayal.' },
      { basis: 'account', text: 'The name comes from Aramaic words meaning "oil press", a fitting image for a night of crushing pressure. John calls it simply a garden across the Kidron.' },
      { basis: 'tradition', text: 'Tradition honours a bedrock outcrop inside the Church of All Nations as the place of Jesus’s prayer, and eight very old olive trees in the garden as witnesses. The Gospels make no such claims.' },
    ],
    historicalContext: [
      { basis: 'disputed', text: 'Olive groves and oil presses are attested on the slopes of the Mount of Olives in antiquity, which some scholars take to make the Gospel setting plausible; the exact location of the garden is uncertain.' },
      { basis: 'evidence', text: 'A 4th-century Byzantine church and a 12th-century Crusader chapel stood on or near the site; the present basilica (1924) was built over their remains.' },
      { basis: 'disputed', text: 'Scientific testing reported in 2012 dated several of the garden’s ancient-looking olive trees to around the 12th century, so they are probably not first-century trees, although some suggest the root systems may be older. The age of the trees is uncertain.' },
    ],
    spiritual: 'Gethsemane is where the Son of God shows honest anguish and complete trust together. Jesus does not pretend the cup is easy; he asks for another way, then yields. For anyone who has prayed through fear or grief, it is permission to be honest with God, and a promise that Christ understands.',
    scripture: [
      { reference: 'Matthew 26:36-46', summary: 'Jesus prays in sorrow while the disciples sleep.' },
      { reference: 'Luke 22:39-46', summary: 'Jesus prays in anguish. Verses 43–44 (an angel strengthening him, and his sweat like drops of blood) are missing from some early manuscripts, so many modern Bibles bracket or footnote them.', eventId: 'gethsemane' },
      { reference: 'Hebrews 4:15-16', summary: 'Jesus sympathises with our weakness; approach the throne of grace with confidence.', eventId: 'gethsemane' },
      { reference: 'Psalm 55:4-8', summary: 'A psalm of fear and wanting escape, spoken honestly to God.', eventId: 'gethsemane' },
    ],
    reflection: 'Where do you need to say "not my will, but yours", and what makes that hard?',
    reflectionQuestions: ['Which part of your own will is hardest to surrender, and what would it cost to pray it honestly?'],
  },

  bethlehem: {
    id: 'bethlehem',
    name: 'Bethlehem',
    region: 'Judea',
    modernSetting: 'About 10 km south of Jerusalem, in the West Bank; Church of the Nativity (UNESCO World Heritage Site)',
    modernName: 'Bethlehem',
    identificationStatus: 'documented',
    coordinates: { lat: 31.7054, lng: 35.2024 },
    relatedLocationIds: ['jerusalem'],
    heritage: [
      { basis: 'account', text: 'Matthew and Luke place Jesus’s birth in Bethlehem. Luke describes shepherds and a manger; Matthew describes Magi following a star, and ties the town to the prophecy in Micah 5:2.' },
      { basis: 'account', text: 'Bethlehem is also the town of Ruth and Boaz and the birthplace of King David (1 Samuel 16), which is why Jesus is called "son of David".' },
      { basis: 'tradition', text: 'Christian tradition identifies a cave beneath the Church of the Nativity as the birthplace. The second-century writer Justin Martyr already mentions a cave at Bethlehem.' },
    ],
    historicalContext: [
      { basis: 'evidence', text: 'The first basilica was built in the 4th century under Emperor Constantine and consecrated around 339. After damage in the 6th century, Justinian’s builders replaced it; much of today’s structure reflects that rebuilding.' },
      { basis: 'disputed', text: 'Many homes in the region were built in front of natural caves used for animals, so some argue that a cave-stable setting is plausible, but archaeology cannot confirm the exact spot and it is a matter of tradition and interpretation.' },
      { basis: 'evidence', text: 'The Church of the Nativity and Pilgrimage Route was inscribed as a UNESCO World Heritage Site in 2012.' },
    ],
    spiritual: 'God enters the world not in a palace but in a small town, among animals and shepherds. Bethlehem means "house of bread", and the baby laid in a feeding trough is later called the bread of life. The story invites humility: the greatest gift arrives quietly and is first noticed by the lowly.',
    scripture: [
      { reference: 'Luke 2:1-20', summary: 'Birth in Bethlehem; angels announce good news to shepherds.' },
      { reference: 'Matthew 2:1-12', summary: 'Magi from the East worship the child.', eventId: 'bethlehem.magi' },
      { reference: 'Micah 5:2', summary: 'A ruler will come from small Bethlehem.', eventId: 'bethlehem' },
      { reference: 'John 1:14', summary: 'The Word became flesh and lived among us.', eventId: 'bethlehem' },
    ],
    reflection: 'What would "making room" for Christ look like in your schedule this week?',
    reflectionQuestions: ['Where could you make quiet room for Christ in a crowded season?'],
  },

  jordan: {
    id: 'jordan',
    name: 'Jordan River',
    region: 'Jordan Valley',
    modernSetting: 'Baptism sites near Jericho: Qasr al-Yahud (west bank, Israeli-administered) and Al-Maghtas (east bank, Jordan)',
    modernName: 'Qasr al-Yahud / Al-Maghtas',
    identificationStatus: 'disputed',
    coordinates: { lat: 31.8389, lng: 35.5467 },
    relatedLocationIds: ['jericho', 'galilee'],
    heritage: [
      { basis: 'account', text: 'Jesus was baptised by John the Baptist in the Jordan. The heavens opened, the Spirit descended like a dove, and a voice declared him the beloved Son (Matthew 3:13-17).' },
      { basis: 'account', text: 'The river also marks Israel’s entry into the Promised Land under Joshua, and Naaman’s healing in the days of Elisha.' },
      { basis: 'tradition', text: 'Two neighbouring sites each claim to be the place of Jesus’s baptism: Qasr al-Yahud on the western bank and Al-Maghtas ("Bethany beyond the Jordan", John 1:28) on the eastern bank. The Bible does not give coordinates.' },
    ],
    historicalContext: [
      { basis: 'evidence', text: 'Byzantine-era churches, monasteries and baptismal pools at Al-Maghtas support pilgrimage from at least the 4th–5th centuries; UNESCO inscribed the site in 2015.' },
      { basis: 'evidence', text: 'The Jordan flows through the lowest land valley on earth and has shrunk significantly in modern times because of water diversion, so today’s river is much smaller than in antiquity.' },
      { basis: 'evidence', text: 'Access to the western-bank site has varied for decades because of security conditions; check current visiting information before travel.' },
    ],
    spiritual: 'Jesus stepped into the water with sinners, though he had no sin to confess. Baptism is where he publicly identifies with us, and where the Father’s love is spoken before Jesus has done any ministry: "You are my beloved." For believers, baptism is the same pattern, identity given before performance.',
    scripture: [
      { reference: 'Matthew 3:13-17', summary: 'Jesus is baptised; the Spirit descends and the Father speaks.' },
      { reference: 'John 1:28-34', summary: 'John testifies that Jesus is the Lamb of God and Son of God.', eventId: 'jordan' },
      { reference: 'Joshua 3:14-17', summary: 'Israel crosses the Jordan into the Promised Land.', eventId: 'jordan.crossing' },
      { reference: '2 Kings 5:1-14', summary: 'Naaman washes seven times and is healed.', eventId: 'jordan.naaman' },
    ],
    reflection: 'Do you live more from "I must earn love" or from "I am already loved"?',
    reflectionQuestions: ['What would it mean to listen for the voice that calls you beloved before you have done anything?'],
  },

  beatitudes: {
    id: 'beatitudes',
    name: 'Mount of Beatitudes',
    region: 'Galilee',
    modernSetting: 'Hillside overlooking the Sea of Galilee between Tabgha and Capernaum; Franciscan Church of the Beatitudes',
    modernName: 'Mount of Beatitudes',
    identificationStatus: 'traditional',
    coordinates: { lat: 32.8728, lng: 35.5428 },
    relatedLocationIds: ['capernaum', 'feeding5000', 'galilee'],
    heritage: [
      { basis: 'account', text: 'In Matthew 5–7, Jesus teaches his disciples and the crowds on "the mountain", beginning with the Beatitudes: blessings on the poor in spirit, the meek, the merciful and the peacemakers.' },
      { basis: 'account', text: 'Luke 6 records a related teaching "on a level place". Scholars discuss whether these are the same sermon, or whether Jesus taught similar things on many occasions.' },
      { basis: 'tradition', text: 'The Gospels do not name the hill. Christians have associated this slope above the lake with the sermon for many centuries.' },
    ],
    historicalContext: [
      { basis: 'evidence', text: 'The present Church of the Beatitudes was built in 1937–38 by the Franciscans, designed by Antonio Barluzzi, with an octagonal plan for the eight Beatitudes.' },
      { basis: 'evidence', text: 'The natural setting is a gentle, grassy slope forming a natural amphitheatre facing the lake, so a large crowd could hear a speaker there.' },
      { basis: 'evidence', text: 'Jewish teachers of the era commonly taught on hillsides and in synagogues; the "blessed" form echoes the Psalms (e.g. Psalm 1).' },
    ],
    spiritual: 'The Beatitudes reverse the world’s idea of who is fortunate. God’s kingdom belongs to the poor in spirit, the grieving, the gentle, the hungry for righteousness. These are not rules to earn blessing but a portrait of life under the king, and of the character Jesus is forming in his followers.',
    scripture: [
      { reference: 'Matthew 5:1-12', summary: 'The Beatitudes: blessings on those the world overlooks.' },
      { reference: 'Matthew 5:13-16', summary: 'Salt and light: the sermon’s call to visible goodness.', eventId: 'beatitudes.salt-and-light' },
      { reference: 'Matthew 6:9-13', summary: 'The Lord’s Prayer, taught in this sermon.', eventId: 'beatitudes.lords-prayer' },
      { reference: 'Matthew 7:24-27', summary: 'Build your life on the rock of hearing and doing.', eventId: 'beatitudes.rock-and-sand' },
    ],
    reflection: 'Which Beatitude is hardest for you to believe right now?',
    reflectionQuestions: ['What do the Beatitudes ask you to unlearn about strength and success?'],
  },

  jericho: {
    id: 'jericho',
    name: 'Jericho',
    region: 'Jordan Valley',
    modernSetting: 'Oasis city in the West Bank near the Dead Sea; ancient mound Tell es-Sultan; Roman-era Jericho lies a few kilometres south-west',
    modernName: 'Jericho (Tell es-Sultan)',
    identificationStatus: 'documented',
    coordinates: { lat: 31.8706, lng: 35.4432 },
    relatedLocationIds: ['jordan', 'jerusalem'],
    heritage: [
      { basis: 'account', text: 'In the Old Testament, Jericho is the first city taken after Israel crosses the Jordan; its walls fall after the people march around them (Joshua 6). Rahab, who sheltered the spies, is spared and appears in Jesus’s genealogy.' },
      { basis: 'account', text: 'In the New Testament, Jesus heals blind Bartimaeus near Jericho, meets the tax collector Zacchaeus there, and sets the parable of the Good Samaritan on the road to Jericho.' },
      { basis: 'tradition', text: 'A large old sycamore tree in modern Jericho is shown to visitors as "Zacchaeus’s tree"; this is a pilgrim tradition, not a documented historical claim.' },
    ],
    historicalContext: [
      { basis: 'evidence', text: 'Tell es-Sultan is among the oldest continuously settled places known, with occupation going back about 10,000 years and a massive Neolithic stone tower. UNESCO inscribed it in 2023.' },
      { basis: 'disputed', text: 'Archaeologists disagree about whether the excavated Bronze Age walls relate to Joshua’s account. Garstang, Kenyon and later researchers reached different dates, and there is no scholarly consensus.' },
      { basis: 'evidence', text: 'New Testament–era Jericho was a separate, Herodian winter-palace settlement near the Wadi Qelt, not the ancient mound.' },
    ],
    spiritual: 'Jericho is a city of reversals: walls that fall, an outsider named Rahab brought into God’s people, a hated tax collector invited to dinner, a blind beggar given sight. God’s power meets us where we are stuck, and Jesus calls people by name out of the tree they are hiding in.',
    scripture: [
      { reference: 'Joshua 6:1-21', summary: 'The walls of Jericho fall as Israel obeys.' },
      { reference: 'Luke 19:1-10', summary: 'Jesus calls Zacchaeus down from the sycamore; salvation comes to his house.', eventId: 'jericho.zacchaeus' },
      { reference: 'Mark 10:46-52', summary: 'Bartimaeus cries out and receives his sight.', eventId: 'jericho.bartimaeus' },
      { reference: 'Hebrews 11:30-31', summary: 'By faith the walls fell, and Rahab was welcomed.', eventId: 'jericho' },
    ],
    reflection: 'What "wall" in your life would you pray to see fall?',
    reflectionQuestions: ['Where do you need patience to trust God before you see anything change?'],
  },

  jerusalem: {
    id: 'jerusalem',
    name: 'Jerusalem',
    region: 'Judea',
    modernSetting: 'Old City and surroundings, Israel/Palestine; sacred to Jews, Christians and Muslims',
    modernName: 'Jerusalem Old City',
    identificationStatus: 'documented',
    coordinates: { lat: 31.7784, lng: 35.2298 },
    relatedLocationIds: ['bethlehem', 'gethsemane', 'jericho'],
    heritage: [
      { basis: 'account', text: 'David made Jerusalem Israel’s capital and Solomon built the first Temple. In the Gospels, Jesus enters the city on a donkey, teaches in the Temple, shares the Last Supper, is crucified outside the walls, and rises on the third day.' },
      { basis: 'account', text: 'The Book of Acts begins in Jerusalem: the Spirit comes at Pentecost and the first church is formed here.' },
      { basis: 'tradition', text: 'Christian tradition locates Golgotha and the empty tomb within the Church of the Holy Sepulchre, a site venerated since the 4th century. For Jews, the Western Wall is the most sacred place of prayer.' },
    ],
    historicalContext: [
      { basis: 'evidence', text: 'The Western Wall is part of the retaining wall of the Temple Mount platform that Herod the Great enlarged. The Romans destroyed the Temple in AD 70, as described by Josephus and depicted on the Arch of Titus.' },
      { basis: 'evidence', text: 'Excavations show the area of the Holy Sepulchre was a disused quarry with first-century tombs outside the city walls of Jesus’s day, which many scholars consider consistent with the Gospel setting; Constantine’s church was built there in the 4th century.' },
      { basis: 'disputed', text: 'A first-century tomb in Jerusalem containing ossuaries inscribed with the name Caiaphas has been identified by some scholars as that of the high priest’s family; the identification is debated and not accepted by everyone.' },
      { basis: 'evidence', text: 'The Pool of Siloam, the Pilate inscription (Caesarea) and the Caiaphas family tomb are examples of finds that connect the New Testament world to physical remains.' },
    ],
    spiritual: 'Jerusalem holds the great turning point of Scripture: the cross and the empty tomb. It is a city of both sorrow and hope, a place where human betrayal meets divine forgiveness. Pilgrims pray for its peace because it belongs to the story of every believer: "Pray for the peace of Jerusalem."',
    scripture: [
      { reference: 'Luke 19:28-44', summary: 'Jesus enters Jerusalem and weeps over it.' },
      { reference: 'Luke 24:1-12', summary: 'The women find the empty tomb.', eventId: 'jerusalem.empty-tomb' },
      { reference: 'Psalm 122', summary: 'A pilgrim’s song: pray for the peace of Jerusalem.', eventId: 'jerusalem' },
      { reference: 'Acts 2:1-13', summary: 'The Holy Spirit comes at Pentecost.', eventId: 'jerusalem.pentecost' },
    ],
    reflection: 'What does it mean to pray for the "peace of Jerusalem" in your own words?',
    reflectionQuestions: ['Which burden for the world, or for your own city, will you bring to God in prayer this week?'],
  },

  cana: {
    id: 'cana',
    name: 'Cana of Galilee',
    region: 'Galilee',
    modernSetting: 'Traditional site: Kafr Kanna, near Nazareth (Franciscan Wedding Church). Alternative candidate: Khirbet Qana, about 14 km north of Nazareth',
    modernName: 'Kafr Kanna',
    identificationStatus: 'disputed',
    coordinates: { lat: 32.7492, lng: 35.3400 },
    relatedLocationIds: ['galilee'],
    heritage: [
      { basis: 'account', text: 'At a wedding in Cana, Jesus turns water into wine when the hosts run out; John calls it the first of his "signs" and says it revealed his glory (John 2:1-11).' },
      { basis: 'account', text: 'Cana is also where Jesus heals an official’s son from a distance (John 4:46-54) and the hometown of the disciple Nathanael (John 21:2).' },
      { basis: 'tradition', text: 'The Franciscan Wedding Church in Kafr Kanna holds a large stone jar and honours the town as the wedding site; the location is traditional, and other candidates exist.' },
    ],
    historicalContext: [
      { basis: 'evidence', text: 'The present Wedding Church dates to the 19th century and stands on earlier remains, including mosaics from a late-Roman or Byzantine building.' },
      { basis: 'evidence', text: 'Excavations at Khirbet Qana have uncovered a first-century village and later evidence of Christian pilgrimage.' },
      { basis: 'disputed', text: 'Some scholars favour Khirbet Qana as the New Testament Cana, while others prefer Kafr Kanna; the identification is still debated and not settled.' },
      { basis: 'evidence', text: 'Stone water jars used for Jewish purification were common in first-century Galilee, matching the detail in John 2:6.' },
    ],
    spiritual: 'Jesus’s first sign takes place at a village wedding, not in the Temple. He cares about ordinary joy and about a family’s embarrassment. Mary’s instruction, "Do whatever he tells you", is a simple pattern for discipleship, and the abundant wine hints at the overflowing generosity of the kingdom.',
    scripture: [
      { reference: 'John 2:1-11', summary: 'Water becomes wine; his disciples believe in him.' },
      { reference: 'John 4:46-54', summary: 'A royal official trusts Jesus’s word and his son lives.', eventId: 'cana.officials-son' },
      { reference: 'Isaiah 25:6', summary: 'A promised banquet of rich food and fine wine.', eventId: 'cana' },
      { reference: 'Revelation 19:6-9', summary: 'The wedding supper of the Lamb.', eventId: 'cana' },
    ],
    reflection: 'Where is your "wine" running low, and what would obeying Jesus’s word look like there?',
    reflectionQuestions: ['What would you say if someone asked you what Jesus has changed in you?'],
  },
};

export const LOCATIONS: Record<string, LocationPack> = Object.fromEntries(
  Object.entries(BASE).map(([id, b]) => [id, { ...b, language: 'en', ...DEPTH[id] }]),
);
