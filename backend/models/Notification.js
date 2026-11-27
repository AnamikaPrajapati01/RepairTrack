
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },

    repair: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repair",
      required: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    subject: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
    },

    notificationType: {
      type: String,
      enum: [
        "Repair Received",
        "Status Update",
        "Ready for Pickup",
        "Repair Completed",
      ],
      required: true,
    },

    sentAt: {
      type: Date,
      default: null,
    },

    isSent: {
      type: Boolean,
      default: false,
    },

    errorMessage: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Notification", notificationSchema);
