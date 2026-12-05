import { io, type Socket } from "socket.io-client";
import { API_URL } from "@/shared/api/httpClient";

/** Évènements poussés par l'API (voir mycam-api/docs/API.md). */
export interface NotificationEvent {
  id: number;
  cameraId: number;
  cameraName: string;
  type: string;
  message: string;
  createdAt: string;
}

export interface CameraStatusEvent {
  cameraId: number;
  online: boolean;
}

export interface RealtimeHandlers {
  onNotification: (notification: NotificationEvent) => void;
  onCameraStatus: (status: CameraStatusEvent) => void;
}

/**
 * Connexion Socket.IO authentifiée par le cookie de session.
 * Le serveur décide seul des caméras suivies : aucun abonnement côté client.
 */
export const connectRealtime = (handlers: RealtimeHandlers): (() => void) => {
  const socket: Socket = io(API_URL, { withCredentials: true, transports: ["websocket", "polling"] });
  socket.on("notification", handlers.onNotification);
  socket.on("camera:status", handlers.onCameraStatus);
  return () => {
    socket.disconnect();
  };
};
