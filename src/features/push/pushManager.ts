import { ApiError } from "@/shared/api/httpClient";
import { pushApi } from "./pushApi";
import { detectPushSupport, urlBase64ToUint8Array, type PushSupport } from "./pushSupport";

/**
 * État des notifications sur CET appareil :
 * - unsupported / ios-needs-install : le navigateur ne peut pas (ou pas encore) recevoir de push ;
 * - denied : l'utilisateur a refusé, seul le réglage du navigateur peut l'annuler ;
 * - server-disabled : le serveur n'a pas de clés VAPID ;
 * - off / on : prêt, désabonné ou abonné.
 */
export type PushStatus = Exclude<PushSupport, "supported"> | "denied" | "server-disabled" | "off" | "on";

const SERVICE_WORKER_TIMEOUT_MS = 10_000;

const currentSupport = (): PushSupport =>
  detectPushSupport({
    userAgent: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints ?? 0,
    standalone:
      globalThis.matchMedia?.("(display-mode: standalone)").matches === true ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true,
    hasServiceWorker: "serviceWorker" in navigator,
    hasPushManager: "PushManager" in globalThis,
    hasNotification: "Notification" in globalThis,
  });

/** Service worker de la PWA (enregistré par vite-plugin-pwa), avec délai maximal. */
const registration = (): Promise<ServiceWorkerRegistration> =>
  Promise.race([
    navigator.serviceWorker.ready,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("Service worker indisponible")), SERVICE_WORKER_TIMEOUT_MS),
    ),
  ]);

const browserSubscription = async (): Promise<PushSubscription | null> =>
  (await registration()).pushManager.getSubscription();

const isServerDisabled = (error: unknown) => error instanceof ApiError && error.code === "PUSH_DISABLED";

export const pushManager = {
  async status(): Promise<PushStatus> {
    const support = currentSupport();
    if (support !== "supported") return support;
    if (Notification.permission === "denied") return "denied";
    try {
      const subscription = await browserSubscription();
      return subscription && Notification.permission === "granted" ? "on" : "off";
    } catch {
      return "unsupported";
    }
  },

  /** À appeler depuis un geste de l'utilisateur (bouton) : les navigateurs refusent les demandes spontanées. */
  async enable(): Promise<PushStatus> {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return permission === "denied" ? "denied" : "off";
    try {
      const publicKey = await pushApi.publicKey();
      const pushManagerApi = (await registration()).pushManager;
      const subscription =
        (await pushManagerApi.getSubscription()) ??
        (await pushManagerApi.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey),
        }));
      await pushApi.subscribe(subscription.toJSON());
      return "on";
    } catch (error) {
      if (isServerDisabled(error)) return "server-disabled";
      throw error;
    }
  },

  /** Désabonne cet appareil côté serveur puis côté navigateur. */
  async disable(): Promise<PushStatus> {
    const subscription = await browserSubscription();
    if (subscription) {
      await pushApi.unsubscribe(subscription.endpoint).catch(() => undefined);
      await subscription.unsubscribe();
    }
    return "off";
  },

  /**
   * Réenregistre l'abonnement de cet appareil auprès du serveur (idempotent). Utile après un changement
   * de mot de passe (le serveur oublie alors tous les appareils) ou un nettoyage côté serveur.
   */
  async resync(): Promise<void> {
    if (currentSupport() !== "supported" || Notification.permission !== "granted") return;
    const subscription = await browserSubscription().catch(() => null);
    if (subscription) await pushApi.subscribe(subscription.toJSON()).catch(() => undefined);
  },

  /** À la déconnexion : un ordinateur partagé ne doit plus recevoir les alertes du compte. */
  forgetThisDevice: async (): Promise<void> => {
    if (currentSupport() !== "supported") return;
    await pushManager.disable().catch(() => undefined);
  },
};
