import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "@/shared/api/httpClient";
import { useRealtime } from "@/features/realtime/realtimeContext";
import { camerasApi, type Camera } from "./camerasApi";

export interface CameraView extends Camera {
  /** État en ligne fusionnant la liste et les mises à jour temps réel. */
  isOnline: boolean;
}

/** Caméras de l'utilisateur : chargement (avec repli sur le cache hors ligne), suppression, état en ligne. */
export const useCameras = () => {
  const { cameraStatus } = useRealtime();
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    camerasApi
      .list()
      .then(setCameras)
      .catch((err: unknown) => {
        setError(errorMessage(err));
        setCameras(camerasApi.cached());
      })
      .finally(() => setLoading(false));
  }, []);

  const remove = useCallback(async (cameraId: number) => {
    try {
      await camerasApi.remove(cameraId);
      setCameras((current) => current.filter((camera) => camera.id !== cameraId));
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  const views: CameraView[] = cameras.map((camera) => ({
    ...camera,
    isOnline: cameraStatus[camera.id] ?? camera.online,
  }));

  return { cameras: views, loading, error, remove };
};
