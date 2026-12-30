// Web: each book is a static file next to the app (copied by scripts/build-web.mjs). Fetched on first read, then kept by the service worker for offline use.
export interface BookFile { c: { t?: string; v: [number, string, number][] }[] }
export async function loadBookFile(code: string): Promise<BookFile | null> {
  try {
    const r = await fetch(`/bible/web/${code}.json`);
    return r.ok ? ((await r.json()) as BookFile) : null;
  } catch { return null; }
}
