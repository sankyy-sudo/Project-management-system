import { prisma } from "../config/prisma";
import { asyncHandler } from "../utils/async-handler";
import { ok, paginated } from "../utils/api-response";
import { getPagination } from "../utils/pagination";
import { uploadBuffer } from "../services/file.service";
import { emitToProject, emitToUser } from "../socket";

export const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip, search } = getPagination(req);
  const where = search
    ? { OR: [{ name: { contains: search, mode: "insensitive" as const } }, { email: { contains: search, mode: "insensitive" as const } }] }
    : {};
  const [data, total] = await Promise.all([
    prisma.user.findMany({ where, select: { id: true, name: true, email: true, role: true, designation: true, avatarUrl: true }, skip, take: limit }),
    prisma.user.count({ where })
  ]);
  paginated(res, data, { page, limit, total });
});

export const listClients = asyncHandler(async (req, res) => {
  const { page, limit, skip, search } = getPagination(req);
  const where = search ? { companyName: { contains: search, mode: "insensitive" as const } } : {};
  const [data, total] = await Promise.all([
    prisma.client.findMany({ where, include: { projects: true, invoices: true }, skip, take: limit, orderBy: { updatedAt: "desc" } }),
    prisma.client.count({ where })
  ]);
  paginated(res, data, { page, limit, total });
});

export const createClient = asyncHandler(async (req, res) => ok(res, await prisma.client.create({ data: req.body }), "Client created", 201));

export const updateClient = asyncHandler(async (req, res) =>
  ok(res, await prisma.client.update({ where: { id: String(req.params.id) }, data: req.body }), "Client updated")
);

export const checkIn = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const attendance = await prisma.attendance.upsert({
    where: { userId_date: { userId: req.user!.id, date: today } },
    create: { userId: req.user!.id, date: today, checkIn: new Date(), status: "PRESENT" },
    update: { checkIn: new Date(), status: "PRESENT" }
  });
  ok(res, attendance, "Checked in");
});

export const checkOut = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const record = await prisma.attendance.findUnique({ where: { userId_date: { userId: req.user!.id, date: today } } });
  const minutes = record?.checkIn ? Math.max(0, Math.round((Date.now() - record.checkIn.getTime()) / 60000)) : 0;
  const attendance = await prisma.attendance.upsert({
    where: { userId_date: { userId: req.user!.id, date: today } },
    create: { userId: req.user!.id, date: today, checkOut: new Date(), workMinutes: minutes },
    update: { checkOut: new Date(), workMinutes: minutes }
  });
  ok(res, attendance, "Checked out");
});

export const attendanceReport = asyncHandler(async (_req, res) => {
  const data = await prisma.attendance.findMany({ include: { user: { select: { id: true, name: true, email: true } } }, orderBy: { date: "desc" }, take: 100 });
  ok(res, data);
});

export const requestLeave = asyncHandler(async (req, res) =>
  ok(res, await prisma.leave.create({ data: { ...req.body, userId: req.user!.id } }), "Leave requested", 201)
);

export const approveLeave = asyncHandler(async (req, res) => {
  const leave = await prisma.leave.update({
    where: { id: String(req.params.id) },
    data: { status: req.body.status, approverId: req.user!.id },
    include: { requester: true }
  });
  emitToUser(leave.userId, "notification:new", { title: `Leave ${leave.status.toLowerCase()}`, leaveId: leave.id });
  ok(res, leave, "Leave updated");
});

export const listLeaves = asyncHandler(async (_req, res) =>
  ok(res, await prisma.leave.findMany({ include: { requester: true, approver: true }, orderBy: { createdAt: "desc" } }))
);

export const uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) return ok(res, null, "No file uploaded", 400);
  const uploaded = await uploadBuffer(req.file);
  const file = await prisma.file.create({
    data: {
      name: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      url: uploaded.url,
      publicId: uploaded.publicId,
      uploaderId: req.user!.id,
      projectId: req.body.projectId,
      taskId: req.body.taskId
    }
  });
  if (file.projectId) emitToProject(file.projectId, "file:uploaded", file);
  ok(res, file, "File uploaded", 201);
});

export const listFiles = asyncHandler(async (_req, res) => ok(res, await prisma.file.findMany({ orderBy: { createdAt: "desc" }, take: 100 })));

export const sendMessage = asyncHandler(async (req, res) => {
  const message = await prisma.message.create({
    data: { body: req.body.body, projectId: req.body.projectId, authorId: req.user!.id },
    include: { author: { select: { id: true, name: true } } }
  });
  if (message.projectId) emitToProject(message.projectId, "message:new", message);
  ok(res, message, "Message sent", 201);
});

export const listMessages = asyncHandler(async (req, res) =>
  ok(
    res,
    await prisma.message.findMany({
      where: req.query.projectId ? { projectId: String(req.query.projectId) } : {},
      include: { author: true },
      orderBy: { createdAt: "asc" }
    })
  )
);

export const listNotifications = asyncHandler(async (req, res) =>
  ok(res, await prisma.notification.findMany({ where: { userId: req.user!.id }, orderBy: { createdAt: "desc" }, take: 50 }))
);

export const markNotificationRead = asyncHandler(async (req, res) =>
  ok(res, await prisma.notification.update({ where: { id: String(req.params.id) }, data: { isRead: true } }), "Notification read")
);

export const reports = asyncHandler(async (_req, res) => {
  const [projectCompletion, employeePerformance, revenue] = await Promise.all([
    prisma.project.groupBy({ by: ["status"], _count: true }),
    prisma.task.groupBy({ by: ["assigneeId", "status"], _count: true }),
    prisma.invoice.groupBy({ by: ["status"], _sum: { amount: true } })
  ]);
  ok(res, { projectCompletion, employeePerformance, revenue });
});
