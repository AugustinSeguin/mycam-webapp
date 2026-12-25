/** Ce que cet appareil permet en matière de notifications push (fonctions pures, testées). */

export type PushSupport = "supported" | "ios-needs-install" | "unsupported";

export interface BrowserTraits {
  userAgent: string;
  maxTouchPoints: number;
  /** Application ouverte depuis l'écran d'accueil (PWA installée). */
  standalone: boolean;
  hasServiceWorker: boolean;
  hasPushManager: boolean;
  hasNotification: boolean;
}

/** iPhone et iPad, y compris les iPad qui se présentent comme un Mac. */
export const isAppleMobile = ({ userAgent, maxTouchPoints }: Pick<BrowserTraits, "userAgent" | "maxTouchPoints">) =>
  /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);

/**
 * Sur iPhone et iPad, Safari ne propose le push qu'aux applications ajoutées à l'écran d'accueil (iOS 16.4+) :
 * dans un onglet, l'API n'existe pas. On guide alors l'utilisateur vers l'installation.
 */
export const detectPushSupport = (traits: BrowserTraits): PushSupport => {
  const apisPresent = traits.hasServiceWorker && traits.hasPushManager && traits.hasNotification;
  if (isAppleMobile(traits) && !traits.standalone) return "ios-needs-install";
  return apisPresent ? "supported" : "unsupported";
};

/** Clé publique VAPID (base64url) au format attendu par PushManager.subscribe. */
export const urlBase64ToUint8Array = (base64Url: string): Uint8Array<ArrayBuffer> => {
  const padding = "=".repeat((4 - (base64Url.length % 4)) % 4);
  const base64 = (base64Url + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return bytes;
};
