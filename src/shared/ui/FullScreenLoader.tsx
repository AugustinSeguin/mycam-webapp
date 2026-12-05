import styles from "./FullScreenLoader.module.css";

export function FullScreenLoader({ label = "Chargement..." }: Readonly<{ label?: string }>) {
  return (
    <div className={styles.loader} role="status">
      <img src="/logo.png" alt="" className={styles.logo} />
      <p>{label}</p>
    </div>
  );
}
