import { useEffect } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/features/auth/authContext";
import { pushManager } from "@/features/push/pushManager";
import { useRealtime } from "@/features/realtime/realtimeContext";
import { BrandMark } from "@/shared/ui/BrandMark";
import { Icon, type IconName } from "@/shared/ui/Icon";
import { Toast } from "@/shared/ui/Toast";
import styles from "./AppShell.module.css";

/** `sections` : débuts d'adresse qui appartiennent à l'entrée (une caméra fait partie de « Caméras »). */
const NAV_ITEMS: ReadonlyArray<{ to: string; label: string; icon: IconName; sections: readonly string[] }> = [
  { to: "/home", label: "Caméras", icon: "camera", sections: ["/home", "/cameras/", "/add-camera"] },
  { to: "/account", label: "Mon compte", icon: "user", sections: ["/account"] },
];

/**
 * Structure des pages connectées : navigation latérale sur grand écran,
 * barre d'onglets en bas sur téléphone, et alerte temps réel commune à tous les écrans.
 */
export function AppShell() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { lastNotification, dismissNotification } = useRealtime();
  const { pathname } = useLocation();

  // Réabonne cet appareil si le serveur l'a oublié (mot de passe changé, abonnement nettoyé…).
  useEffect(() => {
    void pushManager.resync();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const openAlertCamera = () => {
    if (!lastNotification) return;
    navigate(`/cameras/${lastNotification.cameraId}`);
    dismissNotification();
  };

  return (
    <div className={styles.shell}>
      <a href="#contenu" className={styles.skipLink}>
        Aller au contenu
      </a>

      <nav className={styles.nav} aria-label="Navigation principale">
        <div className={styles.brand}>
          <BrandMark tone="light" />
        </div>
        <ul className={styles.navList}>
          {NAV_ITEMS.map((item) => {
            const isActive = item.sections.some((section) => pathname.startsWith(section));
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={`${styles.navLink} ${isActive ? styles.active : ""}`}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon name={item.icon} size={22} />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
        <div className={styles.navFooter}>
          <p className={styles.userName}>{user ? `${user.firstname} ${user.lastname}` : ""}</p>
          <button type="button" className={styles.logout} onClick={handleLogout}>
            <Icon name="logout" size={18} />
            Se déconnecter
          </button>
        </div>
      </nav>

      <main id="contenu" className={styles.content} tabIndex={-1}>
        <Outlet />
      </main>

      {lastNotification && (
        <Toast
          title={`${lastNotification.cameraName} : ${lastNotification.message.toLowerCase()}`}
          message="À l'instant"
          actionLabel="Voir"
          onAction={openAlertCamera}
          onClose={dismissNotification}
        />
      )}
    </div>
  );
}
