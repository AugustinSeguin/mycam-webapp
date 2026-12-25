/*
 * Notifications push de MyCam, importées dans le service worker généré par vite-plugin-pwa
 * (workbox.importScripts). Elles s'affichent même quand l'application est fermée.
 */

/* Un message reçu est toujours affiché : Safari retire l'abonnement d'un site qui reçoit des push sans les montrer. */
self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data ? event.data.json() : {};
  } catch {
    message = { body: event.data ? event.data.text() : "" };
  }

  event.waitUntil(
    self.registration.showNotification(message.title || "MyCam", {
      body: message.body || "",
      tag: message.tag, // une notification par caméra : la suivante remplace la précédente
      renotify: Boolean(message.tag),
      icon: "/pwa-192x192.png",
      badge: "/pwa-192x192.png",
      vibrate: [200, 100, 200],
      data: { url: message.url || "/home" },
    }),
  );
});

/* Toucher la notification ouvre (ou ramène au premier plan) MyCam sur la caméra concernée. */
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const requested = new URL((event.notification.data && event.notification.data.url) || "/home", self.location.origin);
  // Uniquement des pages de l'application : jamais de redirection vers un autre site.
  const target =
    requested.origin === self.location.origin ? requested.href : new URL("/home", self.location.origin).href;

  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const existing = windows.find((client) => new URL(client.url).origin === self.location.origin);
      if (existing) {
        await existing.focus();
        if ("navigate" in existing) await existing.navigate(target);
        return;
      }
      await self.clients.openWindow(target);
    })(),
  );
});
