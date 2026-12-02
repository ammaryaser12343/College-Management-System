const express = require("express");
const { rateLimit } = require("express-rate-limit");
const {
  setupMfaController,
  verifyMfaController,
} = require("../controllers/mfa.controller");

const router = express.Router();

// At most 5 wrong codes per 15 minutes from the same IP address
const verifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many attempts, try again in 15 minutes",
    data: null,
  },
});

router.post("/setup", setupMfaController);
router.post("/verify", verifyLimiter, verifyMfaController);

module.exports = router;