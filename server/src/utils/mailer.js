import nodemailer from "nodemailer";

let transporter;
const getTransporter = () => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  if (!transporter) transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || "false") === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
  return transporter;
};

export const sendEmail = async ({ to, subject, text, html }) => {
  const mailer = getTransporter();
  if (!mailer || !to) return { sent: false, reason: "SMTP_NOT_CONFIGURED" };
  await mailer.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to, subject, text, html });
  return { sent: true };
};

export const sendQuizResultEmail = async ({ user, quiz, result, certificate }) => {
  if (!user?.email || !user.emailNotifications) return { sent: false, reason: "USER_DISABLED" };
  const certificateLine = certificate ? `Your certificate number is ${certificate.certificateNo}.` : "A certificate is not available for this result.";
  return sendEmail({
    to: user.email,
    subject: `Your quiz result: ${quiz.title}`,
    text: `Hello ${user.name},

You completed ${quiz.title}. Score: ${Number(result.percentage).toFixed(2)}%. Status: ${result.isPassed ? "PASSED" : "FAILED"}.
${certificateLine}

Thank you.`
  });
};
