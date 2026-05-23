import nodemailer from "nodemailer";
import { env } from "../config/env";

const transporter =
  env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS
    ? nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASS }
      })
    : null;

export const sendEmail = async (to: string, subject: string, html: string) => {
  if (!transporter) {
    console.info(`[email skipped] ${subject} -> ${to}`);
    return;
  }
  await transporter.sendMail({ to, subject, html, from: env.EMAIL_FROM });
};

export const sendOtpEmail = (to: string, otp: string) =>
  sendEmail(
    to,
    "Verify your Computing Mind PMS account",
    `<p>Your verification OTP is <strong>${otp}</strong>. It expires in 10 minutes.</p>`
  );

export const sendPasswordResetEmail = (to: string, otp: string) =>
  sendEmail(to, "Reset your Computing Mind PMS password", `<p>Your reset OTP is <strong>${otp}</strong>.</p>`);
