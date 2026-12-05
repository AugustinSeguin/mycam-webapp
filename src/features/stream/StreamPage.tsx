import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { errorMessage } from "@/shared/api/httpClient";
import { camerasApi, type Camera } from "@/features/cameras/camerasApi";
import { Alert } from "@/shared/ui/Form";
import { FullScreenLoader } from "@/shared/ui/FullScreenLoader";
import { PageHeader } from "@/shared/ui/PageHeader";
import { downloadCanvasAsJpeg, toFileNamePrefix } from "./downloads";
import { useCanvasRecorder } from "./useCanvasRecorder";
import { useMjpegStream, type StreamStatus } from "./useMjpegStream";
import styles from "./StreamPage.module.css";

/** Caméra demandée : depuis l'API (accès vérifié côté serveur), sinon depuis le cache hors ligne. */
const useCamera = (cameraId: number) => {
  const [camera, setCamera] = useState<Camera | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const pick = (list: Camera[]) => list.find((cam) => cam.id === cameraId) ?? null;
    camerasApi
      .list()
      .then((list) => {
        setCamera(pick(list));
        if (!pick(list)) setError("Caméra introuvable.");
      })
      .catch((err: unknown) => {
        setCamera(pick(camerasApi.cached()));
        setError(errorMessage(err));
      })
      .finally(() => setLoading(false));
  }, [cameraId]);

  return { camera, loading, error };
};

/** Message à afficher sous l'image : erreur du flux, fin du direct, ou erreur de chargement. */
const statusMessage = (status: StreamStatus, streamError: string, cameraError: string): string => {
  if (streamError) return streamError;
  if (status === "ended") return "Le direct s'est arrêté. Revenez à la liste pour le relancer.";
  return status === "live" ? "" : cameraError;
};

function LiveBadge() {
  return (
    <span className={styles.live}>
      <span className={styles.liveDot} /> En direct
    </span>
  );
}

interface StreamControlsProps {
  isLive: boolean;
  onSnapshot: () => void;
  recorder: ReturnType<typeof useCanvasRecorder>;
}

function StreamControls({ isLive, onSnapshot, recorder }: Readonly<StreamControlsProps>) {
  const { isSupported, isRecording, start, stop } = recorder;
  return (
    <div className={styles.controls}>
      <button type="button" className={styles.control} onClick={onSnapshot} disabled={!isLive}>
        📸 Capture
      </button>
      <button
        type="button"
        className={`${styles.control} ${isRecording ? styles.recording : ""}`}
        onClick={isRecording ? stop : start}
        disabled={!isSupported || (!isLive && !isRecording)}
        title={isSupported ? undefined : "Enregistrement non pris en charge par ce navigateur"}
      >
        {isRecording ? "⏹️ Arrêter" : "🔴 Enregistrer"}
      </button>
    </div>
  );
}

export function StreamPage() {
  const cameraId = Number(useParams<{ cameraId: string }>().cameraId);
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { camera, loading, error: cameraError } = useCamera(cameraId);
  const { status, error: streamError } = useMjpegStream(camera?.id ?? null, canvasRef);
  const fileNamePrefix = toFileNamePrefix(camera?.name ?? "camera");
  const recorder = useCanvasRecorder(canvasRef, fileNamePrefix);

  if (loading) return <FullScreenLoader label="Initialisation..." />;

  const isLive = status === "live";
  const message = statusMessage(status, streamError, cameraError);
  const takeSnapshot = () => {
    if (canvasRef.current) downloadCanvasAsJpeg(canvasRef.current, `${fileNamePrefix}-${Date.now()}.jpg`);
  };

  return (
    <main className={styles.page}>
      <PageHeader title={camera?.name ?? "Caméra"} onBack={() => navigate("/home")} aside={isLive && <LiveBadge />} />
      <div className={styles.viewer}>
        <canvas ref={canvasRef} width={640} height={480} className={styles.canvas} />
        {message && <Alert>{message}</Alert>}
      </div>
      <StreamControls isLive={isLive} onSnapshot={takeSnapshot} recorder={recorder} />
    </main>
  );
}
