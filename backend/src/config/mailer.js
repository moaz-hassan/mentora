import nodemailer from 'nodemailer';
import dotenv from "dotenv";
dotenv.config();

function getTransporter() {
  const user = String(process.env.GMAIL_USER || "").trim();
  // Google displays 16-char App Passwords in 4 groups with spaces; strip spaces cleanly
  const pass = String(process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "").trim();

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user, pass },
  });
}

export const sendMail = async (to, subject, html) => {
  try {
    const fromEmail = String(process.env.GMAIL_USER || "").trim();
    const mailOptions = {
      from: `"Mentora" <${fromEmail}>`,
      to: to,
      subject: subject,
      html: html,
    };

    const transporter = getTransporter();
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent. Message ID:", info.messageId);
    return info;
  } catch (err) {
    console.error("Email sending failed:", err.message);
    throw new Error("Error sending email: " + err.message);
  }
};
