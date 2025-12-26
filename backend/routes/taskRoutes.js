const express = require("express");
const Task = require("../models/Task");
const auth = require("../middleware/authMiddleware");
const router = express.Router();

// Récupérer toutes les tâches de l'utilisateur
router.get("/", auth, async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// Créer une tâche
router.post("/", auth, async (req, res) => {
  try {
    const task = await Task.create({
      title: req.body.title,
      userId: req.user,
      completed: false
    });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: "Erreur de création" });
  }
});

// Mettre à jour le statut (Cocher/Décocher)
router.put("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user },
      { completed: req.body.completed },
      { new: true }
    );
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: "Erreur de mise à jour" });
  }
});

// Supprimer une tâche
router.delete("/:id", auth, async (req, res) => {
  try {
    await Task.findOneAndDelete({ _id: req.params.id, userId: req.user });
    res.json({ message: "Supprimé" });
  } catch (err) {
    res.status(500).json({ message: "Erreur" });
  }
});

module.exports = router;