/** Click-to-load consent for third-party embeds on the web. Remembered per provider in this browser only. */
const KEY = 'faithscroll.embedConsent.v1';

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
  try {
    const v = read();
    if (on) v[provider] = true; else delete v[provider];
    localStorage.setItem(KEY, JSON.stringify(v));
  } catch { /* storage blocked: consent just lasts for this view */ }
}
export function clearEmbedConsent(): void {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}
