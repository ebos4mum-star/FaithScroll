import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { session, type TabId } from '../state/session';
import { handleBack } from '../state/back';
import { parsePath, pathFor, type Route } from './routes';

export const isWeb = Platform.OS === 'web';

/** Location the page was opened at (direct URL navigation). Null off-web. */
export function initialRoute(): Route | null {
  return isWeb && typeof location !== 'undefined' ? parsePath(location.pathname) : null;
}

interface Opts {
  tab: TabId;
  setTab: (t: TabId) => void;
  openPost: (id: string) => void;
  openScripture: (ref: string) => void;
  /** Current deep-link target; becomes part of the URL while it is showing. */
  focus: Route | null;
  enabled: boolean;
}

/**
 * Keeps the address bar in step with the app and makes browser Back/Forward work: each tab change or opened
 * post pushes one history entry; popstate restores it. An open in-screen panel (Profile sub-screen, passage) is
 * closed first via the same handler Android Back uses, and the entry is re-pushed so the URL stays truthful.
 */
export function useBrowserNav({ tab, setTab, openPost, openScripture, focus, enabled }: Opts) {
  const current = useRef('');
  const apply = useRef({ setTab, openPost, openScripture });
  apply.current = { setTab, openPost, openScripture };

  useEffect(() => {
    if (!isWeb || !enabled || typeof history === 'undefined') return;
    const want = pathFor(focus ?? { kind: 'tab', tab });
    if (current.current === want) return;
    if (current.current === '') history.replaceState({ fs: 1 }, '', want);
    else history.pushState({ fs: 1 }, '', want);
    current.current = want;
  }, [tab, focus, enabled]);

  useEffect(() => {
    if (!isWeb || !enabled || typeof window === 'undefined') return;
    const onPop = () => {
      if (handleBack()) { history.pushState({ fs: 1 }, '', current.current || '/'); return; }
      const r = parsePath(location.pathname);
      current.current = pathFor(r);
      if (r.kind === 'tab') { if (r.seg) session.dailySeg = r.seg; apply.current.setTab(r.tab); }
      else if (r.kind === 'post') apply.current.openPost(r.postId);
      else apply.current.openScripture(r.reference);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [enabled]);
}
