import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { cameraApi } from "../services/api.ts";
import "./AddCamera.css";

/**
 * Ajout d'une caméra par son code d'appairage (audit H2) : seul celui qui a
 * l'étiquette de la caméra en main peut l'associer à son compte.
 */
function AddCamera() {
  const [name, setName] = useState("");
  const [pairingCode, setPairingCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await cameraApi.pair(pairingCode, name);
      navigate("/home");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-camera-container">
      <header className="add-camera-header">
        <button className="back-button" onClick={() => navigate("/home")}>
          ← Retour
        </button>
        <h1>Ajouter une caméra</h1>
      </header>

      <form onSubmit={handleSubmit} className="add-camera-form">
        {error && <div className="error-message">{error}</div>}

        <div className="form-group">
          <label htmlFor="name">Nom de la caméra</label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex : Salon"
            maxLength={60}
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="pairingCode">Code d'appairage</label>
          <input
            type="text"
            id="pairingCode"
            value={pairingCode}
            onChange={(e) => setPairingCode(e.target.value.toUpperCase())}
            placeholder="XXXX-XXXX-XXXX"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={32}
            required
            disabled={loading}
          />
          <span className="input-hint">Le code est imprimé sur l'étiquette fournie avec la caméra.</span>
        </div>

        <button type="submit" className="submit-button" disabled={loading}>
          {loading ? "Ajout..." : "Ajouter la caméra"}
        </button>
      </form>
    </div>
  );
}

export default AddCamera;
