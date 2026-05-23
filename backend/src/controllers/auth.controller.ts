import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { prisma } from "../config/prisma";
import { asyncHandler } from "../utils/async-handler";
import { AppError } from "../utils/app-error";
import { generateOtp, hashToken, signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/tokens";
import { ok } from "../utils/api-response";
import { sendOtpEmail, sendPasswordResetEmail } from "../services/email.service";

const authPayload = async (user: { id: string; email: string; role: Role; name: string }) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  await prisma.user.update({ where: { id: user.id }, data: { refreshTokenHash: hashToken(refreshToken) } });
  return { user, accessToken, refreshToken };
};

export const register = asyncHandler(async (req, res) => {
  const existing = await prisma.user.findUnique({ where: { email: req.body.email } });
  if (existing) throw new AppError("Email is already registered", 409, "EMAIL_EXISTS");

  const otp = generateOtp();
  const user = await prisma.user.create({
    data: {
      name: req.body.name,
      email: req.body.email,
      password: await bcrypt.hash(req.body.password, 12),
      role: req.body.role ?? Role.EMPLOYEE,
      otpHash: hashToken(otp),
      otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000)
    },
    select: { id: true, name: true, email: true, role: true }
  });
  await sendOtpEmail(user.email, otp);
  ok(res, await authPayload(user), "Registered successfully", 201);
});

export const login = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { email: req.body.email } });
  if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
    throw new AppError("Invalid credentials", 401, "INVALID_CREDENTIALS");
  }
  ok(res, await authPayload({ id: user.id, name: user.name, email: user.email, role: user.role }), "Logged in successfully");
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { email: req.body.email } });
  if (!user || !user.otpHash || !user.otpExpiresAt) throw new AppError("Invalid OTP", 400, "INVALID_OTP");
  if (user.otpExpiresAt < new Date() || user.otpHash !== hashToken(req.body.otp)) throw new AppError("OTP expired or invalid", 400);
  await prisma.user.update({ where: { id: user.id }, data: { isEmailVerified: true, otpHash: null, otpExpiresAt: null } });
  ok(res, null, "Email verified");
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { email: req.body.email } });
  if (user) {
    const otp = generateOtp();
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordResetHash: hashToken(otp), passwordResetAt: new Date(Date.now() + 10 * 60 * 1000) }
    });
    await sendPasswordResetEmail(user.email, otp);
  }
  ok(res, null, "If the email exists, a reset code has been sent");
});

export const resetPassword = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { email: req.body.email } });
  if (!user?.passwordResetHash || !user.passwordResetAt) throw new AppError("Invalid reset request", 400);
  if (user.passwordResetAt < new Date() || user.passwordResetHash !== hashToken(req.body.otp)) throw new AppError("OTP expired or invalid", 400);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: await bcrypt.hash(req.body.password, 12), passwordResetHash: null, passwordResetAt: null, refreshTokenHash: null }
  });
  ok(res, null, "Password reset successfully");
});

export const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new AppError("Refresh token required", 401);
  const decoded = verifyRefreshToken(refreshToken);
  const user = await prisma.user.findUnique({ where: { id: decoded.id } });
  if (!user?.refreshTokenHash || user.refreshTokenHash !== hashToken(refreshToken)) throw new AppError("Invalid refresh token", 401);
  ok(res, await authPayload({ id: user.id, name: user.name, email: user.email, role: user.role }), "Token refreshed");
});

export const me = asyncHandler(async (req, res) => ok(res, req.user, "Profile loaded"));
