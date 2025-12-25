const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/UserModel");

const router = express.Router();
const JWT_SECRET = "devops_secret_key";

// Register
router.post("/register", async (req, res) => {
  console.log("Corps reçu :", req.body); 
  try {
    const { name, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword });

    res.json({ id: user._id, name: user.name, email: user.email });
  } catch (error) {
    console.error(error);
    if (error.code === 11000) {
      return res.status(400).json({ message: "Email already exists" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: "Server error" });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Trouver l'utilisateur
    const user = await User.findOne({ email });
    if (!user) {
      console.log("Utilisateur non trouvé");
      return res.status(401).json({ message: "Identifiants invalides" });
    }

    // 2. Vérifier le mot de passe
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      console.log("Mot de passe incorrect");
      return res.status(401).json({ message: "Identifiants invalides" });
    }

    // 3. Générer le Token
    const token = jwt.sign(
      { id: user._id }, 
      JWT_SECRET, 
      { expiresIn: "1h" }
    );

    // 4. RÉPONSE : Vérifie bien que "token" est écrit ici !
    console.log("Token généré avec succès");
    res.json({ 
      token: token, 
      user: { id: user._id, name: user.name, email: user.email } 
    });

  } catch (error) {
    console.error("Erreur Login:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});
module.exports = router;
