import type { HistoricalAsset } from '../types';

/**
 * "Footprints of History" asset library (docs/32, Phase 1). Each record is sourced from a named open-access
 * institutional collection and individually rights-checked on `licenseVerifiedOn` -- never assumed free to reuse
 * just because the depicted subject is ancient. Institution, accession number and collection URL are exactly as
 * published; nothing here is downloaded, re-hosted or modified -- `originalAssetUrl` is the institution's own
 * image URL, loaded remotely until the asset-optimization pipeline exists (see `optimizedAssetPath` on
 * HistoricalAsset).
 *
 * Sourced so far from the Met Museum's Open Access API (CC0/public domain, no API key required) and the
 * Library of Congress's G. Eric and Edith Matson Photograph Collection (the former American Colony Jerusalem
 * Photo Department; "No known restrictions on publication" per the Library's own rights_advisory field, checked
 * per item, not assumed from the collection's reputation). Not the full 220-asset target from the plan; sourcing
 * continues incrementally -- see docs/32 for running counts and the reason for any shortfall, rather than this
 * list being padded to hit a number.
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
    relatedLocationIds: ['dev-nineveh-mosul'],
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
    relatedLocationIds: ['dev-nineveh-mosul'],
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
    relatedLocationIds: ['dev-nineveh-mosul'],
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
    relatedLocationIds: ['dev-nineveh-mosul'],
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
    relatedLocationIds: ['dev-petra-jordan'],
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
    relatedLocationIds: ['dev-petra-jordan'],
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
    relatedLocationIds: ['dev-petra-jordan'],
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
    relatedLocationIds: ['dev-jerusalem-old-city'],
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
    relatedLocationIds: ['dev-nazareth-village'],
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
    relatedLocationIds: ['dev-capernaum-galilee'],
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
    relatedLocationIds: ['dev-masada'],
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
    relatedLocationIds: ['dev-sea-of-galilee'],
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
];
