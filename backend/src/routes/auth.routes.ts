import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate";
import { forgotPasswordSchema, loginSchema, otpSchema, registerSchema, resetPasswordSchema } from "../validators/auth.validator";
import { forgotPassword, login, me, refresh, register, resetPassword, verifyEmail } from "../controllers/auth.controller";

export const authRoutes = Router();

authRoutes.post("/register", validate(registerSchema), register);
authRoutes.post("/login", validate(loginSchema), login);
authRoutes.post("/verify-email", validate(otpSchema), verifyEmail);
authRoutes.post("/forgot-password", validate(forgotPasswordSchema), forgotPassword);
authRoutes.post("/reset-password", validate(resetPasswordSchema), resetPassword);
authRoutes.post("/refresh", refresh);
authRoutes.get("/me", authenticate, me);
