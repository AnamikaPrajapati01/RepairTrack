require("dotenv").config();
const sendEmail = require("./services/emailService");

const testEmail = async () => {
  try {
    const result = await sendEmail({
      to: process.env.EMAIL_USER,
      subject: "RepairTrack Email Test",
      html: `
        <h2>Welcome to RepairTrack!</h2>
        <p>Your email notification service is working successfully.</p>
      `,
    });

    console.log("Email sent successfully!");
    console.log("Message ID:", result.messageId);
  } catch (error) {
    console.error("Email test failed:", error.message);
  }
};

testEmail();