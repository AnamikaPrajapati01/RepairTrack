
require("dotenv").config();

const mongoose = require("mongoose");

const User = require("./models/User");
const Customer = require("./models/Customer");
const Device = require("./models/Device");
const Repair = require("./models/Repair");
const StatusHistory = require("./models/StatusHistory");
const Notification = require("./models/Notification");

async function testDatabase() {
  let created = {
    user: null,
    customer: null,
    device: null,
    repair: null,
    history: null,
    notification: null,
  };

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully!\n");

    // 1. Create a test technician
    created.user = await User.create({
      name: "Test Technician",
      email: `technician${Date.now()}@example.com`,
      password: "temporary-test-password",
      role: "technician",
    });

    // 2. Create a test customer
    created.customer = await Customer.create({
      name: "Test Customer",
      email: `customer${Date.now()}@example.com`,
      phone: "9800000000",
      user: null,
    });

    // 3. Create a test laptop
    created.device = await Device.create({
      customer: created.customer._id,
      brand: "Dell",
      model: "Inspiron 15",
      specifications: "8GB RAM, 512GB SSD",
      physicalCondition: "Small scratches on the cover",
    });

    // 4. Create a test repair
    created.repair = await Repair.create({
      repairId: `TEST-${Date.now()}`,
      customer: created.customer._id,
      device: created.device._id,
      technician: created.user._id,
      problemDescription: "Laptop is not turning on",
      repairStatus: "Received",
    });

    // 5. Create repair status history
    created.history = await StatusHistory.create({
      repair: created.repair._id,
      previousStatus: "",
      newStatus: "Received",
      updatedBy: created.user._id,
      note: "Laptop received for repair",
    });

    // 6. Create a test notification
    created.notification = await Notification.create({
      customer: created.customer._id,
      repair: created.repair._id,
      email: created.customer.email,
      subject: "Repair received",
      message: "Your laptop has been received for repair.",
      notificationType: "Repair Received",
    });

    console.log("All six test documents saved successfully!\n");

    // Verify relationships
    const savedRepair = await Repair.findById(created.repair._id)
      .populate("customer")
      .populate("device")
      .populate("technician");

    console.log("Relationship verification:");

    console.log("Customer:", savedRepair.customer.name);
    console.log("Laptop:", savedRepair.device.brand, savedRepair.device.model);
    console.log("Technician:", savedRepair.technician.name);
    console.log("Repair ID:", savedRepair.repairId);

    console.log("\nMongoDB document creation test passed!");

  } catch (error) {
    console.error("\nDatabase test failed:", error.message);
    process.exitCode = 1;

  } finally {
    // Delete only the temporary records created by this test
    try {
      if (created.notification) {
        await Notification.deleteOne({ _id: created.notification._id });
      }
      if (created.history) {
        await StatusHistory.deleteOne({ _id: created.history._id });
      }
      if (created.repair) {
        await Repair.deleteOne({ _id: created.repair._id });
      }
      if (created.device) {
        await Device.deleteOne({ _id: created.device._id });
      }
      if (created.customer) {
        await Customer.deleteOne({ _id: created.customer._id });
      }
      if (created.user) {
        await User.deleteOne({ _id: created.user._id });
      }

      console.log("\nTemporary test records cleaned up.");
    } catch (cleanupError) {
      console.error("Cleanup failed:", cleanupError.message);
      process.exitCode = 1;
    }

    await mongoose.disconnect();
  }
}

testDatabase();
