import API from "../services/api";
import { useState } from "react";
import { Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const res = await API.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      // Utiliser window.location ou useNavigate de react-router-dom
      window.location.href = "/tasks";
    } catch (err) {
      setError("Identifiants invalides. Veuillez réessayer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.authWrapper}>
      <div style={styles.loginCard}>
        <div style={styles.header}>
          <h1 style={styles.logoText}>
            PROJEX <span style={{ color: '#6366f1' }}>AI</span>
          </h1>
          <p style={styles.subtitle}>Connectez-vous pour gérer vos missions</p>
        </div>

        <form onSubmit={submit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              placeholder="nom@exemple.com"
              style={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Mot de passe</label>
            <input
              type="password"
              placeholder="••••••••"
              style={styles.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div style={styles.errorBox}>{error}</div>}

          <button 
            type="submit" 
            style={{
                ...styles.loginBtn, 
                opacity: isSubmitting ? 0.7 : 1,
                cursor: isSubmitting ? "not-allowed" : "pointer"
            }}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <p style={styles.footerText}>
          Pas encore de compte ?{" "}
          <Link to="/register" style={styles.link}>
            Créer un profil
          </Link>
        </p>
      </div>
    </div>
  );
}

// L'objet styles doit être en dehors du composant ou avant le return
const styles = {
  authWrapper: {
    height: "100vh",
    width: "100vw",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "radial-gradient(circle at top left, #1e293b, #0f172a, #020617)",
    fontFamily: "'Inter', sans-serif",
  },
  loginCard: {
    width: "90%",
    maxWidth: "400px",
    padding: "40px",
    background: "rgba(255, 255, 255, 0.03)",
    backdropFilter: "blur(10px)",
    borderRadius: "24px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
  },
  header: {
    textAlign: "center",
    marginBottom: "30px",
  },
  logoText: {
    fontSize: "1.8rem",
    fontWeight: "900",
    letterSpacing: "2px",
    color: "#fff",
    margin: "0",
  },
  subtitle: {
    color: "#94a3b8",
    fontSize: "0.85rem",
    marginTop: "8px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  label: {
    fontSize: "0.75rem",
    fontWeight: "600",
    color: "#cbd5e1",
    marginLeft: "4px",
  },
  input: {
    padding: "12px 16px",
    background: "rgba(15, 23, 42, 0.6)",
    border: "1px solid #334155",
    borderRadius: "12px",
    color: "#fff",
    fontSize: "0.9rem",
    outline: "none",
  },
  loginBtn: {
    marginTop: "10px",
    padding: "14px",
    background: "#6366f1",
    color: "white",
    border: "none",
    borderRadius: "12px",
    fontSize: "0.95rem",
    fontWeight: "bold",
    boxShadow: "0 10px 15px -3px rgba(99, 102, 241, 0.3)",
    transition: "all 0.2s",
  },
  errorBox: {
    background: "rgba(239, 68, 68, 0.1)",
    color: "#f87171",
    padding: "10px",
    borderRadius: "8px",
    fontSize: "0.8rem",
    textAlign: "center",
    border: "1px solid rgba(239, 68, 68, 0.2)",
  },
  footerText: {
    textAlign: "center",
    marginTop: "25px",
    fontSize: "0.85rem",
    color: "#94a3b8",
  },
  link: {
    color: "#6366f1",
    textDecoration: "none",
    fontWeight: "600",
  },
};