
const Repair = require("../models/Repair");
const Customer = require("../models/Customer");
const Device = require("../models/Device");
const User = require("../models/User");
const mongoose = require("mongoose");
const crypto = require("crypto");

// Generate a unique Repair ID
const generateRepairId = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomCode = crypto.randomBytes(3).toString("hex").toUpperCase();

  return `RT-${date}-${randomCode}`;
};

// Register a new repair
const createRepair = async (req, res) => {
  try {
    const {
      customer,
      device,
      technician,
      problemDescription,
    } = req.body;

    if (!customer || !device || !problemDescription) {
      return res.status(400).json({
        success: false,
        message: "Customer, device, and problem description are required.",
      });
    }

    // Validate MongoDB IDs
    if (
      !mongoose.Types.ObjectId.isValid(customer) ||
      !mongoose.Types.ObjectId.isValid(device)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer or device ID.",
      });
    }

    // Find customer
    const existingCustomer = await Customer.findById(customer);

    if (!existingCustomer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    // Find laptop and verify its owner
    const existingDevice = await Device.findById(device);

    if (!existingDevice) {
      return res.status(404).json({
        success: false,
        message: "Laptop not found.",
      });
    }

    if (existingDevice.customer.toString() !== customer) {
      return res.status(400).json({
        success: false,
        message: "This laptop does not belong to the selected customer.",
      });
    }

    // Validate assigned technician, if provided
    if (technician) {
      if (!mongoose.Types.ObjectId.isValid(technician)) {
        return res.status(400).json({
          success: false,
          message: "Invalid technician ID.",
        });
      }

      const existingTechnician = await User.findOne({
        _id: technician,
        role: "technician",
        isActive: true,
      });

      if (!existingTechnician) {
        return res.status(404).json({
          success: false,
          message: "Active technician not found.",
        });
      }
    }

    // Create repair record
    const repair = await Repair.create({
      repairId: generateRepairId(),
      customer,
      device,
      technician: technician || undefined,
      problemDescription: problemDescription.trim(),
      repairStatus: "Received",
      receivedAt: new Date(),
    });

    const populatedRepair = await Repair.findById(repair._id)
      .populate("customer", "name email phone")
      .populate("device", "brand model serialNumber")
      .populate("technician", "name email");

    return res.status(201).json({
      success: true,
      message: "Repair registered successfully.",
      repair: populatedRepair,
    });
  } catch (error) {
    console.error("Repair registration error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Repair ID already exists. Please try again.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while registering repair.",
    });
  }
};

// Get all repair records
const getRepairs = async (req, res) => {
  try {
    const { status, customerId } = req.query;
    const filter = {};

    if (status) {
      filter.repairStatus = status;
    }

    if (customerId) {
      if (!mongoose.Types.ObjectId.isValid(customerId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid customer ID.",
        });
      }

      filter.customer = customerId;
    }

    const repairs = await Repair.find(filter)
      .populate("customer", "name email phone")
      .populate("device", "brand model serialNumber")
      .populate("technician", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: repairs.length,
      repairs,
    });
  } catch (error) {
    console.error("Get repairs error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching repairs.",
    });
  }
};

module.exports = {
  createRepair,
  getRepairs,
};
