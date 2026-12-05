import { apiFetch, apiJson } from "./http.ts";

export interface User {
  id: number;
  lastname: string;
  firstname: string;
  email: string;
  role: "admin" | "user";
}

export interface Camera {
  id: number;
  name: string;
  role: "owner" | "viewer";
  alertsEnabled: boolean;
  lastSeenAt: string | null;
  online: boolean;
}

/** Cache local non sensible (aucun jeton) pour afficher la liste hors ligne. */
const CAMERAS_CACHE_KEY = "cameras";
const LEGACY_KEYS = ["token", "user"]; // anciennes versions : jeton en localStorage (audit M1)

export const clearLocalData = (): void => {
  [CAMERAS_CACHE_KEY, ...LEGACY_KEYS].forEach((key) => localStorage.removeItem(key));
};

export const authApi = {
  async login(email: string, password: string): Promise<User> {
    const { user } = await apiJson<{ user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
    return user;
  },

  async me(): Promise<User> {
    return (await apiJson<{ user: User }>("/auth/me")).user;
  },

  async logout(): Promise<void> {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } finally {
      clearLocalData();
    }
  },
};

export const cameraApi = {
  async list(): Promise<Camera[]> {
    const { cameras } = await apiJson<{ cameras: Camera[] }>("/cameras");
    localStorage.setItem(CAMERAS_CACHE_KEY, JSON.stringify(cameras));
    return cameras;
  },

  cached(): Camera[] {
    try {
      return JSON.parse(localStorage.getItem(CAMERAS_CACHE_KEY) ?? "[]") as Camera[];
    } catch {
      return [];
    }
  },

  async pair(pairingCode: string, name: string): Promise<Camera> {
    const { camera } = await apiJson<{ camera: Camera }>("/cameras/pair", {
      method: "POST",
      body: JSON.stringify({ pairingCode, name }),
    });
    return camera;
  },

  async remove(cameraId: number): Promise<void> {
    await apiJson<void>(`/cameras/${cameraId}`, { method: "DELETE" });
  },

  /** Flux MJPEG authentifié par le cookie de session. */
  openLive(cameraId: number, signal: AbortSignal): Promise<Response> {
    return apiFetch(`/cameras/${cameraId}/live`, {
      signal,
      headers: { Accept: "multipart/x-mixed-replace, image/jpeg" },
    });
  },
};
