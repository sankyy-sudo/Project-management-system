import { Role } from "@prisma/client";
import { prisma } from "../config/prisma";
import { asyncHandler } from "../utils/async-handler";
import { ok, paginated } from "../utils/api-response";
import { getPagination } from "../utils/pagination";
import { AppError } from "../utils/app-error";
import { emitToProject } from "../socket";

const include = { manager: { select: { id: true, name: true, email: true } }, client: true, team: true, tasks: true, milestones: true, files: true };

export const listProjects = asyncHandler(async (req, res) => {
  const { page, limit, skip, search } = getPagination(req);
  const where = search ? { OR: [{ name: { contains: search, mode: "insensitive" as const } }, { key: { contains: search, mode: "insensitive" as const } }] } : {};
  const [data, total] = await Promise.all([
    prisma.project.findMany({ where, include, orderBy: { updatedAt: "desc" }, skip, take: limit }),
    prisma.project.count({ where })
  ]);
  paginated(res, data, { page, limit, total });
});

export const createProject = asyncHandler(async (req, res) => {
  const project = await prisma.project.create({ data: req.body, include });
  ok(res, project, "Project created", 201);
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: String(req.params.id) }, include });
  if (!project) throw new AppError("Project not found", 404);
  ok(res, project);
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await prisma.project.update({ where: { id: String(req.params.id) }, data: req.body, include });
  emitToProject(project.id, "project:updated", project);
  ok(res, project, "Project updated");
});

export const deleteProject = asyncHandler(async (req, res) => {
  if (req.user!.role !== Role.SUPER_ADMIN) throw new AppError("Only Super Admin can delete projects", 403);
  await prisma.project.delete({ where: { id: String(req.params.id) } });
  ok(res, null, "Project deleted");
});
