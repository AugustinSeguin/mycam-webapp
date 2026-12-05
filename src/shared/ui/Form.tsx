import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import styles from "./form.module.css";

/** Composants de formulaire partagés (un seul style pour tous les écrans). */

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  hint?: ReactNode;
  /** Élément affiché par-dessus le champ (ex. bouton « afficher le mot de passe »). */
  adornment?: ReactNode;
}

export function TextField({ id, label, hint, adornment, className, ...inputProps }: Readonly<TextFieldProps>) {
  const input = <input id={id} className={[styles.input, className].filter(Boolean).join(" ")} {...inputProps} />;
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {adornment ? (
        <div className={styles.adorned}>
          {input}
          {adornment}
        </div>
      ) : (
        input
      )}
      {hint && <span className={styles.hint}>{hint}</span>}
    </div>
  );
}

export function PrimaryButton({ className, ...props }: Readonly<ButtonHTMLAttributes<HTMLButtonElement>>) {
  return <button className={[styles.primaryButton, className].filter(Boolean).join(" ")} {...props} />;
}

export function Alert({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className={styles.alert} role="alert">
      {children}
    </div>
  );
}
