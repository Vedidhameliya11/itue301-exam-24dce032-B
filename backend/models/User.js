const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required."],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Enter a valid email address."],
    },
    password: {
      type: String,
      required: [true, "Password is required."],
      select: false,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required."],
      match: [/^\d{10}$/, "Phone number must contain exactly 10 digits."],
    },
    role: {
      type: String,
      enum: ["patient", "doctor", "admin"],
      default: "patient",
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      default: null,
    },
    doctorApplication: {
      status: {
        type: String,
        enum: ["pending", "approving", "approved", "rejected"],
      },
      specialization: {
        type: String,
        trim: true,
      },
      consultationFee: {
        type: Number,
        min: [100, "Consultation fee must be at least 100."],
        max: [5000, "Consultation fee cannot exceed 5000."],
      },
      submittedAt: Date,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema, "User");
