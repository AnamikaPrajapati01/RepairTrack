
const crypto = require("crypto");
const User = require("../models/User");
const Customer = require("../models/Customer");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { createClerkClient, verifyToken } = require("@clerk/backend");
const sendEmail = require("../services/emailService");

const signAuthToken = (user) =>
  jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    String(process.env.JWT_SECRET || "").trim(),
    { expiresIn: "7d" }
  );

const formatAuthUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || "",
  role: user.role,
  authProvider: user.authProvider || "local",
  needsPhone: !String(user.phone || "").trim(),
});

const isSocialCustomerAccount = (user) =>
  user.authProvider === "clerk" ||
  user.authProvider === "google" ||
  Boolean(user.clerkId);

const ensureCustomerProfile = async (user, name, email) => {
  let customer = await Customer.findOne({ user: user._id });

  if (!customer) {
    customer = await Customer.findOne({ email });
    if (customer && !customer.user) {
      customer.user = user._id;
      customer.name = customer.name || name;
      await customer.save();
    } else if (!customer) {
      customer = await Customer.create({
        name: name || user.name,
        email,
        phone: user.phone || "",
        user: user._id,
      });
    }
  }

  return customer;
};

// Register a new customer
const registerUser = async (req, res) => {
  let user;

  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      role: "customer",
      authProvider: "local",
    });

    // Create the customer's repair-related profile
    await Customer.create({
      name,
      email: normalizedEmail,
      phone,
      user: user._id,
    });

    const token = signAuthToken(user);

    return res.status(201).json({
      success: true,
      message: "Customer registered successfully.",
      token,
      user: formatAuthUser(user),
    });
  } catch (error) {
    // Remove the user if customer profile creation failed
    if (user) {
      await Customer.deleteMany({ user: user._id });
      await User.findByIdAndDelete(user._id);
    }

    console.error("Registration error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error during registration.",
    });
  }
};



// Login an existing customer
const loginUser = async (req, res) => {
  try {
    const email = String(req.body.email || "")
      .toLowerCase()
      .trim();
    const password = String(req.body.password || "");

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    // Find user by email
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Check whether account is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive. Please contact the administrator.",
      });
    }

    if (isSocialCustomerAccount(user) && !user.password) {
      return res.status(400).json({
        success: false,
        message:
          "This account uses Google Sign-In. Please continue with Google.",
      });
    }

    // Compare entered password with hashed password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password || ""
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = signAuthToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: formatAuthUser(user),
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error during login.",
    });
  }
};

// Customer social sign-in via Clerk (Google, etc.)
const clerkAuth = async (req, res) => {
  let createdUser = null;

  try {
    const clerkToken = String(req.body.token || "").trim();

    if (!clerkToken) {
      return res.status(400).json({
        success: false,
        message: "Clerk session token is required.",
      });
    }

    if (!process.env.CLERK_SECRET_KEY) {
      return res.status(500).json({
        success: false,
        message: "Clerk Sign-In is not configured on the server.",
      });
    }

    const authorizedParties = [
      process.env.FRONTEND_URL,
      "http://localhost:5173",
      "http://127.0.0.1:5173",
    ]
      .map((value) => String(value || "").trim())
      .filter(Boolean);

    const verified = await verifyToken(clerkToken, {
      secretKey: String(process.env.CLERK_SECRET_KEY || "").trim(),
      authorizedParties,
    });

    const clerkId = verified?.sub;
    if (!clerkId) {
      return res.status(401).json({
        success: false,
        message: "Invalid Clerk session.",
      });
    }

    const clerk = createClerkClient({
      secretKey: process.env.CLERK_SECRET_KEY,
    });
    const clerkUser = await clerk.users.getUser(clerkId);

    const primaryEmail =
      clerkUser.emailAddresses?.find(
        (item) => item.id === clerkUser.primaryEmailAddressId
      ) || clerkUser.emailAddresses?.[0];

    const email = String(primaryEmail?.emailAddress || "")
      .toLowerCase()
      .trim();
    const name = String(
      [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
        email.split("@")[0] ||
        "Customer"
    ).trim();
    const primaryPhone =
      clerkUser.phoneNumbers?.find(
        (item) => item.id === clerkUser.primaryPhoneNumberId
      ) || clerkUser.phoneNumbers?.[0];
    const phone = String(primaryPhone?.phoneNumber || "").trim();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Your Google/Clerk account must include a verified email.",
      });
    }

    let user =
      (await User.findOne({ clerkId })) || (await User.findOne({ email }));

    if (user) {
      if (!user.isActive) {
        return res.status(403).json({
          success: false,
          message:
            "Your account is inactive. Please contact the administrator.",
        });
      }

      if (user.role !== "customer") {
        return res.status(403).json({
          success: false,
          message: "Google Sign-In is available for customer accounts only.",
        });
      }

      user.clerkId = clerkId;
      user.authProvider = "clerk";
      if (name) user.name = name;
      if (phone && !user.phone) user.phone = phone;
      await user.save();
    } else {
      user = await User.create({
        name,
        email,
        phone: phone || "",
        role: "customer",
        authProvider: "clerk",
        clerkId,
      });
      createdUser = user;

      await Customer.create({
        name,
        email,
        phone: phone || "",
        user: user._id,
      });
    }

    await ensureCustomerProfile(user, name, email);

    const token = signAuthToken(user);

    return res.status(200).json({
      success: true,
      message: "Google Sign-In successful.",
      token,
      user: formatAuthUser(user),
    });
  } catch (error) {
    if (createdUser) {
      await Customer.deleteMany({ user: createdUser._id });
      await User.findByIdAndDelete(createdUser._id);
    }

    console.error("Clerk auth error:", error.message);

    const clerkMessage = String(error?.message || "");
    const isTokenProblem =
      /jwt|token|authorized.?part|azp|signature|expired/i.test(clerkMessage);

    return res.status(isTokenProblem ? 401 : 500).json({
      success: false,
      message: isTokenProblem
        ? "Clerk session could not be verified. Confirm CLERK_SECRET_KEY matches the frontend publishable key, and that http://localhost:5173 is allowed."
        : "Server error during Google Sign-In.",
    });
  }
};

