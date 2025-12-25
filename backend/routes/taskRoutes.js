const express = require("express");
const Task = require("../models/Task");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

// routes/taskRoutes.js
router.post("/", auth, async (req, res) => {
  console.log("ID utilisateur reçu pour la tâche :", req.user); // Doit afficher l'ID
  try {
    const task = await Task.create({
      title: req.body.title,
      userId: req.user // Si req.user est undefined, l'erreur 500 arrive ici
    });
    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur de création" });
  }
});

// Get tasks
router.get("/", auth, async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user });
    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});
// Supprimer une tâche
router.delete("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user });
    if (!task) {
      return res.status(404).json({ message: "Tâche non trouvée ou non autorisée" });
    }
    res.json({ message: "Tâche supprimée avec succès" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});
module.exports = router;
