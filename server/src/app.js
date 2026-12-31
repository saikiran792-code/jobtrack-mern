const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const healthRoutes = require("./routes/health.routes");
const authRoutes = require("./routes/auth.routes");
const jobsRoutes = require("./routes/jobs.routes");

const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || false }));
if (process.env.NODE_ENV !== "test") app.use(morgan("combined"));
app.use(express.json({ limit: "10kb" }));
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobsRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.type === "entity.too.large") {
    return res.status(413).json({ success: false, message: "Request body is too large" });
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
    return res.status(409).json({ success: false, message: "A user with this email already exists" });
  }

  console.error("Request failed:", error);
  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});

module.exports = app;
