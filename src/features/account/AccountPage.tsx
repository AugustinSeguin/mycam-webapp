import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/features/auth/authContext";
import { usePwaInstall } from "@/features/pwa/usePwaInstall";
import { useNotificationPermission } from "@/features/realtime/useNotificationPermission";
import { errorMessage } from "@/shared/api/httpClient";
import { ConfirmDialog } from "@/shared/ui/ConfirmDialog";
import { Alert, Button } from "@/shared/ui/Form";
import { PageTitle } from "@/shared/ui/PageTitle";
import { accountApi } from "./accountApi";
import { ChangePasswordForm } from "./ChangePasswordForm";
import styles from "./AccountPage.module.css";

function Section({ id, title, children }: Readonly<{ id: string; title: string; children: ReactNode }>) {
  return (
    <section className={styles.section} aria-labelledby={id}>
      <h2 id={id} className={styles.sectionTitle}>
        {title}
      </h2>
      <div className={styles.sectionBody}>{children}</div>
    </section>
  );
}

const PERMISSION_TEXT = {
  granted: "Les notifications sont activées sur cet appareil.",
  denied: "Les notifications sont bloquées. Autorisez-les pour MyCam dans les réglages de votre navigateur.",
  unsupported: "Ce navigateur ne permet pas les notifications. Installez l'application pour les recevoir.",
  default: "Recevez une notification quand une caméra détecte un mouvement.",
} as const;

function NotificationsSection() {
  const { permission, request } = useNotificationPermission();
  return (
    <Section id="account-notifications" title="Notifications">
      <p>{PERMISSION_TEXT[permission]}</p>
      {permission === "default" && (
        <div>
          <Button variant="secondary" icon="bell" onClick={() => void request()}>
            Activer les notifications
          </Button>
        </div>
      )}
    </Section>
  );
}

function InstallSection() {
  const { canInstall, install } = usePwaInstall();
  return (
    <Section id="account-install" title="Application">
      {canInstall ? (
        <>
          <p>Installez MyCam pour l'ouvrir comme une application, depuis l'écran d'accueil ou le bureau.</p>
          <div>
            <Button variant="secondary" icon="download" onClick={() => void install()}>
              Installer l'application
            </Button>
          </div>
        </>
      ) : (
        <p>
          Sur iPhone : touchez <strong>Partager</strong>, puis <strong>Sur l'écran d'accueil</strong>. Si MyCam est déjà
          installée, rien à faire.
        </p>
      )}
    </Section>
  );
}

function SessionsSection() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");

  const signOut = async () => {
    await logout();
    navigate("/");
  };

  const signOutEverywhere = async () => {
    try {
      await accountApi.logoutEverywhere();
      await signOut();
    } catch (err) {
      setConfirming(false);
      setError(errorMessage(err));
    }
  };

  return (
    <Section id="account-sessions" title="Connexion">
      <p>Téléphone perdu ou ordinateur prêté ? Déconnectez tous les appareils d'un coup.</p>
      {error && <Alert>{error}</Alert>}
      <div className={styles.buttons}>
        <Button variant="secondary" icon="logout" onClick={() => void signOut()}>
          Se déconnecter
        </Button>
        <Button variant="danger" onClick={() => setConfirming(true)}>
          Déconnecter tous les appareils
        </Button>
      </div>
      {confirming && (
        <ConfirmDialog
          title="Déconnecter tous les appareils ?"
          confirmLabel="Tout déconnecter"
          onConfirm={() => void signOutEverywhere()}
          onCancel={() => setConfirming(false)}
        >
          Chaque appareil, y compris celui-ci, devra se reconnecter avec votre mot de passe.
        </ConfirmDialog>
      )}
    </Section>
  );
}

export function AccountPage() {
  const { user } = useAuth();
  return (
    <>
      <PageTitle
        title="Mon compte"
        description={user ? `Connecté(e) en tant que ${user.firstname} ${user.lastname} (${user.email}).` : undefined}
      />
      <div className={styles.sections}>
        <NotificationsSection />
        <InstallSection />
        <Section id="account-password" title="Mot de passe">
          <ChangePasswordForm />
        </Section>
        <SessionsSection />
      </div>
    </>
  );
}
