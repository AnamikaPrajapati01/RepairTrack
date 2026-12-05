
const User = require("../models/User");
const Repair = require("../models/Repair");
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

// Admin lists technicians with assigned repair counts
const getTechnicians = async (req, res) => {
  try {
    const technicians = await User.find({ role: "technician" })
      .select("name email phone role isActive createdAt")
      .sort({ createdAt: -1 });

    const repairCounts = await Repair.aggregate([
      {
        $match: {
          technician: { $in: technicians.map((tech) => tech._id) },
        },
      },
      {
        $group: {
          _id: "$technician",
          assignedRepairs: { $sum: 1 },
        },
      },
    ]);

    const countByTechnician = Object.fromEntries(
      repairCounts.map((item) => [item._id.toString(), item.assignedRepairs])
    );

    return res.status(200).json({
      success: true,
      count: technicians.length,
      technicians: technicians.map((technician) => ({
        id: technician._id,
        name: technician.name,
        email: technician.email,
        phone: technician.phone,
        role: technician.role,
        isActive: technician.isActive,
        createdAt: technician.createdAt,
        assignedRepairs: countByTechnician[technician._id.toString()] || 0,
      })),
    });
  } catch (error) {
    console.error("Get technicians error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching technicians.",
    });
  }
};

module.exports = { createTechnician, getTechnicians };
