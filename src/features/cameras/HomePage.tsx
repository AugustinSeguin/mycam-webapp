import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/features/auth/authContext";
import { usePwaInstall } from "@/features/pwa/usePwaInstall";
import { useRealtime } from "@/features/realtime/realtimeContext";
import { requestNotificationPermission } from "@/features/realtime/systemNotification";
import { ConfirmDialog } from "@/shared/ui/ConfirmDialog";
import { Alert } from "@/shared/ui/Form";
import { FullScreenLoader } from "@/shared/ui/FullScreenLoader";
import { Toast } from "@/shared/ui/Toast";
import { AddCameraCard, CameraCard } from "./CameraCard";
import { useCameras, type CameraView } from "./useCameras";
import styles from "./HomePage.module.css";

export function HomePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { lastNotification } = useRealtime();
  const { cameras, loading, error, remove } = useCameras();
  const { canInstall, install } = usePwaInstall();
  const [pendingRemoval, setPendingRemoval] = useState<CameraView | null>(null);

  useEffect(requestNotificationPermission, []);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const confirmRemoval = async () => {
    if (!pendingRemoval) return;
    await remove(pendingRemoval.id);
    setPendingRemoval(null);
  };

  if (loading) return <FullScreenLoader />;

  return (
    <main className={styles.page}>
      {lastNotification && <Toast title={lastNotification.cameraName} message={lastNotification.message} />}

      <header className={styles.topbar}>
        <div>
          {canInstall && (
            <button type="button" className={`${styles.topbarButton} ${styles.install}`} onClick={install}>
              📲 Installer l'application
            </button>
          )}
        </div>
        <button type="button" className={`${styles.topbarButton} ${styles.logout}`} onClick={handleLogout}>
          Déconnexion
        </button>
      </header>

      <h1 className={styles.greeting}>Bonjour {user?.firstname}</h1>

      {error && (
        <div className={styles.error}>
          <Alert>{error}</Alert>
        </div>
      )}

      <ul className={styles.grid} aria-label="Mes caméras">
        {cameras.map((camera) => (
          <CameraCard
            key={camera.id}
            camera={camera}
            onOpen={() => navigate(`/stream/${camera.id}`)}
            onRemove={() => setPendingRemoval(camera)}
          />
        ))}
        <AddCameraCard onClick={() => navigate("/add-camera")} />
      </ul>

      {pendingRemoval && (
        <ConfirmDialog
          title="Retirer la caméra"
          confirmLabel="Retirer"
          onConfirm={confirmRemoval}
          onCancel={() => setPendingRemoval(null)}
        >
          Voulez-vous vraiment retirer la caméra <strong>{pendingRemoval.name}</strong> de votre compte ?
        </ConfirmDialog>
      )}
    </main>
  );
}
