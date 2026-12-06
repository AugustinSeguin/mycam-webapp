import { useState, type FormEvent } from "react";
import { errorMessage } from "@/shared/api/httpClient";
import { ConfirmDialog } from "@/shared/ui/ConfirmDialog";
import { Alert, Button, SuccessMessage, Switch, TextField } from "@/shared/ui/Form";
import type { Camera, CameraChanges } from "./camerasApi";
import styles from "./CameraSettings.module.css";

interface CameraSettingsProps {
  camera: Camera;
  onUpdate: (changes: CameraChanges) => Promise<void>;
  onRemove: () => Promise<void>;
}

function RenameForm({ camera, onUpdate }: Readonly<Pick<CameraSettingsProps, "camera" | "onUpdate">>) {
  const [name, setName] = useState(camera.name);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const changed = name.trim() !== "" && name.trim() !== camera.name;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await onUpdate({ name: name.trim() });
      setFeedback({ ok: true, text: "Nom enregistré." });
    } catch (err) {
      setFeedback({ ok: false, text: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className={styles.rename}>
      <TextField
        id="camera-name"
        label="Nom de la caméra"
        value={name}
        maxLength={60}
        required
        disabled={saving}
        onChange={(event) => setName(event.target.value)}
      />
      {changed && (
        <Button type="submit" disabled={saving}>
          {saving ? "Enregistrement…" : "Enregistrer le nom"}
        </Button>
      )}
      {feedback && (feedback.ok ? <SuccessMessage>{feedback.text}</SuccessMessage> : <Alert>{feedback.text}</Alert>)}
    </form>
  );
}

function AlertsToggle({ camera, onUpdate }: Readonly<Pick<CameraSettingsProps, "camera" | "onUpdate">>) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const toggle = async (alertsEnabled: boolean) => {
    setSaving(true);
    setError("");
    try {
      await onUpdate({ alertsEnabled });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Switch
        id="camera-alerts"
        label="Alertes de mouvement"
        description="Recevoir une alerte quand cette caméra détecte un mouvement."
        checked={camera.alertsEnabled}
        disabled={saving}
        onChange={(checked) => void toggle(checked)}
      />
      {error && <Alert>{error}</Alert>}
    </>
  );
}

/** Réglages personnels d'une caméra. Le renommage est réservé à son propriétaire (règle de l'API). */
export function CameraSettings({ camera, onUpdate, onRemove }: Readonly<CameraSettingsProps>) {
  const [confirming, setConfirming] = useState(false);
  const [removeError, setRemoveError] = useState("");

  const confirmRemoval = async () => {
    try {
      await onRemove();
    } catch (err) {
      setConfirming(false);
      setRemoveError(errorMessage(err));
    }
  };

  return (
    <section className={styles.settings} aria-labelledby="camera-settings-title">
      <h2 id="camera-settings-title" className={styles.title}>
        Réglages
      </h2>

      {camera.role === "owner" ? (
        <RenameForm key={camera.name} camera={camera} onUpdate={onUpdate} />
      ) : (
        <p className={styles.note}>Cette caméra est partagée avec vous : seul son propriétaire peut la renommer.</p>
      )}

      <AlertsToggle camera={camera} onUpdate={onUpdate} />

      <div className={styles.removal}>
        <Button variant="danger" icon="trash" onClick={() => setConfirming(true)}>
          Retirer de mon compte
        </Button>
        {removeError && <Alert>{removeError}</Alert>}
      </div>

      {confirming && (
        <ConfirmDialog
          title={`Retirer « ${camera.name} » ?`}
          confirmLabel="Retirer la caméra"
          onConfirm={() => void confirmRemoval()}
          onCancel={() => setConfirming(false)}
        >
          Elle disparaîtra de votre liste et vous ne recevrez plus ses alertes. Pour la rajouter plus tard, il faudra
          son code d'appairage.
        </ConfirmDialog>
      )}
    </section>
  );
}
