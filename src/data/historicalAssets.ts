import type { HistoricalAsset } from '../types';

/**
 * "Footprints of History" asset library (docs/32, Phase 1). Each record is sourced from a named open-access
 * institutional collection and individually rights-checked on `licenseVerifiedOn` -- never assumed free to reuse
 * just because the depicted subject is ancient. Institution, accession number and collection URL are exactly as
 * published; nothing here is downloaded, re-hosted or modified -- `originalAssetUrl` is the institution's own
 * image URL, loaded remotely until the asset-optimization pipeline exists (see `optimizedAssetPath` on
 * HistoricalAsset).
 *
 * Sourced so far from the Met Museum's Open Access API (CC0/public domain, no API key required), the Library of
 * Congress's G. Eric and Edith Matson Photograph Collection (the former American Colony Jerusalem Photo
 * Department; "No known restrictions on publication" per the Library's own rights_advisory field, checked per
 * item, not assumed from the collection's reputation), and Wikimedia Commons (each file's own licence template
 * and uploader-supplied attribution, read via the Commons API, never assumed from a search result list alone).
 * Not the full 220-asset target from the plan; sourcing continues incrementally -- see docs/32 for running
 * counts and the reason for any shortfall, rather than this list being padded to hit a number.
 */
export const HISTORICAL_ASSETS: HistoricalAsset[] = [
  {
    id: 'hist-met-322622',
    title: 'Assyrian relief: the siege of a city',
    description:
      'A carved gypsum alabaster wall panel from the Southwest Palace at Nineveh, the capital Sennacherib built for the ' +
      'Assyrian Empire. It shows Assyrian troops storming a fortified city -- exactly the kind of siege warfare Assyria ' +
      'used across the region during Sennacherib\u2019s reign, including his campaign against Judah.',
    category: 'artifact',
    period: 'ca. 704\u2013681 BCE (Neo-Assyrian, reign of Sennacherib)',
    modernLocation: 'Mosul Governorate, Iraq (findspot: Nineveh)',
    ancientRegion: 'Assyria (Nineveh)',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/322622',
    accessionId: '32.143.15',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/DP-13006-002.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Gift of John D. Rockefeller Jr., 1932 (32.143.15)',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      '2 Kings 18\u201319 and Isaiah 36\u201337 describe Sennacherib\u2019s invasion of Judah and siege of Jerusalem in this ' +
      'same reign; this relief, carved for Sennacherib\u2019s own palace, shows the siege tactics Assyria used throughout ' +
      'that campaign, even though it does not depict Jerusalem or Lachish by name.',
    relatedScripture: ['2 Kings 18', '2 Kings 19', 'Isaiah 36', 'Isaiah 37'],
    relatedLocationIds: ['nineveh'],
    uncertainties: 'The specific city under siege is not identified by the surviving fragment or the Museum\u2019s own record.',
    imageAlt: 'Carved stone relief fragment showing armored Assyrian soldiers attacking a walled city with a battering ram.',
  },
  {
    id: 'hist-met-322612',
    title: 'Assyrian relief: soldier leading captives across water',
    description:
      'A gypsum alabaster relief from Nineveh showing an Assyrian soldier leading bound captives across a river or canal, ' +
      'from the reign of Ashurbanipal, one of the last and most powerful Assyrian kings.',
    category: 'artifact',
    period: 'ca. 668\u2013627 BCE (Neo-Assyrian, reign of Ashurbanipal)',
    modernLocation: 'Mosul Governorate, Iraq (findspot: Nineveh)',
    ancientRegion: 'Assyria (Nineveh)',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/322612',
    accessionId: '32.143.5',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/DP-12499-020.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Gift of John D. Rockefeller Jr., 1932 (32.143.5)',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Mass deportation of conquered peoples was a deliberate Assyrian policy, including the exile of the northern ' +
      'kingdom of Israel after the fall of Samaria (2 Kings 17:6, 23). This relief, carved for an Assyrian royal palace, ' +
      'shows that same practice in the Assyrians\u2019 own imagery, though it does not depict Israelite captives specifically.',
    relatedScripture: ['2 Kings 17'],
    relatedLocationIds: ['nineveh'],
    uncertainties: 'The identity and origin of the captives shown is not recorded by the Museum; Assyria deported many ' +
      'different conquered peoples, not only Israel.',
    imageAlt: 'Carved stone relief showing an armored soldier leading a line of bound captives through water.',
  },
  {
    id: 'hist-met-321613',
    title: 'Assyrian palace relief panel',
    description:
      'A carved gypsum alabaster panel from the Northwest Palace of Ashurnasirpal II at Nimrud (ancient Kalhu), one of ' +
      'the great royal building projects of the early Neo-Assyrian Empire, decades before Assyria became a direct threat ' +
      'to Israel and Judah.',
    category: 'artifact',
    period: 'ca. 883\u2013859 BCE (Neo-Assyrian, reign of Ashurnasirpal II)',
    modernLocation: 'Nineveh Governorate, Iraq (findspot: Nimrud)',
    ancientRegion: 'Assyria (Kalhu/Nimrud)',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/321613',
    accessionId: '84.11',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/DP355692.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Gift of Benjamin Brewster, 1884 (84.11)',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Shows the scale and confidence of the Assyrian Empire a century before it conquered the northern kingdom of ' +
      'Israel (2 Kings 17) and besieged Judah under Sennacherib (2 Kings 18\u201319) -- useful background for how Assyria ' +
      'grew into the power the prophets Jonah, Amos, Hosea and Isaiah all had to reckon with.',
    relatedLocationIds: ['nineveh'],
    imageAlt: 'Carved stone relief panel with Assyrian figures and cuneiform inscription bands.',
  },
  {
    id: 'hist-met-324322',
    title: 'Ivory horse blinker with a sphinx',
    description:
      'A small carved ivory horse-harness ornament from Nimrud, decorated with a seated sphinx in an Egyptian-influenced ' +
      'style -- a reminder that the Assyrian court imported and imitated art from across the ancient Near East.',
    category: 'artifact',
    period: 'ca. 8th century BCE (Neo-Assyrian)',
    modernLocation: 'Nineveh Governorate, Iraq (findspot: Nimrud)',
    ancientRegion: 'Assyria (Kalhu/Nimrud)',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/324322',
    accessionId: '54.117.1',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/DP-38926-001.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Rogers Fund, 1954 (54.117.1)',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'A small, everyday illustration of how interconnected the biblical world\u2019s empires were -- Egyptian artistic ' +
      'style turning up on an Assyrian royal horse\u2019s harness is the same world of trade and cultural exchange the ' +
      'Bible\u2019s own narratives move through.',
    relatedLocationIds: ['nineveh'],
    imageAlt: 'Small carved ivory plaque showing a seated winged sphinx wearing an Egyptian-style crown.',
  },
  {
    id: 'hist-met-321706',
    title: 'Cuneiform tablet: a private letter',
    description:
      'A small clay tablet inscribed in cuneiform with a personal letter, from Sippar in Babylonia during the Old ' +
      'Babylonian period -- the same broad Mesopotamian world, writing system and era associated with Abraham\u2019s ' +
      'origins in Ur of the Chaldeans.',
    category: 'inscription',
    period: 'ca. 1632 BCE (Old Babylonian)',
    modernLocation: 'Iraq (findspot: probably Tell Abu Habba, ancient Sippar)',
    ancientRegion: 'Babylonia',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/321706',
    accessionId: '86.11.111',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/DP-12499-013.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Purchase, 1886 (86.11.111)',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Ordinary cuneiform writing like this -- not a monument or royal inscription, just a letter -- shows the everyday ' +
      'literate culture of Old Babylonian Mesopotamia, the broader world Genesis places Abraham\u2019s family in before ' +
      'their move to Canaan (Genesis 11:31).',
    relatedScripture: ['Genesis 11:31'],
    uncertainties:
      'This specific tablet has no known connection to Abraham or his family; it illustrates the shared culture and era, ' +
      'not a documented biblical event.',
    imageAlt: 'Small clay tablet densely covered in wedge-shaped cuneiform writing.',
  },
  {
    id: 'hist-met-326243',
    title: 'Nabataean painted bowl from Petra',
    description:
      'A thin-walled ceramic bowl with painted decoration, excavated at Tawilan near Petra -- a hallmark of distinctive, ' +
      'fine Nabataean pottery made by the people who carved and ruled the rock-cut city of Petra.',
    category: 'pottery',
    period: 'ca. 1st century BCE\u20131st century CE (Nabataean)',
    modernLocation: 'Jordan (findspot: Tawilan, near Petra)',
    ancientRegion: 'Nabataea',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/326243',
    accessionId: '1977.234.12',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/DT904.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Purchase, H. Dunscombe Colt Gift, 1977 (1977.234.12)',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'The Nabataean kingdom, centered at Petra, is the kingdom of King Aretas named in 2 Corinthians 11:32 -- this bowl ' +
      'is everyday material culture from the Nabataeans\u2019 own heartland near Petra, in the same era Paul describes.',
    relatedScripture: ['2 Corinthians 11:32'],
    relatedLocationIds: ['petra'],
    imageAlt: 'Shallow ceramic bowl with reddish-brown painted geometric decoration on a cream background.',
  },
  {
    id: 'hist-met-325887',
    title: 'Nabataean ceramic lamp from Petra',
    description:
      'A small ceramic oil lamp excavated at Petra itself by the American Expedition to Petra, representative of daily ' +
      'household life in the Nabataean capital.',
    category: 'pottery',
    period: 'ca. 1st century CE (Nabataean)',
    modernLocation: 'Jordan (findspot: Petra)',
    ancientRegion: 'Nabataea',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/325887',
    accessionId: '67.246.6',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/ME67_246_6.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Gift of the American Expedition to Petra, 1967 (67.246.6)',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'An ordinary household object -- light for a home -- excavated at Petra itself, the Nabataean capital named in ' +
      'connection with King Aretas in 2 Corinthians 11:32, grounding that one verse in real daily life.',
    relatedScripture: ['2 Corinthians 11:32'],
    relatedLocationIds: ['petra'],
    imageAlt: 'Small terracotta oil lamp, rounded with a spout for the wick.',
  },
  {
    id: 'hist-met-325885',
    title: 'Nabataean ribbed juglet from Petra',
    description:
      'A small ribbed ceramic juglet, likely used for oil or perfume, excavated at Petra by the American Expedition to Petra.',
    category: 'pottery',
    period: 'ca. 1st century CE (Nabataean)',
    modernLocation: 'Jordan (findspot: Petra)',
    ancientRegion: 'Nabataea',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/325885',
    accessionId: '67.246.4',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/DP-30313-001.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Gift of the American Expedition to Petra, 1967 (67.246.4)',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'A small, personal object -- probably for perfume or oil -- from the same excavated Nabataean capital named in ' +
      '2 Corinthians 11:32, showing the texture of everyday life behind that one Scripture reference.',
    relatedScripture: ['2 Corinthians 11:32'],
    relatedLocationIds: ['petra'],
    imageAlt: 'Small ribbed ceramic juglet with a narrow neck.',
  },
  {
    id: 'hist-met-557054',
    title: 'Egyptian scarab inscribed with hieroglyphs',
    description:
      'A small green-glazed steatite scarab seal inscribed with hieroglyphs, from Lisht North in Egypt, dating to the ' +
      'Middle Kingdom -- the broad era and region of Egyptian history the Genesis narratives of Joseph are set within.',
    category: 'artifact',
    period: 'ca. 1760\u20131670 BCE (Middle Kingdom)',
    modernLocation: 'Egypt (findspot: Lisht North)',
    ancientRegion: 'Egypt (Memphite Region)',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/557054',
    accessionId: '22.1.313',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/eg/original/22.1.313_EGDP018813.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Rogers Fund and Edward S. Harkness Gift, 1922 (22.1.313)',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Scarab seals like this were everyday objects of administration and personal identity across Middle Kingdom ' +
      'Egypt -- illustrating the material culture of the era and region most closely associated with the Genesis ' +
      'account of Joseph, without claiming any direct link to him.',
    relatedScripture: ['Genesis 41'],
    uncertainties:
      'The historical dating of Joseph\u2019s own lifetime is not settled among scholars, and this specific object has no ' +
      'connection to him; it illustrates the general period and material culture only.',
    imageAlt: 'Small green scarab-shaped seal with hieroglyphic inscriptions on its flat underside.',
  },
  {
    id: 'hist-loc-2019697370',
    title: 'Jaffa Gate, Jerusalem, ca. 1898\u20131907',
    description:
      'A photograph of the Jaffa Gate, the main western entrance through Jerusalem\u2019s Old City walls, taken by the ' +
      'American Colony Photo Department around the turn of the 20th century -- decades before the gate\u2019s surroundings ' +
      'were substantially altered by later development.',
    category: 'photograph',
    period: 'ca. 1898\u20131907',
    modernLocation: 'Jerusalem, Israel/Palestinian territories (Old City)',
    ancientRegion: 'Judea',
    institution: 'Library of Congress (G. Eric and Edith Matson Photograph Collection)',
    collectionUrl: 'https://www.loc.gov/item/2019697370/',
    accessionId: 'LC-DIG-matpc-04930',
    originalAssetUrl: 'https://tile.loc.gov/storage-services/service/pnp/matpc/04900/04930v.jpg',
    license: 'No Known Restrictions',
    attribution: 'Library of Congress, Prints & Photographs Division, G. Eric and Edith Matson Photograph Collection (LC-DIG-matpc-04930)',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Jerusalem\u2019s Old City and its gates are the backdrop for countless Gospel and Old Testament events; this early ' +
      'photograph shows the Jaffa Gate largely as it appeared for centuries before modern Jerusalem grew up around it, ' +
      'giving a tangible sense of scale and stonework the Gospels themselves do not describe directly.',
    relatedLocationIds: ['jerusalem'],
    uncertainties: 'The gate itself dates to the Ottoman period (1538), not the biblical era; it stands near, not on, ' +
      'the line of Jerusalem\u2019s ancient walls.',
    imageAlt: 'Black-and-white photograph of a stone city gate with an arched entrance and nearby buildings, early 20th century.',
  },
  {
    id: 'hist-loc-2019699397',
    title: 'Nazareth, ca. 1898\u20131946',
    description:
      'A general view of Nazareth taken by the American Colony Photo Department or its successor, the Matson Photo ' +
      'Service, showing the hill town as it looked before later 20th-century expansion.',
    category: 'photograph',
    period: 'ca. 1898\u20131946',
    modernLocation: 'Nazareth, Israel',
    ancientRegion: 'Galilee',
    institution: 'Library of Congress (G. Eric and Edith Matson Photograph Collection)',
    collectionUrl: 'https://www.loc.gov/item/2019699397/',
    accessionId: 'LC-DIG-matpc-09033',
    originalAssetUrl: 'https://tile.loc.gov/storage-services/service/pnp/matpc/09000/09033v.jpg',
    license: 'No Known Restrictions',
    attribution: 'Library of Congress, Prints & Photographs Division, G. Eric and Edith Matson Photograph Collection (LC-DIG-matpc-09033)',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'The Gospels place Jesus\u2019s childhood and early adult years in Nazareth (Luke 2:39\u201340, 4:16). This photograph ' +
      'shows the town much closer in scale and setting to the small village the Gospels describe than the modern city ' +
      'that exists there today.',
    relatedScripture: ['Luke 2:39-40', 'Luke 4:16'],
    relatedLocationIds: ['nazareth'],
    uncertainties: 'The exact date within the stated range is not recorded, and the photograph does not show any site ' +
      'independently confirmed as first-century.',
    imageAlt: 'Black-and-white photograph of a hillside town with stone and plaster buildings terraced up a slope, early 20th century.',
  },
  {
    id: 'hist-loc-2019701634',
    title: 'Ruins of Capernaum, ca. 1898\u20131946',
    description:
      'A photograph of the excavated ruins at Capernaum on the Sea of Galilee\u2019s northwest shore, including the ' +
      'remains of the ancient synagogue, taken by the American Colony Photo Department or the Matson Photo Service.',
    category: 'archaeological-photograph',
    period: 'ca. 1898\u20131946',
    modernLocation: 'Capernaum, Israel',
    ancientRegion: 'Galilee',
    institution: 'Library of Congress (G. Eric and Edith Matson Photograph Collection)',
    collectionUrl: 'https://www.loc.gov/item/2019701634/',
    accessionId: 'LC-DIG-matpc-10654',
    originalAssetUrl: 'https://tile.loc.gov/storage-services/service/pnp/matpc/10600/10654v.jpg',
    license: 'No Known Restrictions',
    attribution: 'Library of Congress, Prints & Photographs Division, G. Eric and Edith Matson Photograph Collection (LC-DIG-matpc-10654)',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Capernaum is named in the Gospels as the base of Jesus\u2019s Galilean ministry (Matthew 4:13, Mark 1:21). This ' +
      'early photograph documents the site\u2019s excavated ruins, including synagogue remains, before later restoration ' +
      'work reshaped much of what visitors see there today.',
    relatedScripture: ['Matthew 4:13', 'Mark 1:21'],
    relatedLocationIds: ['capernaum'],
    uncertainties: 'The standing synagogue remains visible at Capernaum today are generally dated later (3rd\u20135th ' +
      'century CE), built over an earlier foundation; scholars debate how much of that earlier structure, if any, ' +
      'Jesus himself would have known.',
    imageAlt: 'Black-and-white photograph of ancient carved stone ruins and column fragments at an archaeological site.',
  },
  {
    id: 'hist-loc-2019700382',
    title: 'Masada, ca. 1898\u20131946',
    description:
      'A photograph of Masada, Herod the Great\u2019s clifftop fortress above the Dead Sea, taken by the American Colony ' +
      'Photo Department or the Matson Photo Service, before the site\u2019s major 20th-century excavations.',
    category: 'archaeological-photograph',
    period: 'ca. 1898\u20131946',
    modernLocation: 'Masada National Park, Israel',
    ancientRegion: 'Judean Desert',
    institution: 'Library of Congress (G. Eric and Edith Matson Photograph Collection)',
    collectionUrl: 'https://www.loc.gov/item/2019700382/',
    accessionId: 'LC-DIG-matpc-09246',
    originalAssetUrl: 'https://tile.loc.gov/storage-services/service/pnp/matpc/09200/09246v.jpg',
    license: 'No Known Restrictions',
    attribution: 'Library of Congress, Prints & Photographs Division, G. Eric and Edith Matson Photograph Collection (LC-DIG-matpc-09246)',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Masada is not named in Scripture but is central to Second Temple Jewish history as Herod the Great\u2019s fortress ' +
      'and the site of the Jewish rebels\u2019 last stand against Rome (73\u201374 CE, per Josephus) -- directly relevant ' +
      'historical context for the world the New Testament is set in.',
    relatedLocationIds: ['masada'],
    uncertainties: 'The account of the siege and its ending comes from the historian Josephus; archaeology confirms the ' +
      'siege works and fortress but cannot independently verify every detail of his narrative.',
    imageAlt: 'Black-and-white photograph of a flat-topped desert mountain rising above an arid valley.',
  },
  {
    id: 'hist-loc-2019697893',
    title: 'Mound covering ancient Jericho (Tell es-Sultan), ca. 1900\u20131920',
    description:
      'A photograph of the ancient tell (mound) covering the ruins of ancient Jericho, now known as Tell es-Sultan, ' +
      'taken before the major 20th-century excavations that later revealed walls, towers and layers of settlement at the site.',
    category: 'archaeological-photograph',
    period: 'ca. 1900\u20131920',
    modernLocation: 'Tell es-Sultan, near Jericho, West Bank',
    ancientRegion: 'Jericho',
    institution: 'Library of Congress (G. Eric and Edith Matson Photograph Collection)',
    collectionUrl: 'https://www.loc.gov/item/2019697893/',
    accessionId: 'LC-DIG-matpc-06479',
    originalAssetUrl: 'https://tile.loc.gov/storage-services/service/pnp/matpc/06400/06479v.jpg',
    license: 'No Known Restrictions',
    attribution: 'Library of Congress, Prints & Photographs Division, G. Eric and Edith Matson Photograph Collection (LC-DIG-matpc-06479)',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Tell es-Sultan is the site identified with the Jericho of Joshua 6, among the oldest continuously settled places ' +
      'known and a UNESCO World Heritage Site since 2023. This photograph shows the mound itself before the excavations ' +
      'that uncovered its ancient fortifications.',
    relatedScripture: ['Joshua 6'],
    relatedLocationIds: ['jericho'],
    uncertainties: 'Archaeologists continue to debate how the site\u2019s excavated destruction layers relate, if at all, ' +
      'to the conquest narrative in Joshua 6; no structure at the site has been identified with any specific biblical figure.',
    imageAlt: 'Black-and-white photograph of a low, eroded earthen mound rising from flat desert ground.',
  },
  {
    id: 'hist-loc-2019712632',
    title: 'Fishing sailboat, Sea of Galilee, October 1945',
    description:
      'A photograph of a traditional fishing sailboat on the Sea of Galilee, taken by the Matson Photo Service in ' +
      'October 1945 -- a scene of the same lake, and largely the same small-scale fishing life, the Gospels describe.',
    category: 'photograph',
    period: '1945-10',
    modernLocation: 'Sea of Galilee, Israel',
    ancientRegion: 'Galilee',
    institution: 'Library of Congress (G. Eric and Edith Matson Photograph Collection)',
    collectionUrl: 'https://www.loc.gov/item/2019712632/',
    accessionId: 'LC-DIG-matpc-21868',
    originalAssetUrl: 'https://tile.loc.gov/storage-services/service/pnp/matpc/21800/21868v.jpg',
    license: 'No Known Restrictions',
    attribution: 'Library of Congress, Prints & Photographs Division, G. Eric and Edith Matson Photograph Collection (LC-DIG-matpc-21868)',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Jesus called his first disciples from among fishermen working this same lake (Matthew 4:18\u201322, Luke 5:1\u201311). ' +
      'This 1945 photograph, though far later than the first century, shows a style of small sailboat fishing on the ' +
      'Sea of Galilee that changed little over many centuries, useful for picturing that everyday working world.',
    relatedScripture: ['Matthew 4:18-22', 'Luke 5:1-11'],
    relatedLocationIds: ['galilee'],
    uncertainties: 'This photograph is from 1945, not the first century; it illustrates a long-continuing way of life ' +
      'on the lake, not a documented first-century scene.',
    imageAlt: 'Black-and-white photograph of a wooden sailboat with a single mast on a calm lake, hills in the distance.',
  },
  {
    id: 'hist-loc-2019697141',
    title: 'Jordan River, traditional place of the baptism, ca. 1898\u20131946',
    description:
      'A photograph of the Jordan River at the site traditionally shown to pilgrims as the place of Jesus\u2019s baptism, ' +
      'taken by the American Colony Photo Department or the Matson Photo Service.',
    category: 'photograph',
    period: 'ca. 1898\u20131946',
    modernLocation: 'Qasr al-Yahud / Al-Maghtas area, Jordan River, near Jericho',
    ancientRegion: 'Judea / Perea border (Jordan River)',
    institution: 'Library of Congress (G. Eric and Edith Matson Photograph Collection)',
    collectionUrl: 'https://www.loc.gov/item/2019697141/',
    accessionId: 'LC-DIG-matpc-05914',
    originalAssetUrl: 'https://tile.loc.gov/storage-services/service/pnp/matpc/05900/05914v.jpg',
    license: 'No Known Restrictions',
    attribution: 'Library of Congress, Prints & Photographs Division, G. Eric and Edith Matson Photograph Collection (LC-DIG-matpc-05914)',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'John baptized Jesus in the Jordan River (Matthew 3:13\u201317). This photograph shows the river at the traditional ' +
      'pilgrim site near Jericho, a place still visited today, though the river here is now far narrower than in this ' +
      'photograph after decades of upstream water diversion.',
    relatedScripture: ['Matthew 3:13-17'],
    relatedLocationIds: ['jordan'],
    uncertainties: 'Two neighboring sites on opposite banks (Qasr al-Yahud and Al-Maghtas) both claim the tradition; ' +
      'no site is documented as the exact location of the biblical event.',
    imageAlt: 'Black-and-white photograph of a river lined with reeds and trees, with figures standing near the bank.',
  },
  {
    id: 'hist-commons-1759-holy-land-map',
    title: 'Map: "The Holy Land or Palestine", 1759',
    description:
      'An engraved map of the Holy Land by German cartographer Tobias Conrad Lotter, titled (in Latin) to show ' +
      '"not only the old Kingdoms of Judea and Israel but also the Twelve Tribes," laying the biblical tribal ' +
      'allotments over the geography as it was understood in the mid-18th century.',
    category: 'map',
    period: '1759',
    ancientRegion: 'Canaan / the Twelve Tribes of Israel',
    institution: 'Wikimedia Commons',
    creator: 'Tobias Conrad Lotter',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:1759_map_Holy_Land_and_12_Tribes.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/e8/1759_map_Holy_Land_and_12_Tribes.jpg',
    license: 'Public Domain',
    attribution: 'Tobias Conrad Lotter, 1759; digitized copy via the Geography and Map Division, Library of Congress, ' +
      'hosted on Wikimedia Commons. No attribution legally required (public domain); credited here for provenance.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Shows how 18th-century European scholarship pictured the tribal land divisions described in Joshua 13\u201321 -- ' +
      'useful for Interactive Bible Geography as a historical (not modern-surveyed) visualization of that text, ' +
      'clearly distinguished from a documented ancient map.',
    relatedScripture: ['Joshua 13', 'Joshua 21'],
    uncertainties: 'This is an 18th-century scholarly reconstruction, not an ancient document; exact tribal ' +
      'boundaries are historically uncertain and debated, and the map reflects Lotter\u2019s era\u2019s best guesses.',
    imageAlt: 'Antique hand-colored engraved map of the Holy Land divided into labeled tribal territories.',
  },
  {
    id: 'hist-commons-pef-key-map',
    title: 'Key Map, Survey of Western Palestine, 1872\u20131877',
    description:
      'The overview key map from the Palestine Exploration Fund\u2019s Survey of Western Palestine, the first ' +
      'systematic, scientific topographic survey of the region west of the Jordan, conducted by British Royal ' +
      'Engineers officers including Claude Conder and Horatio Kitchener.',
    category: 'map',
    period: '1872\u20131877',
    ancientRegion: 'Western Palestine',
    institution: 'Wikimedia Commons',
    creator: 'Palestine Exploration Fund',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:PEF_Survey_of_Western_Palestine_Key_Map.png',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/54/PEF_Survey_of_Western_Palestine_Key_Map.png',
    license: 'Public Domain',
    attribution: 'Palestine Exploration Fund, 1872\u20131877; David Rumsey Map Collection, hosted on Wikimedia ' +
      'Commons. No attribution legally required (public domain); credited here for provenance.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'This survey produced the first reliable modern maps of the region\u2019s biblical sites, and its place-name ' +
      'identifications still underlie much of today\u2019s biblical geography -- directly useful as historical ' +
      'background for Interactive Bible Geography\u2019s own location identifications.',
    imageAlt: 'Antique topographic key map of western Palestine divided into labeled survey sheet sections.',
  },
  {
    id: 'hist-commons-lalibela-church-1',
    title: 'Rock-hewn church, Lalibela, Ethiopia',
    description:
      'A photograph of one of the monolithic rock-hewn churches of Lalibela, carved directly down into the bedrock ' +
      'rather than built up from it, a hallmark of 12th\u201313th-century Ethiopian Orthodox church architecture.',
    category: 'architecture',
    period: '12th\u201313th century CE (traditional dating; photograph taken 2012)',
    modernLocation: 'Lalibela, Ethiopia',
    ancientRegion: 'Christian Ethiopia (Zagwe dynasty)',
    institution: 'Wikimedia Commons',
    creator: 'Rados\u0142aw Botev',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Rock-Hewn_Churches,_Lalibela_Ethiopia_(1).jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/6/63/Rock-Hewn_Churches%2C_Lalibela_Ethiopia_%281%29.jpg',
    license: 'CC BY 3.0',
    attribution: 'Photograph \u00a9 Rados\u0142aw Botev, licensed CC BY 3.0 Poland (a ported version of the standard ' +
      'license). Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Ethiopia has one of Christianity\u2019s oldest continuous traditions, tracing its own account of first contact ' +
      'to Acts 8:26\u201339 (the Ethiopian official baptized by Philip). Lalibela\u2019s churches are a cornerstone of ' +
      'Christianity Around the World\u2019s Ethiopian Orthodox coverage, and of the app\u2019s existing Lalibela reel pack.',
    relatedScripture: ['Acts 8:26-39'],
    relatedLocationIds: ['lalibela'],
    uncertainties: 'The traditional dating and the legend that King Lalibela had the churches carved after a ' +
      'heavenly vision are church tradition, not independently documented historical fact.',
    imageAlt: 'A cross-shaped church carved downward into solid red rock, viewed from above its sunken courtyard.',
  },
  {
    id: 'hist-commons-pergamon-altar',
    title: 'The Pergamon Altar (reconstructed), Pergamon Museum, Berlin',
    description:
      'The reconstructed Great Altar of Pergamon, originally built on the acropolis of ancient Pergamon in the 2nd ' +
      'century BCE and famous for its dramatic frieze depicting the battle of the gods and giants, now reassembled ' +
      'in Berlin\u2019s Pergamon Museum.',
    category: 'architecture',
    period: 'ca. 2nd century BCE (original); museum reconstruction photographed 2011',
    modernLocation: 'Pergamon Museum, Berlin, Germany (original site: Bergama, T\u00fcrkiye)',
    ancientRegion: 'Pergamon, Asia Minor',
    institution: 'Wikimedia Commons',
    creator: 'Hnapel',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Pergamon_Altar_hnapel_Berlin_2011_01.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/25/Pergamon_Altar_hnapel_Berlin_2011_01.jpg',
    license: 'CC BY-SA 4.0',
    attribution: 'Photograph \u00a9 Hnapel, licensed CC BY-SA 4.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Pergamon is one of the seven churches addressed in Revelation, where Jesus\u2019s message names it the place ' +
      '"where Satan has his throne" (Revelation 2:12\u201313) -- some scholars connect this to the city\u2019s massive ' +
      'altar and imperial cult, though this is a scholarly interpretation, not a documented certainty.',
    relatedScripture: ['Revelation 2:12-13'],
    relatedLocationIds: ['pergamon'],
    uncertainties: 'The identification of the altar (or the city\u2019s imperial cult generally) with "Satan\u2019s ' +
      'throne" in Revelation 2:13 is a scholarly proposal, not a settled or universally accepted reading; other ' +
      'identifications have also been proposed.',
    imageAlt: 'Wide marble staircase and colonnade of a reconstructed ancient Greek altar, displayed indoors in a museum hall.',
  },
  {
    id: 'hist-commons-ephesus-celsus',
    title: 'The Library of Celsus, Ephesus',
    description:
      'The restored facade of the Library of Celsus, a monumental 2nd-century CE building in ancient Ephesus, one ' +
      'of the best-preserved and most photographed structures from the Roman period in Asia Minor.',
    category: 'architecture',
    period: 'completed ca. 117 CE',
    modernLocation: 'Selçuk, İzmir Province, Türkiye',
    ancientRegion: 'Ephesus, Asia Minor',
    institution: 'Wikimedia Commons',
    creator: 'Benh LIEU SONG',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Ephesus_Celsus_Library_Fa%C3%A7ade.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/84/Ephesus_Celsus_Library_Fa%C3%A7ade.jpg',
    license: 'CC BY-SA 3.0',
    attribution: 'Photograph \u00a9 Benh LIEU SONG, licensed CC BY-SA 3.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Ephesus is addressed directly in Revelation 2:1\u20137 as the first of the seven churches, and was the ' +
      'destination of Paul\u2019s letter to the Ephesians and the setting for Acts 19. The Library of Celsus, built ' +
      'decades after the New Testament period, still shows the scale and wealth of the city Paul and John both wrote to.',
    relatedScripture: ['Revelation 2:1-7', 'Acts 19'],
    relatedLocationIds: ['ephesus'],
    uncertainties: 'The Library was built around 117 CE, after the New Testament period in Ephesus; it illustrates ' +
      'the city\u2019s character in the broader era, not a structure the apostles themselves would have seen.',
    imageAlt: 'Ornate two-story marble library facade with columns and statue niches, partially restored ancient ruins.',
  },
  {
    id: 'hist-commons-corinth-bema',
    title: 'The Bema (judgment seat) at ancient Corinth',
    description:
      'The Bema, a raised public speaker\u2019s platform in the Roman forum of ancient Corinth, identified by ' +
      'archaeologists as the site where Roman provincial governors would have heard public cases.',
    category: 'archaeological-photograph',
    period: 'Roman period (1st century CE site; photographed 2013)',
    modernLocation: 'Ancient Corinth, Greece',
    ancientRegion: 'Achaia (Roman province)',
    institution: 'Wikimedia Commons',
    creator: 'Ploync',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Ancient_Corinth_-_Bema.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b6/Ancient_Corinth_-_Bema.jpg',
    license: 'CC BY 3.0',
    attribution: 'Photograph \u00a9 Ploync, licensed CC BY 3.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Acts 18:12\u201317 describes Paul being brought before the Roman proconsul Gallio\u2019s judgment seat (bema) in ' +
      'Corinth; archaeologists identify this very structure in the Corinth forum as that bema, making this one of ' +
      'the more specific, physically identifiable New Testament sites in the collection.',
    relatedScripture: ['Acts 18:12-17'],
    relatedLocationIds: ['corinth'],
    uncertainties: 'The identification of this specific platform as the bema named in Acts 18 is the scholarly ' +
      'consensus but rests on archaeological and historical inference, not an inscription naming the event itself.',
    imageAlt: 'Raised stone platform with steps, set within the excavated ruins of a Roman-era public forum.',
  },
  {
    id: 'hist-commons-sinaiticus-matthew-6',
    title: 'Codex Sinaiticus, Matthew 6:4-32',
    description:
      'A page of Codex Sinaiticus, one of the two oldest surviving nearly-complete manuscripts of the Christian ' +
      'Bible (4th century CE), showing a passage from the Sermon on the Mount in the Gospel of Matthew.',
    category: 'manuscript',
    period: '4th century CE',
    institution: 'Wikimedia Commons (Codex Sinaiticus Project / British Library)',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Codex_Sinaiticus_Matthew_6,4-32.JPG',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/be/Codex_Sinaiticus_Matthew_6%2C4-32.JPG',
    license: 'Public Domain',
    attribution: 'Codex Sinaiticus (Gregory-Aland no. \u05d0/01), British Library; digitized by the Codex Sinaiticus ' +
      'Project (codexsinaiticus.org), a collaboration of the British Library, Leipzig University Library, ' +
      'St. Catherine\u2019s Monastery and the National Library of Russia. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Codex Sinaiticus is one of the most important witnesses to the New Testament text as it existed in the ' +
      '4th century, discovered at St. Catherine\u2019s Monastery in the Sinai. This page preserves part of the ' +
      'Sermon on the Mount (Matthew 6), letting users see an actual ancient copy of a passage they may have just read.',
    relatedScripture: ['Matthew 6:4-32'],
    uncertainties: 'The manuscript dates to the 4th century, roughly 300 years after the events it describes; it ' +
      'is a copy of the text, not an eyewitness document, though it is among the earliest substantially complete ones.',
    imageAlt: 'A page of ancient Greek uncial manuscript text in four narrow columns on aged parchment.',
  },
  {
    id: 'hist-commons-sinaiticus-mark-16',
    title: 'Codex Sinaiticus, the ending of Mark',
    description:
      'A page of Codex Sinaiticus showing the first lines following Mark 16:8, where this 4th-century manuscript ' +
      'ends the Gospel of Mark -- without the longer resurrection-appearance verses (Mark 16:9-20) familiar from ' +
      'later Bibles.',
    category: 'manuscript',
    period: '4th century CE',
    institution: 'Wikimedia Commons (Codex Sinaiticus Project / British Library)',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Mark_16_first_lines,_Codex_Sinaiticus.png',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/8b/Mark_16_first_lines%2C_Codex_Sinaiticus.png',
    license: 'Public Domain',
    attribution: 'Codex Sinaiticus (Gregory-Aland no. \u05d0/01), British Library; digitized by the Codex Sinaiticus ' +
      'Project (codex-sinaiticus.net). Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'This page is one of the primary pieces of manuscript evidence textual scholars cite for why most modern ' +
      'Bible translations footnote Mark 16:9-20 as a likely later addition -- a well-documented, mainstream point ' +
      'of textual scholarship, not a claim that anything is missing from the Bible or untrustworthy.',
    relatedScripture: ['Mark 16:1-8'],
    uncertainties: 'Scholars continue to debate why Mark\u2019s Gospel ends this way in the earliest manuscripts, ' +
      'and whether an original longer ending was lost; this is an active, respectable area of textual-critical ' +
      'study, not a settled question either way.',
    imageAlt: 'A page of ancient Greek uncial manuscript text showing the end of one column and the start of another.',
  },
  {
    id: 'hist-commons-jannaeus-prutah',
    title: 'Bronze prutah of Alexander Jannaeus',
    description:
      'A small bronze prutah coin minted under the Hasmonean ruler Alexander Jannaeus (r. 103-76 BCE), inscribed ' +
      '"Jonathan the High Priest and the Council of the Jews" with cornucopias and a pomegranate on the reverse.',
    category: 'coin',
    period: '103-76 BCE (Hasmonean period)',
    ancientRegion: 'Judea',
    institution: 'Wikimedia Commons',
    creator: 'Itamar Atzmon (photographer); coin from the Itamar Atzmon Collection',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Alexander_Jannaeus_coin.JPG',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b9/Alexander_Jannaeus_coin.JPG',
    license: 'CC BY-SA 4.0',
    attribution: 'Photograph \u00a9 Atzmon, licensed CC BY-SA 4.0. Coin: Itamar Atzmon Collection. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Small bronze prutah coins of exactly this type, minted decades before Jesus\u2019s ministry but still in wide ' +
      'circulation afterward, are the coin type most commonly identified by numismatists with the "two small ' +
      'copper coins" (lepta) of the widow\u2019s offering in Mark 12:41-44 and Luke 21:1-4.',
    relatedScripture: ['Mark 12:41-44', 'Luke 21:1-4'],
    uncertainties: 'No coin can be tied to that specific event; the identification is with the coin type and ' +
      'denomination in general circulation in 1st-century Judea, not with the particular coins the widow gave.',
    imageAlt: 'Close-up photograph of a small, worn bronze coin showing a Hebrew/Greek inscription and cornucopia design.',
  },
  {
    id: 'hist-commons-tiberius-tribute-penny',
    title: 'Silver denarius of Tiberius ("Tribute Penny")',
    description:
      'A Roman silver denarius of Emperor Tiberius (r. 14-37 CE), minted at Lugdunum (Lyon), showing the emperor\u2019s ' +
      'portrait and a seated female figure often identified as Pax or Livia on the reverse -- recorded by the UK\u2019s ' +
      'Portable Antiquities Scheme after being found by a member of the public.',
    category: 'coin',
    period: '14-37 CE',
    institution: 'Wikimedia Commons (UK Portable Antiquities Scheme, Buckinghamshire County Museum, FindID 768804)',
    creator: 'Helen Hyre, Buckinghamshire County Museum (recorder)',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Roman_coin,_denarius_of_Tiberius_Caesar_(a_tribute_penny)_(FindID_768804).jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d7/Roman_coin%2C_denarius_of_Tiberius_Caesar_%28a_tribute_penny%29_%28FindID_768804%29.jpg',
    license: 'CC BY 2.0',
    attribution: 'Buckinghamshire County Museum / Portable Antiquities Scheme, licensed CC BY 2.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'A denarius of Tiberius of this exact type is the coin most commonly identified as the one Jesus asked to be ' +
      'shown in Matthew 22:15-22, Mark 12:13-17 and Luke 20:20-26, prompting his answer "Render to Caesar the ' +
      'things that are Caesar\u2019s, and to God the things that are God\u2019s."',
    relatedScripture: ['Matthew 22:15-22', 'Mark 12:13-17', 'Luke 20:20-26'],
    uncertainties: 'This individual coin, found in the UK centuries after the event, was obviously never the ' +
      'specific coin in that exchange; the identification is with the coin type (Tiberius\u2019s denarius) that ' +
      'would have been in circulation and recognizable as "Caesar\u2019s" at the time.',
    imageAlt: 'Close-up photograph of a worn silver coin showing a laureate portrait and, on its reverse, a seated female figure.',
  },
  {
    id: 'hist-commons-philistine-pottery-bowl',
    title: 'Philistine painted pottery bowl for mixing wine',
    description:
      'A painted pottery bowl in the distinctive Philistine style (bichrome ware, often decorated with birds and ' +
      'geometric bands), dated to the 12th-11th century BCE, held by the Israel Museum, Jerusalem.',
    category: 'pottery',
    period: '12th-11th century BCE',
    ancientRegion: 'Philistia (southern coastal Canaan)',
    institution: 'Wikimedia Commons (Israel Museum, Jerusalem)',
    creator: 'Gary Todd (photographer)',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Philistine_Painted_Pottery_Bowl_for_Mixing_Wine,_12th-11th_Century_BC_(42312469995).jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/13/Philistine_Painted_Pottery_Bowl_for_Mixing_Wine%2C_12th-11th_Century_BC_%2842312469995%29.jpg',
    license: 'CC0',
    attribution: 'Israel Museum, Jerusalem. Photograph by Gary Todd, released CC0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'The Philistines appear throughout Judges and 1-2 Samuel -- including the Goliath narrative and the capture ' +
      'and return of the Ark of the Covenant -- and this style of painted pottery is one of the clearest ' +
      'archaeological markers of their distinct material culture along the biblical coastal plain.',
    uncertainties: 'This specific bowl is not tied to any named biblical event; it represents the general ' +
      'Philistine material culture of the period, not an artifact from a particular biblical narrative.',
    imageAlt: 'A wide, shallow pottery bowl painted with reddish-brown geometric bands and stylized bird motifs.',
  },
  {
    id: 'hist-commons-byblos-ruins',
    title: 'Ancient ruins of Byblos, Lebanon',
    description:
      'Ruins at Byblos (biblical Gebal), a Phoenician port city on the Lebanese coast and one of the oldest ' +
      'continuously inhabited settlements in the world, occupied from the Neolithic period onward.',
    category: 'archaeological-photograph',
    period: 'multi-period site (Neolithic through Roman/Crusader)',
    modernLocation: 'Jbeil, Lebanon',
    ancientRegion: 'Phoenicia',
    institution: 'Wikimedia Commons',
    creator: 'Vyacheslav Argenberg',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Byblos_ancient_ruins,_old_Phoenician_city_of_Byblos,_Lebanon.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d5/Byblos_ancient_ruins%2C_old_Phoenician_city_of_Byblos%2C_Lebanon.jpg',
    license: 'CC BY 4.0',
    attribution: 'Photograph \u00a9 Vyacheslav Argenberg, licensed CC BY 4.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Byblos is named as Gebal in Ezekiel 27:9, whose skilled shipbuilders are described helping fit out the ' +
      'ships of Tyre -- a reminder that Phoenicia\u2019s port cities beyond Tyre and Sidon also appear in the biblical ' +
      'text, and gave their name (via Greek "biblos," papyrus/book) to the word "Bible" itself.',
    relatedScripture: ['Ezekiel 27:9'],
    uncertainties: 'The visible ruins span many periods (Phoenician, Persian, Hellenistic, Roman, Crusader); not ' +
      'every structure on the site dates to the biblical period.',
    imageAlt: 'Stone ruins and column fragments scattered across a grassy coastal archaeological site.',
  },
  {
    id: 'hist-commons-tyre-roman-ruins',
    title: 'Roman ruins at Tyre, Lebanon',
    description:
      'Roman-period ruins at the UNESCO World Heritage archaeological site of Al Mina in Tyre, on Lebanon\u2019s ' +
      'southern coast -- once one of the most important Phoenician port cities in the ancient Mediterranean.',
    category: 'archaeological-photograph',
    period: 'Roman period (site occupied from the Phoenician era onward)',
    modernLocation: 'Sour (Tyre), Lebanon',
    ancientRegion: 'Phoenicia',
    institution: 'Wikimedia Commons',
    creator: 'Oussama Tahmaz',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Tyre_Ruins-Roman_Tomb.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/dd/Tyre_Ruins-Roman_Tomb.jpg',
    license: 'CC BY-SA 4.0',
    attribution: 'Photograph \u00a9 Oussama Tahmaz, licensed CC BY-SA 4.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Tyre is condemned by name in Ezekiel 26-28 and rebuked by Jesus alongside Sidon in Matthew 11:21-22; Jesus ' +
      'himself traveled to the region of Tyre (Matthew 15:21, Mark 7:24), and Paul stopped there for a week on his ' +
      'final journey to Jerusalem (Acts 21:3-6).',
    relatedScripture: ['Ezekiel 26', 'Matthew 11:21-22', 'Matthew 15:21', 'Acts 21:3-6'],
    relatedLocationIds: ['tyre'],
    uncertainties: 'The standing ruins are Roman-period, centuries after the events described above; they ' +
      'illustrate the site\u2019s long importance rather than depicting the city as it stood in any one biblical era.',
    imageAlt: 'Weathered stone ruins of a Roman-era tomb structure at an archaeological site near the coast.',
  },
  {
    id: 'hist-commons-paphos-archaeological-park',
    title: 'Paphos Archaeological Park, Cyprus',
    description:
      'Columns and ruins within the Paphos Archaeological Park, a UNESCO World Heritage site on Cyprus\u2019s ' +
      'southwest coast, encompassing Roman-period villas, an odeon, and the remains of the ancient city.',
    category: 'archaeological-photograph',
    period: 'Roman period',
    modernLocation: 'Paphos, Cyprus',
    ancientRegion: 'Cyprus',
    institution: 'Wikimedia Commons',
    creator: 'Nikodem Nijaki',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Archaeological_Park_Paphos_Cyprus_01.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/75/Archaeological_Park_Paphos_Cyprus_01.jpg',
    license: 'CC BY-SA 3.0',
    attribution: 'Photograph \u00a9 Nikodem Nijaki, licensed CC BY-SA 3.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Acts 13:6-12 records Paul and Barnabas confronting the sorcerer Elymas before the Roman proconsul Sergius ' +
      'Paulus in Paphos -- the proconsul\u2019s residence and the city\u2019s Roman administrative buildings would have ' +
      'stood in this same part of ancient Paphos.',
    relatedScripture: ['Acts 13:6-12'],
    relatedLocationIds: ['paphos'],
    uncertainties: 'No excavated structure here has been specifically identified as the proconsul\u2019s residence ' +
      'named in Acts 13; the ruins show the city\u2019s Roman character broadly rather than that specific building.',
    imageAlt: 'Rows of ancient stone columns standing among low excavated walls in an open archaeological park.',
  },
  {
    id: 'hist-commons-st-pauls-bay-malta-1846',
    title: "St. Paul's Bay, Malta, 1846",
    description:
      "An early photograph (calotype) of St. Paul's Bay, Malta, taken in 1846 by pioneering photographer Calvert " +
      "Jones -- among the earliest surviving photographs of the traditional site of Paul's shipwreck.",
    category: 'photograph',
    period: '1846',
    modernLocation: "St. Paul's Bay, Malta",
    institution: 'Wikimedia Commons (Bodleian Library, Oxford — Calvert Jones collection)',
    creator: 'Calvert Jones',
    collectionUrl: "https://commons.wikimedia.org/wiki/File:Calvert_Jones,_St._Paul%27s_Bay,_Malta_1846_(1).jpg",
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f3/Calvert_Jones%2C_St._Paul%27s_Bay%2C_Malta_1846_%281%29.jpg',
    license: 'Public Domain',
    attribution: 'Calvert Jones, 1846; Bodleian Library, Oxford. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      "Acts 27-28 describes Paul's shipwreck on the way to Rome on an island identified since antiquity as Malta, " +
      "with St. Paul's Bay as the traditional (though not certain) landing site -- this 1846 photograph shows the " +
      "bay itself, over a century before modern development, in one of the earliest photographic processes ever used.",
    relatedScripture: ['Acts 27:39-44', 'Acts 28:1-10'],
    relatedLocationIds: ['malta'],
    uncertainties: "The exact shipwreck location is a long-standing tradition, not a confirmed archaeological " +
      "identification; a few other bays on Malta have also been proposed.",
    imageAlt: 'A faded sepia-toned 19th-century photograph of a calm coastal bay with low hills in the background.',
  },
  {
    id: 'hist-commons-damascus-bab-sharqi',
    title: 'Bab Sharqi (the Eastern Gate), Damascus',
    description:
      'Bab Sharqi, the Eastern Gate of the Old City of Damascus -- the only one of the city\u2019s old gates to ' +
      'retain its original Roman structure, standing at the eastern end of the ancient street the Romans called ' +
      'the Via Recta.',
    category: 'architecture',
    period: 'Roman period (gate structure); city continuously inhabited since antiquity',
    modernLocation: 'Old City of Damascus, Syria',
    ancientRegion: 'Syria',
    institution: 'Wikimedia Commons',
    creator: 'Noor Khayat',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:1_%D8%A8%D8%A7%D8%A8_%D8%B4%D8%B1%D9%82%D9%8A.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/47/1_%D8%A8%D8%A7%D8%A8_%D8%B4%D8%B1%D9%82%D9%8A.jpg',
    license: 'CC BY-SA 3.0',
    attribution: 'Photograph \u00a9 Noor Khayat, licensed CC BY-SA 3.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'The Via Recta, the Roman-period street running through this gate, is traditionally identified with "the ' +
      'street called Straight" in Acts 9:11, where Ananias was sent to find the newly blinded Saul of Tarsus ' +
      'after his vision on the road to Damascus.',
    relatedScripture: ['Acts 9:1-19'],
    relatedLocationIds: ['damascus'],
    uncertainties: 'The present gate structure and street layout are Roman-period, and the street\u2019s modern course ' +
      'follows the ancient Via Recta\u2019s path but has been rebuilt many times since the first century.',
    imageAlt: 'A stone archway gate with three arched openings set into an old city wall.',
  },
  {
    id: 'hist-commons-meroe-amanitore-pyramid',
    title: 'Pyramid of Queen Amanitore, Meroe, Sudan',
    description:
      'A steep-sided pyramid at Meroe in Sudan, the royal burial site of the ancient Kingdom of Kush, built for ' +
      'Amanitore, one of several Kushite queens who ruled in their own right and bore the royal title "Candace."',
    category: 'architecture',
    period: 'ca. 1st century CE',
    modernLocation: 'Meroe, River Nile State, Sudan',
    ancientRegion: 'Kingdom of Kush (biblical Cush)',
    institution: 'Wikimedia Commons',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Amanitore_pyramid.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/70/Amanitore_pyramid.jpg',
    license: 'CC BY-SA 3.0',
    attribution: 'Photograph by Lassi (Hungarian Wikipedia), licensed CC BY-SA 3.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Acts 8:27 describes an Ethiopian court official "of great authority under Candace, queen of the Ethiopians" ' +
      '-- "Candace" was a royal title (not a personal name) used for a series of real Kushite queens at Meroe, ' +
      'of whom Amanitore is one of the best-documented; this pyramid is her actual tomb monument.',
    relatedScripture: ['Acts 8:26-39'],
    uncertainties: 'Amanitore is not herself named in Acts 8; the connection is that "Candace" was the title used ' +
      'for queens of this kingdom, and ancient "Ethiopia" in Greek and Roman usage generally meant the Kingdom of ' +
      'Kush (roughly modern Sudan), not the territory of the modern state of Ethiopia.',
    imageAlt: 'A steep, narrow stone pyramid with a small offering chapel at its base, standing in desert terrain.',
  },
  {
    id: 'hist-met-544876',
    title: 'Shabti of Seniu',
    description:
      'A glazed steatite shabti figure inscribed for a man named Seniu, made to magically perform labor for its ' +
      'owner in the afterlife -- a standard element of Egyptian elite burial practice from the New Kingdom onward.',
    category: 'artifact',
    period: 'ca. 1525\u20131425 BCE (New Kingdom, early Dynasty 18)',
    ancientRegion: 'Upper Egypt, Thebes',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/544876',
    accessionId: '19.3.206',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/eg/original/DT10853.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Rogers Fund, 1919 (acc. 19.3.206). Released under the ' +
      'Museum\u2019s Open Access policy (CC0).',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'This shabti dates to the early New Kingdom, the broad historical period in which the biblical narrative ' +
      'of Israel\u2019s sojourn and eventual Exodus from Egypt is traditionally set by one common chronology -- ' +
      'useful as everyday material culture from that general era, not evidence for any specific biblical figure.',
    uncertainties: 'Seniu is not mentioned in the Bible; there is no connection between this specific object and ' +
      'any biblical person or event beyond illustrating the period\u2019s funerary customs.',
    imageAlt: 'A small, mummiform figurine with painted hieroglyphic inscriptions covering its body.',
  },
  {
    id: 'hist-met-544748',
    title: 'Statue of a scribe with a baboon',
    description:
      'A granodiorite statue of a seated Egyptian scribe, shown with a baboon (sacred to the god Thoth, patron of ' +
      'writing) perched beside him -- scribes held significant administrative and social status in ancient Egypt.',
    category: 'artifact',
    period: 'ca. 1300\u20131080 BCE (New Kingdom, Ramesside Period, Dynasty 19\u201320)',
    ancientRegion: 'Egypt',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/544748',
    accessionId: '29.2.16',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/eg/original/DP240477.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Rogers Fund, 1929 (acc. 29.2.16). Released under the ' +
      'Museum\u2019s Open Access policy (CC0).',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Scribal administration is relevant background for Genesis 41\u201347, where Joseph rises to oversee Egypt\u2019s ' +
      'grain administration under Pharaoh -- this statue illustrates the kind of educated administrative class ' +
      'that made that kind of role possible in Egyptian society, without depicting Joseph himself.',
    uncertainties: 'The scribe shown is unnamed and unrelated to Joseph or any other biblical figure; this dates ' +
      'later than most traditional datings of Joseph\u2019s era and illustrates the role generally, not a specific person.',
    imageAlt: 'A dark stone statue of a seated man in scribal pose with a small baboon figure beside him.',
  },
  {
    id: 'hist-met-553673',
    title: 'Book of the Dead papyrus with Chapters 100 and 129',
    description:
      'An illustrated papyrus manuscript from the Egyptian Book of the Dead, containing funerary spells intended ' +
      'to guide and protect the deceased in the afterlife.',
    category: 'manuscript',
    period: '664\u201330 BCE (Late Period\u2013Ptolemaic Period)',
    ancientRegion: 'Southern Upper Egypt',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/553673',
    accessionId: '24.2.18',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/eg/original/DP244339.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Rogers Fund, 1924 (acc. 24.2.18). Released under the ' +
      'Museum\u2019s Open Access policy (CC0).',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Illustrates ancient Egyptian religious belief and scribal/manuscript culture generally -- useful ' +
      'background for Life in Bible Times topics on Egyptian religion and burial customs, contrasted with ' +
      'Israelite practice.',
    uncertainties: 'This papyrus dates many centuries after any traditional dating of the Exodus narrative; it ' +
      'illustrates later Egyptian religious culture, not the religious practice of Egypt at the time of Joseph ' +
      'or Moses specifically.',
    imageAlt: 'A long horizontal papyrus scroll fragment covered in painted hieroglyphic text and small figures.',
  },
  {
    id: 'hist-met-327283',
    title: 'Old Babylonian cylinder seal',
    description:
      'A small hematite cylinder seal from the Old Babylonian period, carved so that rolling it across wet clay ' +
      'produced a continuous image -- used to mark ownership and authenticate documents and goods.',
    category: 'artifact',
    period: 'ca. 18th\u201317th century BCE (Old Babylonian)',
    ancientRegion: 'Mesopotamia',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/327283',
    accessionId: '1987.96.5',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/DP-12499-010.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Gift of Martin and Sarah Cherkasky, 1987 (acc. 1987.96.5). ' +
      'Released under the Museum\u2019s Open Access policy (CC0).',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'The Old Babylonian period overlaps with the era many scholars traditionally associate with the patriarchal ' +
      'narratives (Abraham, Isaac, Jacob); this seal illustrates the kind of everyday administrative and legal ' +
      'technology in use in Mesopotamia during roughly that broad historical window.',
    uncertainties: 'This seal has no connection to any named biblical figure; the patriarchal narratives\u2019 ' +
      'precise historical dating remains debated among scholars, and this object illustrates the general period\u2019s ' +
      'material culture, not a specific event.',
    imageAlt: 'A small cylindrical stone seal next to its rolled-out clay impression showing carved figures.',
  },
  {
    id: 'hist-met-327048',
    title: 'Kudurru fragment with a mushhushshu dragon',
    description:
      'The top fragment of a Babylonian kudurru (boundary stone), carved with a mushhushshu dragon and divine ' +
      'symbols -- the mushhushshu was the sacred creature of the god Marduk, chief god of Babylon.',
    category: 'inscription',
    period: 'ca. 1156\u20131025 BCE (Second Dynasty of Isin)',
    ancientRegion: 'Mesopotamia',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/327048',
    accessionId: '1985.45',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/DP360675.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Rogers Fund, 1985 (acc. 1985.45). Released under the ' +
      'Museum\u2019s Open Access policy (CC0).',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Marduk\u2019s mushhushshu dragon is the same creature later depicted on Nebuchadnezzar II\u2019s Ishtar Gate in ' +
      'Babylon; this earlier kudurru shows the same religious symbolism centuries before the Babylon of the exile ' +
      'narratives in 2 Kings and Daniel, illustrating the deep roots of Babylonian state religion.',
    relatedLocationIds: ['babylon'],
    uncertainties: 'This object predates the Neo-Babylonian empire of Nebuchadnezzar II by several centuries; it ' +
      'illustrates continuity of Babylonian religious symbolism rather than depicting the Babylon of the exile period directly.',
    imageAlt: 'A carved stone fragment showing a stylized horned dragon figure and small symbolic emblems.',
  },
  {
    id: 'hist-commons-ishtar-gate-lion',
    title: 'Lion relief from the Ishtar Gate of Babylon',
    description:
      'A glazed-brick lion relief from the Ishtar Gate of Babylon, reconstructed using original excavated bricks ' +
      'and now displayed in Berlin\u2019s Pergamon Museum -- the gate was built under King Nebuchadnezzar II around 575 BCE.',
    category: 'archaeological-photograph',
    period: 'ca. 575 BCE (original); photographed in the modern museum reconstruction',
    modernLocation: 'Pergamon Museum, Berlin, Germany (original site: Babylon, Iraq)',
    ancientRegion: 'Babylon, Mesopotamia',
    institution: 'Wikimedia Commons',
    creator: 'Mary Harrsch',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:A_lion_on_the_Ishtar_Gate_of_Babylon_reconstructed_with_original_bricks_at_the_Pergamon_Museum_in_Berlin_575_BCE_(3)_(32577951406).jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/07/A_lion_on_the_Ishtar_Gate_of_Babylon_reconstructed_with_original_bricks_at_the_Pergamon_Museum_in_Berlin_575_BCE_%283%29_%2832577951406%29.jpg',
    license: 'CC BY 2.0',
    attribution: 'Photograph \u00a9 Mary Harrsch, licensed CC BY 2.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'King Nebuchadnezzar II, who built this gate, is the Babylonian king who conquered Jerusalem and carried ' +
      'Judah into exile (2 Kings 24\u201325), and whose court is the setting for the book of Daniel -- this relief ' +
      'is authentic material from his actual building program in Babylon.',
    relatedScripture: ['2 Kings 24-25', 'Daniel 1-4'],
    relatedLocationIds: ['babylon'],
    uncertainties: 'The reconstruction in Berlin combines excavated original bricks with some modern replacement ' +
      'material to complete the structure; it is not the gate standing untouched exactly as it did in antiquity.',
    imageAlt: 'A glazed blue-and-gold brick relief of a striding lion, part of a museum wall reconstruction.',
  },
  {
    id: 'hist-commons-giza-pyramids',
    title: 'The Pyramids of Giza',
    description:
      'A wide photograph showing all three main pyramids of the Giza plateau together, with the Great Sphinx in the ' +
      'foreground -- the monumental built landscape of ancient Egypt that dominated the Nile valley for the entire ' +
      'span of Old and Middle Kingdom history, long before and after any biblical connection to Egypt.',
    category: 'archaeological-photograph',
    period: 'Old Kingdom monuments (ca. 2600\u20132500 BCE); photographed in 2006',
    modernLocation: 'Giza, Egypt',
    ancientRegion: 'Egypt',
    institution: 'Wikimedia Commons',
    creator: 'Ricardo Liberato',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:All_Gizah_Pyramids.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/af/All_Gizah_Pyramids.jpg',
    license: 'CC BY-SA 2.0',
    attribution: 'Photograph \u00a9 Ricardo Liberato, licensed CC BY-SA 2.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Genesis 12, 37\u201350 and Exodus describe long periods of Israelite presence in Egypt, from Abraham\u2019s ' +
      'visit to Joseph\u2019s rise and the eventual Exodus. These pyramids, already well over a thousand years old by ' +
      'the time of Abraham, were part of the Egyptian landscape every biblical account of Egypt takes for granted, ' +
      'though none of the biblical narratives mention them directly.',
    relatedScripture: ['Genesis 12', 'Genesis 37-50', 'Exodus 1'],
    relatedLocationIds: ['giza'],
    uncertainties: 'No biblical text refers to the pyramids themselves; their relevance here is as background ' +
      'setting for Egypt, not as a biblical site in their own right.',
    imageAlt: 'A wide desert photograph of the three Giza pyramids with the Sphinx in the foreground.',
  },
  {
    id: 'hist-commons-nile-river-valley',
    title: 'The Nile River Valley and Delta (satellite view)',
    description:
      'A NASA Earth Observatory satellite image showing the Nile River\u2019s course through Egypt and its delta at ' +
      'the Mediterranean -- the river whose annual flood made settled life, and the biblical narrative of Egypt as a ' +
      'place of refuge and famine relief, possible.',
    category: 'photograph',
    period: 'Modern (imaged 2012); depicts the unchanged course of the ancient Nile',
    modernLocation: 'Egypt',
    ancientRegion: 'Egypt',
    institution: 'Wikimedia Commons (NASA Earth Observatory)',
    creator: 'NASA Earth Observatory / Suomi NPP',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:The_Nile_River_Valley_and_Delta.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/3c/The_Nile_River_Valley_and_Delta.jpg',
    license: 'Public Domain',
    attribution: 'NASA Earth Observatory / Suomi NPP. U.S. government work, public domain.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'The Nile is the setting for Moses being placed in a basket among its reeds (Exodus 2:1\u20136), for the first ' +
      'plague turning its water to blood (Exodus 7:14\u201325), and for the fertility that made Egypt a destination for ' +
      'Abraham (Genesis 12:10) and Jacob\u2019s family (Genesis 46) during famine.',
    relatedScripture: ['Exodus 2:1-6', 'Exodus 7:14-25', 'Genesis 12:10', 'Genesis 46'],
    uncertainties: 'This is a modern satellite photograph, not an ancient depiction; it shows the river\u2019s unchanged ' +
      'geography, not any specific biblical event.',
    imageAlt: 'A satellite photograph of the Nile River as a bright green ribbon through the Egyptian desert, fanning out into its delta.',
  },
  {
    id: 'hist-commons-ur-ziggurat',
    title: 'The Great Ziggurat of Ur',
    description:
      'A photograph of the restored Great Ziggurat of Ur, a massive stepped temple tower built by King Ur-Nammu around ' +
      '2100 BCE in the Sumerian city of Ur, in southern Iraq.',
    category: 'archaeological-photograph',
    period: 'ca. 2100 BCE (Ur III period); photographed 2007',
    modernLocation: 'Dhi Qar Governorate, Iraq (ancient Ur, near Nasiriyah)',
    ancientRegion: 'Ur of the Chaldeans, Sumer',
    institution: 'Wikimedia Commons (U.S. Department of Defense)',
    creator: 'Cherie A. Thurlby, U.S. Department of Defense',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Great_Ziggurat_of_Ur.JPG',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/9/95/Great_Ziggurat_of_Ur.JPG',
    license: 'Public Domain',
    attribution: 'U.S. Department of Defense photo by Cherie A. Thurlby. U.S. government work, public domain.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Genesis 11:31 names "Ur of the Chaldeans" as the city Abram\u2019s family left before settling in Haran and ' +
      'eventually journeying to Canaan. This ziggurat, built only a few centuries before the traditional patriarchal ' +
      'period, was already a dominant feature of Ur\u2019s skyline and religious life.',
    relatedScripture: ['Genesis 11:31', 'Genesis 15:7', 'Nehemiah 9:7'],
    relatedLocationIds: ['ur'],
    uncertainties: 'The ziggurat visible today has been substantially restored (first under Nabonidus in the 6th ' +
      'century BCE, then more extensively in the 20th century); it is not the untouched original structure, and its ' +
      'construction postdates most scholarly estimates for Abraham\u2019s lifetime by several centuries.',
    imageAlt: 'A large stepped mudbrick temple tower with a monumental staircase, rising from a flat desert plain.',
  },
  {
    id: 'hist-commons-nineveh-adad-gate',
    title: 'The Adad Gate of Nineveh',
    description:
      'A view of the reconstructed Adad Gate, one of the fortified gates of ancient Nineveh, capital of the Assyrian ' +
      'Empire, seen from outside the city wall.',
    category: 'archaeological-photograph',
    period: 'Neo-Assyrian city wall (gate reconstructed in the 20th century); photographed 1990',
    modernLocation: 'Mosul, Iraq (ancient Nineveh)',
    ancientRegion: 'Assyria (Nineveh)',
    institution: 'Wikimedia Commons',
    creator: 'Fredarch',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Adad_gate_exterior_entrance_north3.JPG',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/07/Adad_gate_exterior_entrance_north3.JPG',
    license: 'CC BY-SA 3.0',
    attribution: 'Photograph \u00a9 Fredarch, licensed CC BY-SA 3.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'The book of Jonah is set in Nineveh, "that great city" (Jonah 1:2, 3:3), and 2 Kings 19:36 records Sennacherib ' +
      'returning to Nineveh after his failed siege of Jerusalem. This gate was part of the fortified wall circuit that ' +
      'defined the city those texts describe.',
    relatedScripture: ['Jonah 1:2', 'Jonah 3:3', '2 Kings 19:36'],
    relatedLocationIds: ['nineveh'],
    uncertainties: 'The upper portion of the gate visible in this photograph is a 20th-century reconstruction on the ' +
      'original excavated foundations, per the photographer\u2019s own caption; much of the reconstruction was later ' +
      'damaged or destroyed during the occupation of Mosul in the 2010s.',
    imageAlt: 'A large reconstructed mudbrick gate structure with a tall rounded archway, set into a long city wall.',
  },
  {
    id: 'hist-commons-babylon-hilltop-view',
    title: 'Hilltop view of the ancient city of Babylon',
    description:
      'A photograph looking over the ruins of ancient Babylon, the city where, per the Museum\u2019s own caption, King ' +
      'Nebuchadnezzar II built his Hanging Gardens, one of the traditional Seven Wonders of the World.',
    category: 'archaeological-photograph',
    period: 'Neo-Babylonian city (ca. 6th century BCE); photographed 2009',
    modernLocation: 'Babil Governorate, Iraq (near Hillah)',
    ancientRegion: 'Babylon, Mesopotamia',
    institution: 'Wikimedia Commons (Multi-National Force \u2013 Iraq)',
    creator: 'Maj. Mike Feeney, Multi-National Force \u2013 Iraq',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Ancient_City_of_Babylon.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/6/6f/Ancient_City_of_Babylon.jpg',
    license: 'Public Domain',
    attribution: 'U.S. military photo by Maj. Mike Feeney, Multi-National Force \u2013 Iraq. U.S. government work, public domain.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'This is a general view of the ruin field of the city from which King Nebuchadnezzar II ruled when he conquered ' +
      'Jerusalem and carried Judah into exile (2 Kings 24\u201325), and whose court is the setting of the book of Daniel.',
    relatedScripture: ['2 Kings 24-25', 'Daniel 1-4', 'Jeremiah 52'],
    relatedLocationIds: ['babylon'],
    uncertainties: 'The "Hanging Gardens" mentioned in the original caption are a tradition reported by later Greek ' +
      'writers, not confirmed archaeologically at Babylon itself; their existence and exact location remain disputed ' +
      'among historians.',
    imageAlt: 'A wide view over low mudbrick ruin mounds and excavated walls under an open sky.',
  },
  {
    id: 'hist-commons-salamis-cyprus-ruins',
    title: 'Ruins of ancient Salamis, Cyprus',
    description:
      'A photograph of the ruins of the ancient city and port of Salamis on the eastern coast of Cyprus, a major ' +
      'classical-period city that flourished from the 5th century BCE into the Roman and early Byzantine periods.',
    category: 'archaeological-photograph',
    period: 'Classical through Roman period (5th century BCE \u2013 7th century CE ruins)',
    modernLocation: 'Famagusta district, Cyprus',
    ancientRegion: 'Salamis, Cyprus',
    institution: 'Wikimedia Commons',
    creator: 'Maximosp1980',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Ancient_Salamis_city.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/ab/Ancient_Salamis_city.jpg',
    license: 'CC BY-SA 4.0',
    attribution: 'Photograph \u00a9 Maximosp1980, licensed CC BY-SA 4.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Acts 13:5 records that when Paul and Barnabas arrived in Cyprus on their first missionary journey, "when ' +
      'they arrived at Salamis, they proclaimed the word of God in the Jewish synagogues" -- this is the actual ' +
      'city where that preaching took place.',
    relatedScripture: ['Acts 13:4-5'],
    relatedLocationIds: ['salamis-cyprus'],
    uncertainties: 'The visible ruins span many centuries and building phases; no specific structure in this ' +
      'photograph can be tied to the first century synagogue Acts 13 describes, which has not been identified ' +
      'archaeologically.',
    imageAlt: 'Scattered stone ruins and column fragments of an ancient city, with the sea visible in the distance.',
  },
  {
    id: 'hist-commons-antioch-matson-street',
    title: 'Street in the Old City of Antioch (Antakya), early 20th century',
    description:
      'A G. Eric and Edith Matson Photograph Collection image of a street in the historic quarter of Antioch ' +
      '(modern Antakya, Turkey), taken sometime between 1898 and 1946.',
    category: 'photograph',
    period: 'between 1898 and 1946 (photograph); city founded ca. 300 BCE',
    modernLocation: 'Antakya, Hatay Province, Turkey',
    ancientRegion: 'Antioch on the Orontes, Syria',
    institution: 'Wikimedia Commons (G. Eric and Edith Matson Photograph Collection / Library of Congress)',
    creator: 'Matson Collection',
    collectionUrl:
      'https://commons.wikimedia.org/wiki/File:Antioch_(Antakiyeh)._Street_in_Mohammedan_(i.e.,_Muslim)_Quarter_LOC_matpc.06167.jpg',
    originalAssetUrl:
      'https://upload.wikimedia.org/wikipedia/commons/e/e9/Antioch_%28Antakiyeh%29._Street_in_Mohammedan_%28i.e.%2C_Muslim%29_Quarter_LOC_matpc.06167.jpg',
    license: 'Public Domain',
    attribution:
      'G. Eric and Edith Matson Photograph Collection, Library of Congress (catalog mpc2004006244). Public domain.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Acts 11:26 records that "the disciples were first called Christians" in Antioch, and the city served as the ' +
      'base for Paul and Barnabas\u2019s missionary journeys (Acts 13:1\u20133). This photograph shows the historic old ' +
      'city built on the same site, though many centuries after the first-century city described in Acts.',
    relatedScripture: ['Acts 11:19-26', 'Acts 13:1-3'],
    relatedLocationIds: ['antioch-syria'],
    uncertainties: 'This early-20th-century photograph shows the Ottoman-era old city; almost nothing of the ' +
      'first-century city described in Acts survives visibly above ground at this site today.',
    imageAlt: 'A black-and-white photograph of a narrow unpaved street lined with old stone and plaster buildings.',
  },
  {
    id: 'hist-commons-meroe-pyramid-field',
    title: 'Pyramid field at Meroe, Sudan',
    description:
      'A photograph of several pyramids standing together in the royal necropolis of Meroe, capital of the ancient ' +
      'Kingdom of Kush, showing the pyramid field more broadly than a single tomb.',
    category: 'archaeological-photograph',
    period: 'ca. 3rd century BCE \u2013 4th century CE (Meroitic period)',
    modernLocation: 'Meroe, River Nile State, Sudan',
    ancientRegion: 'Kingdom of Kush (biblical Cush)',
    institution: 'Wikimedia Commons',
    creator: 'Hans Birger Nilsen',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Among_the_pyramids_(34988567951).jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f8/Among_the_pyramids_%2834988567951%29.jpg',
    license: 'CC BY-SA 2.0',
    attribution: 'Photograph \u00a9 Hans Birger Nilsen, licensed CC BY-SA 2.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Like the Amanitore pyramid already in this collection, this field of royal tombs belongs to the same Kingdom ' +
      'of Kush whose queens bore the title "Candace" mentioned in Acts 8:27; this image shows the necropolis as a ' +
      'whole rather than a single monument.',
    relatedScripture: ['Acts 8:26-39'],
    uncertainties: 'No individual tomb in this photograph is identified by name in the Museum or photographer\u2019s ' +
      'own record; it illustrates the scale of the royal necropolis rather than any single named monument.',
    imageAlt: 'Several steep stone pyramids of varying sizes standing close together on a sandy plain.',
  },
  {
    id: 'hist-commons-sidon-old-city',
    title: 'Old city of Sidon, Lebanon',
    description:
      'A photograph of the old town of Sidon (Saida), an ancient Phoenician port city on the Lebanese coast said ' +
      'to have been inhabited since roughly 4000 BCE.',
    category: 'archaeological-photograph',
    period: 'Ancient Phoenician city, continuously inhabited; photographed 2008',
    modernLocation: 'Sidon (Saida), Lebanon',
    ancientRegion: 'Phoenicia (Sidon)',
    institution: 'Wikimedia Commons',
    creator: 'Vyacheslav Argenberg',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Old_city,_Sidon,_Lebanon.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/e8/Old_city%2C_Sidon%2C_Lebanon.jpg',
    license: 'CC BY 4.0',
    attribution: 'Photograph \u00a9 Vyacheslav Argenberg, licensed CC BY 4.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Sidon is named repeatedly in Scripture: Genesis 10:15 lists it as Canaan\u2019s firstborn city, Mark 7:24-31 ' +
      'describes Jesus traveling to the region of Tyre and Sidon, and Acts 27:3 records Paul\u2019s ship stopping at ' +
      'Sidon on the voyage to Rome. Old Testament prophets also pronounced judgment oracles against the city ' +
      '(e.g. Ezekiel 28:20-23).',
    relatedScripture: ['Genesis 10:15', 'Mark 7:24-31', 'Acts 27:3', 'Ezekiel 28:20-23'],
    uncertainties: 'This photograph shows the old town as it stands today, built up over millennia of continuous ' +
      'habitation; it does not depict any specific biblical-period structure.',
    imageAlt: 'A coastal old-town skyline of sand-colored buildings along a harbor, with fishing boats in the water.',
  },
  {
    id: 'hist-commons-malta-st-pauls-bay-1900',
    title: "St. Paul's Bay, Malta, circa 1900",
    description:
      "A photograph of St. Paul's Bay, Malta, taken around 1900 by Maltese photographer E. Borg, roughly half a " +
      "century after the 1846 Calvert Jones photograph already in this collection -- showing the same traditional " +
      "shipwreck site at a different point in its history.",
    category: 'photograph',
    period: 'circa 1900 (photograph)',
    modernLocation: "St. Paul's Bay, Malta",
    ancientRegion: 'Melite (ancient Malta)',
    institution: 'Wikimedia Commons',
    creator: 'E. Borg',
    collectionUrl: "https://commons.wikimedia.org/wiki/File:E._Borg_photo,_St._Paul%27s_Bay,_Malta.jpg",
    originalAssetUrl: "https://upload.wikimedia.org/wikipedia/commons/6/67/E._Borg_photo%2C_St._Paul%27s_Bay%2C_Malta.jpg",
    license: 'Public Domain',
    attribution: "E. Borg, circa 1900. American University of Beirut, Jafet Library, Blatchford Collection. Public domain.",
    licenseVerifiedOn: '2026-12-24',
    relevance:
      "The same traditional (though not certain) landing site for Paul's shipwreck described in Acts 27-28, shown " +
      "here at a different historical moment from the 1846 photograph already in this collection.",
    relatedScripture: ['Acts 27:39-44', 'Acts 28:1-10'],
    relatedLocationIds: ['malta'],
    uncertainties: "As with the 1846 photograph of the same bay, the exact shipwreck location is a long-standing " +
      "tradition, not a confirmed archaeological identification.",
    imageAlt: 'An old black-and-white photograph of a coastal bay with a small boat near the shore.',
  },
  {
    id: 'hist-commons-areopagus-athens-1850',
    title: 'The Areopagus (Mars Hill), Athens, 1850',
    description:
      'An 1850 albumen photographic print by Dimitrios Constantin showing the Areopagus (Mars Hill), the rocky ' +
      'outcrop below the Acropolis in Athens, with the Temple of Theseus visible beyond it.',
    category: 'photograph',
    period: '1850 (photograph); the rock itself is a natural outcrop used for public assembly since antiquity',
    modernLocation: 'Athens, Greece',
    ancientRegion: 'Athens, Achaia',
    institution: 'Wikimedia Commons (Library of Congress)',
    creator: 'Dimitrios Constantin',
    collectionUrl:
      'https://commons.wikimedia.org/wiki/File:Areopagus._Mars_Hill._Temple_of_Theseus_-_D._Constantin._LCCN94513428.jpg',
    originalAssetUrl:
      'https://upload.wikimedia.org/wikipedia/commons/f/f3/Areopagus._Mars_Hill._Temple_of_Theseus_-_D._Constantin._LCCN94513428.jpg',
    license: 'Public Domain',
    attribution: 'Dimitrios Constantin, 1850. Library of Congress (LCCN 94513428). Public domain.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Acts 17:16-34 records Paul addressing the Areopagus in Athens, including his famous reference to an altar ' +
      '"to an unknown god." This 1850 photograph shows the actual rock outcrop where such public addresses were ' +
      'traditionally given, just a few decades before the earliest modern photography of the site.',
    relatedScripture: ['Acts 17:16-34'],
    relatedLocationIds: ['athens'],
    uncertainties: 'No structure from the first century survives at this bare rock outcrop; nothing in the ' +
      'photograph itself can be dated to Paul\u2019s visit, only the natural landform he is recorded as having spoken from.',
    imageAlt: 'A 19th-century sepia photograph of a rocky hill with scattered rubble and a distant classical temple.',
  },
  {
    id: 'hist-commons-philippi-ruins',
    title: 'Ruins at the archaeological site of Philippi, Greece',
    description:
      'A photograph of partially standing masonry and brick-and-stone construction within the archaeological site ' +
      'of Philippi, a Roman colony in Macedonia.',
    category: 'archaeological-photograph',
    period: 'Roman colony (founded 42 BCE); ruins span Hellenistic through Byzantine periods',
    modernLocation: 'Filippoi, Kavala regional unit, Greece',
    ancientRegion: 'Philippi, Macedonia',
    institution: 'Wikimedia Commons',
    creator: 'Salwa Farwaneh Dameh',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Ruins_at_the_Archaeological_Site_of_Philippi,_Greece.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/29/Ruins_at_the_Archaeological_Site_of_Philippi%2C_Greece.jpg',
    license: 'CC0',
    attribution: 'Photograph by Salwa Farwaneh Dameh, released under CC0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Philippi was the first city in Europe where Paul preached, per Acts 16, resulting in the conversion of ' +
      'Lydia and, after Paul and Silas\u2019s imprisonment, the Philippian jailer -- events that led to the church Paul ' +
      'later addressed in the letter to the Philippians.',
    relatedScripture: ['Acts 16:11-40', 'Philippians 1:1'],
    relatedLocationIds: ['philippi'],
    uncertainties: 'This image shows general ruins at the site rather than a structure identifiable with any ' +
      'specific event in Acts 16.',
    imageAlt: 'Ruined brick and stone masonry walls at an archaeological excavation site, partially overgrown.',
  },
  {
    id: 'hist-commons-lydia-baptistery-philippi',
    title: "Lydia's Baptistery, Philippi",
    description:
      'A modern baptistery built on the bank of the Gangites (Zygaktis) river near Philippi, at the traditional ' +
      'site identified with Lydia\u2019s baptism in Acts 16.',
    category: 'architecture',
    period: 'Modern memorial structure at a traditional ancient site',
    modernLocation: 'Lydia, near Filippoi, Kavala regional unit, Greece',
    ancientRegion: 'Philippi, Macedonia',
    institution: 'Wikimedia Commons',
    creator: 'Berthold Werner',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Lydia_Baptistery_BW_2017-10-05_11-37-07.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a7/Lydia_Baptistery_BW_2017-10-05_11-37-07.jpg',
    license: 'CC BY-SA 3.0',
    attribution: 'Photograph \u00a9 Berthold Werner, licensed CC BY-SA 3.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Acts 16:13-15 describes Paul meeting Lydia, "a seller of purple goods," at a place of prayer by a river ' +
      'outside Philippi, where she and her household were baptized -- traditionally located at this riverbank.',
    relatedScripture: ['Acts 16:13-15'],
    relatedLocationIds: ['philippi'],
    uncertainties: 'The baptistery structure itself is a modern (20th-century) memorial building, not an ancient ' +
      'structure; the river\u2019s identification as the specific site of Lydia\u2019s baptism is a long-standing local ' +
      'tradition, not an archaeologically confirmed fact.',
    imageAlt: 'A small open-air stone baptistery with steps leading down into water, beside a riverbank.',
  },
  {
    id: 'hist-commons-cave-of-the-apocalypse',
    title: 'Cave of the Apocalypse, Patmos',
    description:
      'A photograph of the Cave of the Apocalypse on the Greek island of Patmos, the traditional site where John is ' +
      'said to have received the visions recorded in the book of Revelation.',
    category: 'archaeological-photograph',
    period: 'Traditional 1st-century site; cave shrine developed over subsequent centuries',
    modernLocation: 'Patmos, Dodecanese, Greece',
    ancientRegion: 'Patmos',
    institution: 'Wikimedia Commons',
    creator: 'Vladimir Boskovic',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Cave_of_the_Apocalypse.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/77/Cave_of_the_Apocalypse.jpg',
    license: 'Public Domain',
    attribution: 'Photograph by Vladimir Boskovic, released into the public domain. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Revelation 1:9-11 describes John receiving his visions while on Patmos "on account of the word of God"; ' +
      'this cave has been venerated since ancient tradition as the specific location of that revelation.',
    relatedScripture: ['Revelation 1:9-11'],
    relatedLocationIds: ['patmos'],
    uncertainties: 'The cave\u2019s identification as the exact site of John\u2019s vision is a venerable church tradition, ' +
      'not something archaeology can independently confirm; the cave\u2019s interior has also been modified over the ' +
      'centuries with icons, a chapel and other additions.',
    imageAlt: 'The dim interior of a rock-cut cave shrine with icons and religious ornaments on the walls.',
  },
  {
    id: 'hist-commons-laodicea-ancient-city',
    title: 'The ancient city of Laodicea on the Lycus',
    description:
      'A photograph of the ruins of Laodicea on the Lycus, a wealthy Roman-period city in the Lycus Valley of ' +
      'ancient Phrygia, known for its textile industry, banking and a famous medical school.',
    category: 'archaeological-photograph',
    period: 'Hellenistic foundation, flourished under Roman rule (1st-3rd centuries CE)',
    modernLocation: 'Near Denizli, Turkey',
    ancientRegion: 'Laodicea, Phrygia',
    institution: 'Wikimedia Commons',
    creator: 'Gargarapalvin',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Ancient_City_of_Laodicea,_2019_01.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a1/Ancient_City_of_Laodicea%2C_2019_01.jpg',
    license: 'CC BY-SA 4.0',
    attribution: 'Photograph \u00a9 Gargarapalvin, licensed CC BY-SA 4.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Laodicea is one of the seven churches addressed in Revelation 2-3; Revelation 3:14-22 rebukes the ' +
      'Laodicean church for being "neither cold nor hot," a message scholars often connect to the city\u2019s known ' +
      'wealth and its famous eye-salve and textile industries, both referenced in the passage\u2019s imagery.',
    relatedScripture: ['Revelation 3:14-22'],
    relatedLocationIds: ['laodicea'],
    uncertainties: 'The specific economic details in Revelation 3:14-22 (gold, white clothing, eye salve) are ' +
      'widely read by scholars as allusions to the city\u2019s actual industries, but this reading is an interpretive ' +
      'inference, not something the text states outright.',
    imageAlt: 'Scattered column fragments and foundation stones of an ancient Roman city under an open sky.',
  },
  {
    id: 'hist-commons-miletus-theater',
    title: 'The ancient theater of Miletus',
    description:
      'A photograph of the large ancient theater of Miletus, an Ionian Greek city on the coast of Asia Minor, one ' +
      'of the best-preserved monumental theaters from antiquity in the region.',
    category: 'archaeological-photograph',
    period: 'Hellenistic and Roman-period theater construction',
    modernLocation: 'Near Didim, Aydın Province, Turkey',
    ancientRegion: 'Miletus, Ionia',
    institution: 'Wikimedia Commons',
    creator: 'Tolga Alan',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Miletos_Antik_Tiyatro.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/78/Miletos_Antik_Tiyatro.jpg',
    license: 'CC BY-SA 4.0',
    attribution: 'Photograph \u00a9 Tolga Alan, licensed CC BY-SA 4.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Acts 20:17-38 describes Paul summoning the elders of the Ephesian church to meet him at Miletus, where he ' +
      'delivered his farewell address, telling them they would not see his face again -- this theater stood in the ' +
      'city where that meeting took place.',
    relatedScripture: ['Acts 20:17-38'],
    relatedLocationIds: ['miletus'],
    uncertainties: 'Acts does not specify where in Miletus the meeting with the elders occurred; the theater is not ' +
      'itself named as the meeting place, only a surviving monument of the city where it happened.',
    imageAlt: 'A large semicircular stone theater with tiered seating, partially ruined, with a tree growing among the stones.',
  },
  {
    id: 'hist-commons-perge-ancient-city',
    title: 'The ancient city of Perge',
    description:
      'A photograph of the ruins of Perge (Perga), a major city of ancient Pamphylia in southern Asia Minor.',
    category: 'archaeological-photograph',
    period: 'Hellenistic and Roman-period city',
    modernLocation: 'Near Antalya, Turkey',
    ancientRegion: 'Perge, Pamphylia',
    institution: 'Wikimedia Commons',
    creator: 'Valeriy Ded',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Antique_city_Perge_-_panoramio_(1).jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/79/Antique_city_Perge_-_panoramio_%281%29.jpg',
    license: 'CC BY 3.0',
    attribution: 'Photograph \u00a9 Valeriy Ded, licensed CC BY 3.0. Source: Wikimedia Commons (originally Panoramio).',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Acts 13:13-14 and Acts 14:25 record Paul and his companions passing through Perga twice on their first ' +
      'missionary journey -- once on the way inland to Pisidian Antioch, and again on the return trip before ' +
      'sailing from nearby Attalia.',
    relatedScripture: ['Acts 13:13-14', 'Acts 14:25'],
    relatedLocationIds: ['perge'],
    uncertainties: 'Acts gives no detail about what Paul did in Perga itself on the outbound leg beyond noting ' +
      'that John Mark left the group there (Acts 13:13); nothing in this photograph can be tied to that event specifically.',
    imageAlt: 'Rows of standing stone columns along an ancient paved street, with mountains in the background.',
  },
  {
    id: 'hist-commons-thessaloniki-ancient-agora',
    title: 'The Ancient Agora of Thessaloniki',
    description:
      'A photograph of three standing columns at the Ancient Agora (Roman forum) of Thessaloniki, the public ' +
      'square and civic center of the Roman-period city.',
    category: 'archaeological-photograph',
    period: 'Roman period (excavated forum, built over earlier Hellenistic agora)',
    modernLocation: 'Thessaloniki, Central Macedonia, Greece',
    ancientRegion: 'Thessalonica, Macedonia',
    institution: 'Wikimedia Commons',
    creator: 'Ymblanter',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Thessaloniki_Agora_three_columns.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Thessaloniki_Agora_three_columns.jpg',
    license: 'CC BY-SA 4.0',
    attribution: 'Photograph \u00a9 Ymblanter, licensed CC BY-SA 4.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Acts 17:1-9 describes Paul and Silas preaching in Thessalonica, where a mob seized Jason and other ' +
      'believers and "dragged them before the city authorities," commonly understood as a hearing before the ' +
      'city\u2019s politarchs -- officials whose public business would have centered on the civic forum this agora represents.',
    relatedScripture: ['Acts 17:1-9', '1 Thessalonians 1:1'],
    relatedLocationIds: ['thessalonica'],
    uncertainties: 'The specific scene in Acts 17 is not tied by the text to this exact forum, and the excavated ' +
      'remains visible today are Roman-period construction rather than anything datable precisely to Paul\u2019s visit.',
    imageAlt: 'Three tall ancient stone columns standing among low excavated ruins in an open archaeological site.',
  },
  {
    id: 'hist-commons-cappadocia-fairy-chimneys',
    title: 'Fairy chimney rock formations, Cappadocia',
    description:
      'A photograph of the distinctive volcanic "fairy chimney" rock formations of Cappadocia in central Anatolia, ' +
      'the soft volcanic tuff landscape that early Christian communities later carved into dwellings, churches and ' +
      'underground cities.',
    category: 'photograph',
    period: 'Natural volcanic formations (eroded over millennia); region settled since antiquity',
    modernLocation: 'Göreme, Nevşehir Province, Turkey',
    ancientRegion: 'Cappadocia',
    institution: 'Wikimedia Commons',
    creator: 'Aytazeynep',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Goreme_fairy_chimneys-2.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/6/6a/Goreme_fairy_chimneys-2.jpg',
    license: 'CC BY-SA 4.0',
    attribution: 'Photograph \u00a9 Aytazeynep, licensed CC BY-SA 4.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      '1 Peter 1:1 addresses "the elect exiles of the dispersion in Pontus, Galatia, Cappadocia, Asia, and ' +
      'Bithynia," naming Cappadocia directly as home to some of the letter\u2019s first recipients. This landscape is ' +
      'the actual terrain of that region.',
    relatedScripture: ['1 Peter 1:1'],
    relatedLocationIds: ['cappadocia'],
    uncertainties: '1 Peter 1:1 names the region broadly without specifying any city or site within it; this ' +
      'photograph shows the general landscape rather than any location named in the text.',
    imageAlt: 'Tall cone-shaped sandy rock pillars rising from a valley floor under a clear sky.',
  },
  {
    id: 'hist-commons-goreme-open-air-museum',
    title: 'Rock-cut dwellings, Göreme Open Air Museum, Cappadocia',
    description:
      'A photograph of rock-cut dwellings carved into the soft volcanic tuff at what is now the G\u00f6reme Open Air ' +
      'Museum, where, per the photographer\u2019s own caption, the earliest monastic activity in Cappadocia is thought ' +
      'to have begun in the fourth century.',
    category: 'archaeological-photograph',
    period: 'Early Christian monastic settlement, from roughly the 4th century CE onward',
    modernLocation: 'G\u00f6reme, Nev\u015fehir Province, Turkey',
    ancientRegion: 'Cappadocia',
    institution: 'Wikimedia Commons',
    creator: 'Sonse',
    collectionUrl:
      'https://commons.wikimedia.org/wiki/File:Goreme_Open_Air_Museum,_G%C3%B6reme_A%C3%A7%C4%B1k_Hava_M%C3%BCzesi_(52398441882).jpg',
    originalAssetUrl:
      'https://upload.wikimedia.org/wikipedia/commons/3/3b/Goreme_Open_Air_Museum%2C_G%C3%B6reme_A%C3%A7%C4%B1k_Hava_M%C3%BCzesi_%2852398441882%29.jpg',
    license: 'CC BY 2.0',
    attribution: 'Photograph \u00a9 Sonse, licensed CC BY 2.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'While later than the apostolic-era Christians of 1 Peter 1:1, this rock-cut monastic complex is part of the ' +
      'continuous Christian presence in Cappadocia that followed the community Peter addressed, carved directly ' +
      'into the region\u2019s distinctive volcanic rock.',
    relatedScripture: ['1 Peter 1:1'],
    relatedLocationIds: ['cappadocia'],
    uncertainties: 'This monastic complex postdates the New Testament period by roughly three centuries; it ' +
      'illustrates the region\u2019s later Christian heritage rather than anything from the apostolic era itself.',
    imageAlt: 'Carved openings and chambers hollowed into pale volcanic rock cliffs, forming dwellings and chapels.',
  },
  {
    id: 'hist-commons-alexandria-troas-road',
    title: 'A road through the ruins of Alexandria Troas',
    description:
      'A photograph of a road running through the archaeological ruins of Alexandria Troas, a major Roman port ' +
      'city on the northwestern coast of Asia Minor, near the site of ancient Troy.',
    category: 'archaeological-photograph',
    period: 'Hellenistic foundation, major Roman-period port city',
    modernLocation: 'Dalyan, Çanakkale Province, Turkey',
    ancientRegion: 'Alexandria Troas',
    institution: 'Wikimedia Commons',
    creator: 'Raicem',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:A_Road_in_Alexandria_Troas.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/ef/A_Road_in_Alexandria_Troas.jpg',
    license: 'CC BY 4.0',
    attribution: 'Photograph \u00a9 Raicem, licensed CC BY 4.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-24',
    relevance:
      'Troas is mentioned repeatedly in Acts: Paul received the "Macedonian call" vision there (Acts 16:8-10), ' +
      'later raised Eutychus from a fall during an all-night sermon there (Acts 20:7-12), and passed through the ' +
      'city on other journeys (2 Corinthians 2:12, 2 Timothy 4:13). This photograph shows the ruins of the actual city.',
    relatedScripture: ['Acts 16:8-10', 'Acts 20:7-12', '2 Corinthians 2:12', '2 Timothy 4:13'],
    relatedLocationIds: ['troas'],
    uncertainties: 'No specific building in this photograph can be tied to any of the particular events named in ' +
      'Acts; the city\u2019s standing ruins are largely unexcavated Roman-period construction.',
    imageAlt: 'A dirt road running between scattered ancient ruins and scrubby vegetation.',
  },
  {
    id: 'hist-met-323111',
    title: 'Bronze spearhead from Lachish',
    description:
      'A cast bronze spearhead excavated at Tel Lachish (ancient Lachish, Tell ed-Duweir), one of the most ' +
      'important fortified cities of the kingdom of Judah, dating to the Middle Bronze Age -- many centuries ' +
      'before the city\u2019s best-known biblical episode, Sennacherib\u2019s siege.',
    category: 'artifact',
    period: 'ca. 1780\u20131580 BCE (Middle Bronze Age IIB\u2013C)',
    modernLocation: 'Tel Lachish, Israel (Tell ed-Duweir)',
    ancientRegion: 'Lachish, Judah (Shephelah)',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/323111',
    accessionId: '34.126.1',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/DP-37921-001.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Gift of Harris D. and H. Dunscombe Colt, 1934 (34.126.1)',
    licenseVerifiedOn: '2026-12-25',
    relevance:
      'Lachish was the second most important city in the kingdom of Judah after Jerusalem (2 Chronicles 11:9), the ' +
      'site of Sennacherib\u2019s famous siege (2 Kings 18\u201319, 2 Chronicles 32, Isaiah 36\u201337), and is named in ' +
      'the Lachish Letters found there. This spearhead predates that siege by nearly a thousand years but comes ' +
      'from the same tell, documenting its long occupation.',
    relatedScripture: ['2 Kings 18', '2 Kings 19', '2 Chronicles 32', 'Isaiah 36', 'Isaiah 37'],
    relatedLocationIds: ['lachish'],
    uncertainties: 'This object is roughly a millennium older than the Iron Age city Sennacherib besieged; it shows ' +
      'the site\u2019s long history rather than anything from the siege period itself.',
    imageAlt: 'A slender bronze spearhead with a long tapering blade and a hollow socket for a wooden shaft.',
  },
  {
    id: 'hist-met-323116',
    title: 'Scarab seal from Lachish',
    description:
      'A steatite scarab seal excavated at Tel Lachish, carved in the Egyptian-influenced style common across ' +
      'the Levant during the Second Intermediate Period, when Canaanite city-states like Lachish had close trade ' +
      'and cultural contact with Egypt.',
    category: 'artifact',
    period: 'ca. 1700\u20131560 BCE (Second Intermediate Period / Middle Bronze Age)',
    modernLocation: 'Tel Lachish, Israel (Tell ed-Duweir)',
    ancientRegion: 'Lachish, Judah (Shephelah)',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/323116',
    accessionId: '34.126.6',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/ss34_126_6.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Gift of Harris D. and H. Dunscombe Colt, 1934 (34.126.6)',
    licenseVerifiedOn: '2026-12-25',
    relevance:
      'A small, personal object from Lachish centuries before the city became the fortified Judahite stronghold of ' +
      '2 Kings 18\u201319 -- it shows the Egyptian cultural influence present in Canaan long before Israel\u2019s own ' +
      'history there, the same backdrop against which the Exodus narrative is set.',
    relatedLocationIds: ['lachish'],
    uncertainties: 'Predates the Israelite period at Lachish; included for the site\u2019s continuity rather than any ' +
      'direct biblical episode.',
    imageAlt: 'A small oval steatite seal carved with a scarab beetle on one face and incised symbols on the base.',
  },
  {
    id: 'hist-met-323120',
    title: 'Canaanite jug from Lachish',
    description:
      'A ceramic jug excavated at Tel Lachish, made by Canaanite potters during the Middle Bronze Age, before the ' +
      'Israelite conquest narrated in Joshua and the city\u2019s later role as a Judahite fortress.',
    category: 'pottery',
    period: 'ca. 1780\u20131580 BCE (Middle Bronze Age IIB\u2013C)',
    modernLocation: 'Tel Lachish, Israel (Tell ed-Duweir)',
    ancientRegion: 'Lachish, Judah (Shephelah)',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/323120',
    accessionId: '34.126.10',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/me34_126_10.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Gift of Harris D. and H. Dunscombe Colt, 1934 (34.126.10)',
    licenseVerifiedOn: '2026-12-25',
    relevance:
      'Joshua 10 names the king of Lachish among the five Amorite kings defeated at Gibeon and records the city\u2019s ' +
      'own capture (Joshua 10:31\u201332). This jug, made by the Canaanite city\u2019s own potters, is an everyday object ' +
      'from the civilization the book of Joshua describes Israel displacing.',
    relatedScripture: ['Joshua 10:31', 'Joshua 10:32'],
    relatedLocationIds: ['lachish'],
    imageAlt: 'A ceramic jug with a rounded body, narrow neck and single handle, in a buff-colored clay.',
  },
  {
    id: 'hist-met-323163',
    title: 'Israelite female figurine from Lachish',
    description:
      'A ceramic figurine of a nude female figure, a type commonly called a "pillar figurine," excavated at Tel ' +
      'Lachish and dated to the Iron Age II -- the same period as the Judahite kingdom Sennacherib besieged in ' +
      '701 BCE. Figurines of this kind are among the most common small finds at Judahite sites of this era.',
    category: 'artifact',
    period: 'ca. 8th\u20137th century BCE (Iron Age II)',
    modernLocation: 'Tel Lachish, Israel (Tell ed-Duweir)',
    ancientRegion: 'Lachish, Judah (Shephelah)',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/323163',
    accessionId: '34.126.53',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/DP-42289-001.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Gift of Harris D. and H. Dunscombe Colt, 1934 (34.126.53)',
    licenseVerifiedOn: '2026-12-25',
    relevance:
      'Dated to the very period of the Judahite kingdom described in 2 Kings 18\u201319, this figurine is exactly the ' +
      'kind of household object archaeologists have found widely across Judah from Sennacherib\u2019s time -- physical ' +
      'evidence of everyday religious practice that the biblical prophets repeatedly condemned (e.g. Jeremiah 7:18, ' +
      '44:17\u201319).',
    relatedScripture: ['2 Kings 18', '2 Kings 19', 'Jeremiah 7:18', 'Jeremiah 44:17'],
    relatedLocationIds: ['lachish'],
    uncertainties: 'The Met\u2019s own record does not identify which deity or cult this figurine type represents; ' +
      'scholars debate this broader question for Judahite pillar figurines generally.',
    imageAlt: 'A small handmade ceramic figurine of a standing nude female form with a pinched, bird-like face.',
  },
  {
    id: 'hist-met-325659',
    title: 'Dead Sea Scroll storage jar and lid from Qumran',
    description:
      'A tall ceramic jar with its lid, of the distinctive cylindrical type used to store scrolls in the caves at ' +
      'Qumran above the Dead Sea -- the same kind of vessel in which the Dead Sea Scrolls themselves, including ' +
      'the great Isaiah Scroll, were found protected for nearly two thousand years.',
    category: 'pottery',
    period: 'ca. 2nd century BCE',
    modernLocation: 'West Bank (Dead Sea shore)',
    ancientRegion: 'Qumran, Cave 1Q',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/325659',
    accessionId: '64.26a, b',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/DP-15732-019.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Gift of Hashemite Kingdom of Jordan, 1964 (64.26a, b)',
    licenseVerifiedOn: '2026-12-25',
    relevance:
      'This is the exact type of jar in which the Dead Sea Scrolls -- the oldest known manuscripts of the Hebrew ' +
      'Bible, discovered beginning in 1947 -- were stored in the Qumran caves. It is a direct physical link to how ' +
      'scripture copied in the Second Temple period survived to be rediscovered in the twentieth century.',
    relatedLocationIds: ['qumran'],
    uncertainties: 'This specific jar is not documented as having itself contained a now-identified scroll; it ' +
      'represents the storage type generally, from Cave 1Q where the first scrolls were found.',
    imageAlt: 'A tall cylindrical ceramic jar with a rounded shoulder, narrow neck, and a separate bowl-shaped lid.',
  },
  {
    id: 'hist-met-324036',
    title: 'Glazed bricks with a palmette motif from the Achaemenid palace at Susa',
    description:
      'Glazed ceramic bricks from the Achaemenid royal palace at Susa, decorated with a stylized palmette pattern, ' +
      'part of the brilliantly colored glazed-brick wall decoration for which the Persian capital was famous in ' +
      'antiquity.',
    category: 'artifact',
    period: 'ca. 6th\u20134th century BCE (Achaemenid)',
    modernLocation: 'Shush, Khuzestan Province, Iran',
    ancientRegion: 'Susa (Shushan), Persia',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/324036',
    accessionId: '48.98.20a\u2013c',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/DP-16934-005.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Rogers Fund, 1948 (48.98.20a\u2013c)',
    licenseVerifiedOn: '2026-12-25',
    relevance:
      'Susa -- "Shushan the palace" -- is the setting of the entire book of Esther (Esther 1:2) and of Nehemiah\u2019s ' +
      'service as cupbearer to the Achaemenid king (Nehemiah 1:1). These glazed bricks are from the very palace ' +
      'complex those books describe, built by the Achaemenid kings Esther and Nehemiah both served under.',
    relatedScripture: ['Esther 1:2', 'Nehemiah 1:1'],
    uncertainties: 'The Achaemenid palace at Susa was rebuilt and expanded by several kings across this date range; ' +
      'these particular bricks cannot be tied to one specific king\u2019s reign or building phase.',
    imageAlt: 'Three glazed ceramic bricks in cream, blue and gold tones, fitted together to show part of a stylized palmette (palm-leaf) design.',
  },
  {
    id: 'hist-met-679879',
    title: 'Jerusalem\u2019s Jaffa Gate, 1860s',
    description:
      'An early photograph of Jaffa Gate (Bab-el-Khalil, "Gate of the Friend," named for Abraham, "friend of God") ' +
      'in Jerusalem\u2019s Old City walls, the main western entrance to the city and the start of the road toward ' +
      'both Jaffa and Hebron.',
    category: 'photograph',
    period: '1860s (photograph); gate built 1538 under Suleiman the Magnificent',
    modernLocation: 'Old City, Jerusalem',
    ancientRegion: 'Jerusalem',
    institution: 'The Metropolitan Museum of Art',
    creator: 'Louis de Clercq',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/679879',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/ph/original/DP345511.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art',
    licenseVerifiedOn: '2026-12-25',
    relevance:
      'One of the earliest photographs of Jerusalem\u2019s walls and gates, taken only a few decades after the ' +
      'invention of photography itself -- a direct visual record of the city\u2019s Ottoman-era fortifications, ' +
      'largely unchanged in outline since the biblical city they still enclose.',
    relatedLocationIds: ['jerusalem'],
    uncertainties: 'The present gate dates to the 16th-century Ottoman rebuilding of the walls, not to any ' +
      'structure standing in the biblical period.',
    imageAlt: 'A stone city gate with a crenellated tower, photographed in sepia tones, with figures standing near the entrance.',
  },
  {
    id: 'hist-met-260960',
    title: 'The spring of Jericho, 1857',
    description:
      'An early photograph by the pioneering Holy Land photographer Francis Frith of the spring traditionally ' +
      'identified as "Elisha\u2019s Fountain" (2 Kings 2:19\u201322) near the site of ancient Jericho, one of the oldest ' +
      'continuously inhabited settlements on earth.',
    category: 'photograph',
    period: '1857',
    modernLocation: 'Jericho, West Bank',
    ancientRegion: 'Jericho',
    institution: 'The Metropolitan Museum of Art',
    creator: 'Francis Frith',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/260960',
    accessionId: '1973.597.5',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/ph/original/DP116363.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, The Elisha Whittelsey Collection, The Elisha Whittelsey Fund, 1973 (1973.597.5)',
    licenseVerifiedOn: '2026-12-25',
    relevance:
      'In 2 Kings 2:19\u201322, Elisha heals a bad spring at Jericho so the land becomes fruitful; this spring has been ' +
      'traditionally identified with that miracle since antiquity and still flows today. Francis Frith was one of ' +
      'the first photographers to work in the Holy Land, making this an early and direct visual record of the site.',
    relatedScripture: ['2 Kings 2:19', '2 Kings 2:20', '2 Kings 2:21', '2 Kings 2:22'],
    relatedLocationIds: ['jericho'],
    uncertainties: 'The identification of this specific spring with Elisha\u2019s miracle is a longstanding local and ' +
      'pilgrim tradition, not an archaeologically provable fact.',
    imageAlt: 'A sepia-toned 19th-century photograph of a pool of water fed by a spring, surrounded by rocky, arid terrain.',
  },
  {
    id: 'hist-met-547922',
    title: 'Gold aureus of Vespasian, 70 CE',
    description:
      'A gold Roman aureus coin of the emperor Vespasian, minted in the same year his son Titus led Roman forces ' +
      'in the siege and destruction of Jerusalem\u2019s Second Temple, the climax of the First Jewish\u2013Roman War ' +
      'Vespasian himself had commanded before becoming emperor.',
    category: 'coin',
    period: 'ca. 70 CE',
    ancientRegion: 'Roman Empire (minted at Lugdunum, Gaul)',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/547922',
    accessionId: '10.130.1526a',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/eg/original/vs24.2.29-crop.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Gift of Helen Miller Gould, 1910 (10.130.1526a)',
    licenseVerifiedOn: '2026-12-25',
    relevance:
      'Vespasian commanded Rome\u2019s campaign against the Jewish revolt beginning in 66 CE before being proclaimed ' +
      'emperor in 69 CE; his son Titus completed the siege and destroyed the Second Temple in 70 CE, the very year ' +
      'this coin was struck (Matthew 24:1\u20132, Luke 21:5\u20136 record Jesus foretelling that destruction).',
    relatedScripture: ['Matthew 24:1', 'Matthew 24:2', 'Luke 21:5', 'Luke 21:6'],
    uncertainties: 'The Met\u2019s record does not describe this coin\u2019s reverse design; it is not confirmed to be one ' +
      'of the specific "Judaea Capta" commemorative types Vespasian and Titus issued, only a coin of Vespasian\u2019s ' +
      'reign struck in 70 CE.',
    imageAlt: 'A small gold Roman coin showing the profile portrait of a bearded emperor, with Latin lettering around the rim.',
  },
  {
    id: 'hist-commons-siloam-inscription-replica',
    title: 'The Siloam Inscription (replica)',
    description:
      'A photograph of a replica of the Siloam Inscription, the Hebrew text carved into the wall of Hezekiah\u2019s ' +
      'Tunnel by the workmen who cut it, describing the moment two teams digging from opposite ends broke through ' +
      'to meet each other. The original is held by the Istanbul Archaeology Museums.',
    category: 'inscription',
    period: 'ca. 701 BCE (reign of Hezekiah)',
    modernLocation: 'Silwan, East Jerusalem (tunnel); original inscription in Istanbul, Turkey',
    ancientRegion: 'Jerusalem',
    institution: 'Wikimedia Commons',
    creator: 'Wikikati',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Siloam_Inscription_2.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/af/Siloam_Inscription_2.jpg',
    license: 'Public Domain',
    attribution: 'Photograph by Wikikati, released to the public domain. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-25',
    relevance:
      '2 Kings 20:20 and 2 Chronicles 32:30 record Hezekiah cutting a tunnel to bring water from the Gihon Spring ' +
      'into Jerusalem in preparation for Sennacherib\u2019s siege (701 BCE). This inscription, carved by the tunnel\u2019s ' +
      'own workmen, is a rare case of a biblical king\u2019s engineering project confirmed in the builders\u2019 own words; ' +
      'the tunnel itself can still be walked today.',
    relatedScripture: ['2 Kings 20:20', '2 Chronicles 32:30'],
    relatedLocationIds: ['jerusalem'],
    uncertainties: 'This photograph shows a replica, not the original inscription, which was removed in 1880 and is ' +
      'now in the Istanbul Archaeology Museums, not in Jerusalem.',
    imageAlt: 'A cast or replica of an ancient Hebrew inscription, carved in paleo-Hebrew script across a rectangular stone panel.',
  },
  {
    id: 'hist-met-324434',
    title: 'Assyrian relief: battle scene storming a citadel',
    description:
      'A carved gypsum alabaster wall panel from the Southwest Palace at Nineveh, from the reign of Sennacherib, showing ' +
      'Assyrian soldiers storming a fortified citadel with a siege engine -- part of the same body of Nineveh palace ' +
      'reliefs, from the same reign, as the Museum\u2019s other Sennacherib-era siege panels.',
    category: 'artifact',
    period: 'ca. 704\u2013681 BCE (Neo-Assyrian, reign of Sennacherib)',
    modernLocation: 'Mosul Governorate, Iraq (findspot: Nineveh)',
    ancientRegion: 'Assyria (Nineveh)',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/324434',
    accessionId: '55.121.4a, b',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/DP-13006-003.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Purchase, Joseph Pulitzer Bequest, 1955 (55.121.4a, b)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'Carved for Sennacherib\u2019s own palace during the same reign in which he invaded Judah and besieged Jerusalem ' +
      '(2 Kings 18\u201319, Isaiah 36\u201337), this relief shows the Assyrian siege tactics of that era first-hand, ' +
      'even though neither the Museum\u2019s record nor the surviving fragment identifies which city is depicted.',
    relatedScripture: ['2 Kings 18', '2 Kings 19', 'Isaiah 36', 'Isaiah 37'],
    relatedLocationIds: ['nineveh'],
    uncertainties: 'The specific city under siege is not identified by the surviving fragment or the Museum\u2019s own record; ' +
      'it is not confirmed to depict Lachish or Jerusalem specifically.',
    imageAlt: 'Carved stone relief fragment showing armored Assyrian soldiers storming a fortified citadel with a siege engine.',
  },
  {
    id: 'hist-met-323112',
    title: 'Bronze pin from Lachish',
    description:
      'A bronze dress or hair pin excavated at Tell ed-Duweir, the site identified as biblical Lachish, from the Hyksos-era ' +
      'Middle Bronze Age -- centuries before the city\u2019s best-known biblical appearances.',
    category: 'artifact',
    period: 'ca. 1780\u20131580 BCE (Middle Bronze Age / Hyksos period)',
    modernLocation: 'Tel Lachish, Israel (Tell ed-Duweir)',
    ancientRegion: 'Canaan (Lachish)',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/323112',
    accessionId: '34.126.2',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/DP-37922-001.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Gift of Harris D. and H. Dunscombe Colt, 1934 (34.126.2)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'Lachish is named repeatedly in Scripture -- Joshua 10:31\u201332, 2 Kings 18:14, 2 Chronicles 32:9, Micah 1:13 and ' +
      'Jeremiah 34:7 -- but this everyday personal object predates every one of those events by many centuries, showing ' +
      'how long the site itself was already inhabited before the biblical narratives set there take place.',
    relatedScripture: ['Joshua 10:31-32', '2 Kings 18:14'],
    relatedLocationIds: ['lachish'],
    uncertainties: 'This object has no connection to any biblical event at Lachish; it only establishes the site\u2019s much ' +
      'earlier occupation.',
    imageAlt: 'Small slender bronze pin with a rounded head, corroded green-brown with age.',
  },
  {
    id: 'hist-met-323117',
    title: 'Scarab stamp seal from Lachish',
    description:
      'A white steatite scarab-shaped stamp seal excavated at Tell ed-Duweir (Lachish), in the Egyptian-influenced style ' +
      'common across Canaan during the Hyksos period, when Egyptian and Canaanite culture were closely intertwined.',
    category: 'artifact',
    period: 'ca. 1700\u20131560 BCE (Middle Bronze Age / Hyksos period)',
    modernLocation: 'Tel Lachish, Israel (Tell ed-Duweir)',
    ancientRegion: 'Canaan (Lachish)',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/323117',
    accessionId: '34.126.7',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/ss34_126_7.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Gift of Harris D. and H. Dunscombe Colt, 1934 (34.126.7)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'A small personal seal, used to mark ownership or authenticate documents, from the same site Scripture later names ' +
      'as Lachish (Joshua 10, 2 Kings 18\u201319) -- material evidence of the administrative and trade culture of Canaan ' +
      'long before the Israelite period.',
    relatedLocationIds: ['lachish'],
    uncertainties: 'This seal predates the Israelite period at Lachish by many centuries and has no connection to any ' +
      'biblical figure or event.',
    imageAlt: 'Small oval scarab-shaped seal carved from pale stone, with an engraved design on its flat underside.',
  },
  {
    id: 'hist-met-323121',
    title: 'Canaanite jug from Lachish',
    description:
      'A ceramic jug excavated at Tell ed-Duweir (Lachish), typical of Canaanite pottery of the Middle Bronze Age, from ' +
      'the Harris D. and H. Dunscombe Colt excavations at the site.',
    category: 'pottery',
    period: 'ca. 1780\u20131580 BCE (Middle Bronze Age II)',
    modernLocation: 'Tel Lachish, Israel (Tell ed-Duweir)',
    ancientRegion: 'Canaan (Lachish)',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/323121',
    accessionId: '34.126.11',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/me34_126_11.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Gift of Harris D. and H. Dunscombe Colt, 1934 (34.126.11)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'An ordinary household vessel from Lachish, the fortified Canaanite and later Judahite city named in Joshua 10 and ' +
      'besieged by Sennacherib (2 Kings 18:14) -- grounding those narratives in the real, long-inhabited site archaeology ' +
      'has excavated.',
    relatedScripture: ['Joshua 10:31-32'],
    relatedLocationIds: ['lachish'],
    uncertainties: 'This vessel is centuries earlier than the Israelite-period city described in Joshua and Kings; it ' +
      'documents the site\u2019s Canaanite-era occupation, not those later events.',
    imageAlt: 'Small ceramic jug with a rounded body and narrow neck, excavated and weathered with age.',
  },
  {
    id: 'hist-met-323122',
    title: 'Canaanite painted bowl from Lachish',
    description:
      'A ceramic bowl with painted decoration excavated at Tell ed-Duweir (Lachish), from the Harris D. and H. Dunscombe ' +
      'Colt excavations, typical of Middle Bronze Age Canaanite pottery.',
    category: 'pottery',
    period: 'ca. 1780\u20131580 BCE (Middle Bronze Age II)',
    modernLocation: 'Tel Lachish, Israel (Tell ed-Duweir)',
    ancientRegion: 'Canaan (Lachish)',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/323122',
    accessionId: '34.126.12',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/me34_126_12.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Gift of Harris D. and H. Dunscombe Colt, 1934 (34.126.12)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'Everyday painted tableware from the same tell Scripture names as Lachish (2 Chronicles 32:9, Micah 1:13) -- a ' +
      'tangible sense of daily life at the site many centuries before its best-known biblical siege.',
    relatedScripture: ['Micah 1:13'],
    relatedLocationIds: ['lachish'],
    uncertainties: 'This bowl predates the biblical-era city at Lachish by many centuries and is not connected to any ' +
      'specific biblical event.',
    imageAlt: 'Shallow ceramic bowl with reddish painted decoration, excavated and weathered with age.',
  },
  {
    id: 'hist-met-325352',
    title: 'Carved ivory head, Nimrud',
    description:
      'A small carved ivory head of a male or female figure from Nimrud (ancient Kalhu), part of the large corpus of ' +
      'decorative ivories -- many originally from Phoenicia and the Levant -- that furnished the Assyrian royal palaces.',
    category: 'artifact',
    period: 'ca. 9th\u20138th century BCE (Neo-Assyrian)',
    modernLocation: 'Nineveh Governorate, Iraq (findspot: Nimrud)',
    ancientRegion: 'Assyria (Kalhu/Nimrud)',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/325352',
    accessionId: '61.197.9',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/DP110681.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Rogers Fund, 1961 (61.197.9)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'Fine decorative ivories like this, many carved in Phoenician or Syrian workshops and brought to Assyria as ' +
      'tribute or plunder, illustrate the wealth and reach of the empire a century before it conquered the northern ' +
      'kingdom of Israel (2 Kings 17).',
    relatedScripture: ['2 Kings 17'],
    relatedLocationIds: ['nineveh'],
    uncertainties: 'The exact workshop and original owner are not recorded by the Museum; this object has no direct ' +
      'connection to Israel.',
    imageAlt: 'Small carved ivory fragment showing a finely detailed human head.',
  },
  {
    id: 'hist-met-326388',
    title: 'Clay bulla from Pasargadae',
    description:
      'A lump of unbaked clay used to seal a document or container, excavated at Pasargadae in Iran -- the city Cyrus ' +
      'the Great founded as the first capital of the Persian Empire and where he was buried.',
    category: 'artifact',
    period: '5th\u2013early 2nd century BCE (Achaemenid or Seleucid)',
    modernLocation: 'Fars Province, Iran (findspot: Pasargadae)',
    ancientRegion: 'Persia (Pasargadae)',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/326388',
    accessionId: '1978.93.14',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/an/original/DP-40306-001.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Purchase, H. Dunscombe Colt Gift, 1978 (1978.93.14)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'Pasargadae was Cyrus the Great\u2019s own capital, and the Persian policy associated with his reign -- freeing exiled ' +
      'peoples to return home and rebuild their temples -- is credited in 2 Chronicles 36:22\u201323, Ezra 1:1\u20134 and ' +
      'Isaiah 45:1 with ending the Babylonian exile of Judah; this everyday administrative object comes from that same ' +
      'capital, under the empire Cyrus founded.',
    relatedScripture: ['Ezra 1:1-4', '2 Chronicles 36:22-23'],
    uncertainties: 'The Museum\u2019s own dating range (5th century\u2013early 2nd century BCE) falls after Cyrus\u2019s own reign ' +
      '(559\u2013530 BCE), so this specific object was made by a later Achaemenid or Seleucid administration at ' +
      'Pasargadae, not by Cyrus\u2019s own government.',
    imageAlt: 'Small irregular lump of pale unbaked clay bearing a faint seal impression.',
  },
  {
    id: 'hist-met-256728',
    title: 'Roman glass beaker, Syro-Palestinian',
    description:
      'A mold-blown glass beaker signed by the glassmaker Neikais, made in the Syro-Palestinian region of the eastern ' +
      'Roman Empire in the mid-1st century CE -- the same era and region as the Gospels and the earliest years of the ' +
      'church.',
    category: 'artifact',
    period: 'mid\u20131st century CE (Early Imperial)',
    ancientRegion: 'Roman Syria-Palestina',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/256728',
    accessionId: 'X.21.186',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/gr/original/DP155057.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Museum Accession (X.21.186)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'A finely made, everyday luxury object from the same region and decade as Jesus\u2019s ministry and the earliest ' +
      'church -- useful background for the material culture of 1st-century Roman Judea and Galilee, even though it has ' +
      'no connection to any specific biblical figure or event.',
    uncertainties: 'No specific findspot is recorded by the Museum; the glassmaker Neikais is known only from his ' +
      'signature on surviving vessels, not from any other historical record.',
    imageAlt: 'Pale greenish mold-blown glass beaker with a ribbed surface pattern.',
  },
  {
    id: 'hist-met-256777',
    title: 'Limestone ossuary with lid',
    description:
      'A carved and painted limestone ossuary (bone box) with its lid, of the type used across Roman-era Judea to ' +
      're-inter a body\u2019s bones about a year after an initial burial -- the same regional burial custom the Gospels\u2019 ' +
      'own burial and tomb narratives take place within.',
    category: 'artifact',
    period: 'ca. 1st century BCE\u20131st century CE (Late Hellenistic or Early Imperial)',
    ancientRegion: 'Roman Judea',
    institution: 'The Metropolitan Museum of Art',
    collectionUrl: 'https://www.metmuseum.org/art/collection/search/256777',
    accessionId: 'X.248.11a, b',
    originalAssetUrl: 'https://images.metmuseum.org/CRDImages/gr/original/DP-15733-005.jpg',
    license: 'CC0',
    attribution: 'The Metropolitan Museum of Art, Museum Accession (X.248.11a, b)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'Ossuaries of exactly this kind were in common use in and around Jerusalem in the generation of Jesus\u2019s ministry, ' +
      'the same burial culture behind the Gospel tomb narratives (e.g. John 11:38, John 19:40\u201342) -- though the ' +
      'Museum does not record this specific box\u2019s findspot or any occupant\u2019s identity.',
    uncertainties: 'No findspot is recorded by the Museum, so this box is not confirmed to be from Judea itself rather ' +
      'than elsewhere in the Roman world, and it has no known connection to any biblical person.',
    imageAlt: 'Rectangular carved limestone box with a gabled lid, decorated with incised geometric rosette patterns.',
  },
  {
    id: 'hist-loc-2019705447',
    title: "Jerusalem's Western (Wailing) Wall, ca. 1950\u20131977",
    description:
      'A color photograph of worshippers at the Western Wall in Jerusalem\u2019s Old City, taken by the Matson Photo ' +
      'Service -- a retaining wall of the Second Temple\u2019s own temple mount platform, built up under Herod the Great.',
    category: 'photograph',
    period: 'ca. 1950\u20131977',
    modernLocation: 'Jerusalem, Israel/Palestinian territories (Old City)',
    ancientRegion: 'Judea',
    institution: 'Library of Congress (G. Eric and Edith Matson Photograph Collection)',
    collectionUrl: 'https://www.loc.gov/item/2019705447/',
    accessionId: 'LC-DIG-matpc-22786',
    originalAssetUrl: 'https://tile.loc.gov/storage-services/service/pnp/matpc/22700/22786v.jpg',
    license: 'No Known Restrictions',
    attribution: 'Library of Congress, Prints & Photographs Division, G. Eric and Edith Matson Photograph Collection (LC-DIG-matpc-22786)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'The Western Wall is part of the retaining structure Herod the Great built up around the Second Temple platform ' +
      'Jesus himself would have known -- the temple whose destruction he foretold in Mark 13:1\u20132 and Matthew 24:1\u20132.',
    relatedScripture: ['Mark 13:1-2', 'Matthew 24:1-2'],
    relatedLocationIds: ['jerusalem'],
    uncertainties: 'The wall itself is Herodian-era retaining masonry, not the temple building destroyed in 70 CE, which ' +
      'did not survive.',
    imageAlt: 'Black-and-white and sepia-toned photograph of people standing and praying at the foot of a massive ancient stone wall.',
  },
  {
    id: 'hist-loc-2019692441',
    title: 'Mount of Olives from the city wall, ca. 1900\u20131920',
    description:
      'A photograph of the Mount of Olives seen from Jerusalem\u2019s city wall, taken by the American Colony Photo ' +
      'Department -- the ridge east of the Old City that the Gospels place at the center of several events in Jesus\u2019s ' +
      'final days.',
    category: 'photograph',
    period: 'ca. 1900\u20131920',
    modernLocation: 'Jerusalem, Israel/Palestinian territories',
    ancientRegion: 'Judea',
    institution: 'Library of Congress (G. Eric and Edith Matson Photograph Collection)',
    collectionUrl: 'https://www.loc.gov/item/2019692441/',
    accessionId: 'LC-DIG-matpc-00944',
    originalAssetUrl: 'https://tile.loc.gov/storage-services/service/pnp/matpc/00900/00944v.jpg',
    license: 'No Known Restrictions',
    attribution: 'Library of Congress, Prints & Photographs Division, G. Eric and Edith Matson Photograph Collection (LC-DIG-matpc-00944)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'The Gospels place Jesus\u2019s triumphal entry (Luke 19:29), his Olivet Discourse (Matthew 24:3) and his ascension ' +
      '(Acts 1:9\u201312) on or near this ridge; this early photograph shows it much closer to its undeveloped historic ' +
      'state than the built-up slope that exists there today.',
    relatedScripture: ['Luke 19:29', 'Matthew 24:3', 'Acts 1:9-12'],
    relatedLocationIds: ['jerusalem'],
    uncertainties: 'No specific site on the mount tied to any single Gospel event is identified in this photograph.',
    imageAlt: 'Black-and-white photograph of a terraced hillside with olive trees, seen across a valley from a city wall, early 20th century.',
  },
  {
    id: 'hist-loc-2019705531',
    title: 'Hebron, ca. 1950\u20131977',
    description:
      'A color photograph of the town of Hebron, taken by the Matson Photo Service and captioned by the collection with ' +
      'a reference to 2 Samuel 2:3\u20134, where David is first anointed king over Judah at Hebron.',
    category: 'photograph',
    period: 'ca. 1950\u20131977',
    modernLocation: 'Hebron, West Bank',
    ancientRegion: 'Judea',
    institution: 'Library of Congress (G. Eric and Edith Matson Photograph Collection)',
    collectionUrl: 'https://www.loc.gov/item/2019705531/',
    accessionId: 'LC-DIG-matpc-22871',
    originalAssetUrl: 'https://tile.loc.gov/storage-services/service/pnp/matpc/22800/22871v.jpg',
    license: 'No Known Restrictions',
    attribution: 'Library of Congress, Prints & Photographs Division, G. Eric and Edith Matson Photograph Collection (LC-DIG-matpc-22871)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'Hebron is one of the oldest continuously inhabited cities named in Scripture, the burial place of Abraham and ' +
      'Sarah (Genesis 23) and the city where David was first anointed king (2 Samuel 2:3\u20134) before later ruling from ' +
      'Jerusalem.',
    relatedScripture: ['2 Samuel 2:3-4', 'Genesis 23'],
    uncertainties: 'The modern town has been continuously rebuilt for millennia; the photograph shows mid-20th-century ' +
      'Hebron, not any specific ancient structure.',
    imageAlt: 'Color photograph of a hillside town of stone buildings, mid-20th century.',
  },
  {
    id: 'hist-loc-2019705533',
    title: 'Hebron, entrance to the Machpelah Mosque/Sanctuary, ca. 1950\u20131977',
    description:
      'A color photograph of the entrance to the Ibrahimi Mosque/Sanctuary of Abraham, built over the traditional site ' +
      'of the Cave of Machpelah, taken by the Matson Photo Service.',
    category: 'architecture',
    period: 'ca. 1950\u20131977 (photograph); structure substantially Herodian-era and later',
    modernLocation: 'Hebron, West Bank',
    ancientRegion: 'Judea',
    institution: 'Library of Congress (G. Eric and Edith Matson Photograph Collection)',
    collectionUrl: 'https://www.loc.gov/item/2019705533/',
    accessionId: 'LC-DIG-matpc-22873',
    originalAssetUrl: 'https://tile.loc.gov/storage-services/service/pnp/matpc/22800/22873v.jpg',
    license: 'No Known Restrictions',
    attribution: 'Library of Congress, Prints & Photographs Division, G. Eric and Edith Matson Photograph Collection (LC-DIG-matpc-22873)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'Genesis 23 describes Abraham purchasing the cave of Machpelah from Ephron the Hittite as a burial place for ' +
      'Sarah; this site has been venerated as that cave since antiquity, and the massive enclosure wall around it dates ' +
      'to the Herodian period, the same building era as the Jerusalem temple platform.',
    relatedScripture: ['Genesis 23'],
    uncertainties: 'The identification of this specific cave with the one Genesis 23 describes rests on a long, ' +
      'continuous tradition rather than independent archaeological proof, since the cave itself has not been fully ' +
      'excavated.',
    imageAlt: 'Color photograph of a large arched stone gateway entrance to a walled religious sanctuary.',
  },
  {
    id: 'hist-loc-2019701811',
    title: "Jacob's Well, ca. 1898\u20131914",
    description:
      'A photograph of the site traditionally identified as Jacob\u2019s Well, near Nablus (biblical Shechem), taken by ' +
      'the American Colony Photo Department.',
    category: 'photograph',
    period: 'ca. 1898\u20131914',
    modernLocation: 'Nablus area, West Bank',
    ancientRegion: 'Samaria',
    institution: 'Library of Congress (G. Eric and Edith Matson Photograph Collection)',
    collectionUrl: 'https://www.loc.gov/item/2019701811/',
    accessionId: 'LC-DIG-matpc-11382',
    originalAssetUrl: 'https://tile.loc.gov/storage-services/service/pnp/matpc/11300/11382v.jpg',
    license: 'No Known Restrictions',
    attribution: 'Library of Congress, Prints & Photographs Division, G. Eric and Edith Matson Photograph Collection (LC-DIG-matpc-11382)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'John 4:5\u20136 sets Jesus\u2019s conversation with the Samaritan woman at "Jacob\u2019s well," near a parcel of ground ' +
      'Jacob gave to Joseph; this well has been shown to pilgrims under that name since at least the early centuries of ' +
      'the church.',
    relatedScripture: ['John 4:5-6'],
    uncertainties: 'The well\u2019s identification with the one named in John 4 rests on a continuous but not independently ' +
      'provable tradition going back to at least the 4th century CE.',
    imageAlt: 'Black-and-white photograph of a stone well structure, early 20th century.',
  },
  {
    id: 'hist-loc-2019694298',
    title: 'Roman aqueduct at Caesarea, 1938',
    description:
      'A photograph of the ruined Roman aqueduct that once carried water to Caesarea Maritima, taken by the American ' +
      'Colony Photo Department/Matson Photo Service in June 1938.',
    category: 'archaeological-photograph',
    period: '1938-06',
    modernLocation: 'Caesarea National Park, Israel',
    ancientRegion: 'Roman Judea',
    institution: 'Library of Congress (G. Eric and Edith Matson Photograph Collection)',
    collectionUrl: 'https://www.loc.gov/item/2019694298/',
    accessionId: 'LC-DIG-matpc-04007',
    originalAssetUrl: 'https://tile.loc.gov/storage-services/service/pnp/matpc/04000/04007v.jpg',
    license: 'No Known Restrictions',
    attribution: 'Library of Congress, Prints & Photographs Division, G. Eric and Edith Matson Photograph Collection (LC-DIG-matpc-04007)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'Caesarea Maritima, built by Herod the Great as a Roman port city, is where Peter preached to the centurion ' +
      'Cornelius (Acts 10) and where Paul was imprisoned and tried before Felix, Festus and Agrippa (Acts 23\u201326); ' +
      'this aqueduct is part of the Roman-era infrastructure that supplied that same city.',
    relatedScripture: ['Acts 10:1', 'Acts 23:33'],
    uncertainties: 'The aqueduct was extended in more than one building phase; this photograph does not distinguish ' +
      'which section dates to Herod\u2019s original construction versus later Roman expansion.',
    imageAlt: 'Black-and-white photograph of a row of ruined stone arches running along a sandy coastline, 1938.',
  },
  {
    id: 'hist-loc-2019692557',
    title: 'Distant view of Samaria (Sebastiyeh), ca. 1900\u20131920',
    description:
      'A photograph of the hill town of Sebastiyeh, built over the site of ancient Samaria, taken by the American ' +
      'Colony Photo Department.',
    category: 'photograph',
    period: 'ca. 1900\u20131920',
    modernLocation: 'Sebastia, West Bank',
    ancientRegion: 'Samaria',
    institution: 'Library of Congress (G. Eric and Edith Matson Photograph Collection)',
    collectionUrl: 'https://www.loc.gov/item/2019692557/',
    accessionId: 'LC-DIG-matpc-01061',
    originalAssetUrl: 'https://tile.loc.gov/storage-services/service/pnp/matpc/01000/01061v.jpg',
    license: 'No Known Restrictions',
    attribution: 'Library of Congress, Prints & Photographs Division, G. Eric and Edith Matson Photograph Collection (LC-DIG-matpc-01061)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'Samaria was founded as the northern kingdom\u2019s capital by King Omri (1 Kings 16:24) and later fell to Assyria ' +
      '(2 Kings 17:5\u20136); this hilltop site is the same place, later rebuilt by Herod the Great as Sebaste, that ' +
      'Scripture names through both the Omride and the New Testament eras.',
    relatedScripture: ['1 Kings 16:24', '2 Kings 17:5-6'],
    uncertainties: 'The photograph shows the general hill and modern village, not any specific excavated structure from ' +
      'the Israelite, Herodian or any other period.',
    imageAlt: 'Black-and-white photograph of a village on a rounded hilltop seen from a distance, early 20th century.',
  },
  {
    id: 'hist-loc-2019705406',
    title: 'Pool of Siloam, ca. 1950\u20131977',
    description:
      'A color photograph of the Pool of Siloam in Jerusalem, captioned by the collection with a reference to John 9:7, ' +
      'taken by the Matson Photo Service.',
    category: 'archaeological-photograph',
    period: 'ca. 1950\u20131977',
    modernLocation: 'Silwan, East Jerusalem',
    ancientRegion: 'Judea',
    institution: 'Library of Congress (G. Eric and Edith Matson Photograph Collection)',
    collectionUrl: 'https://www.loc.gov/item/2019705406/',
    accessionId: 'LC-DIG-matpc-22745',
    originalAssetUrl: 'https://tile.loc.gov/storage-services/service/pnp/matpc/22700/22745v.jpg',
    license: 'No Known Restrictions',
    attribution: 'Library of Congress, Prints & Photographs Division, G. Eric and Edith Matson Photograph Collection (LC-DIG-matpc-22745)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'John 9:7 records Jesus sending a man born blind to wash in the Pool of Siloam, fed by Hezekiah\u2019s tunnel from ' +
      'the Gihon Spring; a Second Temple-period pool matching this description was excavated nearby in 2004, after this ' +
      'photograph was taken.',
    relatedScripture: ['John 9:7'],
    relatedLocationIds: ['jerusalem'],
    uncertainties: 'This photograph shows the traditional, Byzantine-era pool site; the Second Temple-period pool most ' +
      'scholars now associate with John 9:7 is a separate, more recently excavated location nearby.',
    imageAlt: 'Color photograph of a rectangular stone-lined pool of water in a walled enclosure.',
  },
  {
    id: 'hist-loc-2019705557',
    title: 'Qumran caves where the Dead Sea Scrolls were found, ca. 1947\u20131961',
    description:
      'A color photograph of the Qumran cliffs and caves above the Dead Sea, captioned by the collection as the caves ' +
      'where the Dead Sea Scrolls were found, taken by the Matson Photo Service in the years immediately following the ' +
      'scrolls\u2019 1947 discovery.',
    category: 'archaeological-photograph',
    period: 'ca. 1947\u20131961',
    modernLocation: 'Qumran, West Bank',
    ancientRegion: 'Judean Desert',
    institution: 'Library of Congress (G. Eric and Edith Matson Photograph Collection)',
    collectionUrl: 'https://www.loc.gov/item/2019705557/',
    accessionId: 'LC-DIG-matpc-22897',
    originalAssetUrl: 'https://tile.loc.gov/storage-services/service/pnp/matpc/22800/22897v.jpg',
    license: 'No Known Restrictions',
    attribution: 'Library of Congress, Prints & Photographs Division, G. Eric and Edith Matson Photograph Collection (LC-DIG-matpc-22897)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'The Dead Sea Scrolls found in these caves, beginning in 1947, include the oldest known copies of most Hebrew ' +
      'Bible books, centuries older than any manuscript previously available -- a landmark confirmation of how ' +
      'faithfully the biblical text had been copied across a thousand years, photographed within about a decade of the ' +
      'discovery itself.',
    relatedLocationIds: ['qumran'],
    uncertainties: 'The photograph shows the caves\u2019 cliffside setting, not the scrolls themselves, and not every cave ' +
      'in view necessarily yielded manuscripts.',
    imageAlt: 'Color photograph of pale desert cliffs with dark cave openings above the Dead Sea.',
  },
  {
    id: 'hist-loc-2019705486',
    title: 'Bethany, Tomb of Lazarus, ca. 1950\u20131977',
    description:
      'A color photograph of the site traditionally venerated as the Tomb of Lazarus in Bethany, captioned by the ' +
      'collection with a reference to John 11:38, taken by the Matson Photo Service.',
    category: 'archaeological-photograph',
    period: 'ca. 1950\u20131977',
    modernLocation: 'Al-Eizariya, West Bank',
    ancientRegion: 'Judea',
    institution: 'Library of Congress (G. Eric and Edith Matson Photograph Collection)',
    collectionUrl: 'https://www.loc.gov/item/2019705486/',
    accessionId: 'LC-DIG-matpc-22825',
    originalAssetUrl: 'https://tile.loc.gov/storage-services/service/pnp/matpc/22800/22825v.jpg',
    license: 'No Known Restrictions',
    attribution: 'Library of Congress, Prints & Photographs Division, G. Eric and Edith Matson Photograph Collection (LC-DIG-matpc-22825)',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'John 11 records Jesus raising Lazarus from the dead at Bethany, "a cave, and a stone lay upon it" (John 11:38); ' +
      'this site has been shown to pilgrims as that tomb since at least the 4th century CE, and the modern Arabic name ' +
      'of the village, al-Eizariya, itself preserves "Lazarus."',
    relatedScripture: ['John 11:38'],
    uncertainties: 'The identification of this specific tomb with the one John 11 describes rests on a long church ' +
      'tradition, not independent archaeological proof.',
    imageAlt: 'Color photograph of a stone building entrance with steps leading down toward a rock-cut tomb.',
  },
  {
    id: 'hist-commons-cyrus-cylinder',
    title: 'The Cyrus Cylinder',
    description:
      'A clay cylinder inscribed in Babylonian cuneiform in 539 BCE by order of the Persian king Cyrus the Great, ' +
      'recording his conquest of Babylon and policies toward the peoples and temples of the former Neo-Babylonian ' +
      'Empire. Found in the ruins of Babylon in 1879; now in the British Museum.',
    category: 'inscription',
    period: '539 BCE (reign of Cyrus the Great)',
    modernLocation: 'British Museum, London, United Kingdom (findspot: Babylon, Iraq)',
    ancientRegion: 'Babylonia',
    institution: 'Wikimedia Commons (object: British Museum)',
    creator: 'Photograph by Mike Peel',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Cyrus_Cylinder.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/35/Cyrus_Cylinder.jpg',
    license: 'CC BY-SA 4.0',
    attribution: 'Photograph \u00a9 Mike Peel (www.mikepeel.net), licensed CC BY-SA 4.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      '2 Chronicles 36:22\u201323, Ezra 1:1\u20134 and Isaiah 45:1 credit a decree of Cyrus the Great with ending the ' +
      'Babylonian exile and permitting Judah\u2019s return and temple rebuilding; while the cylinder\u2019s own text addresses ' +
      'Babylonian religious policy broadly rather than quoting any biblical decree, it is authentic, contemporary ' +
      'evidence of exactly the kind of restoration policy those passages describe.',
    relatedScripture: ['Ezra 1:1-4', '2 Chronicles 36:22-23', 'Isaiah 45:1'],
    relatedLocationIds: ['babylon'],
    uncertainties: 'The cylinder does not mention Judah, Jerusalem or the Jewish people by name; its relevance is to the ' +
      'general Persian restoration policy Ezra attributes to Cyrus, not a specific decree about Judah documented ' +
      'outside the Bible itself.',
    imageAlt: 'Small barrel-shaped clay cylinder densely covered in cuneiform writing, displayed on a museum stand.',
  },
  {
    id: 'hist-commons-tel-dan-stele',
    title: 'The Tel Dan Stele',
    description:
      'A basalt stele fragment inscribed in Aramaic, discovered at Tel Dan in northern Israel in 1993\u20131994, recording ' +
      'a 9th-century BCE Aramean king\u2019s victory over kings of Israel and of the "House of David" (bytdwd). Photographed ' +
      'on display at the Israel Museum, Jerusalem.',
    category: 'inscription',
    period: 'ca. 9th century BCE',
    modernLocation: 'Israel Museum, Jerusalem (findspot: Tel Dan, Israel)',
    ancientRegion: 'Israel (Dan)',
    institution: 'Wikimedia Commons (object: Israel Museum, Jerusalem)',
    creator: 'Oren Rozen',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:JRSLM_300116_Tel_Dan_Stele_01.jpg',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/40/JRSLM_300116_Tel_Dan_Stele_01.jpg',
    license: 'CC BY-SA 4.0',
    attribution: 'Photograph \u00a9 Oren Rozen, licensed CC BY-SA 4.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'This is the earliest known inscription outside the Bible to use the phrase "House of David," widely regarded by ' +
      'scholars as independent confirmation that David was a real historical founder of a royal dynasty, not only a ' +
      'figure of later tradition -- directly relevant to every narrative in 1\u20132 Samuel and 1\u2013 Kings about David\u2019s ' +
      'house.',
    relatedScripture: ['2 Samuel 7:16'],
    uncertainties: 'The stele does not name which king of the "House of David" it defeated, and scholars continue to ' +
      'debate exactly which 9th-century conflicts it describes; the reading "House of David" for "bytdwd," while now ' +
      'the mainstream view, was also disputed by some scholars when first proposed.',
    imageAlt: 'Fragment of a dark basalt stone slab inscribed with ancient Aramaic lettering, displayed in a museum case.',
  },
  {
    id: 'hist-commons-pilate-inscription-caesarea',
    title: 'The Pilate Inscription (replica, Caesarea)',
    description:
      'A photograph of a replica of the "Pilate Stone," a dedicatory inscription naming Pontius Pilate as prefect of ' +
      'Judea, displayed on-site at Caesarea Maritima where the original was discovered in 1961 built into theater steps. ' +
      'The original is held by the Israel Museum, Jerusalem.',
    category: 'inscription',
    period: '26\u201336 CE (original inscription, reign of Tiberius); photograph of a modern replica',
    modernLocation: 'Caesarea National Park, Israel (original: Israel Museum, Jerusalem)',
    ancientRegion: 'Roman Judea',
    institution: 'Wikimedia Commons',
    creator: 'Marion Doss',
    collectionUrl: 'https://commons.wikimedia.org/wiki/File:Pilate_Inscription.JPG',
    originalAssetUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/e1/Pilate_Inscription.JPG',
    license: 'CC BY-SA 2.0',
    attribution: 'Photograph \u00a9 Marion Doss, licensed CC BY-SA 2.0. Source: Wikimedia Commons.',
    licenseVerifiedOn: '2026-12-28',
    relevance:
      'This is the only known inscription naming Pontius Pilate from his own lifetime, confirming his title and that he ' +
      'governed Judea in this period -- directly relevant to every Gospel account of Pilate\u2019s role in Jesus\u2019s trial ' +
      '(e.g. Luke 3:1, Matthew 27:2, John 19:19).',
    relatedScripture: ['Luke 3:1', 'Matthew 27:2'],
    uncertainties: 'This photograph is of a replica displayed at Caesarea, not the original stone, which is held by the ' +
      'Israel Museum; the inscription\u2019s surviving text is partial and its full original wording is reconstructed by ' +
      'scholars.',
    imageAlt: 'Weathered stone slab inscribed with incomplete Latin lettering, mounted on a display wall.',
  },
];
