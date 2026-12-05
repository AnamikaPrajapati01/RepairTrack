
const Device = require("../models/Device");
const Customer = require("../models/Customer");
const Repair = require("../models/Repair");
const mongoose = require("mongoose");

// Register a laptop
const createDevice = async (req, res) => {
  try {
    const {
      customer,
      brand,
      model,
      serialNumber,
      specifications,
      physicalCondition,
    } = req.body;

    if (!customer || !brand || !model) {
      return res.status(400).json({
        success: false,
        message: "Customer, brand, and model are required.",
      });
    }

    // Validate customer ID
    if (!mongoose.Types.ObjectId.isValid(customer)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    // Check whether customer exists
    const existingCustomer = await Customer.findById(customer);

    if (!existingCustomer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    // Create laptop record
    const device = await Device.create({
      customer,
      brand: brand.trim(),
      model: model.trim(),
      serialNumber: serialNumber?.trim() || "",
      specifications: specifications || "",
      physicalCondition: physicalCondition || "",
    });

    return res.status(201).json({
      success: true,
      message: "Laptop registered successfully.",
      device,
    });
  } catch (error) {
    console.error("Laptop registration error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while registering laptop.",
    });
  }
};

// Get laptops, optionally filtered by customer
const getDevices = async (req, res) => {
  try {
    const { customerId } = req.query;

    const filter = {};

    // Technicians can only see devices linked to their active assigned repairs
    if (req.user.role === "technician") {
      const assignedRepairs = await Repair.find({
        technician: req.user.id,
        isDeleted: false,
      }).select("device");

      const assignedDeviceIds = assignedRepairs.map(
        (repair) => repair.device
      );

      filter._id = { $in: assignedDeviceIds };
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

    const devices = await Device.find(filter)
      .populate("customer", "name email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: devices.length,
      devices,
    });
  } catch (error) {
    console.error("Get laptops error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching laptops.",
    });
  }
};

module.exports = {
  createDevice,
  getDevices,
};
