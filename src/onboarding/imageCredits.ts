/**
 * Disclosure record for the background photographs bundled in assets/onboarding/ (photo-*.jpg). Each is a
 * real, rights-cleared photograph of an authentic location or subject (not an illustration, not AI-generated),
 * individually sourced and license-verified the same way Footprints of History sources its own assets --
 * see docs/32's Round 3 for the sourcing record. `onScreen` is the exact line shown in the app
 * (OnboardingFlow.tsx), so this never silently drifts from what a user actually sees.
 */

export interface ImageCredit {
  /** Matches the file name under assets/onboarding/. */
  file: string;
  subject: string;
  /** The exact disclosure line rendered on screen, bottom-right, over the photograph. */
  onScreen: string;
  photographer: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
}

export const ONBOARDING_IMAGE_CREDITS: ImageCredit[] = [
  {
    file: 'photo-jerusalem.jpg',
    subject: 'The Dome of the Rock and the Old City of Jerusalem at sunset',
    onScreen: 'Photo: Zxc0505, CC BY-SA 3.0, Wikimedia Commons',
    photographer: 'Zxc0505',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dome_of_the_Rock_in_sunset.JPG',
  },
  {
    file: 'photo-galilee-v4.jpg',
    subject: 'The Sea of Galilee and its shoreline, viewed from the Arbel cliffs',
    onScreen: 'Photo: TijsB, CC BY-SA 2.0, Wikimedia Commons',
    photographer: 'TijsB',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Arbel_and_Lake_Galileo_(5890409487).jpg',
  },
  {
    file: 'photo-bible-v3.jpg',
    subject: 'An open Bible at Psalm 22, by lamplight',
    onScreen: 'Photo: Aaron Burden, CC0, Wikimedia Commons',
    photographer: 'Aaron Burden',
    license: 'CC0 (Public Domain Dedication)',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Aaron_Burden_2016-01-19_(Unsplash_H8s0PF2rcQs).jpg',
  },
  {
    file: 'photo-gethsemane.jpg',
    subject: 'A gravel path winding through the ancient olive trees of the Garden of Gethsemane',
    onScreen: 'Photo: Fallaner, CC BY-SA 4.0, Wikimedia Commons',
    photographer: 'Fallaner',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Holy_Land_2016_P0992_Gethsemane_olive_trees.jpg',
  },
];
