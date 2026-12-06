import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { Icon, type IconName } from "./Icon";
import styles from "./form.module.css";

/** Composants de formulaire partagés : un seul style pour tous les écrans. */

const cx = (...names: Array<string | false | undefined>) => names.filter(Boolean).join(" ");

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  hint?: ReactNode;
  /** Élément affiché dans le champ, à droite (ex. bouton « afficher le mot de passe »). */
  adornment?: ReactNode;
}

export function TextField({ id, label, hint, adornment, className, ...inputProps }: Readonly<TextFieldProps>) {
  const hintId = hint ? `${id}-hint` : undefined;
  const input = <input id={id} aria-describedby={hintId} className={cx(styles.input, className)} {...inputProps} />;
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
      {hint && (
        <span id={hintId} className={styles.hint}>
          {hint}
        </span>
      )}
    </div>
  );
}

type ButtonVariant = "primary" | "secondary" | "quiet" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: IconName;
  /** Occupe toute la largeur disponible (formulaires sur mobile). */
  block?: boolean;
}

export function Button({
  variant = "primary",
  icon,
  block = false,
  className,
  children,
  type = "button",
  ...props
}: Readonly<ButtonProps>) {
  return (
    <button type={type} className={cx(styles.button, styles[variant], block && styles.block, className)} {...props}>
      {icon && <Icon name={icon} size={18} />}
      {children}
    </button>
  );
}

/** Conservé pour la lisibilité des formulaires : bouton principal pleine largeur. */
export function PrimaryButton(props: Readonly<Omit<ButtonProps, "variant" | "block">>) {
  return <Button variant="primary" block {...props} />;
}

interface SwitchProps {
  id: string;
  label: string;
  description?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

/** Interrupteur accessible (`role="switch"`) pour les réglages binaires. */
export function Switch({ id, label, description, checked, disabled, onChange }: Readonly<SwitchProps>) {
  const descriptionId = description ? `${id}-description` : undefined;
  return (
    <div className={styles.switchRow}>
      <div>
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        {description && (
          <p id={descriptionId} className={styles.hint}>
            {description}
          </p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={descriptionId}
        disabled={disabled}
        className={styles.switch}
        onClick={() => onChange(!checked)}
      >
        <span className={styles.switchThumb} />
      </button>
    </div>
  );
}

export function Alert({ children, action }: Readonly<{ children: ReactNode; action?: ReactNode }>) {
  return (
    <div className={styles.alert} role="alert">
      <span>{children}</span>
      {action}
    </div>
  );
}

/** Message positif (ex. « Mot de passe modifié. »). */
export function SuccessMessage({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <p className={styles.success} role="status">
      {children}
    </p>
  );
}
