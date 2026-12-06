
const express = require("express");
const router = express.Router();



const {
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

// Historical median estimate preview (aggregate only; no customer details)
router.get(
  "/estimation-preview",
  protect,
  authorizeRoles("admin", "technician"),
  getEstimationPreview
);

// Get all repairs (non-archived by default; admin can pass archived=true)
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

// Admin soft-archives a repair
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  archiveRepair
);

// Admin restores an archived repair
router.patch(
  "/:id/restore",
  protect,
  authorizeRoles("admin"),
  restoreRepair
);

// Get repair history
router.get("/:id/history", protect, getRepairHistory);

// Role-limited repair detail updates (keep after more specific /:id/* routes)
router.patch(
  "/:id",
  protect,
  authorizeRoles("admin", "technician"),
  updateRepair
);



module.exports = router;
