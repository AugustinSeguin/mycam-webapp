import { Button } from "@/shared/ui/Form";
import { Icon } from "@/shared/ui/Icon";
import { useNotificationPermission } from "./useNotificationPermission";
import styles from "./NotificationPrompt.module.css";

/** Invitation à recevoir les alertes sur cet appareil, tant que la question n'a pas été posée. */
export function NotificationPrompt() {
  const { permission, request } = useNotificationPermission();
  if (permission !== "default") return null;

  return (
    <aside className={styles.prompt}>
      <Icon name="bell" size={22} />
      <p className={styles.text}>
        Recevez une notification quand une caméra détecte un mouvement, même si MyCam est en arrière-plan.
      </p>
      <Button variant="secondary" onClick={() => void request()}>
        Activer les notifications
      </Button>
    </aside>
  );
}
