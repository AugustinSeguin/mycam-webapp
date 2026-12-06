import styles from "./StatusDot.module.css";

interface StatusDotProps {
  online: boolean;
  className?: string;
}

/** Pastille « En ligne / Hors ligne » : la couleur double un texte, jamais seule. */
export function StatusDot({ online, className }: Readonly<StatusDotProps>) {
  return (
    <span className={[styles.status, online ? styles.online : styles.offline, className].filter(Boolean).join(" ")}>
      <span className={styles.dot} aria-hidden="true" />
      {online ? "En ligne" : "Hors ligne"}
    </span>
  );
}
