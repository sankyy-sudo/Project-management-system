import { prisma } from "../config/prisma";
import { asyncHandler } from "../utils/async-handler";
import { ok, paginated } from "../utils/api-response";
import { getPagination } from "../utils/pagination";
import { AppError } from "../utils/app-error";
import { emitToProject, emitToUser } from "../socket";

const include = { assignee: { select: { id: true, name: true, email: true } }, creator: { select: { id: true, name: true } }, project: true, comments: true, files: true, subtasks: true };

export const listTasks = asyncHandler(async (req, res) => {
  const { page, limit, skip, search } = getPagination(req);
  const where = {
    ...(req.query.projectId ? { projectId: String(req.query.projectId) } : {}),
    ...(req.query.status ? { status: String(req.query.status) as never } : {}),
    ...(search ? { title: { contains: search, mode: "insensitive" as const } } : {})
  };
  const [data, total] = await Promise.all([
    prisma.task.findMany({ where, include, orderBy: { updatedAt: "desc" }, skip, take: limit }),
    prisma.task.count({ where })
  ]);
  paginated(res, data, { page, limit, total });
});

export const createTask = asyncHandler(async (req, res) => {
  const task = await prisma.task.create({
    data: { ...req.body, creatorId: req.user!.id },
    include
  });
  await prisma.taskHistory.create({ data: { taskId: task.id, actorId: req.user!.id, toStatus: task.status, message: "Task created" } });
  if (task.assigneeId) emitToUser(task.assigneeId, "notification:new", { title: "New task assigned", taskId: task.id });
  emitToProject(task.projectId, "task:created", task);
  ok(res, task, "Task created", 201);
});

export const updateTask = asyncHandler(async (req, res) => {
  const taskId = String(req.params.id);
  const current = await prisma.task.findUnique({ where: { id: taskId } });
  if (!current) throw new AppError("Task not found", 404);
  const task = await prisma.task.update({ where: { id: taskId }, data: req.body, include });
  if (req.body.status && req.body.status !== current.status) {
    await prisma.taskHistory.create({
      data: { taskId: task.id, actorId: req.user!.id, fromStatus: current.status, toStatus: task.status, message: `Status changed to ${task.status}` }
    });
  }
  emitToProject(task.projectId, "task:updated", task);
  ok(res, task, "Task updated");
});

export const deleteTask = asyncHandler(async (req, res) => {
  await prisma.task.delete({ where: { id: String(req.params.id) } });
  ok(res, null, "Task deleted");
});

export const addComment = asyncHandler(async (req, res) => {
  const taskId = String(req.params.id);
  const comment = await prisma.comment.create({
    data: { body: req.body.body, taskId, authorId: req.user!.id },
    include: { author: { select: { id: true, name: true } }, task: true }
  });
  const task = await prisma.task.findUnique({ where: { id: taskId }, select: { projectId: true } });
  if (task) emitToProject(task.projectId, "task:commented", comment);
  ok(res, comment, "Comment added", 201);
});
