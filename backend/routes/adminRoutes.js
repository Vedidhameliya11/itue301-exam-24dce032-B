const express = require("express");
const {
  listDoctorApplications,
  resolveDoctorApplication,
} = require("../controllers/adminController");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

const router = express.Router();

router.use(authGuard, authorize("admin"));
router.get("/doctor-applications", listDoctorApplications);
router.patch("/doctor-applications/:userId", resolveDoctorApplication);

module.exports = router;
