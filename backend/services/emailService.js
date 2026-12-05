const nodemailer = require("nodemailer");

const emailUser = (process.env.EMAIL_USER || "").trim();
const emailPass = (process.env.EMAIL_PASS || "").trim();
const emailFrom = (process.env.EMAIL_FROM || emailUser).trim();

const transporter = nodemailer.createTransport({
  host: (process.env.EMAIL_HOST || "").trim(),
  port: Number(process.env.EMAIL_PORT),
  secure: Number(process.env.EMAIL_PORT) === 465,
  auth: {
    user: emailUser,
    pass: emailPass,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  if (!emailUser || !emailPass) {
    throw new Error("Email credentials are not configured.");
  }

  return await transporter.sendMail({
    from: emailFrom || emailUser,
    to,
    subject,
    html,
  });
};

module.exports = sendEmail;