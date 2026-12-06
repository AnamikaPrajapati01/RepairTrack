
const Repair = require("../models/Repair");
const Customer = require("../models/Customer");
const Device = require("../models/Device");
const User = require("../models/User");
const mongoose = require("mongoose");
const crypto = require("crypto");
const StatusHistory = require("../models/StatusHistory");
const Notification = require("../models/Notification");
const sendEmail = require("../services/emailService");
const {
  ISSUE_CATEGORIES,
  isValidIssueCategory,
  buildCategoryEstimate,
  addCalendarDays,
} = require("../utils/repairEstimation");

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

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Preview historical median estimate for an issue category (no customer data exposed)
const getEstimationPreview = async (req, res) => {
  try {
    const issueCategory = String(req.query.issueCategory || "").trim();

    if (!issueCategory) {
      return res.status(400).json({
        success: false,
        message: "Issue category is required.",
        categories: ISSUE_CATEGORIES,
      });
    }

    if (!isValidIssueCategory(issueCategory)) {
      return res.status(400).json({
        success: false,
        message: "Invalid issue category.",
        categories: ISSUE_CATEGORIES,
      });
    }

    const estimate = await buildCategoryEstimate(issueCategory, {
      fromDate: new Date(),
    });

    return res.status(200).json({
      success: true,
      ...estimate,
      categories: ISSUE_CATEGORIES,
    });
  } catch (error) {
    console.error("Estimation preview error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while calculating estimation preview.",
    });
  }
};

