import API from "../services/api";
import { useState } from "react";
import { Link } from "react-router-dom";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      await API.post("/auth/register", form);
      setSuccess("Compte créé avec succès !");
      setForm({ name: "", email: "", password: "" });
      // Redirection automatique optionnelle après 2 secondes
      setTimeout(() => { window.location.href = "/"; }, 2000);
    } catch (err) {
      setError("Échec de l'inscription. L'email est peut-être déjà utilisé.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.authWrapper}>
      <div style={styles.loginCard}>
        <div style={styles.header}>
          <h1 style={styles.logoText}>JOIN <span style={{color: '#6366f1'}}>PROJEX</span></h1>
          <p style={styles.subtitle}>Commencez à optimiser votre productivité</p>
        </div>

        <form onSubmit={submit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Nom complet</label>
            <input
              type="text"
              placeholder="John Doe"
              style={styles.input}
              value={form.name}
              onChange={e => setForm({...form, name: e.target.value})}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              placeholder="nom@exemple.com"
              style={styles.input}
              value={form.email}
              onChange={e => setForm({...form, email: e.target.value})}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Mot de passe</label>
            <input
              type="password"
              placeholder="••••••••"
              style={styles.input}
              value={form.password}
              onChange={e => setForm({...form, password: e.target.value})}
              required
            />
          </div>

          {error && <div style={styles.errorBox}>{error}</div>}
          {success && <div style={styles.successBox}>{success}</div>}

          <button 
            type="submit" 
            style={{
              ...styles.loginBtn,
              opacity: isSubmitting ? 0.7 : 1,
              cursor: isSubmitting ? "not-allowed" : "pointer"
            }}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Création..." : "Créer mon compte"}
          </button>
        </form>

        <p style={styles.footerText}>
          Déjà un compte ? <Link to="/" style={styles.link}>Se connecter</Link>
        </p>
      </div>
    </div>
  );
}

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
  header: { textAlign: "center", marginBottom: "30px" },
  logoText: { fontSize: "1.8rem", fontWeight: "900", letterSpacing: "2px", color: "#fff", margin: "0" },
  subtitle: { color: "#94a3b8", fontSize: "0.85rem", marginTop: "8px" },
  form: { display: "flex", flexDirection: "column", gap: "18px" },
  inputGroup: { display: "flex", flexDirection: "column", gap: "8px" },
  label: { fontSize: "0.75rem", fontWeight: "600", color: "#cbd5e1", marginLeft: "4px" },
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
  successBox: {
    background: "rgba(16, 185, 129, 0.1)",
    color: "#34d399",
    padding: "10px",
    borderRadius: "8px",
    fontSize: "0.8rem",
    textAlign: "center",
    border: "1px solid rgba(16, 185, 129, 0.2)",
  },
  footerText: { textAlign: "center", marginTop: "25px", fontSize: "0.85rem", color: "#94a3b8" },
  link: { color: "#6366f1", textDecoration: "none", fontWeight: "600" },
};