const Job = require("../models/Job");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const listJobs = async (req, res) => {
  const { status, search, page, limit, sort, order } = req.validated.query;
  const filter = { user: req.user.id };
  if (status) filter.status = status;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ company: pattern }, { position: pattern }, { location: pattern }];
  }

  const [jobs, total] = await Promise.all([
    Job.find(filter).sort({ [sort]: order === "asc" ? 1 : -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Job.countDocuments(filter)
  ]);

  res.json({ success: true, data: jobs, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
};

const getJob = async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, user: req.user.id }).lean();
  if (!job) return res.status(404).json({ success: false, message: "Job not found" });
  res.json({ success: true, data: job });
};

const createJob = async (req, res) => {
  const fields = req.validated.body;
  if (fields.salaryMin != null && fields.salaryMax != null && fields.salaryMin > fields.salaryMax) {
    return res.status(400).json({ success: false, message: "salaryMax must be greater than or equal to salaryMin" });
  }

  const job = await Job.create({ ...fields, user: req.user.id });
  res.status(201).json({ success: true, data: job });
};

const updateJob = async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, user: req.user.id });
  if (!job) return res.status(404).json({ success: false, message: "Job not found" });

  const fields = req.validated.body;
  const salaryMin = fields.salaryMin === undefined ? job.salaryMin : fields.salaryMin;
  const salaryMax = fields.salaryMax === undefined ? job.salaryMax : fields.salaryMax;
  if (salaryMin != null && salaryMax != null && salaryMin > salaryMax) {
    return res.status(400).json({ success: false, message: "salaryMax must be greater than or equal to salaryMin" });
  }

  Object.assign(job, fields);
  await job.save();
  res.json({ success: true, data: job });
};

const deleteJob = async (req, res) => {
  const result = await Job.deleteOne({ _id: req.params.id, user: req.user.id });
  if (result.deletedCount === 0) return res.status(404).json({ success: false, message: "Job not found" });
  res.status(204).end();
};

module.exports = { listJobs, getJob, createJob, updateJob, deleteJob };
