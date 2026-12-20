/* ================================================================= */
/* عامل خدمة سِـــــراج — استقبال إشعارات Web Push وعرضها             */
/* الملف ده بيتسجّل من push-client.js على المسار /sw.js                */
/* ================================================================= */

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let data = { title: 'سِـــــراج', body: 'تذكير', url: '/' };
  try {
    if (event.data) data = { ...data, ...event.data.json() };
  } catch {
    if (event.data) data.body = event.data.text();
  }

  event.waitUntil(
    self.registration.showNotification(data.title || 'سِـــــراج', {
      body: data.body || '',
      tag: data.tag || 'siraj',
      dir: 'rtl',
      lang: 'ar',
      icon: data.icon || '/icon-192.png',
      badge: data.badge || 'https://siraj-push.gaber-group.workers.dev/badge.png',
      image: data.image || undefined,
      data: { url: data.url || '/' },
      renotify: data.renotify === true,
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || '/', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url === target && 'focus' in client) return client.focus();
      }
      return self.clients.openWindow ? self.clients.openWindow(target) : undefined;
    }),
  );
});
