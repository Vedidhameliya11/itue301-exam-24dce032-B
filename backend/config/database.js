const mongoose = require("mongoose");

async function connectDatabase() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) throw new Error("MONGO_URI must be set in the backend environment.");

  await mongoose.connect(mongoUri);
  console.log("MongoDB connection established.");
}

module.exports = connectDatabase;
