
const Repair = require("../models/Repair");
const Customer = require("../models/Customer");
const Device = require("../models/Device");
const User = require("../models/User");
const mongoose = require("mongoose");
const crypto = require("crypto");
const StatusHistory = require("../models/StatusHistory");
const Notification = require("../models/Notification");
const sendEmail = require("../services/emailService");

// Generate a unique Repair ID
const generateRepairId = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomCode = crypto.randomBytes(3).toString("hex").toUpperCase();

  return `RT-${date}-${randomCode}`;
};

// Send repair registration confirmation email
const sendRepairReceivedNotification = async (repair) => {
  try {
    const customer = await Customer.findById(repair.customer);
    const device = await Device.findById(repair.device);

    if (!customer || !customer.email) {
      throw new Error("Customer email address not found.");
    }

    const subject = `RepairTrack: Repair ${repair.repairId} registered`;

    const message = `
      <h2>Laptop Repair Successfully Registered!</h2>
      <p>Hello ${customer.name},</p>
      <p>Your laptop has been registered for repair successfully.</p>

      <p><strong>Repair ID:</strong> ${repair.repairId}</p>
      <p><strong>Laptop:</strong> ${device ? `${device.brand} ${device.model}` : "Laptop"}</p>
      <p><strong>Problem:</strong> ${repair.problemDescription}</p>
      <p><strong>Current Status:</strong> Received</p>

      <p>You can use your Repair ID to track your repair progress.</p>
      <p>Thank you for choosing RepairTrack.</p>
    `;

    let isSent = false;
    let errorMessage = "";
    let sentAt = null;

    try {
      await sendEmail({
        to: customer.email,
        subject,
        html: message,
      });

      isSent = true;
      sentAt = new Date();

      console.log(`Repair confirmation email sent to ${customer.email}`);
    } catch (emailError) {
      errorMessage = emailError.message;
      console.error("Repair confirmation email failed:", errorMessage);
    }

    await Notification.create({
      customer: customer._id,
      repair: repair._id,
      email: customer.email,
      subject,
      message,
      notificationType: "Repair Received",
      isSent,
      sentAt,
      errorMessage,
    });
  } catch (error) {
    console.error("Repair confirmation notification failed:", error.message);
  }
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

    if (!customer || !device || !technician || !problemDescription) {
      return res.status(400).json({
        success: false,
        message:
          "Customer, device, technician, and problem description are required.",
      });
    }

    // Validate MongoDB IDs
    if (
      !mongoose.Types.ObjectId.isValid(customer) ||
      !mongoose.Types.ObjectId.isValid(device) ||
      !mongoose.Types.ObjectId.isValid(technician)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer, device, or technician ID.",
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

    // Create repair record
    const repair = await Repair.create({
      repairId: generateRepairId(),
      customer,
      device,
      technician,
      problemDescription: problemDescription.trim(),
      repairStatus: "Received",
      receivedAt: new Date(),
    });

    await sendRepairReceivedNotification(repair);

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

    // Technicians can only see repairs assigned to them
    if (req.user.role === "technician") {
      filter.technician = req.user.id;
    }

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

// Send and record a repair status notification
const createStatusNotification = async (repair, status) => {
  try {
    const customer = await Customer.findById(repair.customer);

    if (!customer || !customer.email) {
      throw new Error("Customer email address not found.");
    }

    let notificationType = "Status Update";

    if (status === "Ready for Pickup") {
      notificationType = "Ready for Pickup";
    } else if (status === "Completed") {
      notificationType = "Repair Completed";
    }

    const subject = `RepairTrack: Your laptop repair is now ${status}`;

    const message = `
      <h2>Repair Status Update</h2>
      <p>Hello ${customer.name},</p>
      <p>Your laptop repair status has been updated.</p>
      <p><strong>Repair ID:</strong> ${repair.repairId}</p>
      <p><strong>Current Status:</strong> ${status}</p>
      <p>Please contact the repair shop if you have any questions.</p>
      <p>Thank you for using RepairTrack.</p>
    `;

    let isSent = false;
    let errorMessage = "";
    let sentAt = null;

    try {
      await sendEmail({
        to: customer.email,
        subject,
        html: message,
      });

      isSent = true;
      sentAt = new Date();
      console.log(`Notification email sent to ${customer.email}`);
    } catch (emailError) {
      errorMessage = emailError.message;
      console.error("Notification email failed:", errorMessage);
    }

    await Notification.create({
      customer: customer._id,
      repair: repair._id,
      email: customer.email,
      subject,
      message,
      notificationType,
      isSent,
      sentAt,
      errorMessage,
    });
  } catch (error) {
    console.error("Notification processing failed:", error.message);
  }
};

// Update repair status
const updateRepairStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const { id } = req.params;

    const allowedStatuses = [
      "Received",
      "Diagnosing",
      "Waiting for Parts",
      "Repairing",
      "Testing",
      "Ready for Pickup",
      "Completed",
    ];

    // Validate status
    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid repair status.",
        allowedStatuses,
      });
    }

    // Validate repair ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid repair ID.",
      });
    }

    // Find repair
    const repair = await Repair.findById(id);

    if (!repair) {
      return res.status(404).json({
        success: false,
        message: "Repair record not found.",
      });
    }

    // Technicians can update only repairs assigned to them
    if (
      req.user.role === "technician" &&
      (!repair.technician ||
        repair.technician.toString() !== req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only update repairs assigned to you.",
      });
    }

    const previousStatus = repair.repairStatus;

    // Prevent unnecessary duplicate status history
    if (previousStatus === status) {
      return res.status(400).json({
        success: false,
        message: "Repair already has this status.",
      });
    }

    // Update repair
    repair.repairStatus = status;

    if (status === "Completed") {
      repair.completedAt = new Date();
    } else {
      repair.completedAt = undefined;
    }

    await repair.save();

    // Record status change
    await StatusHistory.create({
      repair: repair._id,
      previousStatus,
      newStatus: status,
      updatedBy: req.user.id,
      note: note || "",
    });

    await createStatusNotification(repair, status);

    const updatedRepair = await Repair.findById(repair._id)
      .populate("customer", "name email phone")
      .populate("device", "brand model serialNumber")
      .populate("technician", "name email");

    return res.status(200).json({
      success: true,
      message: "Repair status updated successfully.",
      repair: updatedRepair,
    });
  } catch (error) {
    console.error("Repair status update error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while updating repair status.",
    });
  }
};

