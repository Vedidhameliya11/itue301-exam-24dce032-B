const cors = require("cors");
const express = require("express");
const adminRoutes = require("./routes/adminRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const authRoutes = require("./routes/authRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandlers");
const requestLogger = require("./middleware/requestLogger");

const app = express();

app.use(requestLogger);
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  }),
);
app.use(express.json());

app.get("/api/v1/health", (req, res) => {
  res.json({ success: true, status: "ok" });
});
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/doctors", doctorRoutes);
app.use("/api/v1/appointments", appointmentRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
