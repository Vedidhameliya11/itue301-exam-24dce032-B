const express = require("express");
const {
  listDoctors,
  toggleDoctorAvailability,
} = require("../controllers/doctorController");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const doctorProfileGuard = require("../middleware/doctorProfileGuard");

const router = express.Router();

router.get("/", listDoctors);
router.patch(
  "/:id",
  authGuard,
  authorize("doctor"),
  doctorProfileGuard,
  toggleDoctorAvailability,
);

module.exports = router;
