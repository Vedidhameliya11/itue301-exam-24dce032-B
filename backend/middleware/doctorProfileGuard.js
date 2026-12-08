const User = require("../models/User");

async function doctorProfileGuard(req, res, next) {
  const user = await User.findById(req.user.id).select("role doctorId");
  if (!user || user.role !== "doctor" || !user.doctorId) {
    return res.status(403).json({
      success: false,
      message: "An approved doctor profile is required for this action.",
    });
  }

  req.user.doctorId = user.doctorId.toString();
  return next();
}

module.exports = doctorProfileGuard;
