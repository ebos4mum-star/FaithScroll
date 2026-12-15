/* FaithScroll service worker. Build id and file list are filled in by scripts/build-web.mjs. */
const BUILD = '__BUILD__';
const SHELL = __PRECACHE__;
const CACHE = 'faithscroll-shell-' + BUILD;
const CATALOG = 'faithscroll-catalog';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('faithscroll-shell-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const isCatalog = (u) => /(^|\/)(manifest\.json|manifest\.sig\.json)$/.test(u.pathname) || /\/items\/(post|trivia)\//.test(u.pathname);

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Catalog files (static, signed; the app re-verifies the signature after any cache hit): network first, cached copy when offline.
  if (isCatalog(url)) {
    e.respondWith(fetch(req).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CATALOG).then((c) => c.put(req, copy)); } return r; }).catch(() => caches.match(req).then((m) => m || Response.error())));
    return;
  }
  // Never intercept other origins (Supabase API, YouTube/TikTok/Meta embeds): they must behave exactly as the provider intends.
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match(url.pathname).then((m) => m || caches.match('/index.html')).then((m) => m || Response.error())));
    return;
  }
  e.respondWith(caches.match(req).then((m) => m || fetch(req).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return r; })));
});
