import { Link } from "react-router-dom";
import { useAuth } from "@/features/auth/authContext";
import { NotificationPrompt } from "@/features/realtime/NotificationPrompt";
import { Alert } from "@/shared/ui/Form";
import { FullScreenLoader } from "@/shared/ui/FullScreenLoader";
import { Icon } from "@/shared/ui/Icon";
import { PageTitle } from "@/shared/ui/PageTitle";
import { CameraTile } from "./CameraTile";
import { useCameras, type CameraView } from "./useCameras";
import styles from "./HomePage.module.css";

/** Résumé lisible d'un coup d'œil : « 2 caméras en ligne sur 3 ». */
const summary = (cameras: CameraView[]): string => {
  const online = cameras.filter((camera) => camera.isOnline).length;
  if (cameras.length === 0) return "Ajoutez votre première caméra pour surveiller votre domicile.";
  if (online === cameras.length)
    return cameras.length === 1 ? "Votre caméra est en ligne." : "Toutes vos caméras sont en ligne.";
  if (online === 0) return cameras.length === 1 ? "Votre caméra est hors ligne." : "Aucune caméra n'est en ligne.";
  return `${online} caméra${online > 1 ? "s" : ""} en ligne sur ${cameras.length}.`;
};

function AddCameraLink() {
  return (
    <Link to="/add-camera" className={styles.addButton}>
      <Icon name="plus" size={18} />
      Ajouter une caméra
    </Link>
  );
}

function EmptyState() {
  return (
    <div className={styles.empty}>
      <Icon name="camera" size={36} />
      <h2 className={styles.emptyTitle}>Aucune caméra pour l'instant</h2>
      <p>Branchez votre caméra, puis saisissez le code imprimé sur son étiquette.</p>
      <AddCameraLink />
    </div>
  );
}

export function HomePage() {
  const { user } = useAuth();
  const { cameras, loading, error } = useCameras();

  if (loading) return <FullScreenLoader label="Chargement de vos caméras…" />;

  return (
    <>
      <PageTitle
        title={`Bonjour ${user?.firstname ?? ""}`}
        description={summary(cameras)}
        actions={cameras.length > 0 && <AddCameraLink />}
      />

      {error && (
        <div className={styles.notice}>
          <Alert>{error} Les informations affichées peuvent dater.</Alert>
        </div>
      )}
      <NotificationPrompt />

      {cameras.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className={styles.grid} aria-label="Mes caméras">
          {cameras.map((camera) => (
            <CameraTile key={camera.id} camera={camera} />
          ))}
        </ul>
      )}
    </>
  );
}
