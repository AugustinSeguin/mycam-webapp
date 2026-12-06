import { BrandMark } from "./BrandMark";
import styles from "./FullScreenLoader.module.css";

/** Attente plein cadre : vérification de la session, chargement d'un écran. */
export function FullScreenLoader({ label = "Chargement…" }: Readonly<{ label?: string }>) {
  return (
    <div className={styles.loader} role="status">
      <span className={styles.mark}>
        <BrandMark />
      </span>
      <p>{label}</p>
    </div>
  );
}
