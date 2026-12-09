
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: function requiredPassword() {
        return this.authProvider === "local";
      },
    },

    phone: {
      type: String,
      default: "",
    },

    role: {
      type: String,
      enum: ["admin", "technician", "customer"],
      default: "customer",
    },

    authProvider: {
      type: String,
      enum: ["local", "clerk", "google"],
      default: "local",
    },

    clerkId: {
      type: String,
      default: null,
      sparse: true,
      unique: true,
    },

    googleId: {
      type: String,
      default: null,
      sparse: true,
      unique: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    resetPasswordToken: {
      type: String,
      default: null,
    },

    resetPasswordExpires: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
