import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { errorMessage } from "@/shared/api/httpClient";
import { Alert, PrimaryButton, TextField } from "@/shared/ui/Form";
import formStyles from "@/shared/ui/form.module.css";
import { PageHeader } from "@/shared/ui/PageHeader";
import { camerasApi } from "./camerasApi";
import styles from "./AddCameraPage.module.css";

/** Ajout d'une caméra par le code d'appairage imprimé sur son étiquette. */
export function AddCameraPage() {
  const [name, setName] = useState("");
  const [pairingCode, setPairingCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await camerasApi.pair(pairingCode, name);
      navigate("/home");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      <PageHeader title="Ajouter une caméra" onBack={() => navigate("/home")} />

      <form onSubmit={handleSubmit} className={`${formStyles.form} ${styles.form}`}>
        {error && <Alert>{error}</Alert>}
        <TextField
          id="name"
          label="Nom de la caméra"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex : Salon"
          maxLength={60}
          required
          disabled={loading}
        />
        <TextField
          id="pairingCode"
          label="Code d'appairage"
          value={pairingCode}
          onChange={(e) => setPairingCode(e.target.value.toUpperCase())}
          placeholder="XXXX-XXXX-XXXX"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={32}
          required
          disabled={loading}
          hint="Le code est imprimé sur l'étiquette fournie avec la caméra."
        />
        <PrimaryButton type="submit" disabled={loading}>
          {loading ? "Ajout..." : "Ajouter la caméra"}
        </PrimaryButton>
      </form>
    </main>
  );
}
