// Keeps the whole app on the phone, so it opens at a station with no signal.
const CACHE = 'dikhti-awaaz-2';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'message.js', 'modem.js', 'rs.js', 'dsp.js', 'hall.js', 'lang.js', 'mic-worklet.js', 'manifest.webmanifest', 'icon.svg'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('dikhti-awaaz-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
// Saved copy first, so a weak signal never delays it; refreshed in the background for next time.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const fresh = fetch(e.request, { cache: 'no-cache' }).then(async (r) => { if (r.ok) await (await caches.open(CACHE)).put(e.request.url.split('?')[0], r.clone()); return r; });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit ?? fresh));
});
