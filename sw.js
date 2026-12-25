// つながらないときに、画面の入れ物だけを控えから出す。地震などのデータ（ほかのサイト）には触らない。
const NAME = 'kiyo-earth-page-v1';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
// 同じ住所に置いたほかのアプリの控えは消さない
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('kiyo-earth-page-') && k !== NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const page = e.request.mode === 'navigate';
  e.respondWith((async () => {
    const c = await caches.open(NAME), key = page ? './' : e.request;
    try {
      const r = await fetch(e.request, { cache: 'no-cache' }); // いつも新しい方を先に
      if (r.ok && (page ? u.href.split(/[?#]/)[0] === self.registration.scope : await c.match(key))) await c.put(key, r.clone());
      return r;
    } catch (err) {
      const old = await c.match(key);
      if (old) return old;
      throw err;
    }
  })());
});
