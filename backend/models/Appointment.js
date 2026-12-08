const mongoose = require("mongoose");

const TIME_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
];
const VISIT_TYPES = ["in-person", "video"];
const APPOINTMENT_STATUSES = [
  "booked",
  "checked-in",
  "in-consultation",
  "completed",
  "cancelled",
];

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: [true, "Appointment number is required."],
      unique: true,
      trim: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Patient is required."],
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: [true, "Doctor is required."],
    },
    date: {
      type: Date,
      required: [true, "Appointment date is required."],
    },
    timeSlot: {
      type: String,
      enum: TIME_SLOTS,
      required: [true, "Time slot is required."],
    },
    visitType: {
      type: String,
      enum: VISIT_TYPES,
      default: "in-person",
    },
    fee: {
      type: Number,
      required: [true, "Appointment fee is required."],
      min: [0, "Appointment fee cannot be negative."],
    },
    status: {
      type: String,
      enum: APPOINTMENT_STATUSES,
      default: "booked",
    },
  },
  { timestamps: true },
);

appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 });
appointmentSchema.index({ patientId: 1, date: -1 });

module.exports = mongoose.model("Appointment", appointmentSchema, "Appointment");
module.exports.TIME_SLOTS = TIME_SLOTS;
module.exports.VISIT_TYPES = VISIT_TYPES;
module.exports.APPOINTMENT_STATUSES = APPOINTMENT_STATUSES;
