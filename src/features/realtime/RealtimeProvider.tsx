import { useEffect, useMemo, useState, type ReactNode } from "react";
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

  useEffect(() => {
    if (status !== "authenticated") return;
    const disconnect = connectRealtime({
      onNotification: (notification) => {
        setLastNotification(notification);
        showSystemNotification(notification);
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

  const value = useMemo(() => ({ lastNotification, cameraStatus }), [lastNotification, cameraStatus]);
  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}
