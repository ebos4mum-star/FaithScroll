import { useEffect, useRef } from 'react';

/**
 * Android hardware/gesture Back (audit PR-06). Screens that have an "inside" state (a Profile sub-screen, an open passage) register
 * a handler only while that state is showing and visible; the shell asks the most recent one first, then falls back to going Home.
 */
type Handler = () => boolean;
const stack: Handler[] = [];
export function pushBack(h: Handler): () => void {
  stack.push(h);
  return () => { const i = stack.lastIndexOf(h); if (i >= 0) stack.splice(i, 1); };
}
/** Returns true if some screen consumed the Back press. */
export function handleBack(): boolean {
  for (let i = stack.length - 1; i >= 0; i--) if (stack[i]()) return true;
  return false;
}
/** While `enabled`, Back runs `fn` (go up one level) instead of leaving the screen/app. */
export function useBackHandler(enabled: boolean, fn: () => void): void {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => (enabled ? pushBack(() => { ref.current(); return true; }) : undefined), [enabled]);
}
export const _resetBackStack = () => { stack.length = 0; };
