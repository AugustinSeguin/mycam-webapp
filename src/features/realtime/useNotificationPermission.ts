import { useCallback, useState } from "react";
import { notificationPermission, requestNotificationPermission } from "./systemNotification";

/** Permission des notifications système de cet appareil, et demande déclenchée par un bouton. */
export const useNotificationPermission = () => {
  const [permission, setPermission] = useState(notificationPermission);

  const request = useCallback(async () => {
    setPermission(await requestNotificationPermission());
  }, []);

  return { permission, request };
};
