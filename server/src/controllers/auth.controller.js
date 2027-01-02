const User = require("../models/User");
const { createSession, revokeOtherSessions, revokeSession } = require("../services/session.service");
const { hashPassword, verifyPassword } = require("../services/password.service");

const dummyHashPromise = hashPassword("invalid-login-timing-comparison");

const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email });

const register = async (req, res) => {
  const { name, email, password } = req.validated.body;
  const passwordHash = await hashPassword(password);
  const user = await User.create({ name, email, passwordHash });
  const session = await createSession(user.id);
  res.status(201).json({ success: true, firstLogin: true, user: publicUser(user), token: session.token, expiresAt: session.expiresAt });
};

const login = async (req, res) => {
  const { email, password } = req.validated.body;
  const user = await User.findOne({ email }).select("+passwordHash");
  const hash = user ? user.passwordHash : await dummyHashPromise;
  const matches = await verifyPassword(password, hash);

  if (!user || !matches) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }
  const session = await createSession(user.id);
  res.json({ success: true, firstLogin: false, user: publicUser(user), token: session.token, expiresAt: session.expiresAt });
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

module.exports = { register, login, me, changePassword, logout };
