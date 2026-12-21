const CACHE = 'thai-trouble-v1';
const SHELL = ['./', './index.html', './manifest.json', './icon-192.JPG', './icon-512.JPG'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  const same = u.origin === location.origin;
  const lib = /(^|\.)gstatic\.com$|(^|\.)unpkg\.com$/.test(u.hostname);
  if (!same && !lib) return;
  if (same) {
    // 自己的頁面：先連網取最新版，失敗（沒網路）就用快取
    e.respondWith(fetch(req).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put(req, c)); return r; }).catch(() => caches.match(req).then((m) => m || caches.match('./index.html'))));
  } else {
    // Firebase / 地圖函式庫：先用快取，背景更新
    e.respondWith(caches.match(req).then((m) => {
      const net = fetch(req).then((r) => { if (r && (r.ok || r.type === 'opaque')) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(req, c)); } return r; }).catch(() => m);
      return m || net;
    }));
  }
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((cs) => (cs.length ? cs[0].focus() : self.clients.openWindow('./'))));
});
