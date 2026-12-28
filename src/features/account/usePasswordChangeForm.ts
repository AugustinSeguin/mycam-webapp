import { useState, type ChangeEvent, type FormEvent } from "react";
import { ApiError, errorMessage } from "@/shared/api/httpClient";
import { accountApi } from "./accountApi";
import { hasErrors, validatePasswordChange, type PasswordChange, type PasswordErrors } from "./passwordRules";

type Field = keyof PasswordChange;

const EMPTY: PasswordChange = { current: "", next: "", confirmation: "" };

/**
 * État du formulaire « changer le mot de passe ».
 * Un champ affiche son erreur une fois quitté ou après une tentative d'envoi, puis elle suit la frappe.
 */
export function usePasswordChangeForm() {
  const [values, setValues] = useState<PasswordChange>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<PasswordErrors>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const errors = validatePasswordChange(values);

  const fieldProps = (field: Field) => ({
    value: values[field],
    error: serverErrors[field] ?? (submitted || touched[field] ? errors[field] : undefined),
    disabled: saving,
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      setValues((previous) => ({ ...previous, [field]: event.target.value }));
      setServerErrors((previous) => ({ ...previous, [field]: undefined }));
      setDone(false);
    },
    onBlur: () => setTouched((previous) => ({ ...previous, [field]: true })),
  });

  // Appelé dès l'appui sur « Modifier » : si le champ quitté affiche une erreur, le bouton se décale
  // et le clic peut être perdu ; toutes les erreurs sont donc déjà visibles à ce moment-là.
  const revealErrors = () => setSubmitted(true);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    setDone(false);
    setError("");
    if (hasErrors(errors)) return;

    setSaving(true);
    try {
      await accountApi.changePassword(values.current, values.next);
      setValues(EMPTY);
      setTouched({});
      setSubmitted(false);
      setDone(true);
    } catch (err) {
      if (err instanceof ApiError && err.code === "WRONG_PASSWORD") setServerErrors({ current: err.message });
      else setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return { fieldProps, submit, revealErrors, error, saving, done };
}
