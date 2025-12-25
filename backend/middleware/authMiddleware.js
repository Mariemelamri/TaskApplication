// backend/middleware/authMiddleware.js
const jwt = require("jsonwebtoken");
const JWT_SECRET = "devops_secret_key";

module.exports = (req, res, next) => {
  const token = req.header("Authorization");
  
  if (!token) {
    console.log("Accès refusé : Aucun token fourni");
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token.replace("Bearer ", ""), JWT_SECRET);
    console.log("Token décodé, ID utilisateur :", decoded.id); // <-- Vérifie ça dans le terminal
    req.user = decoded.id; // On stocke l'ID ici
    next();
  } catch (err) {
    console.log("Erreur de token :", err.message);
    res.status(401).json({ message: "Invalid token" });
  }
};