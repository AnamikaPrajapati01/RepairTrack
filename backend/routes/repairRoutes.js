
const express = require("express");
const router = express.Router();



const {
  createRepair,
  getRepairs,
  updateRepairStatus,
  getRepairHistory,
  getMyRepairs,
  trackRepair,
  assignTechnician,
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

// Get repairs for the authenticated customer
router.get(
  "/my-repairs",
  protect,
  authorizeRoles("customer"),
  getMyRepairs
);

// Track repair by tracking number
router.post("/track", trackRepair);

// Update repair status
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("admin", "technician"),
  updateRepairStatus
);

// Admin assigns or reassigns a technician
router.patch(
  "/:id/assign",
  protect,
  authorizeRoles("admin"),
  assignTechnician
);

// Get repair history
router.get("/:id/history", protect, getRepairHistory);



module.exports = router;
