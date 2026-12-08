const NodeCache = require("node-cache");
const AppError = require("../middleware/AppError");
const Doctor = require("../models/Doctor");

const DOCTORS_CACHE_KEY = "doctors:all";
const doctorCache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

async function listDoctors(req, res) {
  const cachedDoctors = doctorCache.get(DOCTORS_CACHE_KEY);
  if (cachedDoctors) {
    res.set("X-Cache", "HIT");
    return res.json({ success: true, doctors: cachedDoctors });
  }

  const doctors = await Doctor.find()
    .select("name specialization consultationFee isAvailable")
    .sort({ name: 1 })
    .lean();
  doctorCache.set(DOCTORS_CACHE_KEY, doctors);
  res.set("X-Cache", "MISS");
  return res.json({ success: true, doctors });
}

async function toggleDoctorAvailability(req, res, next) {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return next(new AppError(404, "Doctor not found."));

  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();
  doctorCache.del(DOCTORS_CACHE_KEY);

  return res.json({ success: true, doctor });
}

module.exports = { listDoctors, toggleDoctorAvailability };
