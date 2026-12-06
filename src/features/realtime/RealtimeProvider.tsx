import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useAuth } from "@/features/auth/authContext";
import { connectRealtime, type NotificationEvent } from "./realtimeClient";
import { RealtimeContext } from "./realtimeContext";
import { showSystemNotification } from "./systemNotification";

const NOTIFICATION_DISPLAY_MS = 8000;

/**
 * Ouvre la connexion temps réel dès que la session est établie (y compris juste après
 * la connexion, sans recharger) et la ferme à la déconnexion.
 */
export function RealtimeProvider({ children }: Readonly<{ children: ReactNode }>) {
  const { status } = useAuth();
  const [lastNotification, setLastNotification] = useState<NotificationEvent | null>(null);
  const [cameraStatus, setCameraStatus] = useState<Record<number, boolean>>({});
  const listeners = useRef(new Set<(notification: NotificationEvent) => void>());

  useEffect(() => {
    if (status !== "authenticated") return;
    const disconnect = connectRealtime({
      onNotification: (notification) => {
        setLastNotification(notification);
        showSystemNotification(notification);
        listeners.current.forEach((listener) => listener(notification));
      },
      onCameraStatus: ({ cameraId, online }) => setCameraStatus((previous) => ({ ...previous, [cameraId]: online })),
    });
    return () => {
      disconnect();
      setCameraStatus({});
    };
  }, [status]);

  useEffect(() => {
    if (!lastNotification) return;
    const timer = setTimeout(() => setLastNotification(null), NOTIFICATION_DISPLAY_MS);
    return () => clearTimeout(timer);
  }, [lastNotification]);

  const dismissNotification = useCallback(() => setLastNotification(null), []);

  const subscribeNotifications = useCallback((listener: (notification: NotificationEvent) => void) => {
    const current = listeners.current;
    current.add(listener);
    return () => {
      current.delete(listener);
    };
  }, []);

  const value = useMemo(
    () => ({ lastNotification, cameraStatus, dismissNotification, subscribeNotifications }),
    [lastNotification, cameraStatus, dismissNotification, subscribeNotifications],
  );
  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}
