const mongoose = require("mongoose");
const AppError = require("./AppError");
const { TIME_SLOTS, VISIT_TYPES } = require("../models/Appointment");

function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot } = req.body || {};
  const visitType = req.body?.visitType ?? "in-person";

  if (
    typeof doctorId !== "string" ||
    !mongoose.Types.ObjectId.isValid(doctorId)
  ) {
    return next(new AppError(400, "A valid doctorId is required."));
  }

  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return next(new AppError(400, "Date must use the YYYY-MM-DD format."));
  }

  const appointmentDate = new Date(`${date}T00:00:00.000Z`);
  if (
    Number.isNaN(appointmentDate.getTime()) ||
    appointmentDate.toISOString().slice(0, 10) !== date
  ) {
    return next(new AppError(400, "Date is invalid."));
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (appointmentDate < today) {
    return next(new AppError(400, "Appointment date cannot be in the past."));
  }

  if (!TIME_SLOTS.includes(timeSlot)) {
    return next(new AppError(400, "Time slot is not allowed."));
  }
  if (!VISIT_TYPES.includes(visitType)) {
    return next(new AppError(400, "Visit type is not allowed."));
  }

  req.appointmentInput = { doctorId, date: appointmentDate, timeSlot, visitType };
  return next();
}

module.exports = validateAppointment;
