import type { NotificationEvent } from "./realtimeClient";

export type NotificationPermissionState = NotificationPermission | "unsupported";

export const notificationPermission = (): NotificationPermissionState =>
  "Notification" in globalThis ? Notification.permission : "unsupported";

/** À appeler depuis un geste de l'utilisateur : les navigateurs ignorent ou pénalisent les demandes spontanées. */
export const requestNotificationPermission = async (): Promise<NotificationPermissionState> =>
  "Notification" in globalThis ? Notification.requestPermission() : "unsupported";

/** Notification du système quand l'application est en arrière-plan (onglet caché). */
export const showSystemNotification = (notification: NotificationEvent): void => {
  if (notificationPermission() !== "granted" || !document.hidden) return;
  new Notification(`MyCam — ${notification.cameraName}`, { body: notification.message, icon: "/pwa-192x192.png" });
};
