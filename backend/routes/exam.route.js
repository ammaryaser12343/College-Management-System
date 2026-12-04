const express = require("express");
const {
  getAllExamsController,
  addExamController,
  updateExamController,
  deleteExamController,
} = require("../controllers/exam.controller");
const auth = require("../middlewares/auth.middleware");
const requireRole = require("../middlewares/role.middleware");
const router = express.Router();
const upload = require("../middlewares/multer.middleware");

router.get("/", auth, requireRole("admin", "faculty", "student"), getAllExamsController);
router.post("/", auth, requireRole("admin", "faculty"), upload.single("file"), addExamController);
router.patch("/:id", auth, requireRole("admin", "faculty"), upload.single("file"), updateExamController);
router.delete("/:id", auth, requireRole("admin", "faculty"), deleteExamController);

module.exports = router;
