require("dotenv").config();

const app = require("./app");
const connectDatabase = require("./config/database");
const migrateCollections = require("./config/migrateCollections");
require("./listeners/reminderListener");

async function startServer() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET must be set in the backend environment.");
  }

  await connectDatabase();
  await migrateCollections();

  const port = Number(process.env.PORT) || 5000;
  app.listen(port, () => {
    console.log(`MediSlot API listening on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error("MediSlot API could not start.", error);
  process.exitCode = 1;
});
