const express = require("express");
const {
  advanceAppointmentStatus,
  cancelAppointment,
  createAppointment,
  listDoctorAppointments,
  listMyAppointments,
} = require("../controllers/appointmentController");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateAppointment = require("../middleware/validateAppointment");

const router = express.Router();

router.post(
  "/",
  authGuard,
  authorize("patient"),
  validateAppointment,
  createAppointment,
);
router.get("/my", authGuard, authorize("patient"), listMyAppointments);
router.get(
  "/doctor",
  authGuard,
  authorize("doctor"),
  listDoctorAppointments,
);
router.patch(
  "/:id/cancel",
  authGuard,
  authorize("patient"),
  cancelAppointment,
);
router.patch(
  "/:id/status",
  authGuard,
  authorize("doctor"),
  advanceAppointmentStatus,
);

module.exports = router;
