const express = require("express");
const router = express.Router();
const {
  loginStudentController,
  getAllDetailsController,
  registerStudentController,
  updateDetailsController,
  deleteDetailsController,
  getMyDetailsController,
  sendForgetPasswordEmail,
  updatePasswordHandler,
  searchStudentsController,
  updateLoggedInPasswordController,
} = require("../../controllers/details/student-details.controller");
const upload = require("../../middlewares/multer.middleware");
const auth = require("../../middlewares/auth.middleware");

const requireRole = require("../../middlewares/role.middleware");

router.post("/register", auth, requireRole("admin"), upload.single("file"), registerStudentController);
router.post("/login", loginStudentController);
router.get("/my-details", auth, requireRole("student"), getMyDetailsController);

router.get("/", auth, requireRole("admin"), getAllDetailsController);
router.patch("/:id", auth, requireRole("admin"), upload.single("file"), updateDetailsController);
router.delete("/:id", auth, requireRole("admin"), deleteDetailsController);
router.post("/forget-password", sendForgetPasswordEmail);
router.post("/update-password/:resetId", updatePasswordHandler);
router.post("/change-password", auth, requireRole("student"), updateLoggedInPasswordController);
router.post("/search", auth, requireRole("admin", "faculty"), searchStudentsController);

module.exports = router;
