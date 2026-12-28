import type { Claim } from '../types';
import type { HeritageRegionId } from './regions';

/**
 * One heritage entry: a place or community significant to the global spread of Christianity, with the same
 * basis-tagged `Claim[]` discipline as `LocationPack.heritage`/`historicalContext` (src/types.ts) -- every
 * statement is marked account (what Scripture itself records), tradition (held by a church's own tradition,
 * not independently verified), evidence (archaeology/documented history) or disputed (scholars disagree),
 * never asserted as settled fact when it is not. No entry ranks one Christian tradition's claim above
 * another's (docs/32 Phase 5: "no denominational bias") -- Catholic, Orthodox, Oriental Orthodox, Church of
 * the East and Protestant history are each described as what is documented to have happened, not endorsed
 * or ranked.
 *
 * `relatedGeoId`, when present, is a real id from src/geo/registry.ts's `GEO_PLACES` -- it links this entry
 * to any matching Footprints of History assets via the same `assetsForGeo` reuse Phase 2 already built, not
 * a new lookup. Absent entirely where no such place exists yet (text-first, same honesty discipline as
 * Phase 3's Life in Bible Times): never a fabricated or approximate geo id.
 */
export interface HeritageSite {
  id: string;
  title: string;
  region: HeritageRegionId;
  era: string;
  summary: string;
  claims: Claim[];
  relatedScripture?: string[];
  relatedGeoId?: string;
}

