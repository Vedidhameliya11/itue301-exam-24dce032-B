require("dotenv").config();

const { randomBytes } = require("node:crypto");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDatabase = require("./config/database");
const migrateCollections = require("./config/migrateCollections");
const Appointment = require("./models/Appointment");
const { TIME_SLOTS } = Appointment;
const Doctor = require("./models/Doctor");
const User = require("./models/User");

const SAMPLE_PATIENT_EMAIL = "seed.patient@medislot.local";
const DEMO_APPOINTMENT_COUNT = 20;
const SAMPLE_APPOINTMENT_TIMESTAMP = "1796720809862";

const doctors = [
  {
    name: "Dr. Asha Patel",
    specialization: "Cardiology",
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: "Dr. Rohan Shah",
    specialization: "Dermatology",
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: "Dr. Neha Desai",
    specialization: "Pediatrics",
    consultationFee: 500,
    isAvailable: false,
  },
  {
    name: "Dr. Aarav Mehta",
    specialization: "Neurology",
    consultationFee: 1000,
    isAvailable: true,
  },
  {
    name: "Dr. Isha Desai",
    specialization: "Orthopedics",
    consultationFee: 900,
    isAvailable: true,
  },
  {
    name: "Dr. Vihaan Shah",
    specialization: "Gastroenterology",
    consultationFee: 850,
    isAvailable: true,
  },
  {
    name: "Dr. Kavya Joshi",
    specialization: "Gynecology",
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: "Dr. Arjun Patel",
    specialization: "Otolaryngology",
    consultationFee: 700,
    isAvailable: true,
  },
  {
    name: "Dr. Mira Trivedi",
    specialization: "Oncology",
    consultationFee: 1200,
    isAvailable: true,
  },
  {
    name: "Dr. Dev Malhotra",
    specialization: "Psychiatry",
    consultationFee: 750,
    isAvailable: true,
  },
  {
    name: "Dr. Riya Kapoor",
    specialization: "Endocrinology",
    consultationFee: 900,
    isAvailable: true,
  },
  {
    name: "Dr. Kabir Rao",
    specialization: "Ophthalmology",
    consultationFee: 650,
    isAvailable: true,
  },
  {
    name: "Dr. Anaya Shah",
    specialization: "General Medicine",
    consultationFee: 500,
    isAvailable: false,
  },
];

const DEMO_STATUSES = [
  "booked",
  "cancelled",
  "checked-in",
  "in-consultation",
  "completed",
];

function sampleAppointmentNumber(index) {
  return `MS${SAMPLE_APPOINTMENT_TIMESTAMP}${String(index + 1000).padStart(4, "0")}`;
}

async function normalizeSampleAppointmentNumbers() {
  const legacyAppointments = await Appointment.find({
    appointmentNo: /^MS-DEMO-\d{4}$/,
  }).select("appointmentNo");
  const updates = legacyAppointments.map((appointment) => {
    const index = Number(
      appointment.appointmentNo.slice("MS-DEMO-".length),
    ) - 1;
    if (index < 0 || index >= DEMO_APPOINTMENT_COUNT) {
      throw new Error(`Unexpected legacy sample appointment number: ${appointment.appointmentNo}`);
    }
    return {
      appointment,
      appointmentNo: sampleAppointmentNumber(index),
    };
  });

  const targetNumbers = updates.map(({ appointmentNo }) => appointmentNo);
  const conflictingRecords = await Appointment.countDocuments({
    appointmentNo: { $in: targetNumbers },
    _id: { $nin: updates.map(({ appointment }) => appointment._id) },
  });
  if (conflictingRecords > 0) {
    throw new Error("A sample appointment number conflicts with an existing record.");
  }

  for (const { appointment, appointmentNo } of updates) {
    const result = await Appointment.updateOne(
      { _id: appointment._id, appointmentNo: appointment.appointmentNo },
      { $set: { appointmentNo } },
      { runValidators: true },
    );
    if (result.modifiedCount !== 1) {
      throw new Error(`Could not update appointment ${appointment._id}.`);
    }
  }
}

async function getSamplePatient() {
  let patient = await User.findOne({ email: SAMPLE_PATIENT_EMAIL });
  if (!patient) {
    const randomPassword = randomBytes(32).toString("hex");
    const passwordHash = await bcrypt.hash(randomPassword, 12);
    patient = await User.create({
      name: "MediSlot Sample Patient",
      email: SAMPLE_PATIENT_EMAIL,
      password: passwordHash,
      phone: "9999999999",
      role: "patient",
    });
  }
  if (patient.role !== "patient") {
    throw new Error("The sample patient account must have the patient role.");
  }
  return patient;
}

async function seedAppointments(patient, seededDoctors) {
  const availableDoctors = seededDoctors.filter((doctor) => doctor.isAvailable);
  if (availableDoctors.length === 0) {
    throw new Error("At least one available doctor is required for sample appointments.");
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  for (let index = 0; index < DEMO_APPOINTMENT_COUNT; index += 1) {
    const status = DEMO_STATUSES[index % DEMO_STATUSES.length];
    const dayOffset = Math.floor(index / DEMO_STATUSES.length) + 1;
    const isPastVisit = [
      "checked-in",
      "in-consultation",
      "completed",
    ].includes(status);
    const date = new Date(today);
    date.setUTCDate(date.getUTCDate() + (isPastVisit ? -dayOffset : dayOffset));

    const doctor = availableDoctors[index % availableDoctors.length];
    const visitType = index % 2 === 0 ? "in-person" : "video";
    const appointmentNo = sampleAppointmentNumber(index);
    const fee =
      visitType === "video"
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    await Appointment.updateOne(
      { appointmentNo },
      {
        $setOnInsert: {
          appointmentNo,
          patientId: patient._id,
          doctorId: doctor._id,
          date,
          timeSlot: TIME_SLOTS[index % TIME_SLOTS.length],
          visitType,
          fee,
          status,
        },
      },
      { upsert: true, runValidators: true },
    );
  }
}

async function seedData() {
  try {
    await connectDatabase();
    await migrateCollections();

    for (const doctor of doctors) {
      await Doctor.updateOne(
        { name: doctor.name },
        { $set: doctor },
        { upsert: true, runValidators: true },
      );
    }

    const seededDoctors = await Doctor.find({
      name: { $in: doctors.map((doctor) => doctor.name) },
    });
    const patient = await getSamplePatient();
    await normalizeSampleAppointmentNumbers();
    await seedAppointments(patient, seededDoctors);

    console.log(
      `Upserted ${doctors.length} doctors and ${DEMO_APPOINTMENT_COUNT} sample appointments.`,
    );
  } catch (error) {
    console.error("Could not seed MediSlot data.", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedData();
