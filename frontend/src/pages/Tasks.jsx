import { useState } from "react";
import axios from "axios";

export default function AITaskApp() {
  const [title, setTitle] = useState("");
  const [tasks, setTasks] = useState([]);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const addTask = () => {
    if (!title.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: title }]);
    setTitle("");
  };

  const askAI = async () => {
    if (!aiQuestion.trim()) return;
    setLoading(true);
    setAiResponse("");

    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "http://localhost:5000/api/ai/estimate-time",
        { title: aiQuestion },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAiResponse(res.data.estimatedTime);
    } catch (error) {
      setAiResponse("⚠️ L'IA locale n'est pas prête. Vérifie qu'Ollama tourne avec LLaMA 3.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.mainTitle}>Project Manager Pro</h1>
        <p style={styles.subtitle}>Gestion de tâches assistée par LLaMA 3</p>
      </header>

      <div style={styles.content}>
        
        {/* --- CÔTÉ GAUCHE : GESTION DES TÂCHES --- */}
        <section style={styles.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h2 style={styles.sectionTitle}>📋 Mes Tâches</h2>
            {tasks.length > 0 && (
              <button onClick={() => setTasks([])} style={styles.clearAllBtn}>Tout effacer</button>
            )}
          </div>
          
          <div style={styles.inputSection}>
            <textarea
              style={styles.largeInput}
              placeholder="Décris ta tâche en détail ici..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button onClick={addTask} style={styles.smallAddButton}>
                + Ajouter la tâche
              </button>
            </div>
          </div>

          <div style={styles.scrollArea}>
            <h4 style={styles.listLabel}>Liste active</h4>
            {tasks.map((t) => (
              <div key={t.id} style={styles.taskItem}>
                <span style={styles.taskText}>{t.text}</span>
                <button 
                  style={styles.deleteBtn} 
                  onClick={() => setTasks(tasks.filter(x => x.id !== t.id))}
                  title="Supprimer"
                >
                  ✕
                </button>
              </div>
            ))}
            {tasks.length === 0 && <p style={styles.emptyText}>Aucune tâche pour le moment.</p>}
          </div>
        </section>

        {/* --- CÔTÉ DROIT : ASSISTANT IA --- */}
        <section style={styles.cardAI}>
          <h2 style={{...styles.sectionTitle, color: "#818cf8"}}>🤖 Assistant IA</h2>
          
          <div style={styles.aiFlex}>
            <textarea
              style={styles.aiInput}
              placeholder="Pose une question à l'IA ou demande une analyse..."
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
            />
            
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button 
                onClick={askAI} 
                disabled={loading} 
                style={{...styles.aiSubmitBtn, backgroundColor: loading ? "#475569" : "#6366f1"}}
              >
                {loading ? "Réflexion..." : "Demander à LLaMA"}
              </button>
            </div>

            {aiResponse && (
              <div style={styles.aiResponseBox}>
                <small style={styles.aiBadge}>RÉPONSE IA</small>
                <div style={styles.aiScrollResponse}>
                  <p style={styles.aiText}>{aiResponse}</p>
                </div>
              </div>
            )}
          </div>
        </section>

      </div>
    </div>
  );
}

const styles = {
  container: {
    height: "100vh", 
    width: "100vw",  
    background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
    padding: "20px", 
    fontFamily: "'Inter', system-ui, sans-serif",
    color: "#f8fafc",
    display: "flex",
    flexDirection: "column",
    boxSizing: "border-box",
    overflow: "hidden" 
  },
  header: { textAlign: "center", marginBottom: "20px", flexShrink: 0 },
  mainTitle: { fontSize: "1.8rem", fontWeight: "800", marginBottom: "5px", letterSpacing: "-0.5px" },
  subtitle: { color: "#94a3b8", fontSize: "0.9rem" },
  
  content: {
    flex: 1, 
    display: "grid",
    gridTemplateColumns: "1.6fr 1fr", 
    gap: "20px",
    width: "100%", 
    maxWidth: "100%", 
    overflow: "hidden" 
  },

  card: {
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    backdropFilter: "blur(12px)",
    borderRadius: "20px",
    padding: "25px",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden" 
  },
  cardAI: {
    backgroundColor: "rgba(99, 102, 241, 0.04)",
    backdropFilter: "blur(12px)",
    borderRadius: "20px",
    padding: "25px",
    border: "1px solid rgba(99, 102, 241, 0.15)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden"
  },

  sectionTitle: { fontSize: "1.2rem", fontWeight: "700", margin: 0 },
  
  inputSection: { flexShrink: 0, marginBottom: "20px" },
  largeInput: {
    width: "100%",
    height: "140px", 
    backgroundColor: "rgba(15, 23, 42, 0.5)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "12px",
    padding: "15px",
    color: "white",
    fontSize: "15px",
    resize: "none",
    outline: "none",
    fontFamily: "inherit",
    boxSizing: "border-box",
    transition: "border-color 0.2s"
  },
  
  smallAddButton: {
    padding: "10px 18px",
    backgroundColor: "#10b981",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontWeight: "600",
    cursor: "pointer",
    marginTop: "10px",
    fontSize: "13px"
  },

  scrollArea: { flex: 1, overflowY: "auto", paddingRight: "10px" },
  listLabel: { fontSize: "10px", color: "#64748b", textTransform: "uppercase", marginBottom: "12px", letterSpacing: "1px" },
  
  taskItem: {
    backgroundColor: "rgba(255,255,255,0.04)",
    padding: "12px 15px",
    borderRadius: "10px",
    marginBottom: "8px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    border: "1px solid rgba(255,255,255,0.03)"
  },
  taskText: { fontSize: "14px", color: "#e2e8f0", whiteSpace: "pre-wrap", flex: 1, paddingRight: "10px" },
  
  // BOUTON SUPPRIMER MINIATURE
  deleteBtn: { 
    background: "rgba(239, 68, 68, 0.15)", 
    border: "none", 
    color: "#ef4444", 
    cursor: "pointer", 
    fontSize: "10px", 
    width: "22px", 
    height: "22px", 
    borderRadius: "6px", 
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    transition: "0.2s"
  },

  // IA STYLES
  aiFlex: { display: "flex", flexDirection: "column", gap: "10px", flex: 1, overflow: "hidden" },
  aiInput: {
    width: "100%",
    height: "100px",
    backgroundColor: "rgba(15, 23, 42, 0.5)",
    border: "1px solid rgba(99,102,241,0.2)",
    borderRadius: "12px",
    padding: "12px",
    color: "white",
    resize: "none",
    outline: "none",
    fontFamily: "inherit",
    boxSizing: "border-box"
  },
  aiSubmitBtn: {
    padding: "8px 18px",
    color: "white",
    border: "none",
    borderRadius: "10px",
    fontWeight: "600",
    cursor: "pointer",
    fontSize: "13px"
  },
  aiResponseBox: {
    marginTop: "10px",
    padding: "15px",
    backgroundColor: "rgba(99, 102, 241, 0.08)",
    borderRadius: "12px",
    borderLeft: "3px solid #6366f1",
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden"
  },
  aiScrollResponse: { overflowY: "auto", flex: 1 },
  aiBadge: { fontSize: "9px", fontWeight: "800", color: "#818cf8", marginBottom: "8px", display: "block" },
  aiText: { fontSize: "13.5px", lineHeight: "1.6", color: "#cbd5e1", margin: 0 },
  
  clearAllBtn: { background: "none", border: "none", color: "#64748b", fontSize: "11px", cursor: "pointer", textDecoration: "underline" },
  emptyText: { textAlign: "center", color: "#475569", marginTop: "30px", fontSize: "13px" }
};