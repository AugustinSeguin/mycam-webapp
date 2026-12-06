import { apiFetch, apiJson, jsonBody } from "@/shared/api/httpClient";
import { storage } from "@/shared/storage";

export interface Camera {
  id: number;
  name: string;
  role: "owner" | "viewer";
  alertsEnabled: boolean;
  lastSeenAt: string | null;
  online: boolean;
}

export interface CameraChanges {
  name?: string;
  alertsEnabled?: boolean;
}

/** Alerte enregistrée par l'API (historique d'une caméra). */
export interface CameraAlert {
  id: number;
  type: string;
  message: string;
  createdAt: string;
}

const replaceInCache = (camera: Camera) =>
  storage.write(
    "cameras",
    camerasApi.cached().map((cached) => (cached.id === camera.id ? camera : cached)),
  );

export const camerasApi = {
  /** Liste à jour ; mise en cache pour l'affichage hors ligne. */
  async list(): Promise<Camera[]> {
    const { cameras } = await apiJson<{ cameras: Camera[] }>("/cameras");
    storage.write("cameras", cameras);
    return cameras;
  },

  cached: (): Camera[] => storage.read<Camera[]>("cameras", []),

  async pair(pairingCode: string, name: string): Promise<Camera> {
    return (await apiJson<{ camera: Camera }>("/cameras/pair", { method: "POST", ...jsonBody({ pairingCode, name }) }))
      .camera;
  },

  async update(cameraId: number, changes: CameraChanges): Promise<Camera> {
    const { camera } = await apiJson<{ camera: Camera }>(`/cameras/${cameraId}`, {
      method: "PATCH",
      ...jsonBody(changes),
    });
    replaceInCache(camera);
    return camera;
  },

  /** Alertes du plus récent au plus ancien ; `before` pagine vers le passé. */
  async alerts(cameraId: number, limit: number, before?: string): Promise<CameraAlert[]> {
    const query = new URLSearchParams({ limit: String(limit) });
    if (before) query.set("before", before);
    return (await apiJson<{ notifications: CameraAlert[] }>(`/cameras/${cameraId}/notifications?${query}`))
      .notifications;
  },

  async remove(cameraId: number): Promise<void> {
    await apiJson<void>(`/cameras/${cameraId}`, { method: "DELETE" });
    storage.write(
      "cameras",
      camerasApi.cached().filter((camera) => camera.id !== cameraId),
    );
  },

  /** Flux MJPEG du direct, authentifié par le cookie de session. */
  openLive: (cameraId: number, signal: AbortSignal): Promise<Response> =>
    apiFetch(`/cameras/${cameraId}/live`, { signal, headers: { Accept: "multipart/x-mixed-replace" } }),
};
