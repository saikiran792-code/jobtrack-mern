const express = require("express");
const controller = require("../controllers/auth.controller");
const requireAuth = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const limitAuthAttempts = require("../middleware/auth-rate-limit.middleware");
const {
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  changePasswordSchema
} = require("../validators/auth.validator");

const router = express.Router();

router.post("/register", limitAuthAttempts, validate(registerSchema, "body"), controller.register);
router.post("/verify-email", limitAuthAttempts, validate(verifyEmailSchema, "body"), controller.verifyEmail);
router.post("/resend-verification", limitAuthAttempts, validate(resendVerificationSchema, "body"), controller.resendVerification);
router.post("/login", limitAuthAttempts, validate(loginSchema, "body"), controller.login);
router.get("/me", requireAuth, controller.me);
router.post("/password", requireAuth, validate(changePasswordSchema, "body"), controller.changePassword);
router.post("/logout", requireAuth, controller.logout);

module.exports = router;
