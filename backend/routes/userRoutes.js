
const express = require("express");
const router = express.Router();

const {
  createTechnician,
  getTechnicians,
  deactivateTechnician,
  reactivateTechnician,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

// Only authenticated admins can manage technicians
router.get(
  "/technicians",
  protect,
  authorizeRoles("admin"),
  getTechnicians
);

router.post(
  "/technicians",
  protect,
  authorizeRoles("admin"),
  createTechnician
);

router.patch(
  "/technicians/:id/deactivate",
  protect,
  authorizeRoles("admin"),
  deactivateTechnician
);

router.patch(
  "/technicians/:id/reactivate",
  protect,
  authorizeRoles("admin"),
  reactivateTechnician
);

module.exports = router;
