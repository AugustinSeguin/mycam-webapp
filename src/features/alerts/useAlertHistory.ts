import { useCallback, useEffect, useState } from "react";
import { camerasApi, type CameraAlert } from "@/features/cameras/camerasApi";
import { useRealtime } from "@/features/realtime/realtimeContext";
import { errorMessage } from "@/shared/api/httpClient";

const PAGE_SIZE = 10;

interface HistoryState {
  alerts: CameraAlert[];
  loading: boolean;
  hasMore: boolean;
  error: string;
}

const INITIAL_STATE: HistoryState = { alerts: [], loading: true, hasMore: false, error: "" };

/**
 * Historique des alertes d'une caméra, du plus récent au plus ancien :
 * première page au chargement, pages suivantes à la demande, nouvelles alertes ajoutées en tête en direct.
 */
export const useAlertHistory = (cameraId: number) => {
  const { subscribeNotifications } = useRealtime();
  const [state, setState] = useState<HistoryState>(INITIAL_STATE);

  const fetchPage = useCallback(
    (before?: string) =>
      camerasApi.alerts(cameraId, PAGE_SIZE, before).then(
        (page) =>
          setState((current) => ({
            alerts: before ? [...current.alerts, ...page] : page,
            hasMore: page.length === PAGE_SIZE,
            loading: false,
            error: "",
          })),
        (err: unknown) => setState((current) => ({ ...current, loading: false, error: errorMessage(err) })),
      ),
    [cameraId],
  );

  useEffect(() => {
    void fetchPage();
  }, [fetchPage]);

  useEffect(
    () =>
      subscribeNotifications(({ cameraId: sourceId, id, type, message, createdAt }) => {
        if (sourceId !== cameraId) return;
        setState((current) => ({ ...current, alerts: [{ id, type, message, createdAt }, ...current.alerts] }));
      }),
    [subscribeNotifications, cameraId],
  );

  /** Page suivante (ou nouvelle tentative de la première après une erreur). */
  const loadMore = useCallback(() => {
    setState((current) => ({ ...current, loading: true, error: "" }));
    void fetchPage(state.alerts.at(-1)?.createdAt);
  }, [fetchPage, state.alerts]);

  return { ...state, loadMore };
};
