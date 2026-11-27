
const mongoose = require("mongoose");

const statusHistorySchema = new mongoose.Schema(
  {
    repair: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repair",
      required: true,
    },

    previousStatus: {
      type: String,
      default: "",
    },

    newStatus: {
      type: String,
      required: true,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    note: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("StatusHistory", statusHistorySchema);
