import { Platform, Share } from 'react-native';

/** Minimal surface of the native file modules (injectable for tests). */
export interface NativeFiles {
  writeCacheFile(name: string, text: string): Promise<string>;
  shareFile(uri: string, mimeType: string, title: string): Promise<void>;
  isSharingAvailable(): Promise<boolean>;
}

/** Lazily loaded so web bundles and tests that never export stay light. expo-file-system + expo-sharing; nothing is uploaded. */
export function expoNativeFiles(): NativeFiles {
  return {
    async writeCacheFile(name, text) {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { File, Paths } = require('expo-file-system') as typeof import('expo-file-system');
      const f = new File(Paths.cache, name);
      if (f.exists) f.delete();
      f.create();
      await f.write(text);
      return f.uri;
    },
    async shareFile(uri, mimeType, title) {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      await (require('expo-sharing') as typeof import('expo-sharing')).shareAsync(uri, { mimeType, dialogTitle: title, UTI: mimeType === 'application/json' ? 'public.json' : 'public.plain-text' });
    },
    async isSharingAvailable() {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      return (require('expo-sharing') as typeof import('expo-sharing')).isAvailableAsync();
    },
  };
}

const mimeOf = (filename: string) => (filename.endsWith('.json') ? 'application/json' : filename.endsWith('.md') ? 'text/markdown' : 'text/plain');

/**
 * Hands the person a copy of their own data. Browser: a file download. Phones: a real file in the app cache opened in the system share sheet
 * (so long backups are never truncated like shared text). If file sharing is unavailable it falls back to sharing as text. Nothing is uploaded.
 * Returns how it was delivered.
 */
export async function shareText(title: string, message: string, filename = 'faithscroll-backup.json', files: NativeFiles = expoNativeFiles(), os: string = Platform.OS): Promise<'download' | 'file' | 'text' | 'failed'> {
  if (os === 'web' && typeof document !== 'undefined') {
    const url = URL.createObjectURL(new Blob([message], { type: `${mimeOf(filename)};charset=utf-8` }));
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return 'download';
  }
  try {
    if (await files.isSharingAvailable()) {
      const uri = await files.writeCacheFile(filename, message);
      await files.shareFile(uri, mimeOf(filename), title);
      return 'file';
    }
  } catch { /* fall back to text below */ }
  try { await Share.share({ message, title }); return 'text'; } catch { return 'failed'; }
}
