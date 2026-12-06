import { useEffect, useRef } from "react";
import { useNow } from "@/shared/hooks/useNow";
import { Button } from "@/shared/ui/Form";
import { downloadCanvasAsJpeg, toFileNamePrefix } from "./downloads";
import { useCanvasRecorder } from "./useCanvasRecorder";
import { useFullscreen } from "./useFullscreen";
import { useMjpegStream, type StreamStatus } from "./useMjpegStream";
import styles from "./LiveMonitor.module.css";

interface LiveMonitorProps {
  cameraId: number;
  cameraName: string;
  isOnline: boolean;
}

const osdDate = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
const osdTime = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

const formatElapsed = (from: Date, now: Date): string => {
  const seconds = Math.max(0, Math.floor((now.getTime() - from.getTime()) / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

/** Message affiché par-dessus l'image tant que le direct n'est pas disponible. */
const overlayMessage = (status: StreamStatus, error: string, isOnline: boolean): string | null => {
  if (status === "live") return null;
  if (status === "error") return error;
  if (status === "ended") return "Le direct s'est arrêté.";
  return isOnline ? "Connexion à la caméra…" : "La caméra est hors ligne. Le direct reprendra dès son retour.";
};

interface MonitorControlsProps {
  isLive: boolean;
  onPhoto: () => void;
  recorder: ReturnType<typeof useCanvasRecorder>;
  fullscreen: ReturnType<typeof useFullscreen>;
}

function MonitorControls({ isLive, onPhoto, recorder, fullscreen }: Readonly<MonitorControlsProps>) {
  return (
    <div className={styles.controls}>
      <Button variant="secondary" icon="download" onClick={onPhoto} disabled={!isLive}>
        Prendre une photo
      </Button>
      {recorder.isSupported && (
        <Button
          variant={recorder.isRecording ? "danger" : "secondary"}
          icon={recorder.isRecording ? "stop" : "record"}
          onClick={recorder.isRecording ? recorder.stop : recorder.start}
          disabled={!isLive && !recorder.isRecording}
        >
          {recorder.isRecording ? "Arrêter et télécharger" : "Enregistrer une vidéo"}
        </Button>
      )}
      {fullscreen.isSupported && (
        <Button variant="quiet" icon="expand" onClick={fullscreen.toggle} className={styles.fullscreenButton}>
          Plein écran
        </Button>
      )}
    </div>
  );
}

/**
 * Le direct, présenté comme un moniteur de vidéosurveillance : incrustation du nom et de l'heure,
 * état de connexion, photo, enregistrement et plein écran.
 */
export function LiveMonitor({ cameraId, cameraName, isOnline }: Readonly<LiveMonitorProps>) {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const now = useNow();
  const { status, error, retry } = useMjpegStream(cameraId, canvasRef);
  const fileNamePrefix = toFileNamePrefix(cameraName);
  const recorder = useCanvasRecorder(canvasRef, fileNamePrefix);
  const fullscreen = useFullscreen(frameRef);

  // La caméra revient en ligne pendant qu'on regarde : on relance le direct sans action de l'utilisateur.
  const wasOnline = useRef(isOnline);
  useEffect(() => {
    if (isOnline && !wasOnline.current) retry();
    wasOnline.current = isOnline;
  }, [isOnline, retry]);

  const isLive = status === "live";
  const message = overlayMessage(status, error, isOnline);
  const canRetry = status === "error" || status === "ended";

  const takePhoto = () => {
    if (canvasRef.current) downloadCanvasAsJpeg(canvasRef.current, `${fileNamePrefix}-${Date.now()}.jpg`);
  };

  return (
    <section className={styles.monitor} aria-label={`Direct de ${cameraName}`}>
      <div ref={frameRef} className={`${styles.frame} ${isLive ? styles.isLive : ""}`}>
        <canvas ref={canvasRef} width={640} height={480} className={styles.canvas} />

        <div className={styles.osd} aria-hidden="true">
          <span>{cameraName}</span>
          <span>
            {osdDate.format(now)} {osdTime.format(now)}
          </span>
        </div>

        {isLive && (
          <span className={styles.liveBadge}>
            <span className={styles.liveDot} aria-hidden="true" />
            {recorder.startedAt ? `Enregistrement ${formatElapsed(recorder.startedAt, now)}` : "En direct"}
          </span>
        )}

        {message && (
          <div className={styles.overlay} role="status">
            <p>{message}</p>
            {canRetry && (
              <Button variant="secondary" icon="refresh" onClick={retry}>
                Réessayer
              </Button>
            )}
          </div>
        )}
      </div>

      <MonitorControls isLive={isLive} onPhoto={takePhoto} recorder={recorder} fullscreen={fullscreen} />
    </section>
  );
}
