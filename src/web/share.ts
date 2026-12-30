import { shareUrl } from './routes';

export type ShareResult = 'shared' | 'copied' | 'failed';

/** Shares a link to a FaithScroll page (never the provider URL): the system share sheet when the browser has one, else the clipboard. */
export async function shareLink(origin: string, postId: string, title: string, nav: Pick<Navigator, 'share' | 'clipboard'> | undefined = typeof navigator === 'undefined' ? undefined : navigator): Promise<ShareResult> {
  const url = shareUrl(origin, { kind: 'post', postId });
  try {
    if (nav?.share) { await nav.share({ title, url }); return 'shared'; }
  } catch (e) {
    if ((e as { name?: string })?.name === 'AbortError') return 'shared'; // the person closed the sheet
  }
  try {
    if (nav?.clipboard) { await nav.clipboard.writeText(url); return 'copied'; }
  } catch { /* fall through */ }
  return 'failed';
}
