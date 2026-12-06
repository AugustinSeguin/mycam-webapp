import styles from "./BrandMark.module.css";

interface BrandMarkProps {
  /** `light` sur fond sombre (navigation), `dark` sur fond clair (connexion). */
  tone?: "light" | "dark";
  size?: "small" | "large";
}

/** Marque MyCam : un objectif dont le point rouge rappelle le voyant d'enregistrement. */
export function BrandMark({ tone = "dark", size = "small" }: Readonly<BrandMarkProps>) {
  return (
    <span className={`${styles.brand} ${styles[tone]} ${styles[size]}`}>
      <svg viewBox="0 0 32 32" className={styles.mark} aria-hidden="true" focusable="false">
        <circle cx="16" cy="16" r="14" className={styles.ring} />
        <circle cx="16" cy="16" r="7.5" className={styles.lens} />
        <circle cx="23.5" cy="8.5" r="3" className={styles.dot} />
      </svg>
      <span className={styles.word}>MyCam</span>
    </span>
  );
}
