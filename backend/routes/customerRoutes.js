
const express = require("express");
const router = express.Router();

const {
  createCustomer,
  getCustomers,
} = require("../controllers/customerController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

// Only admin and technicians can register walk-in customers
router.post(
  "/",
  protect,
  authorizeRoles("admin", "technician"),
  createCustomer
);

// Only admin and technicians can view the customer list
router.get(
  "/",
  protect,
  authorizeRoles("admin", "technician"),
  getCustomers
);

module.exports = router;
