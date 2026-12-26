/** Click-to-load consent for third-party embeds on the web. Remembered per provider in this browser only. */
import { isWiping } from '../web/wipeState';
const KEY = 'faithscroll.embedConsent.v1';

/** The four providers a person can allow or revoke in Settings. */
export const CONSENT_PROVIDERS: { id: string; label: string }[] = [{ id: 'youtube', label: 'YouTube' }, { id: 'tiktok', label: 'TikTok' }, { id: 'facebook', label: 'Facebook' }, { id: 'instagram', label: 'Instagram' }];

// Players that are already on screen listen, so allowing or revoking in Settings takes effect on Home immediately.
const listeners = new Set<() => void>();
export function subscribeEmbedConsent(fn: () => void): () => void { listeners.add(fn); return () => { listeners.delete(fn); }; }
const notify = () => listeners.forEach((f) => { try { f(); } catch { /* a listener must not break the others */ } });

function read(): Record<string, boolean> {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
    const v = raw ? JSON.parse(raw) : {};
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}
export function hasEmbedConsent(provider: string): boolean {
  return read()[provider] === true;
}
export function setEmbedConsent(provider: string, on: boolean): void {
  if (isWiping()) return;
  try {
    const v = read();
    if (on) v[provider] = true; else delete v[provider];
    localStorage.setItem(KEY, JSON.stringify(v));
  } catch { /* storage blocked: consent just lasts for this view */ }
  notify();
}
export function clearEmbedConsent(): void {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  notify();
}
