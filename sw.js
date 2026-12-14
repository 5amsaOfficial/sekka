const ICON_B64="iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwHAAAChUlEQVR4nO3csU3DUBRAUUAumCElosoo1JQZzzMwAxOkiihTswEsQIov4tjRPae0I+s1V695yuP3x9vPA0Q9rT0ArEkApAmANAGQJgDSpksvdofjLeeARZ3n/Z/PbQDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSprUH+K/zvB/6/e5wXPT7o0bn4bpsANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASLv7W6Ct3faM+jqNzf/8+b7QJLextdsnG4A0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANLu/hZo1NZuh15et3WbVGMDkCYA0gRAmgBIEwBpAiBNAKQJgDQBkCYA0gRAWu4WaNTW/seG67IBSBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYA0AZAmANIEQJoASBMAaQIgTQCkCYC06dKL87y/5RywChuANAGQJgDSBECaAEj7BSfQG+sG6YoaAAAAAElFTkSuQmCC";
function iconUrl(){
  try{
    const bin=atob(ICON_B64); const arr=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++) arr[i]=bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([arr],{type:'image/png'}));
  }catch(e){ return 'icon-192.png'; }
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
