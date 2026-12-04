const express = require("express");
const router = express.Router();
const upload = require("../middlewares/multer.middleware");
const auth = require("../middlewares/auth.middleware");
const requireRole = require("../middlewares/role.middleware");
const {
  getMaterialsController,
  addMaterialController,
  updateMaterialController,
  deleteMaterialController,
} = require("../controllers/material.controller");

router.get("/", auth, requireRole("admin", "faculty", "student"), getMaterialsController);
router.post("/", auth, requireRole("faculty"), upload.single("file"), addMaterialController);
router.put("/:id", auth, requireRole("faculty"), upload.single("file"), updateMaterialController);
router.delete("/:id", auth, requireRole("faculty"), deleteMaterialController);

module.exports = router;
