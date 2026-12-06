import { useState, type FormEvent } from "react";
import { errorMessage } from "@/shared/api/httpClient";
import { Alert, Button, SuccessMessage, TextField } from "@/shared/ui/Form";
import formStyles from "@/shared/ui/form.module.css";
import { accountApi } from "./accountApi";

const MIN_LENGTH = 12; // même règle que l'API (longueur plutôt que complexité)

const validate = (next: string, confirmation: string): string => {
  if (next.length < MIN_LENGTH) return `Le nouveau mot de passe doit contenir au moins ${MIN_LENGTH} caractères.`;
  if (next !== confirmation) return "Les deux saisies du nouveau mot de passe sont différentes.";
  return "";
};

export function ChangePasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setDone(false);
    const problem = validate(next, confirmation);
    setError(problem);
    if (problem) return;

    setSaving(true);
    try {
      await accountApi.changePassword(current, next);
      setCurrent("");
      setNext("");
      setConfirmation("");
      setDone(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className={formStyles.form}>
      {error && <Alert>{error}</Alert>}
      {done && <SuccessMessage>Mot de passe modifié. Vos autres appareils ont été déconnectés.</SuccessMessage>}
      <TextField
        id="current-password"
        label="Mot de passe actuel"
        type="password"
        autoComplete="current-password"
        value={current}
        onChange={(e) => setCurrent(e.target.value)}
        required
        disabled={saving}
      />
      <TextField
        id="new-password"
        label="Nouveau mot de passe"
        type="password"
        autoComplete="new-password"
        hint={`Au moins ${MIN_LENGTH} caractères. Une phrase facile à retenir fonctionne très bien.`}
        value={next}
        onChange={(e) => setNext(e.target.value)}
        required
        disabled={saving}
      />
      <TextField
        id="confirm-password"
        label="Confirmer le nouveau mot de passe"
        type="password"
        autoComplete="new-password"
        value={confirmation}
        onChange={(e) => setConfirmation(e.target.value)}
        required
        disabled={saving}
      />
      <div>
        <Button type="submit" disabled={saving}>
          {saving ? "Modification…" : "Modifier le mot de passe"}
        </Button>
      </div>
    </form>
  );
}
