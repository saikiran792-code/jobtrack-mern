const { z } = require("zod");

const email = z.string().trim().email().max(254).transform((value) => value.toLowerCase());
const registerSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email,
  password: z.string().min(10).max(128)
}).strict();

const loginSchema = z.object({ email, password: z.string().min(1).max(128) }).strict();
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(10).max(128)
}).strict();

module.exports = { registerSchema, loginSchema, changePasswordSchema };
