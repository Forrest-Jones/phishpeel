const C = 'phishpeel-v1';
const A = ['./', 'index.html', 'styles.css', 'app.js', 'engine.js', 'icon.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(A)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Navigations (including shared text via ?text=) are answered from cache so shared content never reaches any server.
  if (e.request.mode === 'navigate') { e.respondWith(caches.match('index.html').then(r => r || fetch(e.request))); return; }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
