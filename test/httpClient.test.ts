import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, SESSION_EXPIRED_EVENT, apiJson } from "../src/shared/api/httpClient";

const respond = (status: number, body?: unknown) =>
  vi.fn().mockResolvedValue(new Response(body === undefined ? null : JSON.stringify(body), { status }));

describe("httpClient", () => {
  beforeEach(() => {
    vi.stubGlobal("window", new EventTarget());
  });
  afterEach(() => vi.unstubAllGlobals());

  it("envoie les cookies et renvoie le JSON", async () => {
    const fetchMock = respond(200, { ok: true });
    vi.stubGlobal("fetch", fetchMock);
    await expect(apiJson("/cameras")).resolves.toEqual({ ok: true });
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ credentials: "include" });
  });

  it("traduit les codes d'erreur de l'API en message lisible", async () => {
    vi.stubGlobal("fetch", respond(503, { error: { code: "CAMERA_OFFLINE", message: "offline" } }));
    const error = await apiJson("/cameras/1/live").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).message).toMatch(/hors ligne/);
  });

  it("signale une session expirée sur 401", async () => {
    vi.stubGlobal("fetch", respond(401, { error: { code: "UNAUTHENTICATED" } }));
    const listener = vi.fn();
    window.addEventListener(SESSION_EXPIRED_EVENT, listener);
    await apiJson("/cameras").catch(() => undefined);
    expect(listener).toHaveBeenCalledOnce();
  });

  it("transforme une panne réseau en NETWORK_ERROR", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(apiJson("/cameras")).rejects.toMatchObject({ code: "NETWORK_ERROR" });
  });
});
