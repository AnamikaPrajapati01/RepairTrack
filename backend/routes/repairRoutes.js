
const express = require("express");
const router = express.Router();

const {
  createRepair,
  getRepairs,
} = require("../controllers/repairController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

// Register a repair
router.post(
  "/",
  protect,
  authorizeRoles("admin", "technician"),
  createRepair
);

// Get all repairs with optional filters
router.get(
  "/",
  protect,
  authorizeRoles("admin", "technician"),
  getRepairs
);

module.exports = router;
