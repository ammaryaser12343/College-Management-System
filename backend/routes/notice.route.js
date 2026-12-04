const express = require("express");
const {
  getNoticeController,
  addNoticeController,
  updateNoticeController,
  deleteNoticeController,
} = require("../controllers/notice.controller");
const auth = require("../middlewares/auth.middleware");
const requireRole = require("../middlewares/role.middleware");
const router = express.Router();

router.get("/", auth, requireRole("admin", "faculty", "student"), getNoticeController);
router.post("/", auth, requireRole("admin", "faculty"), addNoticeController);
router.put("/:id", auth, requireRole("admin", "faculty"), updateNoticeController);
router.delete("/:id", auth, requireRole("admin", "faculty"), deleteNoticeController);

module.exports = router;