export const HERITAGE_SITES: HeritageSite[] = [
  // Middle East
  {
    id: 'antioch',
    title: 'Antioch',
    region: 'middle-east',
    era: '1st century',
    summary: 'The city where believers in Jesus were first called "Christians," and the base from which Paul and Barnabas set out on their journeys.',
    claims: [
      { basis: 'account', text: 'Acts 11:26 records that "the disciples were first called Christians" at Antioch -- the name itself has this one specific, recorded origin point.' },
      { basis: 'account', text: "Antioch's church sent out Paul and Barnabas on what became the first of Paul's missionary journeys (Acts 13:1-3), making it a sending center for the wider Mediterranean mission, not only a local congregation." },
      { basis: 'evidence', text: 'Antioch (modern Antakya, Turkey) was one of the largest cities of the Roman Empire, and archaeological and documentary evidence confirms a continuous, significant Christian presence there through the following centuries.' },
    ],
    relatedScripture: ['Acts 11:19-26', 'Acts 13:1-3'],
    relatedGeoId: 'antioch-syria',
  },
  {
    id: 'damascus',
    title: 'Damascus',
    region: 'middle-east',
    era: '1st century',
    summary: "One of the oldest continuously inhabited cities in the world, and the setting of Saul's conversion and the earliest Christian community outside Judea.",
    claims: [
      { basis: 'account', text: "Saul (later Paul) was converted on the road to Damascus and received by Ananias, a believer already living there (Acts 9:1-19) -- a Christian community in Damascus predates Paul's own conversion." },
      { basis: 'evidence', text: 'Damascus has one of the longest continuously documented histories of any city, and a Christian presence there is attested without significant interruption from the apostolic era onward.' },
    ],
    relatedScripture: ['Acts 9:1-19'],
    relatedGeoId: 'damascus',
  },
  {
    id: 'saint-catherines-monastery-sinai',
    title: "Saint Catherine's Monastery, Sinai",
    region: 'middle-east',
    era: '6th century (built under Justinian I, 548-565 AD); monastic life in the area documented from the late 4th century',
    summary: 'Built at the foot of the traditional Mount Sinai, this is widely described as the oldest continuously inhabited Christian monastery in the world, and long held one of the most significant surviving collections of early Christian manuscripts.',
    claims: [
      { basis: 'evidence', text: "Byzantine emperor Justinian I ordered the fortified monastery built between 548 and 565 AD, and it has operated without interruption since -- widely described as the world's oldest continuously inhabited Christian monastery, though some popular sources give slightly different founding years within that same reign." },
      { basis: 'evidence', text: "The monastery's library held the Codex Sinaiticus, one of the oldest surviving nearly-complete manuscripts of the Christian Bible, until portions were removed from the site in the 19th century -- a documented fact about where this major manuscript was preserved, not a legend." },
      { basis: 'tradition', text: 'The monastery is built around a site traditionally identified, since at least Byzantine times, as the location of the burning bush of Exodus 3 -- a long-held identification, not something archaeology can independently confirm as the exact spot.' },
    ],
    relatedScripture: ['Exodus 3:1-6'],
  },
  {
    id: 'armenia-first-christian-nation',
    title: "Armenia's National Conversion",
    region: 'middle-east',
    era: 'Traditionally 301 AD (scholars propose dates ranging from roughly 284 to 314 AD)',
    summary: 'Armenia is traditionally remembered as the first nation to adopt Christianity as its state religion, through the conversion of King Tiridates III under the influence of Gregory the Illuminator.',
    claims: [
      { basis: 'tradition', text: "Armenian church tradition holds that King Tiridates III adopted Christianity as the kingdom's state religion in 301 AD after his own conversion through Gregory the Illuminator, who then became the first Catholicos (head) of the Armenian Apostolic Church -- the church's own founding account." },
      { basis: 'disputed', text: 'Historians are divided on the precise date of this national conversion, with proposals ranging from roughly 284 to 314 AD, partly because a Roman client king adopting Christianity before Rome itself did so raises real chronological questions -- this entry presents the traditional date without treating it as independently settled.' },
      { basis: 'evidence', text: 'The Mother See of Holy Etchmiadzin, still the spiritual center of the Armenian Apostolic Church today, traces its own establishment to this same founding period, making Armenia home to one of the oldest continuously functioning national church institutions anywhere.' },
    ],
    relatedScripture: [],
  },
  {
    id: 'mor-gabriel-monastery',
    title: 'Mor Gabriel Monastery and the Syriac Christian Community',
    region: 'middle-east',
    era: '397 AD onward',
    summary: 'Founded in 397 AD on the Tur Abdin plateau of southeastern Turkey, this monastery remains an active center of the Syriac Orthodox Church and its ancient Aramaic-based liturgical tradition.',
    claims: [
      { basis: 'evidence', text: 'Mor Gabriel Monastery was founded in 397 AD by the monks Mor Shmu\'el (Samuel) and his disciple Mor Shem\'un (Simon), and is one of the oldest continuously active Christian monasteries in the world -- though sources differ on whether it or Mor Mattai Monastery in northern Iraq holds the title of single oldest surviving Syriac Orthodox monastery.' },
      { basis: 'evidence', text: 'The monastery has endured repeated hardship, including destruction in 580 AD, rebuilding in 1502, and the killing of its resident monks during the Sayfo (the Assyrian/Syriac genocide) in 1915 -- it remains today the seat of the Syriac Orthodox Metropolitan of Tur Abdin and a living center of Syriac Christian education.' },
    ],
    relatedScripture: [],
  },
  {
    id: 'jerusalem-holy-sepulchre',
    title: 'The Church of the Holy Sepulchre, Jerusalem',
    region: 'middle-east',
    era: '4th century (consecrated 335 AD)',
    summary: 'Built under Emperor Constantine at the site Christians have identified since the early 4th century as the location of the crucifixion and resurrection, and shared today by several ancient Christian traditions.',
    claims: [
      { basis: 'evidence', text: "The site has been recognized by Christians as the place of Jesus's crucifixion and burial since early in the 4th century, and a church commissioned by Constantine over the site was consecrated in 335 AD, after Bishop Macarius identified a rock tomb there -- a well-documented sequence, not a later legend." },
      { basis: 'tradition', text: "Church tradition credits Constantine's mother, Helena, with visiting Jerusalem and spurring the project, including the traditional account of her discovering relics of the true cross -- the church's own long-held account, not something independently verifiable from that era." },
      { basis: 'evidence', text: 'The church was destroyed in 1009 and substantially rebuilt by 1048, and is today governed jointly under a centuries-old status quo arrangement shared by the Greek Orthodox, Armenian Apostolic, and Catholic churches, along with smaller roles for the Coptic, Syriac and Ethiopian traditions -- custodianship split across several ancient traditions, not held by one.' },
    ],
    relatedScripture: ['Matthew 27:57-60', 'John 19:38-42'],
  },

  // Europe
  {
    id: 'philippi',
    title: 'Philippi',
    region: 'europe',
    era: '1st century',
    summary: "Lydia's baptism at Philippi is the first recorded Christian conversion in Europe, in Paul's own account.",
    claims: [
      { basis: 'account', text: "Lydia, a dealer in purple cloth from Thyatira, was baptized at Philippi along with her household (Acts 16:11-15) -- Acts records no earlier conversion in Europe before this one." },
      { basis: 'evidence', text: "A structure near the city's ancient ruins has traditionally been associated with Lydia's baptism, though the exact site of the original event is not itself archaeologically fixed." },
    ],
    relatedScripture: ['Acts 16:11-15', 'Philippians 1:1-11'],
    relatedGeoId: 'philippi',
  },
  {
    id: 'corinth',
    title: 'Corinth',
    region: 'europe',
    era: '1st century',
    summary: "A major Roman trade city where Paul spent eighteen months establishing a church, and the recipient of two of his most substantial letters.",
    claims: [
      { basis: 'account', text: 'Paul lived and taught in Corinth for eighteen months (Acts 18:11), longer than almost anywhere else recorded in Acts, and was brought before the Roman proconsul Gallio there (Acts 18:12-17).' },
      { basis: 'evidence', text: "The bema (judgment platform) at the Corinth archaeological site is the traditional identification for where Paul's hearing before Gallio took place -- a reasonable, widely cited identification, though not independently proven beyond the site's general correspondence to the account." },
    ],
    relatedScripture: ['Acts 18:1-17', '1 Corinthians 1:1-9'],
    relatedGeoId: 'corinth',
  },
  {
    id: 'nicaea',
    title: 'Nicaea',
    region: 'europe',
    era: '4th century (325 AD)',
    summary: 'The site of the first ecumenical council of the Christian church, which produced the earliest form of what is still recited today as the Nicene Creed.',
    claims: [
      { basis: 'evidence', text: 'In 325 AD, bishops from across the Roman Empire gathered at Nicaea (modern İznik, Turkey) at the emperor Constantine\'s call -- a well-documented historical event, not a tradition or legend.' },
      { basis: 'evidence', text: 'The council produced a creed that, after a later council at Constantinople in 381 AD expanded it, is still recited today across Catholic, Orthodox, Oriental Orthodox and most Protestant traditions -- one of the few texts nearly all of global Christianity holds in common.' },
    ],
    relatedScripture: [],
  },
  {
    id: 'ephesus-council',
    title: 'Ephesus and the Third Ecumenical Council',
    region: 'europe',
    era: '1st century (church); 431 AD (council)',
    summary: 'Ephesus was home to one of the earliest and longest-established churches in Asia Minor, and in 431 AD hosted the ecumenical council that addressed how to describe the unity of Christ\'s divine and human nature.',
    claims: [
      { basis: 'account', text: 'Paul spent an extended period teaching in Ephesus (Acts 19), and the city\'s church later received both a Pauline letter and one of the seven letters in Revelation (Revelation 2:1-7), making it one of the most thoroughly attested congregations in the New Testament.' },
      { basis: 'evidence', text: "The Council of Ephesus met from June to July 431 AD at a church in the city, condemned the teaching of Nestorius on the nature of Christ, and reaffirmed the Nicene Creed -- a well-documented council, recognized by Catholic, Orthodox and Oriental Orthodox churches alike, though Nestorius's own Church of the East did not accept its verdict, a real and lasting division this entry notes rather than resolves." },
    ],
    relatedScripture: ['Acts 19:1-10', 'Revelation 2:1-7'],
    relatedGeoId: 'ephesus',
  },
  {
    id: 'iona-abbey',
    title: 'Iona and Celtic Christianity',
    region: 'europe',
    era: '563 AD onward',
    summary: 'A small Scottish island monastery founded by the Irish monk Columba became the center from which Celtic Christianity spread across Scotland and northern Britain.',
    claims: [
      { basis: 'evidence', text: 'Columba, an Irish monk, founded a monastery on the island of Iona in 563 AD with twelve companions, after the island was granted to the community by the king of Dal Riata -- a well-documented founding, even though some surrounding details of Columba\'s own departure from Ireland rest on later tradition.' },
      { basis: 'evidence', text: 'Iona became a major center for training missionaries who carried Christianity into Scotland and northern England in the following generations, and the restored abbey remains an active Christian community today.' },
    ],
    relatedScripture: [],
  },
  {
    id: 'cluny-abbey',
    title: 'Cluny Abbey and Monastic Reform',
    region: 'europe',
    era: '910 AD onward',
    summary: 'Founded in Burgundy in 910 AD, Cluny Abbey led a major reform of Benedictine monastic life that spread across Western Europe through a network of affiliated monasteries.',
    claims: [
      { basis: 'evidence', text: 'Duke William I of Aquitaine founded Cluny Abbey in 910 AD and gave it an unusual charter placing it directly under papal protection rather than local lay or episcopal control, which let its reform agenda spread without interference from regional nobility.' },
      { basis: 'evidence', text: "The Cluniac reform movement that grew from this one abbey emphasized a stricter return to the Rule of St. Benedict, and by the height of its influence the Cluniac network included several hundred affiliated monasteries across Western Europe (estimates vary by source, but all describe a large network) -- a documented, large-scale reform movement, not a local curiosity." },
    ],
    relatedScripture: [],
  },

  // Africa
  {
    id: 'ethiopia-lalibela',
    title: 'Ethiopia and the Rock-Hewn Churches of Lalibela',
    region: 'africa',
    era: '4th century onward; Lalibela\'s churches ca. 12th-13th century',
    summary: 'The Ethiopian Orthodox Tewahedo Church traces its own national history to the 4th century, making Ethiopia one of the first nations anywhere to adopt Christianity as a state religion.',
    claims: [
      { basis: 'evidence', text: "Historical sources document the conversion of Ethiopia's Aksumite kingdom to Christianity in the 4th century under King Ezana, within decades of Emperor Constantine's own conversion in Rome -- among the earliest national conversions anywhere, not a later import." },
      { basis: 'evidence', text: 'The eleven rock-hewn monolithic churches of Lalibela, carved directly out of volcanic rock, are a UNESCO World Heritage Site and remain active places of worship for the Ethiopian Orthodox Tewahedo Church today, not ruins of a vanished community.' },
      { basis: 'tradition', text: "Ethiopian church tradition dates Christianity's arrival even earlier, to the Ethiopian official baptized by Philip in Acts 8:26-40 -- a tradition this entry notes as the church's own account, not an independently verified historical claim distinct from the 4th-century conversion evidence above." },
    ],
    relatedScripture: ['Acts 8:26-40'],
    relatedGeoId: 'lalibela',
  },
  {
    id: 'alexandria-egypt',
    title: 'Alexandria, Egypt',
    region: 'africa',
    era: '1st-5th century',
    summary: "One of early Christianity's most significant centers of scholarship, home to a famous catechetical school and some of the era's most influential theologians.",
    claims: [
      { basis: 'tradition', text: 'The Coptic Orthodox Church traces its own founding to the apostle and evangelist Mark, traditionally remembered as its first bishop in the 1st century -- the church\'s own account, not independently verifiable beyond this tradition.' },
      { basis: 'evidence', text: 'From the 2nd century onward, Alexandria\'s catechetical school was one of the most important centers of Christian theological scholarship in the ancient world, producing influential writers and teachers studied across traditions to this day.' },
    ],
    relatedScripture: [],
  },
  {
    id: 'monastery-of-saint-anthony',
    title: 'The Monastery of Saint Anthony',
    region: 'africa',
    era: 'Mid-4th century (sources vary between roughly 356 and 361 AD)',
    summary: "Built by followers of Anthony the Great in Egypt's Eastern Desert, this is widely regarded as the oldest surviving Christian monastery in the world, and stands at the root of the entire monastic movement.",
    claims: [
      { basis: 'evidence', text: 'Anthony the Great withdrew into the Egyptian desert near the end of the 3rd century and became the figure most widely credited as the founder of Christian monasticism; his disciples built the monastery that bears his name in the Red Sea mountains in the mid-4th century, with sources giving dates in the range of roughly 356 to 361 AD.' },
      { basis: 'evidence', text: "The monastery is widely described as the world's oldest continuously inhabited Christian monastery and remains an active Coptic Orthodox community today, having shaped the later development of Coptic monastic institutions across Egypt." },
    ],
    relatedScripture: [],
  },
  {
    id: 'nubia-christian-kingdoms',
    title: 'The Christian Kingdoms of Nubia',
    region: 'africa',
    era: '6th-14th century',
    summary: 'South of Egypt, the Nubian kingdoms of Nobadia, Makuria and Alodia adopted Christianity in the 6th century and sustained a distinct Christian civilization for roughly 800 years, among the longest-lasting Christian kingdoms in African history.',
    claims: [
      { basis: 'evidence', text: 'Byzantine-sponsored missions reached the Nubian kingdoms in the mid-6th century, with sources placing the conversion of Nobadia around 543-548 AD, and over the following centuries Nubia developed its own distinct Christian civilization with bishops, churches and a written Old Nubian Christian literature.' },
      { basis: 'evidence', text: "Faras Cathedral, built on the site of earlier churches with surviving construction phases documented from the 7th and 8th centuries, preserved an extensive cycle of Christian wall paintings before being relocated ahead of the flooding caused by the Aswan High Dam -- a well-documented case of a now-submerged Christian civilization, not a reconstructed claim." },
      { basis: 'evidence', text: 'These Nubian Christian kingdoms persisted for roughly eight centuries before gradually giving way to the spread of Islam in the region by the late medieval period, making them one of the longest-sustained Christian political orders in African history.' },
    ],
    relatedScripture: [],
  },
  {
    id: 'carthage-north-africa',
    title: 'Carthage and the Early North African Church',
    region: 'africa',
    era: '2nd-5th century',
    summary: 'Roman Carthage, in what is now Tunisia, was the center of one of early Christianity\'s most intellectually significant Latin-speaking churches, producing several of the most influential theological writers of the ancient church.',
    claims: [
      { basis: 'evidence', text: 'Tertullian of Carthage (c. 155-220 AD) was the first Christian writer to produce an extensive body of theological work in Latin, shaping the vocabulary Western Christianity would use for centuries afterward.' },
      { basis: 'evidence', text: 'Cyprian, bishop of Carthage from 249 to 258 AD, organized regional church councils and wrote influentially on church unity before being martyred under Roman persecution -- a documented figure, not a legendary one.' },
      { basis: 'evidence', text: "Augustine of Hippo (354-430 AD), from the neighboring North African region under Carthage's influence, became one of the most influential theologians in Western Christian history; he died in 430 AD as Vandal forces besieged his own city, and Carthage itself fell to the Vandals shortly after -- marking the effective end of this once-flourishing Latin African church." },
    ],
    relatedScripture: [],
  },

  // Asia
  {
    id: 'india-thomas-christians',
    title: 'The St. Thomas Christians of India',
    region: 'asia',
    era: 'Tradition: 1st century; earliest solid outside documentation: by the 6th century',
    summary: 'A Christian community in Kerala, southwestern India, with its own tradition of apostolic origin and a documented presence many centuries old.',
    claims: [
      { basis: 'tradition', text: "The St. Thomas Christians (also called Nasranis) of Kerala trace their own community's founding to the apostle Thomas's arrival in India in the 1st century -- their own long-held tradition, not something Scripture itself records or that can be independently verified from that era." },
      { basis: 'evidence', text: 'Outside written sources (including Byzantine and other travelers\' accounts) document an established Christian community on the Malabar coast of India by at least the 6th century, regardless of when it first began.' },
      { basis: 'disputed', text: "Historians are divided on how early the community's actual founding was, given the gap between the 1st-century tradition and the earliest surviving outside documentation several centuries later -- this entry presents both the tradition and the documented evidence without resolving that gap as settled." },
    ],
    relatedScripture: [],
  },
  {
    id: 'china-nestorian-stele',
    title: "China and the Church of the East",
    region: 'asia',
    era: '7th-9th century',
    summary: 'A stone monument erected in Tang-dynasty China documents a Christian community there over a thousand years ago, among the clearest physical evidence of how far the early church had already spread.',
    claims: [
      { basis: 'evidence', text: 'The Xi\'an Stele, a stone monument erected in 781 AD and rediscovered in the 17th century, documents the arrival of Church of the East missionaries in China in 635 AD and describes decades of an established Christian community there under Tang-dynasty rule.' },
      { basis: 'evidence', text: "This is physical, datable evidence (the stele itself, now held in China), not a reconstructed tradition -- it shows Christianity reaching China roughly four centuries before any Catholic or Orthodox mission is documented to have done so, under the distinct, historically significant tradition known as the Church of the East." },
    ],
    relatedScripture: [],
  },
  {
    id: 'philippines-san-agustin-church',
    title: 'San Agustin Church and Early Philippine Christianity',
    region: 'asia',
    era: '16th-17th century (stone church completed 1607)',
    summary: 'Spanish Augustinian missionaries established Christianity in the Philippines beginning in the 1560s-70s, and the stone church they built in Manila is the oldest surviving stone church in the country.',
    claims: [
      { basis: 'evidence', text: 'A bamboo-and-nipa church on the San Agustin site in Manila was completed in 1571 and destroyed by fire in 1574; the stone structure that replaced it was completed in 1607 and is documented as the oldest surviving stone church in the Philippines.' },
      { basis: 'evidence', text: "The church survived heavy Allied bombing of Manila during World War II that destroyed most of the surrounding Intramuros district, and it is recognized today as a UNESCO World Heritage Site alongside three other Philippine churches built under Spanish colonial rule." },
    ],
    relatedScripture: [],
  },
  {
    id: 'korea-catholic-church-1784',
    title: "Korea's Lay-Founded Catholic Church",
    region: 'asia',
    era: '1784 onward',
    summary: "Korea's Catholic Church is unusual among national churches in tracing its own founding to a layperson who brought the faith home from Beijing, years before any resident missionary priest arrived.",
    claims: [
      { basis: 'evidence', text: 'Korean scholar Yi Seung-hun was baptized by a Catholic mission in Beijing and returned to Korea in 1784, after which he and other Korean laypeople organized and spread the faith themselves; a resident missionary priest was not smuggled into the country until 1795, roughly a decade later.' },
      { basis: 'evidence', text: 'The Catholic Church in Korea describes itself as the only national Catholic church founded by a lay community rather than by missionary clergy -- a distinctive origin documented in its own history, though some scholars propose an earlier starting point around 1779 for the intellectual movement that led to it.' },
    ],
    relatedScripture: [],
  },

  // Americas
  {
    id: 'americas-early-missions',
    title: 'Early Missions and Indigenous Christian Communities',
    region: 'americas',
    era: '16th-18th century',
    summary: "Christianity arrived in the Americas through Catholic missions beginning in the 16th century, and Protestant and Orthodox communities later -- a history that includes both genuine indigenous faith and real documented harm.",
    claims: [
      { basis: 'evidence', text: 'Catholic missions, chiefly Spanish and Portuguese, were the primary means by which Christianity was introduced across Central and South America beginning in the 16th century, with Protestant communities establishing a larger presence mainly in North America from the 17th century onward.' },
      { basis: 'evidence', text: 'Many indigenous communities across the Americas developed their own lasting, genuinely held Christian faith and distinct devotional traditions that continue to this day, even as the historical record also documents real coercion and harm carried out in the name of these same missions -- this entry holds both facts rather than presenting only one.' },
    ],
    relatedScripture: [],
  },
  {
    id: 'san-miguel-mission-santa-fe',
    title: 'San Miguel Mission, Santa Fe',
    region: 'americas',
    era: 'Early 17th century (first documented reference 1628; traditional construction date ca. 1610)',
    summary: "Widely regarded as the oldest church building in the continental United States, built under Spanish colonial Franciscan missionaries with the labor of Tlaxcalan Indian converts brought from Mexico.",
    claims: [
      { basis: 'tradition', text: 'Oral tradition dates the start of construction to around 1610, the same year Santa Fe itself was founded as a Spanish colonial capital, though this exact date is not independently documented.' },
      { basis: 'evidence', text: "The earliest surviving written reference to the chapel dates to 1628, and the building was substantially rebuilt after the Pueblo Revolt of 1680 drove Spanish colonists out of the region for over a decade -- a well-documented history, even though the building's precise founding year rests on tradition rather than a contemporary record." },
      { basis: 'evidence', text: 'Historical markers at the site record that Tlaxcalan Indians from Mexico, working under Franciscan missionaries, built the original adobe walls and altar -- a specific, documented detail about who actually built the church.' },
    ],
    relatedScripture: [],
  },
  {
    id: 'our-lady-of-guadalupe-tradition',
    title: 'The Guadalupe Tradition',
    region: 'americas',
    era: 'Tradition dates the event to December 1531; the earliest known written account was published in 1649',
    summary: 'One of the most historically significant devotional traditions in the Americas, centered on an account of an apparition to an Aztec convert named Juan Diego near Mexico City, which became closely tied to the growth of Catholic faith among indigenous communities.',
    claims: [
      { basis: 'tradition', text: 'Catholic tradition holds that Our Lady of Guadalupe appeared to Juan Diego, a recently converted Aztec man, on four occasions in December 1531 near Tepeyac Hill outside Mexico City, and that an image appeared on his cloak as a sign -- the church\'s own long-held account of the event.' },
      { basis: 'disputed', text: 'The earliest known written narrative of the apparition, the Nican Mopohua, was published in 1649, roughly 117 years after the tradition says the event occurred, and no surviving 16th-century document from the period directly corroborates it -- a real gap between the traditional date and the written record that this entry notes rather than resolves.' },
      { basis: 'evidence', text: 'Regardless of how the origin is assessed, the devotion became one of the most significant and widely shared expressions of Catholic faith across Mexico and much of Latin America in the centuries since, and the image continues to be venerated today at the Basilica of Our Lady of Guadalupe in Mexico City.' },
    ],
    relatedScripture: [],
  },
  {
    id: 'americas-modern-growth',
    title: 'Contemporary Growth Across the Americas',
    region: 'americas',
    era: '20th century-present',
    summary: 'Latin America and parts of North America are now home to some of the fastest-growing and most numerically significant Christian populations in the world, across a wide range of traditions.',
    claims: [
      { basis: 'evidence', text: 'By most demographic surveys, Latin America is now home to a larger number of Christians, across Catholic, Protestant and Pentecostal traditions combined, than any other region of the world -- a genuinely global shift from where the church began.' },
      { basis: 'evidence', text: 'Pentecostal and evangelical movements in particular have grown rapidly across the Americas over the past century, alongside long-established Catholic and mainline Protestant communities, and alongside smaller but historically significant Orthodox communities formed through immigration.' },
    ],
    relatedScripture: [],
  },
];
