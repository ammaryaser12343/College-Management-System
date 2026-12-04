require("dotenv").config();
const express = require("express");
const router = express.Router();
const upload = require("../middlewares/multer.middleware");
const auth = require("../middlewares/auth.middleware");
const requireRole = require("../middlewares/role.middleware");
const {
  getTimetableController,
  addTimetableController,
  updateTimetableController,
  deleteTimetableController,
} = require("../controllers/timetable.controller");

router.get("/", auth, requireRole("admin", "faculty", "student"), getTimetableController);
router.post("/", auth, requireRole("admin", "faculty"), upload.single("file"), addTimetableController);
router.put("/:id", auth, requireRole("admin", "faculty"), upload.single("file"), updateTimetableController);
router.delete("/:id", auth, requireRole("admin", "faculty"), deleteTimetableController);

module.exports = router;
