/**
 * Disclosure record for the background artwork bundled in assets/onboarding/ (v2-*.jpg). These are cropped,
 * text-free plates taken from five AI-generated mockups the owner commissioned and approved as FaithScroll's
 * official onboarding visual direction (design/references/onboarding/) — illustrations, not photographs of real
 * locations. `onScreen` is the exact line shown in the app (OnboardingFlow.tsx), so this never silently drifts
 * from what a user actually sees: it must say "illustration", never "photo" or a real photographer's name, per
 * the standing rule against misrepresenting generated art as verified historical/geographical photography.
 */

export interface ImageCredit {
  /** Matches the file name under assets/onboarding/. */
  file: string;
  subject: string;
  /** The exact disclosure line rendered on screen, bottom-right, over the image. */
  onScreen: string;
}

export const ONBOARDING_IMAGE_CREDITS: ImageCredit[] = [
  { file: 'v2-discovery.jpg', subject: 'Jerusalem at sunrise, viewed through a stone arch', onScreen: 'AI-generated illustration, not a photograph' },
  { file: 'v2-exploration.jpg', subject: 'A wooden fishing boat on the Sea of Galilee at sunrise', onScreen: 'AI-generated illustration, not a photograph' },
  { file: 'v2-understanding.jpg', subject: 'An open Bible on a stone ledge among olive branches', onScreen: 'AI-generated illustration, not a photograph' },
  { file: 'v2-journey.jpg', subject: 'A stone pathway through olive trees toward the sunrise', onScreen: 'AI-generated illustration, not a photograph' },
];
