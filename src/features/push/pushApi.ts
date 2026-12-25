import { apiFetch, apiJson, jsonBody } from "@/shared/api/httpClient";

export const pushApi = {
  publicKey: async (): Promise<string> => (await apiJson<{ publicKey: string }>("/push/public-key")).publicKey,

  subscribe: async (subscription: PushSubscriptionJSON): Promise<void> => {
    await apiFetch("/push/subscriptions", { method: "POST", ...jsonBody(subscription) });
  },

  unsubscribe: async (endpoint: string): Promise<void> => {
    await apiFetch("/push/subscriptions", { method: "DELETE", ...jsonBody({ endpoint }) });
  },
};
