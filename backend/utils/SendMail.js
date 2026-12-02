const nodemailer = require("nodemailer");

const sendResetMail = async (email, resetToken, type) => {
  try {
    const mailUser = process.env.NODEMAILER_EMAIL;
    const mailPass = process.env.NODEMAILER_PASS;
    if (!mailUser || !mailPass) {
      throw new Error("Set NODEMAILER_EMAIL and NODEMAILER_PASS to send reset emails.");
    }

    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: mailUser,
        pass: mailPass,
      },
    });

    const mailOptions = {
      from: mailUser,
      to: email,
      subject: "Password Reset Request",
      html: `
                <h2>Password Reset</h2>
                <p>You requested for a password reset. Click the link below to reset your password. This link is valid for 10 minutes.</p>
                <a href="${process.env.FRONTEND_API_LINK}/${type}/update-password/${resetToken}" target="_blank">Reset Password</a>
                <p>If you did not request this, please ignore this email.</p>
            `,
    };

    await transporter.sendMail(mailOptions);
    console.log("Reset email sent successfully");
  } catch (error) {
    console.error("Error sending reset email:", error);
    throw new Error("Could not send reset email");
  }
};

module.exports = sendResetMail;
