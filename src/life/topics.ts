import type { IconName } from '../ui/Icon';

/**
 * Life in Bible Times (docs/32 Phase 3): the 20 owner-approved topics (docs/32 §6), each a short,
 * original educational text plus related Scripture, built to stand on its own without a photograph.
 * Where a genuine, already-sourced Footprints of History asset matches a topic, it is linked via
 * `relatedHistoricalAssetIds` -- hand-picked, not auto-matched by keyword, so each link reflects an
 * actual, checkable connection (e.g. a Roman coin for "Money and trade", not a loose guess). 7 of the 20
 * topics have no matching asset today and are text-first by design, per the owner's own instruction not
 * to delay the whole feature because one topic lacks a photo -- more links can be added as sourcing
 * continues, without changing this file's shape.
 *
 * Like `src/data/locations.ts`'s own `historicalContext`/`heritage` split, this content is original to
 * FaithScroll and has not had expert historical or theological review -- every topic screen says so
 * plainly, the same disclaimer wording already used for location packs (`src/feed/Sheets.tsx`), so no
 * reader mistakes a first-draft educational summary for a reviewed source.
 */

export type LifeTopicId =
  | 'marriage-weddings' | 'food-meals' | 'fishing' | 'shepherds-livestock' | 'homes-families'
  | 'clothing-jewelry' | 'money-trade' | 'farming-agriculture' | 'travel-transportation' | 'education'
  | 'childhood' | 'markets-occupations' | 'worship-sacrifices' | 'roman-government' | 'military-soldiers'
  | 'water-wells' | 'burial-customs' | 'festivals-celebrations' | 'hospitality' | 'medicine-healing';

export interface LifeTopic {
  id: LifeTopicId;
  title: string;
  icon: IconName;
  /** One-line hook for the topic grid. */
  summary: string;
  /** 2-3 short original paragraphs. */
  body: string[];
  relatedScripture: string[];
  /** Hand-verified historical-asset ids (src/data/historicalAssets.ts) -- see this file's header comment. */
  relatedHistoricalAssetIds?: string[];
}

