import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { errorMessage } from "@/shared/api/httpClient";
import { Alert, PrimaryButton, TextField } from "@/shared/ui/Form";
import formStyles from "@/shared/ui/form.module.css";
import { PageTitle } from "@/shared/ui/PageTitle";
import { camerasApi } from "./camerasApi";
import styles from "./AddCameraPage.module.css";

/** Code d'appairage normalisé : majuscules, sans espaces (tel qu'imprimé sur l'étiquette). */
const normalizeCode = (raw: string): string => raw.toUpperCase().replace(/\s+/g, "");

function SetupSteps() {
  return (
    <aside className={styles.steps} aria-labelledby="setup-steps-title">
      <h2 id="setup-steps-title" className={styles.stepsTitle}>
        Avant de commencer
      </h2>
      <ol className={styles.stepList}>
        <li>
          <strong>Branchez la caméra</strong> là où vous voulez surveiller. Si elle a été préparée pour votre Wi-Fi,
          elle se connecte toute seule en une minute.
        </li>
        <li>
          <strong>Sinon, appuyez sur le bouton WPS de votre box</strong> dans les 2 minutes qui suivent le branchement,
          pendant que la petite LED rouge de la caméra clignote.
        </li>
        <li>
          <strong>Box sans bouton WPS ?</strong> Scannez le QR code « Wi-Fi » de l'étiquette avec votre téléphone, puis
          choisissez votre box dans la liste.
        </li>
        <li>
          <strong>Ajoutez-la ici</strong> avec le code de l'étiquette, ou scannez son QR code « Ajouter » : le code sera
          rempli tout seul.
        </li>
      </ol>
    </aside>
  );
}

/** Ajout d'une caméra par son code d'appairage, saisi ou reçu du QR code de l'étiquette (`?code=`). */
export function AddCameraPage() {
  const [searchParams] = useSearchParams();
  const codeFromLabel = normalizeCode(searchParams.get("code") ?? "");
  const [name, setName] = useState("");
  const [pairingCode, setPairingCode] = useState(codeFromLabel);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Le code venant de l'étiquette, il ne reste que le nom à saisir : on y place le curseur.
  useEffect(() => {
    if (codeFromLabel) document.getElementById("name")?.focus();
  }, [codeFromLabel]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const camera = await camerasApi.pair(pairingCode, name.trim());
      navigate(`/cameras/${camera.id}`, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  };

  return (
    <>
      <PageTitle
        title="Ajouter une caméra"
        description={
          codeFromLabel
            ? "Le code de l'étiquette est déjà rempli. Donnez simplement un nom à la caméra."
            : "Le code d'appairage est imprimé sur l'étiquette fournie avec la caméra."
        }
        back={{ to: "/home", label: "Mes caméras" }}
      />

      <div className={styles.layout}>
        <form onSubmit={handleSubmit} className={`${formStyles.form} ${styles.form}`}>
          {error && <Alert>{error}</Alert>}
          <TextField
            id="name"
            label="Nom de la caméra"
            hint="Choisissez un nom qui indique la pièce, par exemple « Salon » ou « Entrée »."
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            required
            disabled={loading}
          />
          <TextField
            id="pairingCode"
            label="Code d'appairage"
            value={pairingCode}
            onChange={(e) => setPairingCode(normalizeCode(e.target.value))}
            placeholder="XXXX-XXXX-XXXX"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            minLength={8}
            maxLength={32}
            required
            disabled={loading}
            className={styles.code}
            hint={codeFromLabel ? "Rempli à partir du QR code de l'étiquette." : undefined}
          />
          <PrimaryButton type="submit" disabled={loading}>
            {loading ? "Ajout en cours…" : "Ajouter la caméra"}
          </PrimaryButton>
        </form>

        <SetupSteps />
      </div>
    </>
  );
}
