// 통학 길잡이 PWA 서비스 워커: 네트워크 먼저(시간표가 바뀌면 바로 반영), 안 되면 저장본.
// 같은 사이트(semyung-shuttle) 아래 GET 만 다룬다. 실시간 도착·길찾기(/fn/)·카카오 지도 등 외부 요청은 그대로 통과.
const CACHE = 'shuttle-v1';
const CORE = ['./', 'shuttle.json', 'jecheon_stops.json', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'smu_logo.png'];
const BASE = new URL('./', self.location).pathname;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(BASE)) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
