
const express = require("express");
const router = express.Router();



const {
  createRepair,
  getRepairs,
  updateRepairStatus,
  getRepairHistory,
  getMyRepairs,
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

// Get all repairs
router.get(
  "/",
  protect,
  authorizeRoles("admin", "technician"),
  getRepairs
);

// Update repair status
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("admin", "technician"),
  updateRepairStatus
);

// Get repair history
router.get("/:id/history", protect, getRepairHistory);

// Get repairs for the authenticated customer
router.get(
  "/my-repairs",
  protect,
  authorizeRoles("customer"),
  getMyRepairs
);

module.exports = router;
