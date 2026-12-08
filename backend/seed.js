require("dotenv").config();

const connectDatabase = require("./config/database");
const Doctor = require("./models/Doctor");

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
];

async function seedDoctors() {
  try {
    await connectDatabase();
    for (const doctor of doctors) {
      await Doctor.updateOne(
        { name: doctor.name },
        { $set: doctor },
        { upsert: true, runValidators: true },
      );
    }
    console.log(`Seeded ${doctors.length} doctors.`);
  } catch (error) {
    console.error("Could not seed doctors.", error);
    process.exitCode = 1;
  } finally {
    const mongoose = require("mongoose");
    await mongoose.disconnect();
  }
}

seedDoctors();
