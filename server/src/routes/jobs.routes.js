const express = require("express");
const controller = require("../controllers/jobs.controller");
const requireAuth = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const { createJobSchema, updateJobSchema, listJobsQuerySchema } = require("../validators/job.validator");

const router = express.Router();

router.use(requireAuth);
router.get("/", validate(listJobsQuerySchema, "query"), controller.listJobs);
router.post("/", validate(createJobSchema, "body"), controller.createJob);
router.get("/:id", controller.getJob);
router.patch("/:id", validate(updateJobSchema, "body"), controller.updateJob);
router.delete("/:id", controller.deleteJob);

module.exports = router;
