const express = require("express");
const router = express.Router();
const {
  getAllDetailsController,
  registerAdminController,
  updateDetailsController,
  deleteDetailsController,
  loginAdminController,
  getMyDetailsController,
  sendForgetPasswordEmail,
  updatePasswordHandler,
  updateLoggedInPasswordController,
} = require("../../controllers/details/admin-details.controller");
const upload = require("../../middlewares/multer.middleware");
const auth = require("../../middlewares/auth.middleware");

const requireRole = require("../../middlewares/role.middleware");

router.post("/register", auth, requireRole("admin"), upload.single("file"), registerAdminController);
router.post("/login", loginAdminController);
router.get("/my-details", auth, requireRole("admin"), getMyDetailsController);

router.get("/", auth, requireRole("admin"), getAllDetailsController);
router.patch("/:id", auth, requireRole("admin"), upload.single("file"), updateDetailsController);
router.delete("/:id", auth, requireRole("admin"), deleteDetailsController);
router.post("/forget-password", sendForgetPasswordEmail);
router.post("/update-password/:resetId", updatePasswordHandler);
router.post("/change-password", auth, requireRole("admin"), updateLoggedInPasswordController);

module.exports = router;
