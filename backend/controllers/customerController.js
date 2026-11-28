
const Customer = require("../models/Customer");

// Register a walk-in customer
const createCustomer = async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and phone are required.",
      });
    }

    const customer = await Customer.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Customer registered successfully.",
      customer,
    });
  } catch (error) {
    console.error("Customer creation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while registering customer.",
    });
  }
};

// Get all customers
const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find()
      .sort({ createdAt: -1 })
      .select("-__v");

    return res.status(200).json({
      success: true,
      count: customers.length,
      customers,
    });
  } catch (error) {
    console.error("Get customers error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching customers.",
    });
  }
};

module.exports = {
  createCustomer,
  getCustomers,
};
