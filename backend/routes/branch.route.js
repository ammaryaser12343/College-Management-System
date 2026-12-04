const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth.middleware");
const requireRole = require("../middlewares/role.middleware");
const {
  getBranchController,
  addBranchController,
  updateBranchController,
  deleteBranchController,
} = require("../controllers/branch.controller");

router.get("/", auth, requireRole("admin", "faculty"), getBranchController);
router.post("/", auth, requireRole("admin"), addBranchController);
router.patch("/:id", auth, requireRole("admin"), updateBranchController);
router.delete("/:id", auth, requireRole("admin"), deleteBranchController);

module.exports = router;
