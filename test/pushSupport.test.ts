import { describe, expect, it } from "vitest";
import { detectPushSupport, urlBase64ToUint8Array, type BrowserTraits } from "../src/features/push/pushSupport";

const ANDROID_CHROME: BrowserTraits = {
  userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36",
  maxTouchPoints: 5,
  standalone: false,
  hasServiceWorker: true,
  hasPushManager: true,
  hasNotification: true,
};
const IPHONE = {
  ...ANDROID_CHROME,
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Version/18.1 Mobile/15E148",
};
const IPAD_AS_MAC = { ...IPHONE, userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/18.1 Safari" };

describe("detectPushSupport", () => {
  it("accepte Android, même dans un onglet", () => {
    expect(detectPushSupport(ANDROID_CHROME)).toBe("supported");
  });

  it("demande l'installation sur iPhone et iPad tant que l'application n'est pas sur l'écran d'accueil", () => {
    expect(detectPushSupport({ ...IPHONE, hasPushManager: false })).toBe("ios-needs-install");
    expect(detectPushSupport({ ...IPAD_AS_MAC, hasPushManager: false })).toBe("ios-needs-install");
    expect(detectPushSupport({ ...IPHONE, standalone: true })).toBe("supported");
  });

  it("signale un navigateur sans push", () => {
    expect(detectPushSupport({ ...ANDROID_CHROME, hasPushManager: false })).toBe("unsupported");
  });
});

describe("urlBase64ToUint8Array", () => {
  it("décode une clé base64url sans remplissage", () => {
    expect(Array.from(urlBase64ToUint8Array("-_8"))).toEqual([0xfb, 0xff]);
    expect(
      urlBase64ToUint8Array("BBQtdpDNLEe09JAaC6ru5BSzSu8ermayghky3kgAKqu7fxfdKC9VuEJL5xzgnvZaNCgXfEkg0GMiFrAJvgGFsb8"),
    ).toHaveLength(65);
  });
});
