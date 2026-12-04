const express = require("express");
const {
  getMarksController,
  addMarksController,
  deleteMarksController,
  addBulkMarksController,
  getStudentsWithMarksController,
  getStudentMarksController,
} = require("../controllers/marks.controller");
const auth = require("../middlewares/auth.middleware");
const requireRole = require("../middlewares/role.middleware");
const router = express.Router();
const upload = require("../middlewares/multer.middleware");

router.get("/", auth, requireRole("admin", "faculty"), getMarksController);
router.get("/students", auth, requireRole("admin", "faculty"), getStudentsWithMarksController);
router.get("/student", auth, requireRole("student"), getStudentMarksController);
router.post("/", auth, requireRole("faculty"), addMarksController);
router.post("/bulk", auth, requireRole("faculty"), addBulkMarksController);
router.delete("/:id", auth, requireRole("faculty"), deleteMarksController);

module.exports = router;
