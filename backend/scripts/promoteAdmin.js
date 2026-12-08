require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");

async function promoteAdmin() {
  const email =
    typeof process.argv[2] === "string"
      ? process.argv[2].trim().toLowerCase()
      : "";
  if (!email) {
    throw new Error(
      "Provide the email of an existing account: npm run promote-admin -- user@example.com",
    );
  }
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI must be set in the backend environment.");
  }

  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOneAndUpdate(
    { email, role: "patient", "doctorApplication.status": { $ne: "pending" } },
    { $set: { role: "admin", doctorId: null } },
    { new: true },
  );
  if (!user) {
    const existing = await User.exists({ email });
    if (!existing) throw new Error("No account exists with that email.");
    throw new Error("Only an existing patient without a pending doctor application can be promoted.");
  }

  console.log(`${user.email} is now an admin. Log out and back in to refresh the role.`);
}

promoteAdmin()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
