import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { redirectTarget } from "@/app/redirect";
import { errorMessage } from "@/shared/api/httpClient";
import { BrandMark } from "@/shared/ui/BrandMark";
import { Alert, PasswordField, PrimaryButton, TextField } from "@/shared/ui/Form";
import formStyles from "@/shared/ui/form.module.css";
import { useAuth } from "./authContext";
import styles from "./LoginPage.module.css";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
          <PasswordField
            id="password"
            label="Mot de passe"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loading}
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
