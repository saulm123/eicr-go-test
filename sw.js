const CACHE = 'eicr-go-mxbspbyh';
const FILES = ["./","index.html","assets/index-DkVo5Am4.js","assets/report-C8YZ7KfG.js","assets/index-q2X_qrx0.css","assets/worker-DiPg2XIq.js","icon-192.png","icon-512.png","icon.svg","manifest.webmanifest"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('eicr-go-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (new URL(req.url).pathname.includes('/ort/')) {
    // The on-device model engine: fetched the first time a model is switched on, then kept across app updates.
    e.respondWith((async () => {
      const engine = await caches.open('ort-engine-1');
      const hit = await engine.match(req, { ignoreSearch: true, ignoreVary: true });
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) engine.put(req, res.clone());
      return res;
    })());
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (req.mode === 'navigate') return (await cache.match('index.html')) || fetch(req);
    // Some hosts answer with "Vary: Origin". Scripts and styles ask with an Origin header, the
    // install step does not, so without ignoreVary the saved copy is never found once the signal goes.
    return (await cache.match(req, { ignoreSearch: true, ignoreVary: true })) || fetch(req);
  })());
});
