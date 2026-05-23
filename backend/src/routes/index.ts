import { Router } from "express";
import { authRoutes } from "./auth.routes";
import { dashboardRoutes } from "./dashboard.routes";
import { projectRoutes } from "./project.routes";
import { taskRoutes } from "./task.routes";
import { workspaceRoutes } from "./workspace.routes";

export const routes = Router();

routes.use("/auth", authRoutes);
routes.use("/dashboard", dashboardRoutes);
routes.use("/projects", projectRoutes);
routes.use("/tasks", taskRoutes);
routes.use("/", workspaceRoutes);
