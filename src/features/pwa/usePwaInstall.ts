import { useCallback, useSyncExternalStore } from "react";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * L'évènement `beforeinstallprompt` est émis une seule fois, au chargement : on le capture dès
 * l'import du module, et non au montage d'un écran qui peut s'ouvrir bien plus tard.
 */
let deferredPrompt: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

globalThis.addEventListener?.("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredPrompt = event as InstallPromptEvent;
  notify();
});

globalThis.addEventListener?.("appinstalled", () => {
  deferredPrompt = null;
  notify();
});

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/**
 * Bouton « Installer l'application » (Android, Chrome, Edge). Sur iOS, l'installation passe par
 * « Partager > Sur l'écran d'accueil » : `canInstall` reste false.
 */
export const usePwaInstall = () => {
  const prompt = useSyncExternalStore(subscribe, () => deferredPrompt);

  const install = useCallback(async () => {
    if (!prompt) return;
    await prompt.prompt();
    if ((await prompt.userChoice).outcome === "accepted") {
      deferredPrompt = null;
      notify();
    }
  }, [prompt]);

  return { canInstall: prompt !== null, install };
};
