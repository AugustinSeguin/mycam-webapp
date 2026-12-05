import type { CameraView } from "./useCameras";
import styles from "./CameraCard.module.css";

interface CameraCardProps {
  camera: CameraView;
  onOpen: () => void;
  onRemove: () => void;
}

export function CameraCard({ camera, onOpen, onRemove }: Readonly<CameraCardProps>) {
  return (
    <li className={styles.card}>
      <button type="button" className={styles.open} onClick={onOpen}>
        <img src="/logo.png" alt="" className={styles.logo} />
        <span className={styles.name}>{camera.name}</span>
        <span className={`${styles.status} ${camera.isOnline ? styles.online : styles.offline}`}>
          {camera.isOnline ? "En ligne" : "Hors ligne"}
        </span>
      </button>
      <button
        type="button"
        className={styles.remove}
        onClick={onRemove}
        title="Retirer de mon compte"
        aria-label={`Retirer ${camera.name} de mon compte`}
      >
        🗑️
      </button>
    </li>
  );
}

export function AddCameraCard({ onClick }: Readonly<{ onClick: () => void }>) {
  return (
    <li className={styles.card}>
      <button type="button" className={`${styles.open} ${styles.addCard}`} onClick={onClick}>
        <span className={styles.addIcon} aria-hidden="true">
          +
        </span>
        <span className={styles.name}>Ajouter</span>
      </button>
    </li>
  );
}
