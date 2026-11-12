// Service Worker - מקבל התראות Push גם כשהאתר סגור
self.addEventListener('push', (event) => {
  let data = { title: '🌱 Happy Plants', body: 'זמן להשקות!' };
  try {
    if (event.data) data = event.data.json();
  } catch (e) {}

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      lang: 'he',
      dir: 'rtl',
      tag: 'watering-reminder',
      renotify: true,
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) return client.focus();
      }
      return self.clients.openWindow('/');
    })
  );
});