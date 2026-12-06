import { apiJson, jsonBody } from "@/shared/api/httpClient";

export const accountApi = {
  /** Change le mot de passe ; l'API déconnecte les autres appareils et garde celui-ci connecté. */
  changePassword: (currentPassword: string, newPassword: string): Promise<void> =>
    apiJson<void>("/auth/password", { method: "PUT", ...jsonBody({ currentPassword, newPassword }) }),

  /** Ferme toutes les sessions, y compris celle-ci. */
  logoutEverywhere: (): Promise<void> => apiJson<void>("/auth/logout-all", { method: "POST" }),
};
