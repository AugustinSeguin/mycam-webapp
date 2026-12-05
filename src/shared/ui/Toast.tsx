import styles from "./Toast.module.css";

interface ToastProps {
  title: string;
  message: string;
  icon?: string;
}

export function Toast({ title, message, icon = "🔔" }: Readonly<ToastProps>) {
  return (
    <div className={styles.toast} role="status" aria-live="polite">
      <span className={styles.icon} aria-hidden="true">
        {icon}
      </span>
      <div>
        <strong className={styles.title}>{title}</strong>
        <p className={styles.message}>{message}</p>
      </div>
    </div>
  );
}
