const jwt = require("jsonwebtoken");
const { authenticator } = require("otplib");
const QRCode = require("qrcode");
const adminDetails = require("../models/details/admin-details.model");
const facultyDetails = require("../models/details/faculty-details.model");
const studentDetails = require("../models/details/student-details.model");
const ApiResponse = require("../utils/ApiResponse");

// Accept the previous, current or next 30-second code (small clock differences)
authenticator.options = { window: 1 };

// Which database model to use for each role
const models = {
  admin: adminDetails,
  faculty: facultyDetails,
  student: studentDetails,
};

// Reads the 5-minute mfaToken and finds the user it belongs to
const getPendingUser = async (req) => {
  const header = req.header("Authorization");
  if (!header || !header.startsWith("Bearer ")) {
    return null;
  }

  try {
    const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    if (decoded.stage !== "mfa" || !models[decoded.role]) {
      return null;
    }

    const user = await models[decoded.role].findById(decoded.userId);
    if (!user) {
      return null;
    }

    return { user, role: decoded.role };
  } catch (error) {
    return null;
  }
};

const setupMfaController = async (req, res) => {
  try {
    const pending = await getPendingUser(req);
    if (!pending) {
      return ApiResponse.unauthorized("Invalid or expired MFA session").send(res);
    }

    const { user } = pending;
    if (user.mfaEnabled) {
      return ApiResponse.badRequest("MFA is already set up").send(res);
    }

    const secret = authenticator.generateSecret();
    user.totpSecret = secret;
    await user.save();

    const otpauthUrl = authenticator.keyuri(
      user.email,
      "College Management System",
      secret
    );
    const qrCode = await QRCode.toDataURL(otpauthUrl);

    return ApiResponse.success(
      { qrCode, secret },
      "Scan the QR code with your authenticator app"
    ).send(res);
  } catch (error) {
    console.error("MFA Setup Error: ", error);
    return ApiResponse.internalServerError().send(res);
  }
};

const verifyMfaController = async (req, res) => {
  try {
    const pending = await getPendingUser(req);
    if (!pending) {
      return ApiResponse.unauthorized("Invalid or expired MFA session").send(res);
    }

    const { user, role } = pending;
    const code = String(req.body.code || "").trim();

    if (!/^\d{6}$/.test(code)) {
      return ApiResponse.badRequest("Code must be 6 digits").send(res);
    }

    if (!user.totpSecret) {
      return ApiResponse.badRequest("MFA is not set up").send(res);
    }

    const delta = authenticator.checkDelta(code, user.totpSecret);
    if (delta === null) {
      return ApiResponse.unauthorized("Invalid code").send(res);
    }

    // Stop the same code being used twice (replay attack)
    const step = Math.floor(Date.now() / 1000 / 30) + delta;
    if (step <= user.lastTotpStep) {
      return ApiResponse.unauthorized("Code already used").send(res);
    }

    user.lastTotpStep = step;
    user.mfaEnabled = true;
    await user.save();

    const token = jwt.sign(
      { userId: user._id, role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return ApiResponse.success({ token }, "Login successful").send(res);
  } catch (error) {
    console.error("MFA Verify Error: ", error);
    return ApiResponse.internalServerError().send(res);
  }
};

module.exports = { setupMfaController, verifyMfaController };