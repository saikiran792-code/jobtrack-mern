const { createHash, randomBytes } = require("node:crypto");
const Session = require("../models/Session");

const SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;
const hashToken = (token) => createHash("sha256").update(token).digest("hex");

const createSession = async (userId) => {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);
  await Session.create({ user: userId, tokenHash: hashToken(token), expiresAt });
  return { token, expiresAt };
};

const findSession = (token) => Session.findOne({
  tokenHash: hashToken(token),
  expiresAt: { $gt: new Date() }
}).select("+tokenHash").populate("user");

const revokeSession = (token) => Session.deleteOne({ tokenHash: hashToken(token) });
const revokeOtherSessions = (userId, currentToken) => Session.deleteMany({
  user: userId,
  tokenHash: { $ne: hashToken(currentToken) }
});
const revokeAllSessions = (userId) => Session.deleteMany({ user: userId });

module.exports = { createSession, findSession, revokeSession, revokeOtherSessions, revokeAllSessions };
