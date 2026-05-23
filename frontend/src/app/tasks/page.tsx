import { AppShell } from "@/components/layout/app-shell";
import { TasksClient } from "@/features/tasks/tasks-client";

export default function TasksPage() {
  return <AppShell><TasksClient /></AppShell>;
}
