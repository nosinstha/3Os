import nodemailer from "nodemailer";

let transporter;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_PORT === "465",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[c]);
}

function layout(name, intro, code, footer) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto">
      <h2>Hi ${escapeHtml(name)},</h2>
      <p>${intro}</p>
      <p style="font-size:34px;font-weight:bold;letter-spacing:10px;margin:24px 0;color:#4f46e5">${code}</p>
      <p style="color:#666;font-size:13px">${footer}</p>
    </div>`;
}

export async function sendVerificationEmail(to, name, code) {
  await getTransporter().sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject: `${code} is your 3Os verification code`,
    html: layout(
      name,
      "Enter this code on the 3Os page to verify your email.",
      code,
      "The code expires in 30 minutes. If you didn't create an account, ignore this email.",
    ),
  });
}

export async function sendResetEmail(to, name, code) {
  await getTransporter().sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject: `${code} is your 3Os password reset code`,
    html: layout(
      name,
      "Enter this code on the 3Os page to reset your password.",
      code,
      "The code expires in 15 minutes. If you didn't request this, ignore this email.",
    ),
  });
}