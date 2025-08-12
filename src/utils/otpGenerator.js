const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const isOTPValid = (otpRecord) => {
  return new Date() < otpRecord.expiresAt;
};

module.exports = {
  generateOTP,
  isOTPValid,
};
