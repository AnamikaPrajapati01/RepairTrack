const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  clerkAuth,
  completeProfile,
  getMe,
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/clerk", clerkAuth);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// Protected route
router.get("/me", protect, getMe);
router.patch(
  "/complete-profile",
  protect,
  authorizeRoles("customer"),
  completeProfile
);

module.exports = router;
