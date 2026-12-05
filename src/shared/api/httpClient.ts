/**
 * Client HTTP unique de l'application.
 *
 * - La session est un cookie HttpOnly envoyé automatiquement (`credentials: "include"`) :
 *   aucun jeton n'est lisible par le JavaScript.
 * - Un 401 déclenche `SESSION_EXPIRED_EVENT` : l'app revient à l'écran de connexion.
 * - Les erreurs de l'API (`{ error: { code, message } }`) deviennent des `ApiError`
 *   au message compréhensible par un non-technicien.
 */
export const API_URL = import.meta.env.VITE_API_URL;
export const SESSION_EXPIRED_EVENT = "mycam:session-expired";

const FRIENDLY_MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: "Email ou mot de passe incorrect.",
  UNAUTHENTICATED: "Votre session a expiré, reconnectez-vous.",
  TOO_MANY_REQUESTS: "Trop de tentatives. Patientez quelques minutes avant de réessayer.",
  INVALID_PAIRING_CODE: "Code invalide, ou caméra déjà ajoutée par quelqu'un d'autre.",
  CAMERA_OFFLINE: "La caméra est hors ligne. Vérifiez qu'elle est branchée et connectée au Wi-Fi.",
  TOO_MANY_VIEWERS: "Trop de personnes regardent cette caméra en ce moment.",
  NOT_FOUND: "Caméra introuvable.",
  VALIDATION_ERROR: "Certaines informations saisies sont invalides.",
  WRONG_PASSWORD: "Mot de passe actuel incorrect.",
  NETWORK_ERROR: "Impossible de joindre le serveur. Vérifiez votre connexion Internet.",
};

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message?: string,
  ) {
    super(FRIENDLY_MESSAGES[code] ?? message ?? "Une erreur est survenue.");
    this.name = "ApiError";
  }
}

const isAbort = (error: unknown) => error instanceof DOMException && error.name === "AbortError";

const readErrorCode = async (response: Response): Promise<{ code: string; message?: string }> => {
  const payload = (await response.json().catch(() => null)) as { error?: { code?: string; message?: string } } | null;
  return { code: payload?.error?.code ?? "HTTP_ERROR", message: payload?.error?.message };
};

/** `fetch` vers l'API avec cookies et gestion d'erreur. Renvoie la `Response` (utile pour les flux). */
export const apiFetch = async (path: string, init: RequestInit = {}): Promise<Response> => {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      credentials: "include",
      headers: init.body ? { "Content-Type": "application/json", ...init.headers } : init.headers,
    });
  } catch (error) {
    if (isAbort(error)) throw error;
    throw new ApiError(0, "NETWORK_ERROR");
  }

  if (response.ok) return response;

  const { code, message } = await readErrorCode(response);
  if (response.status === 401 && path !== "/auth/login") {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }
  throw new ApiError(response.status, code, message);
};

/** Requête JSON typée. Un 204 renvoie `undefined`. */
export const apiJson = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
  const response = await apiFetch(path, init);
  return (response.status === 204 ? undefined : await response.json()) as T;
};

export const jsonBody = (value: unknown): Pick<RequestInit, "body"> => ({ body: JSON.stringify(value) });

export const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : "Une erreur est survenue.";
