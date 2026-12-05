
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const createAdmin = async () => {
  try {
    if (
      !process.env.ADMIN_NAME ||
      !process.env.ADMIN_EMAIL ||
      !process.env.ADMIN_PASSWORD
    ) {
      throw new Error("Admin environment variables are missing.");
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from .env.");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected.");

    const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
    // Trim so accidental spaces in .env (e.g. "ADMIN_PASSWORD= mypass") are not hashed.
    const password = String(process.env.ADMIN_PASSWORD).trim();
    const name = String(process.env.ADMIN_NAME).trim();
    const phone = process.env.ADMIN_PHONE
      ? String(process.env.ADMIN_PHONE).trim()
      : "";

    if (password.length < 8) {
      throw new Error("ADMIN_PASSWORD must be at least 8 characters long.");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      existingAdmin.name = name;
      existingAdmin.password = hashedPassword;
      existingAdmin.phone = phone;
      existingAdmin.role = "admin";
      existingAdmin.isActive = true;
      await existingAdmin.save();

      console.log("Existing admin account updated successfully.");
      return;
    }

    await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: "admin",
    });

    console.log("Admin account created successfully.");
  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
