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
