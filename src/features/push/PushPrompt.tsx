import { useState } from "react";
import { storage } from "@/shared/storage";
import { Alert, Button } from "@/shared/ui/Form";
import { Icon } from "@/shared/ui/Icon";
import { IosInstallSteps } from "./PushHelp";
import { usePushNotifications } from "./usePushNotifications";
import styles from "./PushPrompt.module.css";

/** Invitation de l'accueil, tant que les notifications ne sont ni activées ni repoussées par l'utilisateur. */
export function PushPrompt() {
  const { status, busy, error, enable } = usePushNotifications();
  const [dismissed, setDismissed] = useState(() => storage.read("pushPromptDismissed", false));

  if (dismissed || (status !== "off" && status !== "ios-needs-install")) return null;

  const dismiss = () => {
    storage.write("pushPromptDismissed", true);
    setDismissed(true);
  };

  return (
    <aside className={styles.prompt} aria-label="Notifications">
      <Icon name="bell" size={22} />
      <div className={styles.text}>
        <p>
          <strong>Soyez prévenu en cas de mouvement,</strong> même quand MyCam est fermée.
        </p>
        {status === "ios-needs-install" && <IosInstallSteps />}
        {error && <Alert>{error}</Alert>}
      </div>
      <div className={styles.actions}>
        {status === "off" && (
          <Button variant="primary" onClick={() => void enable()} disabled={busy}>
            {busy ? "Activation…" : "Activer les notifications"}
          </Button>
        )}
        <Button variant="quiet" onClick={dismiss}>
          Plus tard
        </Button>
      </div>
    </aside>
  );
}
