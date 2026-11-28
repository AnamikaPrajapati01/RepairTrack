
const express = require("express");
const router = express.Router();

const { createTechnician } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

// Only authenticated admins can create technicians
router.post(
  "/technicians",
  protect,
  authorizeRoles("admin"),
  createTechnician
);

module.exports = router;
