
const express = require("express");
const router = express.Router();

const {
  createDevice,
  getDevices,
} = require("../controllers/deviceController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

// Register a laptop
router.post(
  "/",
  protect,
  authorizeRoles("admin", "technician"),
  createDevice
);

// Get all laptops or filter by customer
router.get(
  "/",
  protect,
  authorizeRoles("admin", "technician"),
  getDevices
);

module.exports = router;
