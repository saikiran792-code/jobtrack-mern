const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    filename: { type: String, required: true, maxlength: 180 },
    contentType: { type: String, required: true, enum: ["application/pdf"] },
    size: { type: Number, required: true, max: 2 * 1024 * 1024 },
    data: { type: Buffer, required: true, select: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resume", resumeSchema);
