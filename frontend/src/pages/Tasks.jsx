import { useState, useEffect } from "react";
import axios from "axios";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export default function AITaskApp() {
  const [activeTab, setActiveTab] = useState("work"); 
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);

  // --- GAMIFICATION ---
  const [xp, setXp] = useState(0);
  const [pomoSessionsToday, setPomoSessionsToday] = useState(0);
  const [activityHistory] = useState(new Array(28).fill(0).map(() => Math.floor(Math.random() * 5))); // Heatmap simulé
  const streakActive = pomoSessionsToday >= 2;

  const getRank = (xpPoints) => {
    if (xpPoints < 100) return "Stagiaire IA";
    if (xpPoints < 300) return "Ingénieur Prompt";
    if (xpPoints < 600) return "Expert IA";
    return "Architecte Senior";
  };

  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  useEffect(() => {
    let interval = null;
    if (isActive && timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    } else if (timer === 0 && isActive) {
      clearInterval(interval);
      setIsActive(false);
      setXp(prev => prev + 50);
      setPomoSessionsToday(prev => prev + 1);
    }
    return () => clearInterval(interval);
  }, [isActive, timer]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const callAI = async (prompt) => {
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/api/ai/estimate-time", { title: prompt });
      return res.data.estimatedTime;
    } catch (e) {
      return "⚠️ Erreur Ollama.";
    } finally {
      setLoading(false);
    }
  };

  const autoPrioritize = async () => {
    if (tasks.length < 2) return;
    const taskList = tasks.map(t => t.text).join(" | ");
    const prompt = `Garde exactement ces tâches : [${taskList}]. Réorganise-les de la plus importante à la moins importante techniquement. Réponds UNIQUEMENT par la liste des noms séparés par des symboles "|" sans numéros, sans texte avant ou après.`;
    const response = await callAI(prompt);
    const sortedNames = response.split("|").map(s => s.replace(/^\d+[\.\s\-]+/, "").trim());
    let newSortedTasks = [];
    let seenIds = new Set();
    sortedNames.forEach(name => {
      const foundTask = tasks.find(t => t.text.toLowerCase().includes(name.toLowerCase()) && !seenIds.has(t.id));
      if (foundTask) {
        newSortedTasks.push(foundTask);
        seenIds.add(foundTask.id);
      }
    });
    const forgottenTasks = tasks.filter(t => !seenIds.has(t.id));
    const finalTasks = [...newSortedTasks, ...forgottenTasks];
    setTasks(finalTasks);
    setAiResponse("⚡ Réorganisé ! J'ai gardé toutes tes tâches.");
  };

  const decomposeTask = async (taskText, taskId) => {
    const prompt = `Décompose cette tâche en 3 sous-tâches très courtes : "${taskText}". Sépare par des points-virgules.`;
    const response = await callAI(prompt);
    const subTasks = response.split(";").map(s => s.trim()).filter(s => s);
    const newTasks = subTasks.map(st => ({ id: Date.now() + Math.random(), text: `↳ ${st}`, completed: false }));
    setTasks(prev => prev.flatMap(t => t.id === taskId ? newTasks : t));
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t => {
      if (t.id === id) {
        if (!t.completed) setXp(prev => prev + 25);
        return { ...t, completed: !t.completed };
      }
      return t;
    }));
  };

  // --- CONFIG GRAPHES ---
  const barData = {
    labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    datasets: [{
      label: 'Tasks',
      data: [completedTasks, 7, 12, 5, 10, 3, 2],
      backgroundColor: '#6366f1',
      borderRadius: 5,
    }]
  };

  const progressData = {
    datasets: [{
      data: [completedTasks, totalTasks === completedTasks ? 0 : totalTasks - completedTasks],
      backgroundColor: ["#10b981", "rgba(255,255,255,0.05)"],
      borderWidth: 0,
      borderRadius: 0, 
    }]
  };

  const chartOptions = {
    cutout: '80%', 
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    animation: { animateRotate: true, animateScale: false },
    circumference: totalTasks > 0 ? 360 : 0, 
  };

  return (
    <div style={styles.container}>
      <nav style={styles.navbar}>
        <div style={styles.logo}>PROJEX <span style={{color: '#6366f1'}}>AI</span></div>
        <div style={styles.navLinks}>
          <button onClick={() => setActiveTab("work")} style={{...styles.navBtn, color: activeTab === "work" ? "#6366f1" : "#94a3b8", borderBottom: activeTab === "work" ? "2px solid #6366f1" : "none"}}>🚀 Travail & IA</button>
          <button onClick={() => setActiveTab("stats")} style={{...styles.navBtn, color: activeTab === "stats" ? "#6366f1" : "#94a3b8", borderBottom: activeTab === "stats" ? "2px solid #6366f1" : "none"}}>📊 Statistiques</button>
        </div>
        <div style={styles.gamificationInfo}>
          <span style={styles.rankTag}>{getRank(xp)}</span>
          <span style={{color: streakActive ? '#f59e0b' : '#475569', fontWeight:'bold'}}>
            {streakActive ? "🔥 STREAK" : "❄️"} {pomoSessionsToday}/2
          </span>
          <span style={{color: '#10b981', fontWeight:'bold'}}>XP {xp}</span>
        </div>
      </nav>

      <main style={styles.mainContent}>
        {activeTab === "work" && (
          <div style={styles.workLayout}>
            <section style={styles.card}>
              <div style={styles.cardHeader}>
                <h2 style={styles.sectionTitle}>LISTE DES TÂCHES</h2>
                <div style={{display:'flex', gap:'10px'}}>
                    <button onClick={autoPrioritize} style={styles.aiSmallBtn}>⚡ Auto-Priorité</button>
                    <button onClick={() => setTasks([])} style={styles.clearBtn}>Vider</button>
                </div>
              </div>
              <input style={styles.taskInput} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ajouter une mission..." onKeyPress={(e) => e.key === 'Enter' && (setTasks([...tasks, {id:Date.now(), text:title, completed:false}]), setTitle(""))} />
              <div style={styles.scrollArea}>
                {tasks.map((t) => (
                  <div key={t.id} style={styles.taskItem}>
                    <input type="checkbox" checked={t.completed} onChange={() => toggleTask(t.id)} style={styles.checkbox} />
                    <span style={{...styles.taskText, textDecoration: t.completed ? "line-through" : "none"}}>{t.text}</span>
                    <div style={styles.actions}>
                      <button onClick={() => setIsActive(!isActive)} style={styles.playBtn}>▶</button>
                      <button onClick={() => decomposeTask(t.text, t.id)} style={styles.magicBtn}>🪄</button>
                      <button onClick={() => setTasks(tasks.filter(x => x.id !== t.id))} style={styles.deleteBtn}>✕</button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <div style={styles.rightColumn}>
              <section style={styles.pomodoroSplitCard}>
                <div style={styles.pomoLeft}>
                  <div style={styles.timerDigit}>{formatTime(timer)}</div>
                  <button onClick={() => setIsActive(!isActive)} style={styles.startBtn}>{isActive ? "PAUSE" : "START SESSION"}</button>
                </div>
                <div style={styles.pomoRight}>
                  <div style={{position: 'relative', width: '90px', height: '90px'}}>
                    {totalTasks > 0 ? (
                      <Doughnut data={progressData} options={chartOptions} />
                    ) : (
                      <div style={{width: '100%', height: '100%', borderRadius: '50%', border: '8px solid rgba(255,255,255,0.05)'}} />
                    )}
                    <div style={styles.progressLabel}>
                      <span style={{fontSize: '1.1rem', fontWeight: 'bold'}}>{progressPercent}%</span>
                      <span style={{fontSize: '0.5rem', color: '#64748b'}}>{completedTasks}/{totalTasks}</span>
                    </div>
                  </div>
                </div>
              </section>

              <section style={styles.aiCard}>
                <h2 style={styles.sectionTitle}>ASSISTANT IA</h2>
                <div style={styles.aiResponseBox}>
                  <p style={styles.aiText}>{loading ? "Réflexion..." : aiResponse || "Posez votre question..."}</p>
                </div>
                <div style={styles.aiInputContainer}>
                  <textarea style={styles.aiLargeInput} value={aiQuestion} onChange={(e) => setAiQuestion(e.target.value)} placeholder="Question technique..." />
                  <button onClick={() => callAI(aiQuestion).then(setAiResponse)} style={styles.aiSendBtn}>SEND QUESTION</button>
                </div>
              </section>
            </div>
          </div>
        )}

        {activeTab === "stats" && (
          <div style={styles.statsGrid}>
            <section style={{...styles.card, gridColumn: 'span 2'}}>
              <h2 style={styles.sectionTitle}>ACTIVITÉ (HEATMAP)</h2>
              <div style={styles.heatmap}>
                {activityHistory.map((val, i) => (
                  <div key={i} style={{...styles.heatSquare, opacity: val === 0 ? 0.1 : val * 0.25}} />
                ))}
              </div>
            </section>

            <section style={styles.card}>
              <h2 style={styles.sectionTitle}>PERFORMANCE HEBDOMADAIRE</h2>
              <div style={{height: '200px'}}>
                <Bar data={barData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false }}}} />
              </div>
            </section>

            <section style={styles.card}>
              <h2 style={styles.sectionTitle}>PROGRESSION XP</h2>
              <div style={styles.xpCircleBox}>
                <div style={{width: '120px'}}>
                   <Doughnut data={{datasets:[{data:[xp % 100, 100 - (xp % 100)], backgroundColor:["#6366f1", "#1e293b"], borderWidth:0}]}} options={{cutout:'85%'}} />
                </div>
                <div style={styles.xpTextOverlay}>
                  <span style={{fontSize: '1.5rem', fontWeight: 'bold'}}>{xp}</span>
                  <span style={{fontSize: '0.6rem', color: '#64748b'}}>TOTAL XP</span>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

const styles = {
  container: { height: "100vh", width: "100vw", background: "#0b0f1a", color: "#f8fafc", fontFamily: "'Inter', sans-serif", display: "flex", flexDirection: "column", overflow: "hidden" },
  navbar: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 40px", height: "60px", background: "rgba(255,255,255,0.02)", borderBottom: "1px solid rgba(255,255,255,0.05)" },
  logo: { fontSize: "1rem", fontWeight: "900", letterSpacing: "2px" },
  navLinks: { display: "flex", gap: "25px" },
  navBtn: { background: "none", border: "none", cursor: "pointer", fontWeight: "700", fontSize: "0.75rem" },
  gamificationInfo: { display: 'flex', gap: '20px', alignItems: 'center', fontSize: '0.7rem' },
  rankTag: { background: '#6366f1', padding: '4px 12px', borderRadius: '20px', fontWeight: 'bold' },
  mainContent: { flex: 1, padding: "20px", overflow: "hidden" },
  workLayout: { display: "grid", gridTemplateColumns: "1.2fr 1.1fr", gap: "20px", height: "100%" },
  rightColumn: { display: "flex", flexDirection: "column", gap: "20px", height: "100%" },
  card: { background: "rgba(255,255,255,0.03)", borderRadius: "24px", padding: "20px", border: "1px solid rgba(255,255,255,0.08)", display: "flex", flexDirection: "column", overflow: "hidden" },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems:'center', marginBottom: '15px' },
  aiSmallBtn: { background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', padding: '6px 15px', fontSize: '0.7rem', fontWeight: 'bold', cursor: 'pointer' },
  clearBtn: { background: 'none', border: 'none', color: '#ef4444', fontSize: '0.7rem', cursor: 'pointer' },
  taskInput: { background: "#161b2a", border: "1px solid #2d3748", borderRadius: "10px", padding: "12px", color: "white", marginBottom: "15px", outline: "none", fontSize: '13px' },
  scrollArea: { flex: 1, overflowY: "auto" },
  taskItem: { background: "rgba(255,255,255,0.02)", padding: "10px", borderRadius: "10px", marginBottom: "8px", display: "flex", alignItems: "center", gap: "10px" },
  taskText: { flex: 1, fontSize: "12px" },
  checkbox: { width: "14px", height: "14px", accentColor: "#10b981" },
  actions: { display: "flex", gap: "6px" },
  playBtn: { background: "rgba(245, 158, 11, 0.2)", color: "#f59e0b", border: "none", borderRadius: "6px", padding: "3px 8px", cursor:'pointer' },
  magicBtn: { background: "rgba(139, 92, 246, 0.2)", color: "#a78bfa", border: "none", borderRadius: "6px", padding: "3px 8px", cursor:'pointer' },
  deleteBtn: { background: "none", border: "none", color: "#ef4444", cursor: "pointer" },
  pomodoroSplitCard: { background: "rgba(255,255,255,0.03)", borderRadius: "24px", padding: "20px", border: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center" },
  pomoLeft: { flex: 1.5, textAlign: "center", borderRight: "1px solid rgba(255,255,255,0.05)" },
  pomoRight: { flex: 1, display: "flex", justifyContent: "center", alignItems: "center" },
  timerDigit: { fontSize: "3.5rem", fontWeight: "900", fontFamily: "monospace" },
  startBtn: { padding: "10px 25px", background: "#10b981", border: "none", borderRadius: "10px", color: "white", cursor: "pointer", fontWeight:'bold', marginTop: '15px' },
  progressLabel: { position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", textAlign: "center" },
  aiCard: { flex: 1, display: "flex", flexDirection: "column", gap: "10px" },
  sectionTitle: { fontWeight: "bold", fontSize: "0.8rem", marginBottom: "10px" },
  aiResponseBox: { background: "#161b2a", borderRadius: "10px", padding: "10px", flex: 1, overflowY: "auto" },
  aiText: { fontSize: "12px" },
aiInputContainer: { 
    display: "flex", 
    flexDirection: "column", 
    gap: "8px",
    alignItems: "flex-end" // Aligne le petit bouton à droite
  },aiLargeInput: { 
    width: "98%", // occupe toute la largeur
    padding: "5px", 
    borderRadius: "10px", 
    border: "1px solid #2d3748", 
    background: "#161b2a", 
    color: "white", 
    resize: 'none', 
    fontSize: '14px', 
    height: "70px",
    outline: 'none'
  },
  aiSendBtn: { 
    padding: "2px 6px",         
    borderRadius: "6px", 
    border: "none", 
    background: "#6366f1", 
    color: "white", 
    cursor: "pointer",
    fontSize: "0.65rem",       
    height: "32px",             
    lineHeight: "1",            
    minWidth: "60px",           // Un peu de largeur pour que "SEND" soit lisible
    fontWeight: "bold"
  },
  statsGrid: { display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "20px", height: "100%" },
  heatmap: { display: "flex", gap: "3px", flexWrap: "wrap" },
  heatSquare: { width: "10px", height: "10px", background: "#6366f1", borderRadius: "2px", marginBottom: "3px" },
  xpCircleBox: { position: "relative", width: "120px", margin: "0 auto" },
  xpTextOverlay: { position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", textAlign: "center", color: 'white' },
};
