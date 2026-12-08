const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const AppError = require("../middleware/AppError");
const User = require("../models/User");

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    doctorId: user.doctorId?.toString() || null,
    doctorApplicationStatus: user.doctorApplication?.status || null,
  };
}

async function register(req, res, next) {
  const {
    accountType = "patient",
    consultationFee,
    email,
    name,
    password,
    phone,
    specialization,
  } = req.body || {};
  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password ||
    typeof phone !== "string" ||
    !phone
  ) {
    return next(
      new AppError(400, "Name, email, password, and phone are required."),
    );
  }
  if (!["patient", "doctor"].includes(accountType)) {
    return next(new AppError(400, "Choose patient or doctor account type."));
  }

  let doctorApplication;
  if (accountType === "doctor") {
    const fee = Number(consultationFee);
    if (
      typeof specialization !== "string" ||
      !specialization.trim() ||
      !Number.isFinite(fee) ||
      fee < 100 ||
      fee > 5000
    ) {
      return next(
        new AppError(
          400,
          "Doctor applications require a specialization and a consultation fee from 100 to 5000.",
        ),
      );
    }

    doctorApplication = {
      status: "pending",
      specialization: specialization.trim(),
      consultationFee: fee,
      submittedAt: new Date(),
    };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    password: passwordHash,
    phone,
    role: "patient",
    ...(doctorApplication ? { doctorApplication } : {}),
  });

  return res.status(201).json({
    success: true,
    user: publicUser(user),
    message:
      accountType === "doctor"
        ? "Doctor application submitted for admin review."
        : "Account created successfully.",
  });
}

async function login(req, res, next) {
  const { email, password } = req.body || {};
  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";
  const user = await User.findOne({ email: normalizedEmail }).select("+password");
  if (
    !user ||
    typeof password !== "string" ||
    !(await bcrypt.compare(password, user.password))
  ) {
    return next(new AppError(401, "Invalid email or password."));
  }

  const token = jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      doctorId: user.doctorId?.toString(),
    },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );

  return res.json({
    success: true,
    token,
    user: publicUser(user),
    role: user.role,
  });
}

module.exports = { login, register };
