import { io, type Socket } from "socket.io-client";
import { API_URL } from "./http.ts";

export interface NotificationData {
  id: number;
  cameraId: number;
  cameraName: string;
  type: string;
  message: string;
  createdAt: string;
}

export interface CameraStatus {
  cameraId: number;
  online: boolean;
}

interface RealtimeHandlers {
  onNotification: (notification: NotificationData) => void;
  onCameraStatus: (status: CameraStatus) => void;
}

/**
 * Connexion temps réel authentifiée par le cookie de session (audit C3).
 * Le serveur décide seul des caméras suivies : plus d'abonnement côté client.
 */
let socket: Socket | null = null;

export const realtime = {
  connect(handlers: RealtimeHandlers): void {
    if (socket) return;
    socket = io(API_URL, { withCredentials: true, transports: ["websocket", "polling"] });
    socket.on("notification", handlers.onNotification);
    socket.on("camera:status", handlers.onCameraStatus);
  },

  disconnect(): void {
    socket?.disconnect();
    socket = null;
  },
};
