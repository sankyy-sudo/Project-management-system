import { Priority, ProjectStatus, TaskStatus } from "@prisma/client";
import { z } from "zod";

export const projectSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    key: z.string().min(2).max(12).toUpperCase(),
    description: z.string().optional(),
    status: z.nativeEnum(ProjectStatus).optional(),
    priority: z.nativeEnum(Priority).optional(),
    budget: z.number().nonnegative().optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    managerId: z.string().optional(),
    clientId: z.string().optional(),
    teamId: z.string().optional()
  })
});

export const taskSchema = z.object({
  body: z.object({
    title: z.string().min(2),
    description: z.string().optional(),
    status: z.nativeEnum(TaskStatus).optional(),
    priority: z.nativeEnum(Priority).optional(),
    dueDate: z.coerce.date().optional(),
    projectId: z.string(),
    assigneeId: z.string().optional(),
    parentId: z.string().optional()
  })
});
