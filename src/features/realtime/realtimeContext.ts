import { createContext, useContext } from "react";
import type { NotificationEvent } from "./realtimeClient";

export interface RealtimeState {
  /** Dernière alerte reçue, effacée après quelques secondes. */
  lastNotification: NotificationEvent | null;
  /** État en ligne poussé en temps réel, prioritaire sur celui de la liste. */
  cameraStatus: Readonly<Record<number, boolean>>;
  /** Masque l'alerte affichée avant la fin de son délai. */
  dismissNotification: () => void;
  /** Abonnement à chaque alerte reçue ; renvoie la fonction de désabonnement. */
  subscribeNotifications: (listener: (notification: NotificationEvent) => void) => () => void;
}

export const RealtimeContext = createContext<RealtimeState>({
  lastNotification: null,
  cameraStatus: {},
  dismissNotification: () => undefined,
  subscribeNotifications: () => () => undefined,
});

export const useRealtime = (): RealtimeState => useContext(RealtimeContext);
