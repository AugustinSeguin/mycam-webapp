import { formatTime, groupByDay } from "@/shared/format/dates";
import { Alert, Button } from "@/shared/ui/Form";
import { useAlertHistory } from "./useAlertHistory";
import styles from "./AlertHistory.module.css";

/** Journal des mouvements détectés par une caméra, regroupés par jour. */
export function AlertHistory({ cameraId }: Readonly<{ cameraId: number }>) {
  const { alerts, loading, hasMore, error, loadMore } = useAlertHistory(cameraId);
  const groups = groupByDay(alerts, (alert) => new Date(alert.createdAt));

  return (
    <section className={styles.history} aria-labelledby="alert-history-title">
      <h2 id="alert-history-title" className={styles.title}>
        Alertes récentes
      </h2>

      {error && (
        <Alert
          action={
            <Button variant="quiet" onClick={loadMore}>
              Réessayer
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {!loading && !error && alerts.length === 0 && (
        <p className={styles.empty}>Aucun mouvement détecté pour l'instant. Les alertes apparaîtront ici.</p>
      )}

      {groups.map((group) => (
        <div key={group.label} className={styles.day}>
          <h3 className={styles.dayLabel}>{group.label}</h3>
          <ol className={styles.list}>
            {group.items.map((alert) => (
              <li key={alert.id} className={styles.item}>
                <time dateTime={alert.createdAt} className={styles.time}>
                  {formatTime(new Date(alert.createdAt))}
                </time>
                <span>{alert.message}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}

      {loading && <p className={styles.empty}>Chargement…</p>}
      {hasMore && !loading && (
        <Button variant="secondary" block onClick={loadMore}>
          Afficher les alertes plus anciennes
        </Button>
      )}
    </section>
  );
}
