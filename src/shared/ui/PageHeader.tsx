import type { ReactNode } from "react";
import styles from "./PageHeader.module.css";

interface PageHeaderProps {
  title: string;
  onBack: () => void;
  /** Contenu aligné à droite du titre (ex. indicateur « En direct »). */
  aside?: ReactNode;
}

export function PageHeader({ title, onBack, aside }: Readonly<PageHeaderProps>) {
  return (
    <header className={styles.header}>
      <button type="button" className={styles.backButton} onClick={onBack}>
        ← Retour
      </button>
      <div className={styles.titleRow}>
        <h1 className={styles.title}>{title}</h1>
        {aside}
      </div>
    </header>
  );
}
