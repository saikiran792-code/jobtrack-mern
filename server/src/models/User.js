const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254
    },
    passwordHash: { type: String, required: true, select: false },
    emailVerified: { type: Boolean, default: true },
    emailVerificationCodeHash: { type: String, select: false },
    emailVerificationExpiresAt: { type: Date, select: false },
    emailVerificationAttempts: { type: Number, default: 0, select: false },
    emailVerificationResends: { type: Number, default: 0, select: false },
    emailVerificationWindowStartedAt: { type: Date, select: false },
    emailVerificationLastSentAt: { type: Date, select: false },
    emailVerificationDeliveryFailed: { type: Boolean, default: false, select: false },
    passwordResetCodeHash: { type: String, select: false },
    passwordResetExpiresAt: { type: Date, select: false },
    passwordResetAttempts: { type: Number, default: 0, select: false },
    passwordResetWindowStartedAt: { type: Date, select: false },
    passwordResetRequests: { type: Number, default: 0, select: false },
    passwordResetLastSentAt: { type: Date, select: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
