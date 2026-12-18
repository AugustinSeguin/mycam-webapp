import { Navigate, useNavigate, useParams } from "react-router-dom";
import { AlertHistory } from "@/features/alerts/AlertHistory";
import { LiveMonitor } from "@/features/stream/LiveMonitor";
import { Alert } from "@/shared/ui/Form";
import { FullScreenLoader } from "@/shared/ui/FullScreenLoader";
import { PageTitle } from "@/shared/ui/PageTitle";
import { StatusDot } from "@/shared/ui/StatusDot";
import { CameraSettings } from "./CameraSettings";
import { OfflineHelp } from "./OfflineHelp";
import { useCamera } from "./useCamera";
import styles from "./CameraPage.module.css";

const BACK_TO_LIST = { to: "/home", label: "Mes caméras" };

/** Une caméra : le direct en grand, l'historique des alertes et les réglages à côté. */
export function CameraPage() {
  const cameraId = Number(useParams<{ cameraId: string }>().cameraId);
  const navigate = useNavigate();
  const { camera, isOnline, loading, error, update, remove } = useCamera(cameraId);

  if (loading) return <FullScreenLoader label="Ouverture de la caméra…" />;

  if (!camera) {
    return (
      <>
        <PageTitle title="Caméra introuvable" back={BACK_TO_LIST} />
        <Alert>{error}</Alert>
      </>
    );
  }

  const removeAndLeave = async () => {
    await remove();
    navigate("/home", { replace: true });
  };

  return (
    <>
      <PageTitle
        back={BACK_TO_LIST}
        title={
          <>
            {camera.name}
            <StatusDot online={isOnline} className={styles.status} />
          </>
        }
      />
      {error && (
        <div className={styles.notice}>
          <Alert>{error}</Alert>
        </div>
      )}

      <div className={styles.layout}>
        <div className={styles.main}>
          <LiveMonitor cameraId={camera.id} cameraName={camera.name} isOnline={isOnline} />
        </div>
        <aside className={styles.side} aria-label="Alertes et réglages">
          {!isOnline && <OfflineHelp />}
          <div className={`${styles.panel} ${styles.historyPanel}`}>
            <AlertHistory cameraId={camera.id} />
          </div>
          <div className={styles.panel}>
            <CameraSettings camera={camera} onUpdate={update} onRemove={removeAndLeave} />
          </div>
        </aside>
      </div>
    </>
  );
}

/** Ancienne adresse du direct (/stream/:id), conservée pour les favoris et l'écran d'accueil du téléphone. */
export function LegacyStreamRedirect() {
  const { cameraId } = useParams<{ cameraId: string }>();
  return <Navigate to={`/cameras/${cameraId ?? ""}`} replace />;
}
