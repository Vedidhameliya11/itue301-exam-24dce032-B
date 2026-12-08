const AppError = require("../middleware/AppError");
const Doctor = require("../models/Doctor");
const User = require("../models/User");

async function listDoctorApplications(req, res) {
  const users = await User.find({ "doctorApplication.status": "pending" })
    .select("name email phone doctorApplication createdAt")
    .sort({ "doctorApplication.submittedAt": 1 })
    .lean();

  const applications = users.map((user) => ({
    userId: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    specialization: user.doctorApplication.specialization,
    consultationFee: user.doctorApplication.consultationFee,
    submittedAt: user.doctorApplication.submittedAt,
  }));
  return res.json({ success: true, applications });
}

async function resolveDoctorApplication(req, res, next) {
  const { decision } = req.body || {};
  if (!["approve", "reject"].includes(decision)) {
    return next(new AppError(400, "Decision must be approve or reject."));
  }

  if (decision === "reject") {
    const user = await User.findOneAndUpdate(
      {
        _id: req.params.userId,
        role: "patient",
        "doctorApplication.status": "pending",
      },
      { $set: { "doctorApplication.status": "rejected" } },
      { new: true },
    );
    if (user) {
      return res.json({
        success: true,
        application: { userId: user._id, status: "rejected" },
      });
    }

    const exists = await User.exists({ _id: req.params.userId });
    if (!exists) return next(new AppError(404, "Doctor application not found."));
    return next(new AppError(409, "This doctor application is no longer pending."));
  }

  const user = await User.findOneAndUpdate(
    {
      _id: req.params.userId,
      role: "patient",
      "doctorApplication.status": "pending",
    },
    { $set: { "doctorApplication.status": "approving" } },
    { new: true },
  );
  if (!user) {
    const exists = await User.exists({ _id: req.params.userId });
    if (!exists) return next(new AppError(404, "Doctor application not found."));
    return next(new AppError(409, "This doctor application is no longer pending."));
  }

  try {
    const doctor = await Doctor.findOneAndUpdate(
      { userId: user._id },
      {
        $setOnInsert: {
          userId: user._id,
          name: user.name,
          specialization: user.doctorApplication.specialization,
          consultationFee: user.doctorApplication.consultationFee,
          isAvailable: true,
        },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );

    user.role = "doctor";
    user.doctorId = doctor._id;
    user.doctorApplication.status = "approved";
    await user.save();

    return res.json({
      success: true,
      application: { userId: user._id, status: "approved" },
      doctor,
    });
  } catch (error) {
    await User.updateOne(
      {
        _id: user._id,
        role: "patient",
        "doctorApplication.status": "approving",
      },
      { $set: { "doctorApplication.status": "pending" } },
    );
    throw error;
  }
}

module.exports = { listDoctorApplications, resolveDoctorApplication };
