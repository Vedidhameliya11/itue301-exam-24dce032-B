require("dotenv").config();

const express = require("express");

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
  next();
});
app.use(express.json());

app.get("/api/v1/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(port, () => {
  console.log(`MediSlot API listening on port ${port}`);
});
