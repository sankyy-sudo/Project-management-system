import crypto from "crypto";
import jwt, { SignOptions } from "jsonwebtoken";
import { Role } from "@prisma/client";
import { env } from "../config/env";

export type JwtUser = { id: string; role: Role; email: string };

export const signAccessToken = (user: JwtUser) =>
  jwt.sign(user, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_EXPIRES_IN } as SignOptions);

export const signRefreshToken = (user: JwtUser) =>
  jwt.sign(user, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRES_IN } as SignOptions);

export const verifyAccessToken = (token: string) => jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtUser;

export const verifyRefreshToken = (token: string) => jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtUser;

export const hashToken = (value: string) => crypto.createHash("sha256").update(value).digest("hex");

export const generateOtp = () => crypto.randomInt(100000, 999999).toString();
