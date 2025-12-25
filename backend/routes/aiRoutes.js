const express = require("express");
const router = express.Router();
const { Ollama } = require("ollama"); // Assure-toi d'avoir fait : npm install ollama

// Initialisation avec l'hôte local
const ollama = new Ollama({ host: 'http://127.0.0.1:11434' });

router.post("/estimate-time", async (req, res) => {
  const { title } = req.body;

  if (!title) {
    return res.status(400).json({ message: "Le contenu est requis" });
  }

  try {
    // Appel local à LLaMA 3
    const response = await ollama.chat({
      model: "llama3",
      messages: [
        { 
          role: "system", 
          // On élargit son rôle pour qu'il soit un assistant complet, pas seulement DevOps
          content: "Tu es un assistant intelligent et expert technique. Réponds de manière claire, précise et concise en français." 
        },
        { 
          role: "user", 
          content: title // On envoie directement la question de l'utilisateur
        }
      ],
    });

    // Extraction correcte du contenu
    const aiResponse = response.message.content;
    console.log("✅ Réponse IA générée");

    // On renvoie "estimatedTime" car c'est ce que ton React attend (res.data.estimatedTime)
    res.json({ estimatedTime: aiResponse });

  } catch (err) {
    console.error("❌ Erreur Ollama:", err.message);
    
    // On renvoie un message que l'interface pourra afficher
    res.status(500).json({ 
      estimatedTime: "⚠️ L'IA est injoignable. Vérifie que tu as tapé 'ollama serve' ou que l'application Ollama est lancée sur ton PC.",
      error: err.message 
    });
  }
});

module.exports = router;