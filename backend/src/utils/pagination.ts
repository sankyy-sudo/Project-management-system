import { Request } from "express";

export const getPagination = (req: Request) => {
  const page = Math.max(Number(req.query.page ?? 1), 1);
  const limit = Math.min(Math.max(Number(req.query.limit ?? 10), 1), 100);
  const skip = (page - 1) * limit;
  const search = String(req.query.search ?? "").trim();
  return { page, limit, skip, search };
};
