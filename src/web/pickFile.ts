import { Platform } from 'react-native';

export const MAX_BACKUP_BYTES = 10_000_000;

/** Lets the person choose a backup file from their device and returns its text (null if cancelled). The file is read locally and never uploaded. */
export async function pickBackupText(os: string = Platform.OS): Promise<string | null> {
  if (os === 'web' && typeof document !== 'undefined') {
    return new Promise((ok, no) => {
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = '.json,.md,.txt,application/json,text/plain';
      inp.onchange = () => {
        const f = inp.files?.[0];
        if (!f) return ok(null);
        if (f.size > MAX_BACKUP_BYTES) return no(new Error('That file is too large to be a FaithScroll backup.'));
        f.text().then(ok, no);
      };
      inp.oncancel = () => ok(null);
      inp.click();
    });
  }
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { File } = require('expo-file-system') as typeof import('expo-file-system');
  const r = await File.pickFileAsync({ mimeTypes: ['application/json', 'text/plain', 'text/markdown'] });
  if (r.canceled) return null;
  if (r.result.size > MAX_BACKUP_BYTES) throw new Error('That file is too large to be a FaithScroll backup.');
  return r.result.text();
}
