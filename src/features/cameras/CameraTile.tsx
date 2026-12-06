import { Link } from "react-router-dom";
import { offlineSinceLabel } from "@/shared/format/dates";
import { Icon } from "@/shared/ui/Icon";
import { StatusDot } from "@/shared/ui/StatusDot";
import type { CameraView } from "./useCameras";
import styles from "./CameraTile.module.css";

/** Vignette d'une caméra : un « écran » qui dit d'un coup d'œil si l'on peut regarder le direct. */
export function CameraTile({ camera }: Readonly<{ camera: CameraView }>) {
  return (
    <li>
      <Link to={`/cameras/${camera.id}`} className={styles.tile}>
        <div className={`${styles.screen} ${camera.isOnline ? styles.online : styles.offline}`}>
          <StatusDot online={camera.isOnline} className={styles.status} />
          {camera.isOnline ? (
            <span className={styles.cue}>
              <Icon name="eye" size={22} />
              Voir le direct
            </span>
          ) : (
            <span className={styles.cue}>
              <Icon name="wifi" size={22} />
              {offlineSinceLabel(camera.lastSeenAt)}
            </span>
          )}
        </div>
        <div className={styles.meta}>
          <span className={styles.name}>{camera.name}</span>
          <span className={styles.details}>
            <span className={styles.alerts}>
              <Icon name={camera.alertsEnabled ? "bell" : "bellOff"} size={16} />
              {camera.alertsEnabled ? "Alertes activées" : "Alertes coupées"}
            </span>
            {camera.role === "viewer" && <span>Partagée avec vous</span>}
          </span>
        </div>
      </Link>
    </li>
  );
}
