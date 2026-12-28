import { useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { Icon, type IconName } from "./Icon";
import styles from "./form.module.css";

/** Composants de formulaire partagés : un seul style pour tous les écrans. */

const cx = (...names: Array<string | false | undefined>) => names.filter(Boolean).join(" ");

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  hint?: ReactNode;
  /** Message d'erreur du champ : affiché sous le champ et annoncé par les lecteurs d'écran. */
  error?: string;
  /** Élément affiché dans le champ, à droite (ex. bouton « afficher le mot de passe »). */
  adornment?: ReactNode;
}

export function TextField({ id, label, hint, error, adornment, className, ...inputProps }: Readonly<TextFieldProps>) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;
  const input = (
    <input
      id={id}
      aria-describedby={describedBy}
      aria-invalid={error ? true : undefined}
      className={cx(styles.input, error && styles.inputInvalid, className)}
      {...inputProps}
    />
  );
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
      {error && (
        <span id={errorId} className={styles.fieldError} role="alert">
          {error}
        </span>
      )}
      {hint && (
        <span id={hintId} className={styles.hint}>
          {hint}
        </span>
      )}
    </div>
  );
}

type PasswordFieldProps = Omit<TextFieldProps, "type" | "adornment">;

/** Champ mot de passe avec un bouton « œil » pour afficher / masquer la saisie. */
export function PasswordField({ disabled, ...props }: Readonly<PasswordFieldProps>) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      disabled={disabled}
      autoCapitalize="off"
      autoCorrect="off"
      spellCheck={false}
      adornment={
        <button
          type="button"
          className={styles.passwordToggle}
          onClick={() => setVisible((shown) => !shown)}
          disabled={disabled}
          aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          aria-controls={props.id}
          aria-pressed={visible}
        >
          <Icon name={visible ? "eyeOff" : "eye"} size={20} />
        </button>
      }
    />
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
