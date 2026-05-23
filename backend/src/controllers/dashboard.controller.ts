import { prisma } from "../config/prisma";
import { asyncHandler } from "../utils/async-handler";
import { ok } from "../utils/api-response";

export const adminDashboard = asyncHandler(async (_req, res) => {
  const [employees, projects, tasks, pendingLeaves, unreadNotifications] = await Promise.all([
    prisma.user.count(),
    prisma.project.count(),
    prisma.task.groupBy({ by: ["status"], _count: true }),
    prisma.leave.count({ where: { status: "PENDING" } }),
    prisma.notification.count({ where: { isRead: false } })
  ]);

  const revenue = await prisma.invoice.aggregate({ _sum: { amount: true }, where: { status: "PAID" } });
  ok(res, { employees, projects, taskStatus: tasks, pendingLeaves, unreadNotifications, revenue: revenue._sum.amount ?? 0 });
});

export const employeeDashboard = asyncHandler(async (req, res) => {
  const [assignedTasks, attendance, notifications] = await Promise.all([
    prisma.task.findMany({ where: { assigneeId: req.user!.id }, include: { project: true }, orderBy: { dueDate: "asc" }, take: 8 }),
    prisma.attendance.findFirst({ where: { userId: req.user!.id }, orderBy: { date: "desc" } }),
    prisma.notification.findMany({ where: { userId: req.user!.id }, orderBy: { createdAt: "desc" }, take: 10 })
  ]);
  ok(res, { assignedTasks, attendance, notifications });
});

export const clientDashboard = asyncHandler(async (req, res) => {
  const client = await prisma.client.findFirst({
    where: { OR: [{ userId: req.user!.id }, { email: req.user!.email }] },
    include: { projects: { include: { tasks: true, milestones: true, files: true } }, feedback: true }
  });
  ok(res, client);
});
