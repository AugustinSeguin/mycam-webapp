import { useCallback, useEffect, useState } from "react";
import { ApiError, errorMessage } from "@/shared/api/httpClient";
import { pushManager, type PushStatus } from "./pushManager";

/** Notifications push de cet appareil : état, activation et désactivation par l'utilisateur. */
/** Les erreurs du navigateur (en anglais, techniques) sont remplacées par une consigne compréhensible. */
const ENABLE_FAILED =
  "Impossible d'activer les notifications sur ce navigateur. Réessayez ; si le problème continue, vérifiez " +
  "qu'elles sont autorisées pour MyCam dans les réglages du navigateur ou du téléphone.";
const describeError = (error: unknown): string => (error instanceof ApiError ? errorMessage(error) : ENABLE_FAILED);

export const usePushNotifications = () => {
  const [status, setStatus] = useState<PushStatus | "loading">("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void pushManager.status().then((value) => {
      if (active) setStatus(value);
    });
    return () => {
      active = false;
    };
  }, []);

  const run = useCallback(async (action: () => Promise<PushStatus>) => {
    setBusy(true);
    setError("");
    try {
      setStatus(await action());
    } catch (err) {
      setError(describeError(err));
    } finally {
      setBusy(false);
    }
  }, []);

  const enable = useCallback(() => run(pushManager.enable), [run]);
  const disable = useCallback(() => run(pushManager.disable), [run]);

  return { status, busy, error, enable, disable };
};
