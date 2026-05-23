import { Response } from "express";

export const ok = <T>(res: Response, data: T, message = "Success", statusCode = 200) =>
  res.status(statusCode).json({ success: true, message, data });

export const paginated = <T>(
  res: Response,
  data: T,
  meta: { page: number; limit: number; total: number },
  message = "Success"
) =>
  res.json({
    success: true,
    message,
    data,
    meta: { ...meta, totalPages: Math.ceil(meta.total / meta.limit) }
  });
