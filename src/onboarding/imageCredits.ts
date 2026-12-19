/**
 * Licensing record for the photographs bundled in assets/onboarding/. Every entry here was verified by opening its
 * actual Wikimedia Commons File: page and reading the license template directly — not assumed from a search result
 * or a category listing. Keep this file in sync with assets/onboarding/: if a photo is replaced, replace its entry.
 *
 * None of these licenses are non-commercial or no-derivatives, so all four may be used in this commercial app.
 * Two (Capernaum, Gethsemane) are share-alike (CC BY-SA 4.0): the condition applies to the image file itself if
 * redistributed modified, not to the surrounding app code, but the attribution below must ship with the app
 * (About > this screen's credits) for as long as these specific photos are in use.
 */

export interface ImageCredit {
  /** Matches the file name under assets/onboarding/. */
  file: string;
  subject: string;
  sourceUrl: string;
  photographer: string;
  license: string;
  licenseUrl: string;
  commercialUseAllowed: true; // every entry here was selected specifically to be true; recorded explicitly, not implied
  modificationNotes: string;
  attribution: string;
}

export const ONBOARDING_IMAGE_CREDITS: ImageCredit[] = [
  {
    file: 'galilee.jpg',
    subject: 'The Sea of Galilee (Lake Kinneret), Israel',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:117291_the_kinneret_area_PikiWiki_Israel.jpg',
    photographer: 'Davidi Vardi (PikiWiki Israel)',
    license: 'CC BY 2.5 (Creative Commons Attribution 2.5 Generic)',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5',
    commercialUseAllowed: true,
    modificationNotes: 'Attribution only; no share-alike or no-derivatives condition. Cropped/resized for this app.',
    attribution: 'Photo by Davidi Vardi (PikiWiki Israel), via Wikimedia Commons, CC BY 2.5',
  },
  {
    file: 'capernaum.jpg',
    subject: 'Byzantine-era residential ruins at Capernaum, Israel',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Byzantine_Capernaum_residential_buildings,_2019_(01).jpg',
    photographer: 'Bahnfrend',
    license: 'CC BY-SA 4.0 (Creative Commons Attribution-ShareAlike 4.0 International)',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    commercialUseAllowed: true,
    modificationNotes: 'Attribution + share-alike. Cropped/resized for this app; any redistribution of the modified image file must carry the same license.',
    attribution: 'Photo by Bahnfrend, via Wikimedia Commons, CC BY-SA 4.0',
  },
  {
    file: 'gethsemane.jpg',
    subject: 'Ancient olive trees in the Garden of Gethsemane, Jerusalem',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Olive_trees_in_Gethsemane,_2019_(01).jpg',
    photographer: 'Bahnfrend',
    license: 'CC BY-SA 4.0 (Creative Commons Attribution-ShareAlike 4.0 International)',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    commercialUseAllowed: true,
    modificationNotes: 'Attribution + share-alike. Cropped/resized for this app; any redistribution of the modified image file must carry the same license.',
    attribution: 'Photo by Bahnfrend, via Wikimedia Commons, CC BY-SA 4.0',
  },
  {
    file: 'jerusalem.jpg',
    subject: 'Outer walls, Jerusalem Archaeological Park',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Jerusalem_Outer_walls_-_Jerusalem_Archaelogical_Park_(6036461458).jpg',
    photographer: 'brionv',
    license: 'CC BY-SA 2.0 (Creative Commons Attribution-ShareAlike 2.0 Generic)',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
    commercialUseAllowed: true,
    modificationNotes: 'Attribution + share-alike. Cropped/resized for this app; any redistribution of the modified image file must carry the same license.',
    attribution: 'Photo by brionv, via Wikimedia Commons, CC BY-SA 2.0',
  },
];
