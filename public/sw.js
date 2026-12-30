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

const isCatalog = (u) => !/\/(auth|rest|rpc|realtime|storage)\//.test(u.pathname) && (/(^|\/)(manifest\.json|manifest\.sig\.json)$/.test(u.pathname) || /\/items\/(post|trivia)\//.test(u.pathname));

// Privacy rule: this worker only ever stores PUBLIC, unauthenticated GETs (our own static files and the public signed catalog). A request that carries
// credentials or an Authorization header, or a response that says it is private, is passed straight to the network and never cached.
const cacheable = (req, res) => !req.headers.has('authorization') && req.credentials !== 'include' && res.ok && res.type !== 'opaque' && !res.headers.has('set-cookie') && !/(^|,)\s*(private|no-store)/i.test(res.headers.get('cache-control') || '');

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.headers.has('authorization')) return;
  // Catalog files (static, signed; the app re-verifies the signature after any cache hit): network first, cached copy when offline.
  if (isCatalog(url)) {
    e.respondWith(fetch(req).then((r) => { if (cacheable(req, r)) { const copy = r.clone(); caches.open(CATALOG).then((c) => c.put(req, copy)); } return r; }).catch(() => caches.match(req).then((m) => m || Response.error())));
    return;
  }
  // Never intercept other origins (Supabase API, YouTube/TikTok/Meta embeds): they must behave exactly as the provider intends.
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match(url.pathname).then((m) => m || caches.match('/index.html')).then((m) => m || Response.error())));
    return;
  }
  e.respondWith(caches.match(req).then((m) => m || fetch(req).then((r) => { if (cacheable(req, r)) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return r; })));
});
