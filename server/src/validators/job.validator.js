const { z } = require("zod");

const statuses = ["saved", "applied", "interview", "offer", "rejected", "withdrawn"];
const employmentTypes = ["full-time", "part-time", "contract", "internship", "temporary", "other"];
const optionalText = (max) => z.string().trim().max(max).optional();

const jobFields = {
  company: z.string().trim().min(1).max(120),
  position: z.string().trim().min(1).max(120),
  status: z.enum(statuses).optional(),
  location: optionalText(120),
  employmentType: z.enum(employmentTypes).optional(),
  source: optionalText(120),
  url: z.union([z.literal(""), z.string().url().max(2048)]).optional(),
  salaryMin: z.number().finite().nonnegative().nullable().optional(),
  salaryMax: z.number().finite().nonnegative().nullable().optional(),
  currency: z.string().trim().regex(/^[A-Za-z]{3}$/).transform((value) => value.toUpperCase()).optional(),
  notes: z.string().max(10000).optional(),
  appliedAt: z.iso.datetime().nullable().optional(),
  followUpAt: z.iso.datetime().nullable().optional()
};

const createJobSchema = z.object(jobFields).strict().superRefine((job, context) => {
  if (job.salaryMin != null && job.salaryMax != null && job.salaryMin > job.salaryMax) {
    context.addIssue({ code: "custom", path: ["salaryMax"], message: "salaryMax must be greater than or equal to salaryMin" });
  }
});

const updateJobSchema = z.object(jobFields).partial().strict().refine((job) => Object.keys(job).length > 0, {
  message: "At least one field is required"
}).superRefine((job, context) => {
  if (job.salaryMin != null && job.salaryMax != null && job.salaryMin > job.salaryMax) {
    context.addIssue({ code: "custom", path: ["salaryMax"], message: "salaryMax must be greater than or equal to salaryMin" });
  }
});

const listJobsQuerySchema = z.object({
  status: z.enum(statuses).optional(),
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(["createdAt", "updatedAt", "company", "position", "appliedAt", "followUpAt"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc")
}).strict();

module.exports = { createJobSchema, updateJobSchema, listJobsQuerySchema };