// Get complete repair status history
const getRepairHistory = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate repair ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid repair ID.",
      });
    }

    // Find repair
    const repair = await Repair.findById(id);

    if (!repair) {
      return res.status(404).json({
        success: false,
        message: "Repair not found.",
      });
    }

    // Check access permissions
    if (req.user.role === "technician") {
      if (
        !repair.technician ||
        repair.technician.toString() !== req.user.id
      ) {
        return res.status(403).json({
          success: false,
          message: "You can only view history for your assigned repairs.",
        });
      }
    } else if (req.user.role === "customer") {
      const customer = await Customer.findOne({ user: req.user.id });

      if (
        !customer ||
        repair.customer.toString() !== customer._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You can only view your own repair history.",
        });
      }
    } else if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied.",
      });
    }

    // Retrieve history in chronological order
    const history = await StatusHistory.find({ repair: repair._id })
      .populate("updatedBy", "name role")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: history.length,
      repairId: repair.repairId,
      currentStatus: repair.repairStatus,
      history,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve repair history.",
      error: error.message,
    });
  }
};

// Get repairs belonging to the logged-in customer
const getMyRepairs = async (req, res) => {
  try {
    // Find the customer profile linked to this login account
    const customer = await Customer.findOne({ user: req.user.id });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer profile not found.",
      });
    }

    // Retrieve only this customer's repairs
    const repairs = await Repair.find({ customer: customer._id })
      .populate("device", "brand model serialNumber specifications")
      .populate("technician", "name email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: repairs.length,
      repairs,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve your repairs.",
      error: error.message,
    });
  }
};

// Track a repair using Repair ID and registered phone number
const trackRepair = async (req, res) => {
  try {
    const { repairId, phone } = req.body;

    if (!repairId || !phone) {
      return res.status(400).json({
        success: false,
        message: "Repair ID and registered phone number are required.",
      });
    }

    // Find repair using its unique Repair ID
    const repair = await Repair.findOne({
      repairId: repairId.trim().toUpperCase(),
    });

    if (!repair) {
      return res.status(404).json({
        success: false,
        message: "Repair not found. Please check your Repair ID and phone number.",
      });
    }

    // Verify the registered customer phone number
    const customer = await Customer.findById(repair.customer);

    if (!customer || customer.phone.trim() !== phone.trim()) {
      return res.status(404).json({
        success: false,
        message: "Repair not found. Please check your Repair ID and phone number.",
      });
    }

    // Retrieve laptop details
    const device = await Device.findById(repair.device);

    // Retrieve status timeline
    const history = await StatusHistory.find({
      repair: repair._id,
    })
      .select("previousStatus newStatus createdAt")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      repair: {
        repairId: repair.repairId,
        customerName: customer.name,
        device: device
          ? {
              brand: device.brand,
              model: device.model,
            }
          : null,
        problemDescription: repair.problemDescription,
        repairStatus: repair.repairStatus,
        estimatedDuration: repair.estimatedDuration,
        receivedAt: repair.receivedAt,
        completedAt: repair.completedAt,
        history,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to track repair.",
      error: error.message,
    });
  }
};

// Admin assigns or reassigns a technician to a repair
const assignTechnician = async (req, res) => {
  try {
    const { id } = req.params;
    const { technician } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid repair ID.",
      });
    }

    if (!technician || !mongoose.Types.ObjectId.isValid(technician)) {
      return res.status(400).json({
        success: false,
        message: "A valid technician ID is required.",
      });
    }

    const repair = await Repair.findById(id);

    if (!repair) {
      return res.status(404).json({
        success: false,
        message: "Repair record not found.",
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

    repair.technician = technician;
    await repair.save();

    const updatedRepair = await Repair.findById(repair._id)
      .populate("customer", "name email phone")
      .populate("device", "brand model serialNumber")
      .populate("technician", "name email phone");

    return res.status(200).json({
      success: true,
      message: "Technician assigned successfully.",
      repair: updatedRepair,
    });
  } catch (error) {
    console.error("Assign technician error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while assigning technician.",
    });
  }
};

module.exports = {
  createRepair,
  getRepairs,
  updateRepairStatus,
  getRepairHistory,
  getMyRepairs,
  trackRepair,
  assignTechnician,
};
