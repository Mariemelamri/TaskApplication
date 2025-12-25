const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // Force l'adresse 0.0.0.0
    const url = "mongodb://0.0.0.0:27017/devopsdb"; 
    await mongoose.connect(url);
    console.log("✅ MongoDB est ENFIN connecté");
  } catch (err) {
    console.error("❌ Erreur critique :", err.message);
  }
};

module.exports = connectDB;