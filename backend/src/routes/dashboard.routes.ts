import { Router } from "express";
import { Role } from "@prisma/client";
import { authenticate, authorize } from "../middleware/auth.middleware";
import { adminDashboard, clientDashboard, employeeDashboard } from "../controllers/dashboard.controller";

export const dashboardRoutes = Router();

dashboardRoutes.use(authenticate);
dashboardRoutes.get("/admin", authorize(Role.SUPER_ADMIN, Role.HR, Role.PROJECT_MANAGER), adminDashboard);
dashboardRoutes.get("/employee", employeeDashboard);
dashboardRoutes.get("/client", authorize(Role.CLIENT), clientDashboard);
