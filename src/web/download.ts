import { Platform, Share } from 'react-native';

/** Hands the person a copy of their own data: a file download in the browser, the system share sheet on phones. Nothing is uploaded. */
export async function shareText(title: string, message: string, filename = 'faithscroll-backup.json'): Promise<void> {
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const type = filename.endsWith('.json') ? 'application/json' : 'text/plain';
    const url = URL.createObjectURL(new Blob([message], { type: `${type};charset=utf-8` }));
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return;
  }
  await Share.share({ message, title }).catch(() => {});
}
