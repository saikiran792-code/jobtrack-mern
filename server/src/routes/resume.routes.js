const express = require("express");
const controller = require("../controllers/resume.controller");
const requireAuth = require("../middleware/auth.middleware");

const router = express.Router();

router.use(requireAuth);
router.get("/", controller.getResume);
router.get("/file", controller.getResumeFile);
router.put("/", express.raw({ type: "application/pdf", limit: "2mb" }), controller.uploadResume);
router.delete("/", controller.deleteResume);

module.exports = router;
