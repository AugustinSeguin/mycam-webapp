import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.tsx";
import { useRealtime } from "../auth/RealtimeContext.tsx";
import { cameraApi, type Camera } from "../services/api.ts";
import "./Home.css";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function Home() {
  const { user, logout } = useAuth();
  const { lastNotification: notification, cameraStatus } = useRealtime();
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<Camera | null>(null);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if ("Notification" in globalThis && Notification.permission === "default") {
      void Notification.requestPermission();
    }

    void loadCameras();

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as InstallPromptEvent);
    };
    globalThis.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    return () => globalThis.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
  }, []);

  const loadCameras = async () => {
    try {
      setLoading(true);
      setCameras(await cameraApi.list());
    } catch (err) {
      setError((err as Error).message);
      setCameras(cameraApi.cached()); // affichage hors ligne
    } finally {
      setLoading(false);
    }
  };

  const isOnline = (camera: Camera) => cameraStatus[camera.id] ?? camera.online;

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const handleAddCamera = () => {
    navigate("/add-camera");
  };

  const handleCameraClick = (camera: Camera) => {
    navigate(`/stream/${camera.id}`);
  };

  const handleDeleteClick = (e: React.MouseEvent, camera: Camera) => {
    e.stopPropagation();
    setDeleteConfirm(camera);
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;

    try {
      await cameraApi.remove(deleteConfirm.id);
      setCameras(cameras.filter((cam) => cam.id !== deleteConfirm.id));
      setDeleteConfirm(null);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleInstallApp = async () => {
    if (installPrompt) {
      // En développement, ne pas afficher de prompt
      if (import.meta.env.DEV) {
        alert("La PWA sera disponible en production (HTTPS requis)");
        return;
      }

      installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === "accepted") {
        setInstallPrompt(null);
      }
    }
  };

  if (loading) {
    return (
      <div className="home-container">
        <div className="loading">
          <img src="/logo.png" alt="MyCam" className="loading-logo" />
          <p>Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="home-container">
      {/* Notification toast */}
      {notification && (
        <div className="notification-toast">
          <div className="notification-icon">🔔</div>
          <div className="notification-content">
            <strong>{notification?.cameraName}</strong>
            <p>{notification?.message}</p>
          </div>
        </div>
      )}

      {/* Top bar */}
      <header className="home-topbar">
        <div className="topbar-left">
          {installPrompt && (
            <button
              className="topbar-button install"
              onClick={handleInstallApp}
            >
              <span>📲</span> Télécharger PWA
            </button>
          )}
        </div>
        <div className="topbar-right">
          <button className="topbar-button logout" onClick={handleLogout}>
            Déconnexion
          </button>
        </div>
      </header>

      {/* Greeting */}
      <section className="greeting-section">
        <h1>Bonjour {user?.firstname}</h1>
      </section>

      {/* Error message */}
      {error && <div className="error-banner">{error}</div>}

      {/* Cameras grid */}
      <section className="cameras-section">
        <div className="cameras-grid">
          {cameras.map((camera) => (
            <div
              key={camera.id}
              className="camera-card"
              onClick={() => handleCameraClick(camera)}
            >
              <div className="camera-preview">
                <img src="/logo.png" alt="Camera" className="camera-logo" />
              </div>
              <div className="camera-info">
                <h3>{camera.name}</h3>
                <span className={`camera-status ${isOnline(camera) ? "online" : "offline"}`}>
                  {isOnline(camera) ? "En ligne" : "Hors ligne"}
                </span>
              </div>
              <button
                className="delete-button"
                onClick={(e) => handleDeleteClick(e, camera)}
                title="Retirer de mon compte"
                aria-label={`Retirer ${camera.name} de mon compte`}
              >
                🗑️
              </button>
            </div>
          ))}

          {/* Add camera card */}
          <div className="camera-card add-card" onClick={handleAddCamera}>
            <div className="camera-preview add-preview">
              <span className="add-icon">+</span>
            </div>
            <div className="camera-info">
              <h3>Ajouter</h3>
            </div>
          </div>
        </div>
      </section>

      {/* Delete confirmation modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Confirmer la suppression</h3>
            <p>
              Voulez-vous vraiment retirer la caméra{" "}
              <strong>{deleteConfirm.name}</strong> ?
            </p>
            <div className="modal-actions">
              <button
                className="modal-cancel"
                onClick={() => setDeleteConfirm(null)}
              >
                Annuler
              </button>
              <button className="modal-confirm" onClick={confirmDelete}>
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
