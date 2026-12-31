require("dotenv").config();

const mongoose = require("mongoose");
const app = require("./src/app");
const connectDB = require("./src/config/database");

const port = Number(process.env.PORT) || 5000;

const start = async () => {
  await connectDB();
  const server = app.listen(port, () => {
    console.log(`JobTrack API listening on port ${port}`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received; shutting down`);
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };

  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
};

start().catch((error) => {
  console.error("Server startup failed:", error.message);
  process.exitCode = 1;
});
