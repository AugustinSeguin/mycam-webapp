import type { NotificationEvent } from "./realtimeClient";

export const requestNotificationPermission = (): void => {
  if ("Notification" in globalThis && Notification.permission === "default") {
    void Notification.requestPermission();
  }
};

/** Notification du système quand l'application est en arrière-plan (onglet caché). */
export const showSystemNotification = (notification: NotificationEvent): void => {
  if (!("Notification" in globalThis) || Notification.permission !== "granted" || !document.hidden) return;
  new Notification(`MyCam — ${notification.cameraName}`, { body: notification.message, icon: "/pwa-192x192.png" });
};
