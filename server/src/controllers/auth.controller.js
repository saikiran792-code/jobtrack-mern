const { randomInt } = require("node:crypto");
const User = require("../models/User");
const { createSession, revokeOtherSessions, revokeSession } = require("../services/session.service");
const { hashPassword, verifyPassword } = require("../services/password.service");
const { sendVerificationCode } = require("../services/email.service");

const dummyHashPromise = hashPassword("invalid-login-timing-comparison");
const VERIFICATION_TTL_MS = 10 * 60 * 1000;
const VERIFICATION_MAX_ATTEMPTS = 5;
const VERIFICATION_MAX_RESENDS = 3;
const VERIFICATION_RESEND_WINDOW_MS = 10 * 60 * 1000;
const VERIFICATION_RESEND_COOLDOWN_MS = 60 * 1000;

const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email });

const register = async (req, res) => {
  const { name, email, password } = req.validated.body;
  const passwordHash = await hashPassword(password);
  const user = await User.create({ name, email, passwordHash, emailVerified: false });
  const deliverySucceeded = await issueVerificationCode(user);

  res.status(deliverySucceeded ? 201 : 503).json({
    success: deliverySucceeded,
    verificationPending: true,
    message: deliverySucceeded
      ? "A verification code was sent to your email."
      : "Your account was created, but the verification email could not be sent. You can retry sending the code."
  });
};

const issueVerificationCode = async (user) => {
  const code = String(randomInt(100000, 1000000));
  const now = new Date();
  user.emailVerificationCodeHash = await hashPassword(code);
  user.emailVerificationExpiresAt = new Date(now.getTime() + VERIFICATION_TTL_MS);
  user.emailVerificationAttempts = 0;
  user.emailVerificationLastSentAt = now;
  user.emailVerificationDeliveryFailed = true;
  if (!user.emailVerificationWindowStartedAt || now - user.emailVerificationWindowStartedAt >= VERIFICATION_RESEND_WINDOW_MS) {
    user.emailVerificationWindowStartedAt = now;
    user.emailVerificationResends = 0;
  }
  await user.save();

  try {
    await sendVerificationCode({ email: user.email, name: user.name, code });
    user.emailVerificationDeliveryFailed = false;
    await user.save();
    return true;
  } catch (error) {
    console.error("Verification email delivery failed:", error.message);
    return false;
  }
};

const verifyEmail = async (req, res) => {
  const { email, code } = req.validated.body;
  const user = await User.findOne({ email }).select(
    "+emailVerificationCodeHash +emailVerificationExpiresAt +emailVerificationAttempts"
  );
  if (!user || user.emailVerified !== false) {
    return res.status(400).json({ success: false, message: "The email or verification code is invalid" });
  }
  if (!user.emailVerificationExpiresAt || user.emailVerificationExpiresAt <= new Date()) {
    return res.status(410).json({ success: false, message: "That code has expired. Request a new one." });
  }
  if (user.emailVerificationAttempts >= VERIFICATION_MAX_ATTEMPTS) {
    return res.status(429).json({ success: false, message: "Too many incorrect codes. Request a new one." });
  }

  const attempt = await User.updateOne(
    { _id: user._id, emailVerified: false, emailVerificationAttempts: { $lt: VERIFICATION_MAX_ATTEMPTS } },
    { $inc: { emailVerificationAttempts: 1 } }
  );
  if (!attempt.modifiedCount) {
    return res.status(429).json({ success: false, message: "Too many incorrect codes. Request a new one." });
  }

  const matches = await verifyPassword(code, user.emailVerificationCodeHash || "");
  if (!matches) {
    return res.status(400).json({ success: false, message: "The email or verification code is invalid" });
  }

  const verified = await User.updateOne(
    {
      _id: user._id,
      emailVerified: false,
      emailVerificationCodeHash: user.emailVerificationCodeHash,
      emailVerificationExpiresAt: { $gt: new Date() }
    },
    {
      $set: { emailVerified: true },
      $unset: {
        emailVerificationCodeHash: 1,
        emailVerificationExpiresAt: 1,
        emailVerificationAttempts: 1,
        emailVerificationResends: 1,
        emailVerificationWindowStartedAt: 1,
        emailVerificationLastSentAt: 1,
        emailVerificationDeliveryFailed: 1
      }
    }
  );
  if (!verified.modifiedCount) {
    return res.status(400).json({ success: false, message: "The email or verification code is invalid" });
  }
  const session = await createSession(user.id);
  res.json({ success: true, user: publicUser(user), token: session.token, expiresAt: session.expiresAt });
};

const resendVerification = async (req, res) => {
  const { email } = req.validated.body;
  const user = await User.findOne({ email, emailVerified: false }).select(
    "+emailVerificationWindowStartedAt +emailVerificationResends +emailVerificationLastSentAt +emailVerificationDeliveryFailed"
  );
  if (!user) {
    return res.json({ success: true, message: "If the account is awaiting verification, a new code will be sent." });
  }

  const now = new Date();
  const windowExpired = !user.emailVerificationWindowStartedAt ||
    now - user.emailVerificationWindowStartedAt >= VERIFICATION_RESEND_WINDOW_MS;
  if (!user.emailVerificationDeliveryFailed && user.emailVerificationLastSentAt &&
      now - user.emailVerificationLastSentAt < VERIFICATION_RESEND_COOLDOWN_MS) {
    return res.status(429).json({ success: false, message: "Wait one minute before requesting another code." });
  }
  if (!windowExpired && user.emailVerificationResends >= VERIFICATION_MAX_RESENDS) {
    return res.status(429).json({ success: false, message: "You have reached the resend limit. Try again in 10 minutes." });
  }

  if (windowExpired) {
    user.emailVerificationWindowStartedAt = now;
    user.emailVerificationResends = 0;
  }
  user.emailVerificationResends += 1;
  const delivered = await issueVerificationCode(user);
  if (!delivered) {
    return res.status(503).json({ success: false, message: "The email could not be sent. Please retry shortly." });
  }
  res.json({ success: true, message: "A new verification code was sent." });
};

const login = async (req, res) => {
  const { email, password } = req.validated.body;
  const user = await User.findOne({ email }).select("+passwordHash");
  const hash = user ? user.passwordHash : await dummyHashPromise;
  const matches = await verifyPassword(password, hash);

  if (!user || !matches) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }
  if (user.emailVerified === false) {
    return res.status(403).json({ success: false, verificationRequired: true, message: "Verify your email before signing in." });
  }

  const session = await createSession(user.id);
  res.json({ success: true, user: publicUser(user), token: session.token, expiresAt: session.expiresAt });
};

const me = (req, res) => res.json({ success: true, user: publicUser(req.user) });

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.validated.body;
  const user = await User.findById(req.user._id).select("+passwordHash");
  if (!user || !(await verifyPassword(currentPassword, user.passwordHash))) {
    return res.status(400).json({ success: false, message: "Current password is incorrect" });
  }

  user.passwordHash = await hashPassword(newPassword);
  await user.save();
  await revokeOtherSessions(user.id, req.sessionToken);
  res.json({ success: true, message: "Password changed successfully." });
};

const logout = async (req, res) => {
  await revokeSession(req.sessionToken);
  res.status(204).end();
};

module.exports = { register, verifyEmail, resendVerification, login, me, changePassword, logout };
