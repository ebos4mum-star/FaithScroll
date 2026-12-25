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
