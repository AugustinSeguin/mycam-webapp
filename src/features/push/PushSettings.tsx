import { Alert, Switch } from "@/shared/ui/Form";
import { DeniedHelp, IosInstallSteps } from "./PushHelp";
import { usePushNotifications } from "./usePushNotifications";

const DESCRIPTION =
  "Une notification à chaque mouvement détecté par vos caméras, même quand MyCam est fermée. " +
  "Réglage propre à cet appareil ; les alertes de chaque caméra se règlent sur sa page.";

/** Réglage « Notifications sur cet appareil » de la page Mon compte. */
export function PushSettings() {
  const { status, busy, error, enable, disable } = usePushNotifications();

  if (status === "loading") return <p>Vérification…</p>;
  if (status === "ios-needs-install") return <IosInstallSteps />;
  if (status === "unsupported") {
    return <p>Ce navigateur ne permet pas les notifications. Utilisez Chrome, Edge, Firefox ou Safari récent.</p>;
  }
  if (status === "server-disabled") {
    return <p>Les notifications ne sont pas encore disponibles sur ce serveur.</p>;
  }

  return (
    <>
      <Switch
        id="push-notifications"
        label="Notifications sur cet appareil"
        description={DESCRIPTION}
        checked={status === "on"}
        disabled={busy || status === "denied"}
        onChange={(checked) => void (checked ? enable() : disable())}
      />
      {status === "denied" && <DeniedHelp />}
      {error && <Alert>{error}</Alert>}
    </>
  );
}
