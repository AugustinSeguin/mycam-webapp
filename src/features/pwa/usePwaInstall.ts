import { useCallback, useEffect, useState } from "react";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * Bouton « Installer l'application » (Android/Chrome). Sur iOS, l'installation passe par
 * « Partager > Sur l'écran d'accueil » : `canInstall` reste false.
 */
export const usePwaInstall = () => {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    const capture = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    globalThis.addEventListener("beforeinstallprompt", capture);
    return () => globalThis.removeEventListener("beforeinstallprompt", capture);
  }, []);

  const install = useCallback(async () => {
    if (!promptEvent) return;
    await promptEvent.prompt();
    if ((await promptEvent.userChoice).outcome === "accepted") setPromptEvent(null);
  }, [promptEvent]);

  return { canInstall: promptEvent !== null, install };
};
