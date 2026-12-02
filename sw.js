const CACHE_NAME = 'brilink-smart-kasir-modern-v20';
const CORE = ['./', './index.html', './assets/tailwind-static.css', './manifest.json', './assets/bri.png', './assets/jago.png', './assets/dana.png', './assets/seabank.png', './assets/amar.png', './icons/icon-192.png', './icons/icon-512.png'];

// Install: ambil file langsung dari jaringan (cache:'reload' melewati cache HTTP GitHub Pages),
// dan jangan gagalkan instalasi hanya karena satu aset opsional tidak ditemukan.
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache =>
    Promise.allSettled(CORE.map(url => cache.add(new Request(url, { cache: 'reload' }))))
  ));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});

function putInCache(request, response) {
  if (response && response.ok && response.type === 'basic') {
    const copy = response.clone();
    caches.open(CACHE_NAME).then(cache => cache.put(request, copy)).catch(() => {});
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Halaman, CSS, JS, dan manifest: jaringan dulu supaya update langsung terpakai; cache hanya sebagai cadangan offline.
  const isShell = request.mode === 'navigate' || url.pathname.endsWith('/') || /\.(html|css|js|json)$/.test(url.pathname);
  if (isShell) {
    event.respondWith(
      fetch(url.href, { cache: 'no-cache' })
        .then(response => { putInCache(request, response); return response; })
        .catch(() => caches.match(request).then(cached => cached || caches.match('./index.html')))
    );
    return;
  }

  // Gambar dan ikon: cache dulu agar cepat.
  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => { putInCache(request, response); return response; }))
  );
});
