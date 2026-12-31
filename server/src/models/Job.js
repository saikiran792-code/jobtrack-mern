const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    company: { type: String, required: true, trim: true, maxlength: 120 },
    position: { type: String, required: true, trim: true, maxlength: 120 },
    status: {
      type: String,
      enum: ["saved", "applied", "interview", "offer", "rejected", "withdrawn"],
      default: "saved",
      index: true
    },
    location: { type: String, trim: true, maxlength: 120, default: "" },
    employmentType: {
      type: String,
      enum: ["full-time", "part-time", "contract", "internship", "temporary", "other"],
      default: "full-time"
    },
    source: { type: String, trim: true, maxlength: 120, default: "" },
    url: { type: String, trim: true, maxlength: 2048, default: "" },
    salaryMin: { type: Number, min: 0, default: null },
    salaryMax: { type: Number, min: 0, default: null },
    currency: { type: String, uppercase: true, trim: true, minlength: 3, maxlength: 3, default: "USD" },
    notes: { type: String, maxlength: 10000, default: "" },
    appliedAt: { type: Date, default: null },
    followUpAt: { type: Date, default: null }
  },
  { timestamps: true }
);

jobSchema.index({ user: 1, createdAt: -1 });
jobSchema.index({ user: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model("Job", jobSchema);
