import { createContext, useContext } from "react";
import type { NotificationEvent } from "./realtimeClient";

export interface RealtimeState {
  /** Dernière alerte reçue, effacée après quelques secondes. */
  lastNotification: NotificationEvent | null;
  /** État en ligne poussé en temps réel, prioritaire sur celui de la liste. */
  cameraStatus: Readonly<Record<number, boolean>>;
}

export const RealtimeContext = createContext<RealtimeState>({ lastNotification: null, cameraStatus: {} });

export const useRealtime = (): RealtimeState => useContext(RealtimeContext);
