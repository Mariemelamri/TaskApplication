require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose"); // Import direct pour vérifier l'état
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();
app.use(cors());
app.use(express.json());
// On augmente la limite pour accepter de longs textes/descriptions pour l'IA
app.use(express.json({ limit: '50mb' })); 
app.use(express.urlencoded({ limit: '50mb', extended: true }));
// Connexion à la base de données
connectDB();

// Route de test rapide pour vérifier la connexion
app.get("/api/test-db", (req, res) => {
  const state = mongoose.connection.readyState;
  const states = ["Déconnecté", "Connecté", "Connexion en cours", "Déconnexion en cours"];
  res.json({ status: states[state] });
});

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/ai", aiRoutes);

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Serveur prêt sur http://localhost:${PORT}`));