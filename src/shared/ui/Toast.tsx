import { Icon } from "./Icon";
import styles from "./Toast.module.css";

interface ToastProps {
  title: string;
  message: string;
  /** Action principale (ex. ouvrir la caméra concernée). */
  actionLabel?: string;
  onAction?: () => void;
  onClose: () => void;
}

/** Bandeau d'alerte temporaire, annoncé poliment aux lecteurs d'écran. */
export function Toast({ title, message, actionLabel, onAction, onClose }: Readonly<ToastProps>) {
  return (
    <div className={styles.toast} role="status" aria-live="polite">
      <span className={styles.icon}>
        <Icon name="bell" size={20} />
      </span>
      <div className={styles.body}>
        <strong className={styles.title}>{title}</strong>
        <p className={styles.message}>{message}</p>
      </div>
      {actionLabel && onAction && (
        <button type="button" className={styles.action} onClick={onAction}>
          {actionLabel}
        </button>
      )}
      <button type="button" className={styles.close} onClick={onClose} aria-label="Fermer l'alerte">
        <Icon name="close" size={18} />
      </button>
    </div>
  );
}
