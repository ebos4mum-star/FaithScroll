import { Platform, Share } from 'react-native';

export type VerseShareResult = 'shared' | 'copied' | 'failed';
type Nav = Pick<Navigator, 'share' | 'clipboard'> | undefined;
const webNav = (): Nav => (typeof navigator === 'undefined' ? undefined : navigator);

/** Copies verse text. On phones the system share sheet is the way to copy (it offers Copy), so no extra native module is needed. */
export async function copyVerses(text: string, nav: Nav = webNav(), os: string = Platform.OS): Promise<VerseShareResult> {
  if (os === 'web') {
    try { if (nav?.clipboard) { await nav.clipboard.writeText(text); return 'copied'; } } catch { /* fall through */ }
    return 'failed';
  }
  return shareVerses(text, nav, os);
}

/** Opens the system share sheet (phones, and browsers that have one); in other browsers the text is copied. */
export async function shareVerses(text: string, nav: Nav = webNav(), os: string = Platform.OS): Promise<VerseShareResult> {
  try {
    if (os !== 'web') { await Share.share({ message: text }); return 'shared'; }
    if (nav?.share) { await nav.share({ text }); return 'shared'; }
  } catch (e) { if ((e as { name?: string })?.name === 'AbortError') return 'shared'; }
  try { if (nav?.clipboard) { await nav.clipboard.writeText(text); return 'copied'; } } catch { /* ignore */ }
  return 'failed';
}
