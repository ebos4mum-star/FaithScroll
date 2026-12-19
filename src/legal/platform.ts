/** Plain-language notes on what works differently depending on where FaithScroll runs. Shown in Settings > About this version. */
export interface PlatformNote { title: string; text: string }
export type PlatformId = 'ios' | 'android' | 'web';

const COMMON: PlatformNote[] = [
  { title: 'Your private data stays on this device', text: 'Notes, reflections, saved items, viewing history and what you like to see are stored only here. They are not synced between your phone, tablet and browsers. Use Export & restore to move them yourself.' },
  { title: 'Bible text', text: 'FaithScroll includes the World English Bible, a public-domain translation, so you can read the passages in each story and whole chapters without a connection. FaithScroll is not a full Bible-study app and does not offer other translations.' },
  { title: 'Content review', text: 'Teaching text labelled “Pending expert review” has not yet been checked by named reviewers.' },
];
const WEB: PlatformNote[] = [
  { title: 'Videos load after you tap Play', text: 'In a browser, nothing is requested from YouTube, TikTok, Instagram or Facebook until you choose. Your browser may block sound on autoplay; tap the video’s own controls.' },
  { title: 'Your browser keeps your library', text: 'Clearing site data, using a private window, or a browser clearing storage removes it. Export a backup now and then. On a shared computer use Privacy > Clear FaithScroll data from this browser.' },
  { title: 'Sign-in on the web', text: 'By default you are signed out when you close the tab or after 30 minutes without activity. “Keep me signed in” lasts up to 30 days on that browser; use it only on your own device.' },
  { title: 'Reminders and offline use', text: 'Scheduled daily reminders are available in the iOS and Android apps. The website works offline for pages and content already loaded; videos and the community need a connection.' },
];
const NATIVE: PlatformNote[] = [
  { title: 'Videos play inside the app', text: 'Videos use each provider’s own player and may show the provider’s controls or prompts. Sound is off until you turn it on.' },
  { title: 'Reminders, files and connection', text: 'You can set a local daily reminder. Backups are saved as a file you choose where to keep. The app tells you when you are offline; stories, notes and saved items still work.' },
  { title: 'Sign-in', text: 'Your sign-in is kept in the phone’s secure storage until you sign out.' },
];
export function platformNotes(os: PlatformId): PlatformNote[] { return [...COMMON, ...(os === 'web' ? WEB : NATIVE)]; }
