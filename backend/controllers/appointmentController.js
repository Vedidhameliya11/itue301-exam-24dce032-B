const { randomInt } = require("node:crypto");
const AppError = require("../middleware/AppError");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const appointmentEvents = require("../events/appointmentEvents");

const STATUS_FLOW = [
  "booked",
  "checked-in",
  "in-consultation",
  "completed",
];

function responseAppointment(appointment, doctor) {
  const result = appointment.toObject();
  result.doctorId = {
    _id: doctor._id,
    name: doctor.name,
    specialization: doctor.specialization,
  };
  result.doctorName = doctor.name;
  return result;
}

async function createAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.appointmentInput;
  const doctor = await Doctor.findById(doctorId);
  if (!doctor) return next(new AppError(400, "Selected doctor does not exist."));
  if (!doctor.isAvailable) {
    return next(new AppError(400, "Selected doctor is not available."));
  }

  const existingAppointment = await Appointment.findOne({
    doctorId,
    date,
    timeSlot,
    status: { $ne: "cancelled" },
  }).select("_id");
  if (existingAppointment) {
    return next(
      new AppError(409, "This doctor already has an appointment at that time."),
    );
  }

  const fee =
    visitType === "video"
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee;
  const appointment = await Appointment.create({
    appointmentNo: `MS${Date.now()}${randomInt(1000, 10000)}`,
    patientId: req.user.id,
    doctorId,
    date,
    timeSlot,
    visitType,
    fee,
  });

  appointmentEvents.emit("appointment-booked", {
    appointmentNo: appointment.appointmentNo,
    doctorName: doctor.name,
    date: appointment.date,
    timeSlot: appointment.timeSlot,
  });

  return res.status(201).json({
    success: true,
    appointment: responseAppointment(appointment, doctor),
  });
}

async function listMyAppointments(req, res) {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 })
    .populate("doctorId", "name specialization");
  return res.json({ success: true, appointments });
}

async function listDoctorAppointments(req, res) {
  const appointments = await Appointment.find({ doctorId: req.user.doctorId })
    .sort({ date: 1, timeSlot: 1 })
    .populate("doctorId", "name specialization")
    .populate("patientId", "name");
  return res.json({ success: true, appointments });
}

async function cancelAppointment(req, res, next) {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return next(new AppError(404, "Appointment not found."));
  if (appointment.patientId.toString() !== req.user.id) {
    return next(new AppError(403, "You can only cancel your own appointment."));
  }
  if (appointment.status !== "booked") {
    return next(new AppError(400, "Only booked appointments can be cancelled."));
  }

  appointment.status = "cancelled";
  await appointment.save();
  await appointment.populate("doctorId", "name specialization");
  return res.json({ success: true, appointment });
}

async function advanceAppointmentStatus(req, res, next) {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return next(new AppError(404, "Appointment not found."));
  if (appointment.doctorId.toString() !== req.user.doctorId) {
    return next(
      new AppError(403, "You can only update appointments assigned to you."),
    );
  }

  const currentIndex = STATUS_FLOW.indexOf(appointment.status);
  const nextStatus = STATUS_FLOW[currentIndex + 1];
  if (currentIndex < 0 || !nextStatus || req.body?.status !== nextStatus) {
    return next(
      new AppError(
        400,
        "Appointment status must move forward one step at a time.",
      ),
    );
  }

  appointment.status = nextStatus;
  await appointment.save();
  await appointment.populate("doctorId", "name specialization");
  await appointment.populate("patientId", "name");
  return res.json({ success: true, appointment });
}

module.exports = {
  advanceAppointmentStatus,
  cancelAppointment,
  createAppointment,
  listDoctorAppointments,
  listMyAppointments,
};
