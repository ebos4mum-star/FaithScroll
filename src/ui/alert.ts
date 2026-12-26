import { Alert as NativeAlert, Platform, type AlertButton } from 'react-native';

/**
 * Cross-platform confirmation. React Native's Alert.alert does nothing in a browser, which would make every destructive action (delete account,
 * delete note, block, clear history) silently dead on the web. In a browser this shows a small in-page dialog in the FaithScroll style.
 * (window.confirm is not used: embedded viewers and sandboxed frames ignore it, which would make "Delete" silently do nothing.)
 */
export const Alert = {
  alert(title: string, message?: string, buttons?: AlertButton[]): void {
    if (Platform.OS !== 'web' || typeof document === 'undefined') { NativeAlert.alert(title, message, buttons); return; }
    webDialog(title, message, buttons?.length ? buttons : [{ text: 'OK' }]);
  },
};

function webDialog(title: string, message: string | undefined, buttons: AlertButton[]): void {
  document.getElementById('fs-dialog')?.remove();
  const scrim = document.createElement('div');
  scrim.id = 'fs-dialog'; scrim.setAttribute('role', 'alertdialog'); scrim.setAttribute('aria-modal', 'true'); scrim.setAttribute('aria-label', title);
  scrim.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(8,7,5,.62);display:flex;align-items:center;justify-content:center;padding:20px;font:15px/1.45 system-ui,sans-serif';
  const card = document.createElement('div');
  card.style.cssText = 'width:100%;max-width:380px;background:#25231D;color:#F1EAD9;border-radius:20px;padding:24px;box-shadow:0 12px 40px rgba(0,0,0,.5)';
  const h = document.createElement('div'); h.textContent = title; h.style.cssText = "font:600 20px/1.3 Georgia,'Iowan Old Style',serif;margin-bottom:8px";
  card.appendChild(h);
  if (message) { const m = document.createElement('div'); m.textContent = message; m.style.cssText = 'color:#ABA38D;margin-bottom:20px'; card.appendChild(m); }
  const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap';
  const close = () => { scrim.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { close(); buttons.find((b) => b.style === 'cancel')?.onPress?.(); } };
  buttons.forEach((b) => {
    const el = document.createElement('button'); el.type = 'button'; el.textContent = b.text ?? 'OK';
    const primary = b.style !== 'cancel';
    el.style.cssText = `min-height:44px;padding:0 20px;border:0;border-radius:999px;font:600 15px system-ui,sans-serif;cursor:pointer;${primary ? (b.style === 'destructive' ? 'background:#E07B6B;color:#1A1408' : 'background:#C7A65E;color:#1A1408') : 'background:#312E26;color:#F1EAD9'}`;
    el.addEventListener('click', () => { close(); b.onPress?.(); });
    row.appendChild(el);
  });
  card.appendChild(row); scrim.appendChild(card); document.body.appendChild(scrim);
  document.addEventListener('keydown', onKey);
  (row.lastElementChild as HTMLElement | null)?.focus();
}