// Authenticated customer completes phone after Google Sign-In
const completeProfile = async (req, res) => {
  try {
    const phone = String(req.body.phone || "").trim();

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: "Phone number is required for repair tracking.",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user || user.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Only customers can update this profile field.",
      });
    }

    user.phone = phone;
    await user.save();

    const customer = await Customer.findOne({ user: user._id });
    if (customer) {
      customer.phone = phone;
      customer.name = customer.name || user.name;
      await customer.save();
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: formatAuthUser(user),
    });
  } catch (error) {
    console.error("Complete profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while updating profile.",
    });
  }
};


const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        ...user.toObject(),
        needsPhone: !String(user.phone || "").trim(),
      },
    });
  } catch (error) {
    console.error("Get current user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching user information.",
    });
  }
};

// Request a password reset OTP by email
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    const genericResponse = {
      success: true,
      message:
        "If an account exists for that email, a one-time password has been sent.",
    };

    if (!user || !user.isActive) {
      return res.status(200).json(genericResponse);
    }

    if (isSocialCustomerAccount(user) && !user.password) {
      return res.status(200).json(genericResponse);
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

    user.resetPasswordToken = hashedOtp;
    user.resetPasswordExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendEmail({
      to: user.email,
      subject: "Your RepairTrack password reset OTP",
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #30243d;">
          <h2>Password reset OTP</h2>
          <p>Hi ${user.name},</p>
          <p>Use this one-time password to reset your RepairTrack account password:</p>
          <p style="font-size: 28px; font-weight: 700; letter-spacing: 4px; color: #7956a8;">
            ${otp}
          </p>
          <p>This OTP expires in 10 minutes.</p>
          <p>If you did not request a reset, you can ignore this email.</p>
        </div>
      `,
    });

    return res.status(200).json(genericResponse);
  } catch (error) {
    console.error("Forgot password error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while sending the password reset OTP.",
    });
  }
};

// Reset password using email + OTP
const resetPassword = async (req, res) => {
  try {
    const { email, otp, password } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required.",
      });
    }

    if (!password || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const hashedOtp = crypto
      .createHash("sha256")
      .update(String(otp).trim())
      .digest("hex");

    const user = await User.findOne({
      email: normalizedEmail,
      resetPasswordToken: hashedOtp,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP. Please request a new one.",
      });
    }

    user.password = await bcrypt.hash(password, 10);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password updated successfully. You can now log in.",
    });
  } catch (error) {
    console.error("Reset password error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while resetting the password.",
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  clerkAuth,
  completeProfile,
  getMe,
  forgotPassword,
  resetPassword,
};
