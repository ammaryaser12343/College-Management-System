const express = require("express");
const router = express.Router();
const {
  loginFacultyController,
  registerFacultyController,
  updateFacultyController,
  deleteFacultyController,
  getAllFacultyController,
  getMyFacultyDetailsController,
  sendFacultyResetPasswordEmail,
  updateFacultyPasswordHandler,
  updateLoggedInPasswordController,
} = require("../../controllers/details/faculty-details.controller");
const upload = require("../../middlewares/multer.middleware");
const auth = require("../../middlewares/auth.middleware");

const requireRole = require("../../middlewares/role.middleware");

router.post("/register", auth, requireRole("admin"), upload.single("file"), registerFacultyController);
router.post("/login", loginFacultyController);
router.get("/my-details", auth, requireRole("faculty"), getMyFacultyDetailsController);

router.get("/", auth, requireRole("admin"), getAllFacultyController);
router.patch("/:id", auth, requireRole("admin"), upload.single("file"), updateFacultyController);
router.delete("/:id", auth, requireRole("admin"), deleteFacultyController);
router.post("/forget-password", sendFacultyResetPasswordEmail);
router.post("/update-password/:resetId", updateFacultyPasswordHandler);
router.post("/change-password", auth, requireRole("faculty"), updateLoggedInPasswordController);

module.exports = router;
