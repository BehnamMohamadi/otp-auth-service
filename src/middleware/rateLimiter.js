// const rateLimit = require("express-rate-limit");
// const OTP = require("../models/otp");

// // Rate limiter for OTP requests
// const otpRateLimit = rateLimit({
//   windowMs: 10 * 60 * 1000, // 10 minutes
//   max: async (req) => {
//     // Custom logic to check OTP requests per phone number
//     const phoneNumber = req.body.phoneNumber;
//     if (!phoneNumber) return 0;

//     const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
//     const otpCount = await OTP.countDocuments({
//       phoneNumber,
//       createdAt: { $gte: tenMinutesAgo },
//     });

//     return Math.max(0, 3 - otpCount);
//   },
//   message: {
//     error: "Too many OTP requests. Please try again after 10 minutes.",
//   },
//   standardHeaders: true,
//   legacyHeaders: false,
// });

// // General API rate limiter
// const apiRateLimit = rateLimit({
//   windowMs: 15 * 60 * 1000, // 15 minutes
//   max: 100, // limit each IP to 100 requests per windowMs
//   message: {
//     error: "Too many requests, please try again later.",
//   },
// });

// module.exports = {
//   otpRateLimit,
//   apiRateLimit,
// };

// src/middleware/rateLimiter.js
const rateLimit = require("express-rate-limit");

// Simple rate limiter for OTP requests
const otpRateLimit = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 3, // limit each IP to 3 requests per windowMs
  message: {
    error: "Too many OTP requests. Please try again after 10 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// General API rate limiter
const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    error: "Too many requests, please try again later.",
  },
});

module.exports = {
  otpRateLimit,
  apiRateLimit,
};
