
const mongoose = require("mongoose");

const repairSchema = new mongoose.Schema(
  {
    repairId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },

    device: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Device",
      required: true,
    },

    technician: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    problemDescription: {
      type: String,
      required: true,
      trim: true,
    },

    diagnosis: {
      type: String,
      default: "",
      trim: true,
    },

    repairStatus: {
      type: String,
      enum: [
        "Received",
        "Diagnosing",
        "Waiting for Parts",
        "Repairing",
        "Testing",
        "Ready for Pickup",
        "Completed",
      ],
      default: "Received",
    },

    estimatedDuration: {
      type: Number,
      default: null,
    },

    actualDuration: {
      type: Number,
      default: null,
    },

    repairCost: {
      type: Number,
      default: 0,
    },

    receivedAt: {
      type: Date,
      default: Date.now,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },

    deletedAt: {
      type: Date,
      default: null,
    },

    deletedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Repair", repairSchema);
