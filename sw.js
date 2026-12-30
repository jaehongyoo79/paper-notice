'use strict';

self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', event => {
  event.waitUntil(self.registration.showNotification('투자 알림', {
    body: '새 투자 내용이 있습니다',
    tag: 'day',
    renotify: true,
    icon: 'icon-192.png',
    badge: 'icon-badge.png'
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const scope = new URL(self.registration.scope);
    const windows = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    for (const client of windows) {
      const url = new URL(client.url);
      if (url.origin === scope.origin && url.pathname.startsWith(scope.pathname) &&
          url.pathname.endsWith('/day.html')) {
        try {
          await client.focus();
          client.postMessage('today');
          return;
        } catch (e) { /* 닫힌 창이면 다음 창을 찾는다. */ }
      }
    }
    await self.clients.openWindow(new URL('day.html', scope).href);
  })());
});
