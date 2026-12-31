const { findSession } = require("../services/session.service");

const requireAuth = async (req, res, next) => {
  const match = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(req.get("authorization") || "");
  if (!match) {
    return res.status(401).json({ success: false, message: "Authentication required" });
  }

  const session = await findSession(match[1]);
  if (!session || !session.user) {
    return res.status(401).json({ success: false, message: "Invalid or expired session" });
  }

  req.user = session.user;
  req.sessionToken = match[1];
  next();
};

module.exports = requireAuth;
