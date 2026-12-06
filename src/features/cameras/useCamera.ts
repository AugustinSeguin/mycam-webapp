import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "@/shared/api/httpClient";
import { useRealtime } from "@/features/realtime/realtimeContext";
import { camerasApi, type Camera, type CameraChanges } from "./camerasApi";

/**
 * Une caméra et ses réglages : chargée depuis l'API (accès vérifié côté serveur),
 * sinon depuis le cache hors ligne. L'état en ligne suit les évènements temps réel.
 */
export const useCamera = (cameraId: number) => {
  const { cameraStatus } = useRealtime();
  const [camera, setCamera] = useState<Camera | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const pick = (list: Camera[]) => list.find((cam) => cam.id === cameraId) ?? null;
    camerasApi
      .list()
      .then((list) => {
        setCamera(pick(list));
        if (!pick(list)) setError("Cette caméra n'existe pas ou n'est plus partagée avec vous.");
      })
      .catch((err: unknown) => {
        setCamera(pick(camerasApi.cached()));
        setError(errorMessage(err));
      })
      .finally(() => setLoading(false));
  }, [cameraId]);

  /** Applique un réglage ; l'erreur est relancée pour être affichée à côté du champ concerné. */
  const update = useCallback(
    async (changes: CameraChanges) => {
      setCamera(await camerasApi.update(cameraId, changes));
    },
    [cameraId],
  );

  const remove = useCallback(() => camerasApi.remove(cameraId), [cameraId]);

  const isOnline = camera ? (cameraStatus[camera.id] ?? camera.online) : false;
  return { camera, isOnline, loading, error, update, remove };
};
