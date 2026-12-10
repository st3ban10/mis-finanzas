// Recibe las notificaciones de la app (pagos por vencer o vencidos). No guarda nada en caché.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (x) { /* sin contenido */ }
  e.waitUntil(self.registration.showNotification(d.titulo || 'Mis finanzas', { body: d.texto || 'Tienes un aviso pendiente.', tag: d.tag, icon: 'icono-192.png' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.length ? l[0].focus() : self.clients.openWindow('./')));
});
