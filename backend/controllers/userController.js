
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// Admin creates a technician account
const createTechnician = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check for an existing account
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create technician account
    const technician = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone || "",
      role: "technician",
    });

    return res.status(201).json({
      success: true,
      message: "Technician account created successfully.",
      technician: {
        id: technician._id,
        name: technician.name,
        email: technician.email,
        phone: technician.phone,
        role: technician.role,
      },
    });
  } catch (error) {
    console.error("Technician creation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while creating technician.",
    });
  }
};

module.exports = { createTechnician };
