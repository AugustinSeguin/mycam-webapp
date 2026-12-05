import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { errorMessage } from "@/shared/api/httpClient";
import { Alert, PrimaryButton, TextField } from "@/shared/ui/Form";
import formStyles from "@/shared/ui/form.module.css";
import { useAuth } from "./authContext";
import styles from "./LoginPage.module.css";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/home");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const passwordToggle = (
    <button
      type="button"
      className={styles.passwordToggle}
      onClick={() => setShowPassword((visible) => !visible)}
      disabled={loading}
      aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
    >
      {showPassword ? "🙈" : "👁️"}
    </button>
  );

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <img src="/logo.png" alt="" className={styles.logo} />
          <h1 className={styles.title}>MyCam</h1>
          <p className={styles.subtitle}>Surveillance en temps réel</p>
          <p className={styles.subtitle}>Auteur : Augustin SEGUIN</p>
        </div>

        <form onSubmit={handleSubmit} className={formStyles.form}>
          {error && <Alert>{error}</Alert>}
          <TextField
            id="email"
            label="Email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="votre@email.com"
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
            placeholder="••••••••"
            required
            disabled={loading}
            adornment={passwordToggle}
          />
          <PrimaryButton type="submit" disabled={loading}>
            {loading ? "Connexion..." : "Se connecter"}
          </PrimaryButton>
        </form>
      </div>
    </main>
  );
}
