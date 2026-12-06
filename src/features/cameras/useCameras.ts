import { useEffect, useState } from "react";
import { errorMessage } from "@/shared/api/httpClient";
import { useRealtime } from "@/features/realtime/realtimeContext";
import { camerasApi, type Camera } from "./camerasApi";

export interface CameraView extends Camera {
  /** État en ligne fusionnant la liste et les mises à jour temps réel. */
  isOnline: boolean;
}

/** Caméras en ligne d'abord (celles qu'on peut regarder), puis par nom. */
const byAvailability = (a: CameraView, b: CameraView): number =>
  Number(b.isOnline) - Number(a.isOnline) || a.name.localeCompare(b.name, "fr");

/** Caméras de l'utilisateur, avec repli sur le cache hors ligne et état en ligne en temps réel. */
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

  const views: CameraView[] = cameras
    .map((camera) => ({ ...camera, isOnline: cameraStatus[camera.id] ?? camera.online }))
    .sort(byAvailability);

  return { cameras: views, loading, error };
};
