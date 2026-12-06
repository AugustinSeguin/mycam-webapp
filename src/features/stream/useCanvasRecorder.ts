import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { downloadBlob } from "./downloads";

const RECORDING_FPS = 24;
const PREFERRED_MIME_TYPES = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4"];

const supportedMimeType = (): string | undefined =>
  typeof MediaRecorder === "undefined"
    ? undefined
    : PREFERRED_MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type));

/** Enregistre le contenu d'un canvas en vidéo et la télécharge à l'arrêt. */
export const useCanvasRecorder = (canvasRef: RefObject<HTMLCanvasElement | null>, fileNamePrefix: string) => {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const [startedAt, setStartedAt] = useState<Date | null>(null);
  const mimeType = supportedMimeType();

  const stop = useCallback(() => {
    recorderRef.current?.stop();
    recorderRef.current = null;
    setStartedAt(null);
  }, []);

  const start = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !mimeType) return;

    const stream = canvas.captureStream(RECORDING_FPS);
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      const extension = mimeType.includes("mp4") ? "mp4" : "webm";
      downloadBlob(new Blob(chunks, { type: mimeType }), `${fileNamePrefix}-${Date.now()}.${extension}`);
    };
    recorder.start();
    recorderRef.current = recorder;
    setStartedAt(new Date());
  }, [canvasRef, fileNamePrefix, mimeType]);

  useEffect(() => stop, [stop]); // arrêt propre si l'on quitte l'écran en cours d'enregistrement

  return { isSupported: Boolean(mimeType), isRecording: startedAt !== null, startedAt, start, stop };
};
