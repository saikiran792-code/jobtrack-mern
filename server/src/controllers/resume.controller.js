const Resume = require("../models/Resume");

const MAX_RESUME_SIZE = 2 * 1024 * 1024;

const publicResume = (resume) => ({
  filename: resume.filename,
  contentType: resume.contentType,
  size: resume.size,
  updatedAt: resume.updatedAt
});

const getResume = async (req, res) => {
  const resume = await Resume.findOne({ user: req.user.id });
  if (!resume) return res.status(404).json({ success: false, message: "No resume has been uploaded yet." });
  res.json({ success: true, resume: publicResume(resume) });
};

const getResumeFile = async (req, res) => {
  const resume = await Resume.findOne({ user: req.user.id }).select("+data");
  if (!resume) return res.status(404).json({ success: false, message: "No resume has been uploaded yet." });

  res.set({
    "Content-Type": "application/pdf",
    "Content-Length": String(resume.size),
    "Content-Disposition": `inline; filename="${resume.filename}"`,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, no-store"
  });
  res.send(resume.data);
};

const uploadResume = async (req, res) => {
  if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
    return res.status(400).json({ success: false, message: "Choose a PDF file to upload." });
  }
  if (req.body.length > MAX_RESUME_SIZE) {
    return res.status(413).json({ success: false, message: "The PDF must be 2 MB or smaller." });
  }
  if (req.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/pdf" ||
      req.body.subarray(0, 5).toString("ascii") !== "%PDF-") {
    return res.status(415).json({ success: false, message: "Only valid PDF files are supported." });
  }

  let filename = "resume.pdf";
  try {
    const requestedName = decodeURIComponent(req.get("x-file-name") || "");
    filename = requestedName.split(/[\\/]/).pop().replace(/[\r\n"]/g, "").trim().slice(0, 180) || filename;
  } catch {
    return res.status(400).json({ success: false, message: "The file name is invalid." });
  }
  if (!filename.toLowerCase().endsWith(".pdf")) filename = `${filename}.pdf`.slice(0, 180);

  const resume = await Resume.findOneAndUpdate(
    { user: req.user.id },
    { $set: {
      user: req.user.id,
      filename,
      contentType: "application/pdf",
      size: req.body.length,
      data: req.body
    } },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  res.status(200).json({ success: true, message: "Resume uploaded.", resume: publicResume(resume) });
};

const deleteResume = async (req, res) => {
  await Resume.deleteOne({ user: req.user.id });
  res.status(204).end();
};

module.exports = { getResume, getResumeFile, uploadResume, deleteResume };
