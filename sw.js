/* sekka service worker: push notifications + app shell cache */
const CACHE='sekka-v285583';

const SHELL=['./','./app.css','./app.js','./index.html','./manifest.webmanifest'];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    try { await c.addAll(SHELL); } catch (_) {}
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const isNav = req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') >= 0;
  if (isNav) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match('./index.html');
      const net = fetch(req).then(res => { if (res && res.ok) cache.put('./index.html', res.clone()); return res; }).catch(() => null);
      if (cached) { e.waitUntil(net); return cached; }
      const res = await net;
      return res || new Response('offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
    })());
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req);
    if (hit) {
      fetch(req).then(res => { if (res && res.ok) cache.put(req, res.clone()); }).catch(() => {});
      return hit;
    }
    const res = await fetch(req);
    if (res && res.ok) cache.put(req, res.clone());
    return res;
  })());
});

const ICON_B64="iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwHAAAChUlEQVR4nO3csU3DUBRAUUAumCElosoo1JQZzzMwAxOkiihTswEsQIov4tjRPae0I+s1V695yuP3x9vPA0Q9rT0ArEkApAmANAGQJgDSpksvdofjLeeARZ3n/Z/PbQDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSprUH+K/zvB/6/e5wXPT7o0bn4bpsANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASLv7W6Ct3faM+jqNzf/8+b7QJLextdsnG4A0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANLu/hZo1NZuh15et3WbVGMDkCYA0gRAmgBIEwBpAiBNAKQJgDQBkCYA0gRAWu4WaNTW/seG67IBSBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYC06dKL87y/5RywChuANAGQJgDSBECaAEj7BSfQG+sG6YoaAAAAAElFTkSuQmCC";
const ICON_URL='/sekka/icon-192.png';
function iconUrl(){
  try{
    const bin=atob(ICON_B64); const arr=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++) arr[i]=bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([arr],{type:'image/png'}));
  }catch(e){ return ICON_URL; }
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  const acts = (d.actions || []).filter(a => a && a.title).slice(0, 2);
  const ic = d.icon || iconUrl();
  const opts = {
    body: d.body || '',
    image: d.image || undefined,
    icon: ic,
    badge: ic,
    dir: 'rtl',
    lang: 'ar',
    tag: d.tag || 'sekka',
    renotify: true,
    data: { url: d.url || '/sekka/', actions: d.actions || [] },
    actions: acts.map(a => ({ action: String(a.action), title: String(a.title) }))
  };
  e.waitUntil(self.registration.showNotification(d.title || 'سكة', opts));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const data = e.notification.data || {};
  const act = e.action || '';
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of wins) {
      if (c.url.indexOf('/sekka/') >= 0) { await c.focus(); c.postMessage({ na: act }); return; }
    }
    await self.clients.openWindow((data.url || '/sekka/') + '&na=' + encodeURIComponent(act));
  })());
});
/* sekka service worker: push notifications + app shell cache */
const CACHE='sekka-v285583';

const SHELL=['./','./app.css','./app.js','./index.html','./manifest.webmanifest'];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    try { await c.addAll(SHELL); } catch (_) {}
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const isNav = req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') >= 0;
  if (isNav) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match('./index.html');
      const net = fetch(req).then(res => { if (res && res.ok) cache.put('./index.html', res.clone()); return res; }).catch(() => null);
      if (cached) { e.waitUntil(net); return cached; }
      const res = await net;
      return res || new Response('offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
    })());
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req);
    if (hit) {
      fetch(req).then(res => { if (res && res.ok) cache.put(req, res.clone()); }).catch(() => {});
      return hit;
    }
    const res = await fetch(req);
    if (res && res.ok) cache.put(req, res.clone());
    return res;
  })());
});

const ICON_B64="iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwHAAAChUlEQVR4nO3csU3DUBRAUUAumCElosoo1JQZzzMwAxOkiihTswEsQIov4tjRPae0I+s1V695yuP3x9vPA0Q9rT0ArEkApAmANAGQJgDSpksvdofjLeeARZ3n/Z/PbQDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSprUH+K/zvB/6/e5wXPT7o0bn4bpsANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASLv7W6Ct3faM+jqNzf/8+b7QJLextdsnG4A0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANLu/hZo1NZuh15et3WbVGMDkCYA0gRAmgBIEwBpAiBNAKQJgDQBkCYA0gRAWu4WaNTW/seG67IBSBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYC06dKL87y/5RywChuANAGQJgDSBECaAEj7BSfQG+sG6YoaAAAAAElFTkSuQmCC";
const ICON_URL='/sekka/icon-192.png';
function iconUrl(){
  try{
    const bin=atob(ICON_B64); const arr=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++) arr[i]=bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([arr],{type:'image/png'}));
  }catch(e){ return ICON_URL; }
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  const acts = (d.actions || []).filter(a => a && a.title).slice(0, 2);
  const ic = d.icon || iconUrl();
  const opts = {
    body: d.body || '',
    image: d.image || undefined,
    icon: ic,
    badge: ic,
    dir: 'rtl',
    lang: 'ar',
    tag: d.tag || 'sekka',
    renotify: true,
    data: { url: d.url || '/sekka/', actions: d.actions || [] },
    actions: acts.map(a => ({ action: String(a.action), title: String(a.title) }))
  };
  e.waitUntil(self.registration.showNotification(d.title || 'سكة', opts));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const data = e.notification.data || {};
  const act = e.action || '';
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of wins) {
      if (c.url.indexOf('/sekka/') >= 0) { await c.focus(); c.postMessage({ na: act }); return; }
    }
    await self.clients.openWindow((data.url || '/sekka/') + '&na=' + encodeURIComponent(act));
  })());
});
