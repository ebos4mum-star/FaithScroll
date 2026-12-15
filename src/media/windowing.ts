/**
 * Which feed items should hold a live WebView.
 * Policy: only the active item plays; `preloadAhead` optionally pre-mounts following items (paused).
 * Every extra WebView is a full browser renderer, so the default is 0.
 */
export interface WindowConfig {
  preloadAhead: number;
  preloadBehind: number;
}

export const DEFAULT_WINDOW: WindowConfig = { preloadAhead: 0, preloadBehind: 0 };

export function shouldMount(index: number, activeIndex: number, cfg: WindowConfig = DEFAULT_WINDOW): boolean {
  if (activeIndex < 0) return false;
  return index >= activeIndex - cfg.preloadBehind && index <= activeIndex + cfg.preloadAhead;
}

export function mountedIndices(count: number, activeIndex: number, cfg: WindowConfig = DEFAULT_WINDOW): number[] {
  const out: number[] = [];
  for (let i = 0; i < count; i++) if (shouldMount(i, activeIndex, cfg)) out.push(i);
  return out;
}