// Register a new repair
const createRepair = async (req, res) => {
  try {
    const {
      customer,
      device,
      problemDescription,
      issueCategory,
      repairCost,
      estimatedDuration,
      actualDuration,
      estimatedDurationDays,
    } = req.body;

    // Technicians are always assigned to themselves; ignore any body technician ID
    const technicianId =
      req.user.role === "technician"
        ? req.user.id
        : req.body.technician;

    if (!customer || !device || !problemDescription) {
      return res.status(400).json({
        success: false,
        message: "Customer, device, and problem description are required.",
      });
    }

    if (!issueCategory || !isValidIssueCategory(issueCategory)) {
      return res.status(400).json({
        success: false,
        message: "A valid issue category is required.",
        categories: ISSUE_CATEGORIES,
      });
    }

    if (req.user.role === "admin" && !technicianId) {
      return res.status(400).json({
        success: false,
        message: "An active technician must be selected.",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(customer) ||
      !mongoose.Types.ObjectId.isValid(device) ||
      !mongoose.Types.ObjectId.isValid(technicianId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer, device, or technician ID.",
      });
    }

    let parsedCost = 0;
    if (repairCost !== undefined && repairCost !== null && repairCost !== "") {
      parsedCost = Number(repairCost);
      if (Number.isNaN(parsedCost) || parsedCost < 0) {
        return res.status(400).json({
          success: false,
          message: "Repair cost must be a valid non-negative number.",
        });
      }
    }

    let parsedEstimated = null;
    if (
      estimatedDuration !== undefined &&
      estimatedDuration !== null &&
      estimatedDuration !== ""
    ) {
      parsedEstimated = Number(estimatedDuration);
      if (Number.isNaN(parsedEstimated) || parsedEstimated < 0) {
        return res.status(400).json({
          success: false,
          message: "Estimated duration must be a valid non-negative number.",
        });
      }
    }

    let parsedActual = null;
    if (
      actualDuration !== undefined &&
      actualDuration !== null &&
      actualDuration !== ""
    ) {
      parsedActual = Number(actualDuration);
      if (Number.isNaN(parsedActual) || parsedActual < 0) {
        return res.status(400).json({
          success: false,
          message: "Actual duration must be a valid non-negative number.",
        });
      }
    }

    let manualDays = null;
    if (
      estimatedDurationDays !== undefined &&
      estimatedDurationDays !== null &&
      estimatedDurationDays !== ""
    ) {
      manualDays = Number(estimatedDurationDays);
      if (Number.isNaN(manualDays) || manualDays < 0) {
        return res.status(400).json({
          success: false,
          message:
            "Estimated duration (days) must be a valid non-negative number.",
        });
      }
    }

    const existingCustomer = await Customer.findById(customer);

    if (!existingCustomer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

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
      _id: technicianId,
      role: "technician",
      isActive: true,
    });

    if (!existingTechnician) {
      return res.status(404).json({
        success: false,
        message: "Active technician not found.",
      });
    }

    const receivedAt = new Date();
    const autoEstimate = await buildCategoryEstimate(issueCategory, {
      fromDate: receivedAt,
    });

    let resolvedDays = null;
    let estimationSource = null;

    // Manual estimate wins when provided; never overwrite it with automatic
    if (manualDays !== null) {
      resolvedDays = manualDays;
      estimationSource = "manual";
    } else if (autoEstimate.canEstimate) {
      resolvedDays = autoEstimate.estimatedDurationDays;
      estimationSource = "automatic";
    } else {
      return res.status(400).json({
        success: false,
        message: autoEstimate.message,
        estimation: autoEstimate,
      });
    }

    const estimatedCompletionDate = addCalendarDays(receivedAt, resolvedDays);

    const repair = await Repair.create({
      repairId: generateRepairId(),
      customer,
      device,
      technician: technicianId,
      problemDescription: problemDescription.trim(),
      issueCategory: String(issueCategory).trim(),
      repairCost: parsedCost,
      estimatedDuration: parsedEstimated,
      actualDuration: parsedActual,
      estimatedDurationDays: resolvedDays,
      estimatedCompletionDate,
      estimationSource,
      repairStatus: "Received",
      receivedAt,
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
      estimation: {
        estimatedDurationDays: resolvedDays,
        estimatedCompletionDate,
        estimationSource,
        sampleCount: autoEstimate.sampleCount,
        canEstimate: autoEstimate.canEstimate,
        message:
          estimationSource === "automatic"
            ? autoEstimate.message
            : "Manual estimate saved.",
      },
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

// Get repair records with pagination, search, and filters
const getRepairs = async (req, res) => {
  try {
    const { status, customerId, archived, search } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;
    const filter = {};

    if (req.user.role === "technician") {
      filter.technician = req.user.id;
      filter.isDeleted = false;
    } else if (req.user.role === "admin") {
      if (archived === "true") {
        filter.isDeleted = true;
      } else {
        filter.isDeleted = false;
      }
    } else {
      filter.isDeleted = false;
    }

    if (status) {
      const statuses = String(status)
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      if (statuses.length === 1) {
        filter.repairStatus = statuses[0];
      } else if (statuses.length > 1) {
        filter.repairStatus = { $in: statuses };
      }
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

    if (search && String(search).trim()) {
      const searchRegex = new RegExp(escapeRegex(String(search).trim()), "i");
      const [matchedCustomers, matchedDevices] = await Promise.all([
        Customer.find({
          $or: [{ name: searchRegex }, { phone: searchRegex }],
        }).select("_id"),
        Device.find({
          $or: [{ model: searchRegex }, { brand: searchRegex }],
        }).select("_id"),
      ]);

      filter.$or = [
        { repairId: searchRegex },
        { customer: { $in: matchedCustomers.map((item) => item._id) } },
        { device: { $in: matchedDevices.map((item) => item._id) } },
      ];
    }

    const [total, repairs] = await Promise.all([
      Repair.countDocuments(filter),
      Repair.find(filter)
        .populate("customer", "name email phone")
        .populate("device", "brand model serialNumber")
        .populate("technician", "name email")
        .populate("deletedBy", "name email role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return res.status(200).json({
      success: true,
      count: repairs.length,
      total,
      page,
      limit,
      totalPages,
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

    if (repair.isDeleted) {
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
      const completedAt = new Date();
      repair.completedAt = completedAt;
      repair.actualCompletionDate = completedAt;
    } else {
      repair.completedAt = undefined;
      repair.actualCompletionDate = undefined;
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

    // Archived repairs are admin-only (history and records preserved)
    if (repair.isDeleted && req.user.role !== "admin") {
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

    // Retrieve only this customer's active (non-archived) repairs
    const repairs = await Repair.find({
      customer: customer._id,
      isDeleted: false,
    })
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

    // Find repair using its unique Repair ID (exclude archived)
    const repair = await Repair.findOne({
      repairId: repairId.trim().toUpperCase(),
      isDeleted: false,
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
        issueCategory: repair.issueCategory || null,
        repairStatus: repair.repairStatus,
        estimatedDuration: repair.estimatedDuration,
        estimatedDurationDays: repair.estimatedDurationDays,
        estimatedCompletionDate: repair.estimatedCompletionDate,
        estimationSource: repair.estimationSource || null,
        receivedAt: repair.receivedAt,
        completedAt: repair.completedAt,
        actualCompletionDate: repair.actualCompletionDate,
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

    if (!repair || repair.isDeleted) {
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

// Admin soft-archives a repair (history and notifications preserved)
const archiveRepair = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid repair ID.",
      });
    }

    const repair = await Repair.findById(id);

    if (!repair) {
      return res.status(404).json({
        success: false,
        message: "Repair record not found.",
      });
    }

    if (repair.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "Repair is already archived.",
      });
    }

    repair.isDeleted = true;
    repair.deletedAt = new Date();
    repair.deletedBy = req.user.id;
    await repair.save();

    const archivedRepair = await Repair.findById(repair._id)
      .populate("customer", "name email phone")
      .populate("device", "brand model serialNumber")
      .populate("technician", "name email")
      .populate("deletedBy", "name email role");

    return res.status(200).json({
      success: true,
      message: "Repair archived successfully.",
      repair: archivedRepair,
    });
  } catch (error) {
    console.error("Archive repair error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while archiving repair.",
    });
  }
};

// Admin restores an archived repair
const restoreRepair = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid repair ID.",
      });
    }

    const repair = await Repair.findById(id);

    if (!repair) {
      return res.status(404).json({
        success: false,
        message: "Repair record not found.",
      });
    }

    if (!repair.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "Repair is not archived.",
      });
    }

    repair.isDeleted = false;
    repair.deletedAt = null;
    repair.deletedBy = null;
    await repair.save();

    const restoredRepair = await Repair.findById(repair._id)
      .populate("customer", "name email phone")
      .populate("device", "brand model serialNumber")
      .populate("technician", "name email");

    return res.status(200).json({
      success: true,
      message: "Repair restored successfully.",
      repair: restoredRepair,
    });
  } catch (error) {
    console.error("Restore repair error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while restoring repair.",
    });
  }
};

