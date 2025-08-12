const jwt = require("jsonwebtoken");
const User = require("../models/user");
const OTP = require("../models/otp");
const { generateOTP, isOTPValid } = require("../utils/otpGenerator");

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

// Send OTP
// In src/controllers/authController.js, replace the sendOTP function with:
const sendOTP = async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({ error: "Phone number is required" });
    }

    // Validate phone number format  
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    if (!phoneRegex.test(phoneNumber)) {
      return res.status(400).json({ error: "Invalid phone number format" });
    }

    // Generate new OTP
    const otpCode = generateOTP();

    // Delete any existing OTPs for this phone number
    await OTP.deleteMany({ phoneNumber });

    // Create new OTP record
    const otpRecord = new OTP({
      phoneNumber,
      otp: otpCode,
    });

    await otpRecord.save();

    // Print OTP to console (as requested)
    console.log(`\n🔐 OTP for ${phoneNumber}: ${otpCode}`);
    console.log(`⏰ Expires at: ${otpRecord.expiresAt}`);
    console.log(`📱 Valid for 2 minutes\n`);

    res.status(200).json({
      message: "OTP sent successfully",
      phoneNumber,
      expiresIn: "2 minutes",
    });
  } catch (error) {
    console.error("Send OTP error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Verify OTP and Login/Register
const verifyOTP = async (req, res) => {
  try {
    const { phoneNumber, otp } = req.body;

    if (!phoneNumber || !otp) {
      return res.status(400).json({
        error: "Phone number and OTP are required",
      });
    }

    // Find OTP record
    const otpRecord = await OTP.findOne({ phoneNumber });

    if (!otpRecord) {
      return res.status(400).json({ error: "OTP not found or expired" });
    }

    // Check if OTP is valid and not expired
    if (otpRecord.otp !== otp || !isOTPValid(otpRecord)) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    // Find or create user
    let user = await User.findOne({ phoneNumber });
    let isNewUser = false;

    if (!user) {
      // Register new user
      user = new User({
        phoneNumber,
        isVerified: true,
      });
      await user.save();
      isNewUser = true;
    } else {
      // Update existing user verification status
      user.isVerified = true;
      await user.save();
    }

    // Delete used OTP
    await OTP.deleteOne({ _id: otpRecord._id });

    // Generate JWT token
    const token = generateToken(user._id);

    res.status(200).json({
      message: isNewUser ? "User registered successfully" : "Login successful",
      token,
      user: {
        id: user._id,
        phoneNumber: user.phoneNumber,
        isVerified: user.isVerified,
        registrationDate: user.registrationDate,
      },
      isNewUser,
    });
  } catch (error) {
    console.error("Verify OTP error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  sendOTP,
  verifyOTP,
};
