import { Linking, Platform } from 'react-native';

/**
 * Opens an https link. Browsers (and some embedded viewers) block pop-ups that do not come straight from a tap,
 * so when window.open is refused we show a small card with a real link the person taps themselves.
 */
export function openExternal(url: string): void {
  if (Platform.OS !== 'web' || typeof document === 'undefined') { Linking.openURL(url).catch(() => {}); return; }
  let opened: Window | null = null;
  try { opened = window.open(url, '_blank', 'noopener,noreferrer'); } catch { opened = null; }
  if (opened) return;
  showLinkCard(url);
}

function showLinkCard(url: string): void {
  const old = document.getElementById('fs-link-card'); if (old) old.remove();
  const box = document.createElement('div');
  box.id = 'fs-link-card';
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Open link');
  box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:84px;z-index:99999;max-width:420px;margin:0 auto;padding:16px;border-radius:18px;background:#25231D;color:#F1EAD9;font:15px/1.4 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.4)';
  let host = url; try { host = new URL(url).hostname; } catch { /* keep raw */ }
  const p = document.createElement('div'); p.textContent = `This opens ${host} outside FaithScroll.`; p.style.marginBottom = '12px';
  const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Open link';
  a.style.cssText = 'display:inline-block;padding:10px 20px;border-radius:999px;background:#C7A65E;color:#1A1408;font-weight:700;text-decoration:none;margin-right:12px';
  const c = document.createElement('button'); c.textContent = 'Close'; c.style.cssText = 'padding:10px 14px;border:0;border-radius:999px;background:#312E26;color:#F1EAD9;font:inherit';
  const done = () => box.remove();
  a.addEventListener('click', () => setTimeout(done, 200)); c.addEventListener('click', done);
  box.append(p, a, c); document.body.appendChild(box);
}
