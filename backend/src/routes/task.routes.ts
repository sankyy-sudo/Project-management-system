import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate";
import { taskSchema } from "../validators/project.validator";
import { addComment, createTask, deleteTask, listTasks, updateTask } from "../controllers/task.controller";

export const taskRoutes = Router();

taskRoutes.use(authenticate);
taskRoutes.get("/", listTasks);
taskRoutes.post("/", validate(taskSchema), createTask);
taskRoutes.patch("/:id", updateTask);
taskRoutes.delete("/:id", deleteTask);
taskRoutes.post("/:id/comments", addComment);
