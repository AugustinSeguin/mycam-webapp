import { useCallback, useEffect, useState, type RefObject } from "react";
import { errorMessage } from "@/shared/api/httpClient";
import { camerasApi } from "@/features/cameras/camerasApi";
import { MjpegParser } from "./mjpegParser";

export type StreamStatus = "idle" | "connecting" | "live" | "ended" | "error";

/** Dessine une image JPEG sur le canvas, en ignorant les images arrivées pendant un décodage. */
const createFrameRenderer = (canvasRef: RefObject<HTMLCanvasElement | null>) => {
  let busy = false;
  return async (jpeg: Uint8Array) => {
    const canvas = canvasRef.current;
    if (busy || !canvas) return;
    busy = true;
    try {
      const bitmap = await createImageBitmap(new Blob([jpeg as BlobPart], { type: "image/jpeg" }));
      canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
    } catch {
      // image tronquée : on attend la suivante
    } finally {
      busy = false;
    }
  };
};

/**
 * Lit le direct MJPEG d'une caméra et l'affiche dans `canvasRef`.
 * Le flux est coupé quand le composant est démonté ou que `cameraId` change ;
 * `retry()` relance la connexion (bouton « Réessayer », retour en ligne de la caméra).
 */
export const useMjpegStream = (cameraId: number | null, canvasRef: RefObject<HTMLCanvasElement | null>) => {
  const [status, setStatus] = useState<StreamStatus>("idle");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  useEffect(() => {
    if (cameraId === null) return;
    const controller = new AbortController();
    const parser = new MjpegParser();
    const render = createFrameRenderer(canvasRef);

    const read = async () => {
      setStatus("connecting");
      setError("");
      const response = await camerasApi.openLive(cameraId, controller.signal);
      if (!response.body) throw new Error("Flux vidéo indisponible.");
      setStatus("live");

      const reader = response.body.getReader();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const frames = parser.push(value);
        if (frames.length > 0) void render(frames[frames.length - 1]); // seule la plus récente compte
      }
      setStatus("ended");
    };

    read().catch((err: unknown) => {
      if (controller.signal.aborted) return;
      setStatus("error");
      setError(errorMessage(err));
    });

    return () => controller.abort();
  }, [cameraId, canvasRef, attempt]);

  return { status, error, retry };
};
