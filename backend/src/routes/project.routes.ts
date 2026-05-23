import { Router } from "express";
import { Role } from "@prisma/client";
import { authenticate, authorize } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate";
import { projectSchema } from "../validators/project.validator";
import { createProject, deleteProject, getProject, listProjects, updateProject } from "../controllers/project.controller";

export const projectRoutes = Router();

projectRoutes.use(authenticate);
projectRoutes.get("/", listProjects);
projectRoutes.post("/", authorize(Role.SUPER_ADMIN, Role.PROJECT_MANAGER, Role.TEAM_LEADER), validate(projectSchema), createProject);
projectRoutes.get("/:id", getProject);
projectRoutes.patch("/:id", authorize(Role.SUPER_ADMIN, Role.PROJECT_MANAGER, Role.TEAM_LEADER), updateProject);
projectRoutes.delete("/:id", authorize(Role.SUPER_ADMIN), deleteProject);
