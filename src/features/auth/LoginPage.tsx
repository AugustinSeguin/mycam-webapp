import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { redirectTarget } from "@/app/redirect";
import { errorMessage } from "@/shared/api/httpClient";
import { BrandMark } from "@/shared/ui/BrandMark";
import { Alert, PrimaryButton, TextField } from "@/shared/ui/Form";
import formStyles from "@/shared/ui/form.module.css";
import { Icon } from "@/shared/ui/Icon";
import { useAuth } from "./authContext";
import styles from "./LoginPage.module.css";

function PasswordToggle({
  visible,
  disabled,
  onToggle,
}: Readonly<{ visible: boolean; disabled: boolean; onToggle: () => void }>) {
  return (
    <button
      type="button"
      className={styles.passwordToggle}
      onClick={onToggle}
      disabled={disabled}
      aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
      aria-pressed={visible}
    >
      <Icon name={visible ? "eyeOff" : "eye"} size={20} />
    </button>
  );
}

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate(redirectTarget(location.state), { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <section className={styles.intro}>
        <BrandMark tone="light" size="large" />
        <p className={styles.tagline}>Gardez un œil sur la maison, où que vous soyez.</p>
        <p className={styles.author}>Auteur : Augustin SEGUIN</p>
      </section>

      <main className={styles.panel}>
        <form onSubmit={handleSubmit} className={`${formStyles.form} ${styles.form}`}>
          <h1 className={styles.title}>Connexion</h1>
          {error && <Alert>{error}</Alert>}
          <TextField
            id="email"
            label="Adresse e-mail"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={loading}
          />
          <TextField
            id="password"
            label="Mot de passe"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loading}
            adornment={
              <PasswordToggle
                visible={showPassword}
                disabled={loading}
                onToggle={() => setShowPassword((visible) => !visible)}
              />
            }
          />
          <PrimaryButton type="submit" disabled={loading}>
            {loading ? "Connexion…" : "Se connecter"}
          </PrimaryButton>
          <p className={styles.help}>Mot de passe oublié ? Demandez à la personne qui vous a installé MyCam.</p>
        </form>
      </main>
    </div>
  );
}
