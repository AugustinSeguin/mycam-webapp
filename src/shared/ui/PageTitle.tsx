import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./Icon";
import styles from "./PageTitle.module.css";

interface PageTitleProps {
  title: ReactNode;
  /** Phrase d'accompagnement sous le titre. */
  description?: ReactNode;
  /** Lien de retour vers l'écran parent (ex. la liste des caméras). */
  back?: { to: string; label: string };
  /** Actions alignées à droite sur grand écran. */
  actions?: ReactNode;
}

export function PageTitle({ title, description, back, actions }: Readonly<PageTitleProps>) {
  return (
    <header className={styles.header}>
      {back && (
        <Link to={back.to} className={styles.back}>
          <Icon name="back" size={18} />
          {back.label}
        </Link>
      )}
      <div className={styles.row}>
        <div className={styles.text}>
          <h1 className={styles.title}>{title}</h1>
          {description && <p className={styles.description}>{description}</p>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
    </header>
  );
}
