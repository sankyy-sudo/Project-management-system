import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/app-error";

export const notFound = (req: Request, _res: Response, next: NextFunction) =>
  next(new AppError(`Route ${req.originalUrl} not found`, 404, "NOT_FOUND"));

export const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ZodError) {
    return res.status(422).json({
      success: false,
      message: "Validation failed",
      errors: err.flatten()
    });
  }

  const statusCode = err instanceof AppError ? err.statusCode : 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal server error",
    code: err instanceof AppError ? err.code : "INTERNAL_ERROR"
  });
};
