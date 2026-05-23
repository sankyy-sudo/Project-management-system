import { Router } from "express";
import { Role } from "@prisma/client";
import { authenticate, authorize } from "../middleware/auth.middleware";
import { upload } from "../middleware/upload.middleware";
import {
  approveLeave,
  attendanceReport,
  checkIn,
  checkOut,
  createClient,
  listClients,
  listFiles,
  listLeaves,
  listMessages,
  listNotifications,
  listUsers,
  markNotificationRead,
  reports,
  requestLeave,
  sendMessage,
  updateClient,
  uploadFile
} from "../controllers/workspace.controller";

export const workspaceRoutes = Router();

workspaceRoutes.use(authenticate);
workspaceRoutes.get("/users", authorize(Role.SUPER_ADMIN, Role.HR, Role.PROJECT_MANAGER), listUsers);
workspaceRoutes.get("/clients", listClients);
workspaceRoutes.post("/clients", authorize(Role.SUPER_ADMIN, Role.HR, Role.PROJECT_MANAGER), createClient);
workspaceRoutes.patch("/clients/:id", authorize(Role.SUPER_ADMIN, Role.HR, Role.PROJECT_MANAGER), updateClient);
workspaceRoutes.post("/attendance/check-in", checkIn);
workspaceRoutes.post("/attendance/check-out", checkOut);
workspaceRoutes.get("/attendance", authorize(Role.SUPER_ADMIN, Role.HR), attendanceReport);
workspaceRoutes.get("/leaves", listLeaves);
workspaceRoutes.post("/leaves", requestLeave);
workspaceRoutes.patch("/leaves/:id", authorize(Role.SUPER_ADMIN, Role.HR, Role.PROJECT_MANAGER), approveLeave);
workspaceRoutes.get("/files", listFiles);
workspaceRoutes.post("/files", upload.single("file"), uploadFile);
workspaceRoutes.get("/messages", listMessages);
workspaceRoutes.post("/messages", sendMessage);
workspaceRoutes.get("/notifications", listNotifications);
workspaceRoutes.patch("/notifications/:id/read", markNotificationRead);
workspaceRoutes.get("/reports", authorize(Role.SUPER_ADMIN, Role.HR, Role.PROJECT_MANAGER), reports);
