const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const healthRoutes = require("./routes/health.routes");
const authRoutes = require("./routes/auth.routes");
const jobsRoutes = require("./routes/jobs.routes");
const resumeRoutes = require("./routes/resume.routes");

const app = express();

app.disable("x-powered-by");
app.use(helmet({
  contentSecurityPolicy: {
    directives: { frameSrc: ["'self'", "blob:"] }
  }
}));
const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173"
]);
if (process.env.FRONTEND_URL) {
  process.env.FRONTEND_URL.split(",").map((origin) => origin.trim()).filter(Boolean).forEach((origin) => allowedOrigins.add(origin));
}
app.use(cors({ origin: (origin, callback) => callback(null, !origin || allowedOrigins.has(origin)) }));
if (process.env.NODE_ENV !== "test") app.use(morgan("combined"));
app.use(express.json({ limit: "10kb" }));
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobsRoutes);
app.use("/api/resume", resumeRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.type === "entity.too.large") {
    const message = req.path.startsWith("/api/resume")
      ? "The PDF must be 2 MB or smaller"
      : "Request body is too large";
    return res.status(413).json({ success: false, message });
  }
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Invalid JSON body" });
  }
  if (error.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid resource identifier" });
  }
  if (error.name === "ValidationError") {
    return res.status(400).json({ success: false, message: "Validation failed" });
  }
  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: "This email is already registered. Sign in or use a different email." });
  }

  console.error("Request failed:", error);
  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});

module.exports = app;
