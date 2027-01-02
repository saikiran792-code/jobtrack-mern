const { z } = require("zod");

const email = z.string().trim().email().max(254).transform((value) => value.toLowerCase());
const registerSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email,
  password: z.string().min(10).max(128)
}).strict();

const loginSchema = z.object({ email, password: z.string().min(1).max(128) }).strict();
const verifyEmailSchema = z.object({
  email,
  code: z.string().regex(/^\d{6}$/, "Enter the six-digit verification code")
}).strict();
const resendVerificationSchema = z.object({ email }).strict();
const forgotPasswordSchema = z.object({ email }).strict();
const resetPasswordSchema = z.object({
  email,
  code: z.string().regex(/^\d{6}$/, "Enter the six-digit reset code"),
  newPassword: z.string().min(10).max(128)
}).strict();
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(10).max(128)
}).strict();

module.exports = { registerSchema, loginSchema, verifyEmailSchema, resendVerificationSchema, forgotPasswordSchema, resetPasswordSchema, changePasswordSchema };