// Role-limited repair detail updates
const updateRepair = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid repair ID.",
      });
    }

    const repair = await Repair.findById(id);

    if (!repair || repair.isDeleted) {
      return res.status(404).json({
        success: false,
        message: "Repair record not found.",
      });
    }

    if (req.user.role === "technician") {
      if (
        !repair.technician ||
        repair.technician.toString() !== req.user.id
      ) {
        return res.status(403).json({
          success: false,
          message: "You can only edit repairs assigned to you.",
        });
      }
    } else if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied.",
      });
    }

    const {
      problemDescription,
      issueCategory,
      diagnosis,
      repairCost,
      estimatedDuration,
      actualDuration,
      estimatedDurationDays,
      technician,
    } = req.body;

    if (problemDescription !== undefined) {
      const value = String(problemDescription).trim();
      if (!value) {
        return res.status(400).json({
          success: false,
          message: "Problem description cannot be empty.",
        });
      }
      repair.problemDescription = value;
    }

    if (issueCategory !== undefined) {
      if (!isValidIssueCategory(issueCategory)) {
        return res.status(400).json({
          success: false,
          message: "Invalid issue category.",
          categories: ISSUE_CATEGORIES,
        });
      }
      repair.issueCategory = String(issueCategory).trim();
    }

    if (diagnosis !== undefined) {
      repair.diagnosis = String(diagnosis).trim();
    }

    if (repairCost !== undefined) {
      const cost = Number(repairCost);
      if (Number.isNaN(cost) || cost < 0) {
        return res.status(400).json({
          success: false,
          message: "Repair cost must be a valid non-negative number.",
        });
      }
      repair.repairCost = cost;
    }

    if (estimatedDuration !== undefined) {
      if (estimatedDuration === null || estimatedDuration === "") {
        repair.estimatedDuration = null;
      } else {
        const duration = Number(estimatedDuration);
        if (Number.isNaN(duration) || duration < 0) {
          return res.status(400).json({
            success: false,
            message: "Estimated duration must be a valid non-negative number.",
          });
        }
        repair.estimatedDuration = duration;
      }
    }

    if (actualDuration !== undefined) {
      if (actualDuration === null || actualDuration === "") {
        repair.actualDuration = null;
      } else {
        const duration = Number(actualDuration);
        if (Number.isNaN(duration) || duration < 0) {
          return res.status(400).json({
            success: false,
            message: "Actual duration must be a valid non-negative number.",
          });
        }
        repair.actualDuration = duration;
      }
    }

    // Explicit manual day estimate update (does not auto-overwrite unless provided)
    if (estimatedDurationDays !== undefined) {
      if (estimatedDurationDays === null || estimatedDurationDays === "") {
        repair.estimatedDurationDays = null;
        repair.estimatedCompletionDate = null;
        repair.estimationSource = undefined;
      } else {
        const days = Number(estimatedDurationDays);
        if (Number.isNaN(days) || days < 0) {
          return res.status(400).json({
            success: false,
            message:
              "Estimated duration (days) must be a valid non-negative number.",
          });
        }

        const start = repair.receivedAt || repair.createdAt || new Date();
        repair.estimatedDurationDays = days;
        repair.estimatedCompletionDate = addCalendarDays(start, days);
        repair.estimationSource = "manual";
      }
    }

    // Only admins may reassign technicians; ignore any technician ID from technicians
    if (technician !== undefined && req.user.role === "admin") {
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

      repair.technician = technician;
    }

    await repair.save();

    const updatedRepair = await Repair.findById(repair._id)
      .populate("customer", "name email phone")
      .populate("device", "brand model serialNumber")
      .populate("technician", "name email phone");

    return res.status(200).json({
      success: true,
      message: "Repair updated successfully.",
      repair: updatedRepair,
    });
  } catch (error) {
    console.error("Update repair error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while updating repair.",
    });
  }
};

module.exports = {
  createRepair,
  getEstimationPreview,
  getRepairs,
  updateRepairStatus,
  getRepairHistory,
  getMyRepairs,
  trackRepair,
  assignTechnician,
  archiveRepair,
  restoreRepair,
  updateRepair,
};
