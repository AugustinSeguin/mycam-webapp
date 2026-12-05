import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { realtime, type CameraStatus, type NotificationData } from "../services/socket.ts";
import { useAuth } from "./AuthContext.tsx";

interface RealtimeContextValue {
  lastNotification: NotificationData | null;
  cameraStatus: Record<number, boolean>;
}

const RealtimeContext = createContext<RealtimeContextValue>({ lastNotification: null, cameraStatus: {} });

const NOTIFICATION_DISPLAY_MS = 8000;

/**
 * Ouvre la connexion temps réel dès que la session est établie (y compris juste après
 * la connexion, sans recharger la page) et la ferme à la déconnexion.
 */
export function RealtimeProvider({ children }: Readonly<{ children: ReactNode }>) {
  const { status } = useAuth();
  const [lastNotification, setLastNotification] = useState<NotificationData | null>(null);
  const [cameraStatus, setCameraStatus] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (status !== "authenticated") return;

    realtime.connect({
      onNotification: (notification) => {
        setLastNotification(notification);
        showSystemNotification(notification);
      },
      onCameraStatus: ({ cameraId, online }: CameraStatus) =>
        setCameraStatus((previous) => ({ ...previous, [cameraId]: online })),
    });
    return () => {
      realtime.disconnect();
      setCameraStatus({});
    };
  }, [status]);

  useEffect(() => {
    if (!lastNotification) return;
    const timer = setTimeout(() => setLastNotification(null), NOTIFICATION_DISPLAY_MS);
    return () => clearTimeout(timer);
  }, [lastNotification]);

  return <RealtimeContext.Provider value={{ lastNotification, cameraStatus }}>{children}</RealtimeContext.Provider>;
}

const showSystemNotification = (notification: NotificationData) => {
  if (!("Notification" in globalThis) || Notification.permission !== "granted" || !document.hidden) return;
  new Notification(`MyCam — ${notification.cameraName}`, { body: notification.message, icon: "/pwa-192x192.png" });
};

export const useRealtime = () => useContext(RealtimeContext);