export const LIFE_TOPICS: LifeTopic[] = [
  {
    id: 'marriage-weddings', title: 'Marriage and weddings', icon: 'infinity' as IconName,
    summary: 'Betrothal, bride-price, and a wedding week, not a wedding day.',
    body: [
      'A betrothal was already legally binding, sealed by a contract and often a bride-price paid to the bride\u2019s family -- which is why Joseph, on finding Mary pregnant, considered "divorcing her quietly" (Matthew 1:19) rather than simply calling off an engagement.',
      'A wedding itself was not one ceremony but a feast lasting up to a week, usually beginning with the groom and his friends processing to fetch the bride at night -- the backdrop Jesus draws on directly in the parable of the ten virgins and their lamps (Matthew 25:1-13), and the setting for his first sign at Cana, where running out of wine partway through the week would have shamed the host family (John 2:1-11).',
    ],
    relatedScripture: ['Matthew 1:18-19', 'Matthew 25:1-13', 'John 2:1-11'],
  },
  {
    id: 'food-meals', title: 'Food and meals', icon: 'leaf' as IconName,
    summary: 'Bread, wine, oil and fish, eaten reclining, shared from common dishes.',
    body: [
      'The staples of the table were bread (usually barley for ordinary households, wheat for the better-off), wine, olive oil, and -- near the Sea of Galilee -- fish, dried or salted for the journey as much as eaten fresh. Meat was for feast days, not everyday meals.',
      'At a shared meal, guests reclined on cushions around a low table rather than sitting in chairs, eating from common dishes with bread or the hands rather than individual plates and utensils -- the ordinary backdrop behind scenes like the woman anointing Jesus\u2019s feet while he reclined at table (Luke 7:36-38) and the "dipping the bread" that identified the betrayer at the Last Supper (Matthew 26:23).',
    ],
    relatedScripture: ['Luke 7:36-38', 'Matthew 26:23', 'John 21:9-13'],
    relatedHistoricalAssetIds: ['hist-commons-philistine-pottery-bowl'],
  },
  {
    id: 'fishing', title: 'Fishing', icon: 'anchor' as IconName,
    summary: 'A real trade on the Sea of Galilee, worked through the night with nets.',
    body: [
      'Several of Jesus\u2019s first disciples were working fishermen on the Sea of Galilee, a real trade with boats, crews and hired hands (Mark 1:19-20 mentions James and John leaving their father "with the hired servants"), using cast nets thrown from shore or shallow water and larger dragnets worked from a boat and hauled in, sometimes by more than one boat together.',
      'Night fishing, mentioned directly in Luke 5:5 and John 21:3, was common because many Galilee species fed nearer the surface after dark -- the ordinary, exhausting backdrop both to the miraculous catch stories and to the disciples simply going back to what they knew after the resurrection.',
    ],
    relatedScripture: ['Luke 5:1-11', 'Mark 1:16-20', 'John 21:1-14'],
    relatedHistoricalAssetIds: ['hist-loc-2019712632'],
  },
  {
    id: 'shepherds-livestock', title: 'Shepherds and livestock', icon: 'footprints' as IconName,
    summary: 'A low-status, round-the-clock job that Scripture keeps using for God himself.',
    body: [
      'Shepherding was demanding, lower-status work -- often done by the youngest son (as with David, 1 Samuel 16:11) or hired hands (John 10:12-13) -- that meant living with the flock, defending it from predators, finding water and grazing by season, and being personally answerable for losses.',
      'That ordinary reality is exactly what gives "The Lord is my shepherd" (Psalm 23) and Jesus calling himself the Good Shepherd who "lays down his life for the sheep" (John 10:11) their force: the image only works because the audience knew firsthand how costly real shepherding was.',
      'Flocks were rarely sheep alone -- goats were kept alongside them for milk, meat and hair used in cloth and tent-making, the very trade Paul practiced (Acts 18:3) -- which is the backdrop to Jesus\u2019s image of a shepherd separating "sheep from goats" at the final judgment (Matthew 25:32-33), a distinction any first listener would have pictured instantly. Oxen and donkeys did the heavier work of plowing, threshing and hauling; the law\u2019s instruction not to muzzle an ox while it threshed grain, so it could eat as it worked (Deuteronomy 25:4), is cited directly by Paul as a principle for supporting those who labor (1 Corinthians 9:9-10).',
    ],
    relatedScripture: ['Psalm 23', 'John 10:1-18', 'Luke 2:8-20', 'Matthew 25:31-33', 'Deuteronomy 25:4', '1 Corinthians 9:9-10'],
  },
  {
    id: 'homes-families', title: 'Homes and families', icon: 'usersRound' as IconName,
    summary: 'One or two rooms of local stone, often shared across an extended household.',
    body: [
      'Ordinary homes in first-century Galilee were simple, usually built from local basalt stone (the dark volcanic rock visible at Capernaum today), with one or two rooms, a flat roof used for extra living space, and often shared across an extended family compound rather than a single nuclear household per house.',
      'A flat, accessible roof is exactly how four friends could open it to lower a paralyzed man down to Jesus (Mark 2:4) -- not a dramatic improvisation, but an ordinary feature of the architecture being used in an extraordinary way.',
    ],
    relatedScripture: ['Mark 2:1-12', 'Deuteronomy 22:8'],
    relatedHistoricalAssetIds: ['hist-loc-2019701634'],
  },
  {
    id: 'clothing-jewelry', title: 'Clothing and jewelry', icon: 'star' as IconName,
    summary: 'A tunic and an outer cloak that also served as a blanket.',
    body: [
      'Everyday clothing was a simple tunic, usually wool or linen, belted at the waist, worn under an outer cloak -- which doubled as a blanket at night, which is why the law required a cloak taken as collateral to be returned by sunset (Exodus 22:26-27).',
      'That detail is the backdrop to Jesus\u2019s teaching "if anyone wants to sue you and take your tunic, let him have your cloak as well" (Matthew 5:40): giving up the one piece of clothing the law protected you from losing.',
      'Jewelry was worn as well, not just clothing: nose rings, rings and bracelets were valuable enough to serve as real gifts and dowry pieces, as when Abraham\u2019s servant gives Rebekah a gold nose ring and two gold bracelets at the well (Genesis 24:22, 47), and Isaiah 3:18-23 catalogs an entire list of fine jewelry and garments as what Jerusalem\u2019s wealthy women stood to lose in judgment. That same impulse to display wealth through jewelry and elaborate hairstyles is what 1 Peter 3:3-4 and 1 Timothy 2:9 push back against, urging inner character over outward adornment rather than banning jewelry outright.',
    ],
    relatedScripture: ['Exodus 22:26-27', 'Matthew 5:40', 'Genesis 24:22-47', 'Isaiah 3:18-23', '1 Peter 3:3-4'],
  },
  {
    id: 'money-trade', title: 'Money and trade', icon: 'coins' as IconName,
    summary: 'Roman, Greek and Jewish coins all circulating side by side.',
    body: [
      'First-century Judea used several currencies at once: Roman imperial coins (like the silver denarius, a day\u2019s standard wage), Greek city coinage, and locally minted Jewish bronze coins -- which is exactly why the question "is it lawful to pay taxes to Caesar?" turned on which coin was actually handed over (Matthew 22:15-21).',
      'Trade ran through small workshops and traveling merchants as much as fixed markets; moneychangers, needed to convert everyday currency into the Tyrian silver the Temple tax required, are the ones Jesus overturns in the Temple courts (Matthew 21:12).',
    ],
    relatedScripture: ['Matthew 22:15-22', 'Matthew 21:12-13', 'Luke 19:11-27'],
    relatedHistoricalAssetIds: ['hist-commons-jannaeus-prutah', 'hist-commons-tiberius-tribute-penny'],
  },
  {
    id: 'farming-agriculture', title: 'Farming and agriculture', icon: 'sprout' as IconName,
    summary: 'Rain-fed hill farming in Judea; irrigation-fed river farming in Egypt.',
    body: [
      'Farming across most of the biblical world depended on seasonal rain and terracing on hillsides -- wheat and barley, grapes, olives and figs were the staples, worked with hand tools and animal-drawn plows, and a bad rainy season meant a real famine (as in Genesis 41 and Ruth 1:1).',
      'Egypt worked differently: its agriculture depended on the Nile\u2019s predictable annual flood rather than rainfall, which is the actual reason Egypt could become the region\u2019s granary and the destination for Jacob\u2019s family during famine (Genesis 41-47) -- a difference in geography, not just prosperity.',
    ],
    relatedScripture: ['Genesis 41:46-57', 'Ruth 1:1', 'Matthew 13:3-9'],
    relatedHistoricalAssetIds: ['hist-commons-nile-river-valley'],
  },
  {
    id: 'travel-transportation', title: 'Travel and transportation', icon: 'route' as IconName,
    summary: 'On foot, by donkey, or by ship -- measured in days, not hours.',
    body: [
      'Most people traveled on foot, with donkeys for baggage or the less able-bodied to ride; wealthier travelers might use a horse, though horses were primarily associated with the military and royal couriers. A journey from Nazareth to Jerusalem for a festival, the setting for the family trip in Luke 2:41-50, was roughly three to four days\u2019 walk.',
      'Longer-distance and sea travel moved by cargo and passenger ships along well-used Mediterranean routes, the kind of travel Paul\u2019s missionary journeys and the shipwreck narrative of Acts 27 describe in close, practical detail -- hugging the coast where possible and laid up in winter when storms made the open sea too dangerous.',
    ],
    relatedScripture: ['Luke 2:41-50', 'Acts 27:1-44', 'Acts 28:11-13'],
    relatedHistoricalAssetIds: ['hist-commons-1759-holy-land-map', 'hist-commons-pef-key-map'],
  },
  {
    id: 'education', title: 'Education', icon: 'teaching' as IconName,
    summary: 'Scripture memorized at home; scribal training as a separate, skilled trade.',
    body: [
      'For most Jewish children, education meant learning the Torah at home and in the synagogue, largely through memorization and recitation -- Deuteronomy 6:6-7\u2019s instruction to teach God\u2019s words to children "when you sit... when you walk... when you lie down" describes an ongoing, daily practice, not a classroom.',
      'Reading and writing at a professional level was a separate, trained skill: scribes across the ancient Near East (illustrated here by an Egyptian statue of a scribe, a well-documented professional role in neighboring Egypt, not a claim about Israelite scribal training specifically) copied and preserved texts for a living, which is the background to why "scribe" appears throughout the Gospels as a distinct, educated class alongside the Pharisees.',
    ],
    relatedScripture: ['Deuteronomy 6:4-9', 'Matthew 7:28-29'],
    relatedHistoricalAssetIds: ['hist-met-544748'],
  },
  {
    id: 'childhood', title: 'Childhood', icon: 'usersRound' as IconName,
    summary: 'Short, and quickly folded into adult work and responsibility.',
    body: [
      'Childhood in this period was comparatively short: children began helping with household work, herding or a family trade from a young age, and a bar mitzvah-type transition to adult religious responsibility (reflected in the twelve-year-old Jesus engaging the teachers in the Temple, Luke 2:41-49) came earlier than modern expectations of adolescence.',
      'Children held little social status on their own, which is part of what makes Jesus\u2019s "let the little children come to me... for the kingdom of heaven belongs to such as these" (Matthew 19:14) a real reversal of the era\u2019s assumptions, not a generic sentiment about childhood innocence.',
      'Birth and early infancy had their own customs: a newborn was wrapped tightly in strips of cloth, or swaddled -- the detail Luke notes twice about the infant Jesus (Luke 2:7, 12) -- and Jewish boys were circumcised and formally named on the eighth day (Luke 1:59, 2:21). Weaning came later than in many modern cultures, sometimes as late as age two or three, and was itself often marked with its own family celebration, as when Abraham "held a great feast on the day Isaac was weaned" (Genesis 21:8).',
    ],
    relatedScripture: ['Luke 2:41-52', 'Matthew 19:13-15', 'Deuteronomy 6:6-7', 'Luke 1:59-2:21', 'Genesis 21:8'],
  },
  {
    id: 'markets-occupations', title: 'Markets and occupations', icon: 'briefcase' as IconName,
    summary: 'Carpenters, tax collectors, tentmakers, physicians, and the marketplace itself.',
    body: [
      'Towns had a central marketplace (the agora in Greek-influenced cities) for trade, public business, and simply gathering -- the setting Jesus uses for children playing and adults being idle (Matthew 11:16-17, Matthew 20:3).',
      'Named occupations across the New Testament reflect a real range of trades: Joseph and Jesus as carpenters/builders (Mark 6:3), Matthew and Zacchaeus as tax collectors working for Rome (Matthew 9:9, Luke 19:1-10), Luke described as a physician (Colossians 4:14), and Paul supporting himself as a tentmaker alongside his ministry (Acts 18:3).',
    ],
    relatedScripture: ['Mark 6:3', 'Acts 18:1-3', 'Luke 19:1-10'],
    relatedHistoricalAssetIds: ['hist-commons-thessaloniki-ancient-agora'],
  },
  {
    id: 'worship-sacrifices', title: 'Worship and sacrifices', icon: 'scripture' as IconName,
    summary: 'Animal sacrifice at the Temple; Scripture reading and prayer in the local synagogue.',
    body: [
      'Temple worship in Jerusalem centered on animal sacrifice -- burnt offerings, sin offerings, and others detailed in Leviticus -- performed by priests on behalf of the people, at a scale that required the Temple\u2019s large outer courts and its own economy of sellers and moneychangers (the scene Jesus disrupts in Matthew 21:12-13).',
      'Away from Jerusalem, ordinary worship happened in the local synagogue: Scripture reading, teaching and prayer, with no sacrifice -- the setting where Jesus reads from Isaiah in his hometown synagogue (Luke 4:16-21) and where Paul routinely begins his ministry in a new city (Acts 17:1-2). Not every ancient religious structure in the region was Jewish or Christian: sites like the Pergamon Altar, which Revelation 2:12-13 may allude to as "Satan\u2019s throne", illustrate the rival pagan worship early Christians lived alongside, not Israelite practice.',
    ],
    relatedScripture: ['Leviticus 1:1-9', 'Luke 4:16-21', 'Acts 17:1-2'],
    relatedHistoricalAssetIds: ['hist-commons-pergamon-altar', 'hist-commons-lydia-baptistery-philippi'],
  },
  {
    id: 'roman-government', title: 'Roman government', icon: 'scale' as IconName,
    summary: 'Client kings, Roman governors, taxation, and a Roman judgment seat.',
    body: [
      'Judea in the New Testament period was governed through a mix of local client rulers (the Herod family) under ultimate Roman authority, with a Roman governor (a prefect, later procurator, like Pontius Pilate) holding the power of capital punishment that the Gospels describe the Jewish authorities needing from him (John 18:31).',
      'Roman provincial government also meant Roman taxation and Roman courts: Acts 18:12-17 describes Paul being brought before Gallio, the Roman proconsul of Achaia, at Corinth\u2019s own public judgment seat (the bema) -- a real civic structure, not a narrative device, where Roman justice was administered in public view.',
    ],
    relatedScripture: ['John 18:28-19:16', 'Acts 18:12-17', 'Romans 13:1-7'],
    relatedHistoricalAssetIds: ['hist-commons-corinth-bema', 'hist-commons-tiberius-tribute-penny'],
  },
  {
    id: 'military-soldiers', title: 'Military and soldiers', icon: 'shield' as IconName,
    summary: 'From Assyrian siege warfare to the Roman centurion stationed in Judea.',
    body: [
      'Long before Rome, Assyrian warfare in the centuries around Isaiah\u2019s prophecies (2 Kings 18-19) was organized, professional and brutal, with siege tactics, war chariots, and the deportation of conquered populations well documented in Assyria\u2019s own palace reliefs -- the background to Judah\u2019s repeated fear of exactly this kind of invasion.',
      'By the New Testament period, Roman soldiers -- organized in centuries under a centurion -- were a visible, everyday presence in Judea, able to compel civilians into labor for up to a Roman mile (the background to Jesus\u2019s "go with him two miles" in Matthew 5:41, and to Simon of Cyrene being compelled to carry the cross in Matthew 27:32). Several centurions appear in the Gospels and Acts as individuals, not just a generic occupying force (Matthew 8:5-13, Acts 10).',
    ],
    relatedScripture: ['2 Kings 18-19', 'Matthew 5:38-42', 'Matthew 8:5-13'],
    relatedHistoricalAssetIds: ['hist-met-322622', 'hist-met-322612', 'hist-met-321613', 'hist-met-324322'],
  },
  {
    id: 'water-wells', title: 'Water and wells', icon: 'droplet' as IconName,
    summary: 'A daily errand, a meeting place, and the setting for real conversations.',
    body: [
      'Fetching water was ordinary daily labor, usually done by women, at a well or cistern that often doubled as the social center of a town -- which is exactly the setting for Jacob meeting Rachel (Genesis 29:1-12) and for Jesus\u2019s conversation with the Samaritan woman at Jacob\u2019s well, in the middle of the day rather than the usual cooler morning or evening draw time, a detail commentators often read as a sign she was avoiding the crowd (John 4:1-26).',
      'Rivers mattered just as much: the Jordan River is both the setting for Israel entering the Promised Land (Joshua 3) and for John\u2019s baptism of Jesus (Matthew 3:13-17) -- the same river, used across very different moments of the biblical story.',
    ],
    relatedScripture: ['John 4:1-26', 'Genesis 29:1-12', 'Matthew 3:13-17'],
    relatedHistoricalAssetIds: ['hist-loc-2019697141'],
  },
  {
    id: 'burial-customs', title: 'Burial customs', icon: 'leaf' as IconName,
    summary: 'A rock tomb, burial spices, and a very short window before decay.',
    body: [
      'Jewish burial in this period typically meant placing the body, wrapped in linen with spices, in a rock-cut tomb sealed with a large stone -- the Gospels describe exactly this for Jesus (Matthew 27:59-60, John 19:39-40), and burial normally happened on the day of death or the day after, which is why Martha objects to opening Lazarus\u2019s tomb after four days (John 11:39).',
      'Egyptian burial custom, illustrated here by genuine Egyptian funerary objects (a shabti figure meant to serve the deceased in the afterlife, and a Book of the Dead papyrus of spells for that journey), was far more elaborate than Israelite practice and is shown here as comparative background from a neighboring culture, not a description of how Israel buried its dead.',
    ],
    relatedScripture: ['John 19:38-42', 'John 11:38-44', 'Genesis 23:1-20'],
    relatedHistoricalAssetIds: ['hist-met-544876', 'hist-met-553673'],
  },
  {
    id: 'festivals-celebrations', title: 'Festivals and celebrations', icon: 'star' as IconName,
    summary: 'A yearly rhythm of pilgrimage feasts that shaped the whole calendar.',
    body: [
      'Jewish life ran on a calendar of pilgrimage feasts: Passover (commemorating the Exodus), the Feast of Weeks/Pentecost, and the Feast of Tabernacles/Booths among them, each bringing crowds of pilgrims to Jerusalem -- the setting for the boy Jesus staying behind in the Temple (Luke 2:41-50) and for the Last Supper itself, a Passover meal (Luke 22:7-8).',
      'Pentecost, fifty days after Passover, was already a major pilgrimage feast that filled Jerusalem with visitors from across the Mediterranean world well before Acts 2 -- which is part of why the crowd described there could hear the apostles "each in our own language" (Acts 2:5-11): the audience, not just the miracle, was already international.',
      'Not every observance required a Jerusalem pilgrimage, and not every one was festive. The Day of Atonement (Yom Kippur), the one day a year the high priest entered the Most Holy Place to make atonement for the nation (Leviticus 16), was marked by fasting and solemn assembly rather than celebration. Centuries later, the Maccabean rededication of the Temple after its desecration came to be commemorated each winter at the Feast of Dedication -- the very feast John names as the setting when Jesus walks in the Temple\u2019s Solomon\u2019s Colonnade (John 10:22-23).',
    ],
    relatedScripture: ['Luke 22:7-20', 'Acts 2:1-13', 'Leviticus 23:1-44', 'Leviticus 16', 'John 10:22-23'],
  },
  {
    id: 'hospitality', title: 'Hospitality', icon: 'handshake' as IconName,
    summary: 'A near-sacred duty: washing feet, offering shelter, sharing a meal.',
    body: [
      'Hospitality to travelers and strangers was treated as close to a sacred duty across the ancient Near East, not just good manners -- Abraham rushing to serve three unexpected visitors (Genesis 18:1-8) and Lot\u2019s insistence on sheltering visiting strangers in Sodom (Genesis 19:1-8) both assume an audience that recognized hospitality as a serious moral obligation.',
      'Washing a guest\u2019s dusty feet on arrival was a standard courtesy, usually left to the lowest household servant -- which is exactly what makes Jesus washing his disciples\u2019 feet (John 13:1-17) and Simon the Pharisee\u2019s failure to offer this basic courtesy to Jesus (Luke 7:44) land the way they do: one is a shocking reversal, the other a pointed insult, both legible only because the custom itself was so ordinary.',
    ],
    relatedScripture: ['Genesis 18:1-8', 'John 13:1-17', 'Luke 7:44-46'],
  },
  {
    id: 'medicine-healing', title: 'Medicine and healing', icon: 'leaf' as IconName,
    summary: 'Herbal remedies, oil and wine as dressings, and real physicians.',
    body: [
      'Ancient medicine combined herbal remedies, oil and wine used as a wound dressing (the Good Samaritan "bandaged his wounds, pouring on oil and wine", Luke 10:34), and genuine medical practitioners -- Luke himself is described as "the beloved physician" (Colossians 4:14) -- alongside a great deal that could not be treated and was simply endured or prayed over.',
      'Many of the conditions named in the Gospels (chronic bleeding, Mark 5:25-34; paralysis, Mark 2:1-12; various fevers and "unclean spirits") reflect real, often untreatable ailments of the period, and the woman who "had suffered a great deal under the care of many doctors and had spent all she had, yet instead of getting better she grew worse" (Mark 5:26) is a realistic, not exaggerated, picture of first-century medicine\u2019s real limits.',
    ],
    relatedScripture: ['Luke 10:25-37', 'Mark 5:25-34', 'James 5:14-15'],
  },
];
