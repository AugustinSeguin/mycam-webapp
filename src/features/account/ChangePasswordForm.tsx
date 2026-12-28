import { Alert, Button, PasswordField, SuccessMessage } from "@/shared/ui/Form";
import formStyles from "@/shared/ui/form.module.css";
import { PASSWORD_MIN_LENGTH } from "./passwordRules";
import { usePasswordChangeForm } from "./usePasswordChangeForm";

export function ChangePasswordForm() {
  const { fieldProps, submit, revealErrors, error, saving, done } = usePasswordChangeForm();

  return (
    <form onSubmit={submit} className={formStyles.form} noValidate>
      {error && <Alert>{error}</Alert>}
      {done && <SuccessMessage>Mot de passe modifié. Vos autres appareils ont été déconnectés.</SuccessMessage>}
      <PasswordField
        id="current-password"
        label="Mot de passe actuel"
        autoComplete="current-password"
        required
        {...fieldProps("current")}
      />
      <PasswordField
        id="new-password"
        label="Nouveau mot de passe"
        autoComplete="new-password"
        hint={`Au moins ${PASSWORD_MIN_LENGTH} caractères. Une phrase facile à retenir fonctionne très bien.`}
        required
        minLength={PASSWORD_MIN_LENGTH}
        {...fieldProps("next")}
      />
      <PasswordField
        id="confirm-password"
        label="Confirmer le nouveau mot de passe"
        autoComplete="new-password"
        required
        {...fieldProps("confirmation")}
      />
      <div>
        <Button type="submit" disabled={saving} onPointerDown={revealErrors}>
          {saving ? "Modification…" : "Modifier le mot de passe"}
        </Button>
      </div>
    </form>
  );
}
