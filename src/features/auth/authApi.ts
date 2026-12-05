import { apiFetch, apiJson, jsonBody } from "@/shared/api/httpClient";

export interface User {
  id: number;
  lastname: string;
  firstname: string;
  email: string;
  role: "admin" | "user";
}

export const authApi = {
  async login(email: string, password: string): Promise<User> {
    return (await apiJson<{ user: User }>("/auth/login", { method: "POST", ...jsonBody({ email, password }) })).user;
  },

  async me(): Promise<User> {
    return (await apiJson<{ user: User }>("/auth/me")).user;
  },

  async logout(): Promise<void> {
    await apiFetch("/auth/logout", { method: "POST" });
  },
};
