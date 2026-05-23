import { NextFunction, Request, Response } from "express";
import { Role } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/app-error";
import { verifyAccessToken } from "../utils/tokens";

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; email: string; role: Role; name: string };
    }
  }
}

export const authenticate = async (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  if (!token) throw new AppError("Authentication required", 401, "UNAUTHENTICATED");

  const decoded = verifyAccessToken(token);
  const user = await prisma.user.findUnique({ where: { id: decoded.id }, select: { id: true, email: true, role: true, name: true } });
  if (!user) throw new AppError("User not found", 401, "UNAUTHENTICATED");
  req.user = user;
  next();
};

export const authorize =
  (...roles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) throw new AppError("Authentication required", 401, "UNAUTHENTICATED");
    if (!roles.includes(req.user.role)) throw new AppError("You do not have permission to perform this action", 403, "FORBIDDEN");
    next();
  };
