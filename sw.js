/* Service worker SRIAS: cache aset statik sahaja. Panggilan API tidak pernah disimpan. */
const VERSI_CACHE = 'srias-v3.11.0';
const ASET = [
  './', './index.html', './config.js', './app.css', './app.js', './kandungan.js', './yuran.js', './notifikasi.js', './peperiksaan.js', './importfail.js', './prestasi.js', './guru.js', './naikkelas.js', './kewangan.js',
  './logo.png', './manifest.webmanifest', './icon-192.png', './icon-512.png', './favicon-32.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI_CACHE).then(function (c) { return c.addAll(ASET); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSI_CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;   // API (Apps Script) dilepaskan
  e.respondWith(
    fetch(req).then(function (res) {
      if (res.ok) {   // jangan simpan halaman ralat (404/500) ke dalam cache
        const salinan = res.clone();
        caches.open(VERSI_CACHE).then(function (c) { c.put(req, salinan); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (r) {
        if (r) return r;
        // index.html hanya untuk navigasi halaman; skrip/imej yang tiada dibiarkan gagal (bukan diganti HTML)
        return req.mode === 'navigate' ? caches.match('./index.html') : Response.error();
      });
    })
  );
});
