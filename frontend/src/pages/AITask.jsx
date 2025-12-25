import { useState } from "react";
import axios from "axios";

export default function AITask() {
  const [title, setTitle] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const estimateTime = async () => {
    if (!title) return alert("Indique une tâche !");
    
    setLoading(true);
    setResult(null);

    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "http://localhost:5000/api/ai/estimate-time",
        { title },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      setResult(res.data);
    } catch (error) {
      console.error("Erreur estimation:", error);
      alert("Impossible de contacter l'IA locale.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h3>⏱️ Expert DevOps IA (LLaMA 3)</h3>

      <div style={{ marginBottom: "15px" }}>
        <input
          style={{ padding: "8px", width: "250px" }}
          placeholder="Ex: Configurer un pipeline CI/CD Docker"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button 
          onClick={estimateTime} 
          disabled={loading}
          style={{ marginLeft: "10px", cursor: loading ? "not-allowed" : "pointer" }}
        >
          {loading ? "L'IA réfléchit..." : "Estimer avec LLaMA 3"}
        </button>
      </div>

      {result && (
        <div style={{ background: "#f0f0f0", padding: "15px", borderRadius: "8px" }}>
          <p><b>Analyse de l'IA :</b></p>
          <p>{result.estimatedTime}</p>
        </div>
      )}
    </div>
  );
}