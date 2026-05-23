"use client";

import { DndContext, DragEndEvent, useDraggable, useDroppable } from "@dnd-kit/core";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/services/api";
import { useSocket } from "@/hooks/useSocket";

const columns = ["TODO", "IN_PROGRESS", "REVIEW", "COMPLETED"];

export function TasksClient() {
  const [tasks, setTasks] = useState<any[]>([]);
  const socket = useSocket();
  const load = () => api.get("/tasks?limit=100").then((res) => setTasks(res.data.data));

  useEffect(() => { load(); }, []);
  useEffect(() => {
    socket?.on("task:updated", load);
    socket?.on("task:created", load);
    return () => {
      socket?.off("task:updated", load);
      socket?.off("task:created", load);
    };
  }, [socket]);

  const move = async (event: DragEndEvent) => {
    const taskId = String(event.active.id);
    const status = String(event.over?.id ?? "");
    if (!columns.includes(status)) return;
    await api.patch(`/tasks/${taskId}`, { status });
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-[var(--muted)]">Delivery board</p>
          <h2 className="text-2xl font-semibold">Tasks</h2>
        </div>
        <Button onClick={load}>Refresh</Button>
      </div>
      <DndContext onDragEnd={move}>
        <div className="grid gap-4 xl:grid-cols-4">
          {columns.map((column) => (
            <TaskColumn key={column} id={column} tasks={tasks.filter((task) => task.status === column)} />
          ))}
        </div>
      </DndContext>
    </div>
  );
}

function TaskColumn({ id, tasks }: { id: string; tasks: any[] }) {
  const { setNodeRef } = useDroppable({ id });
  return (
    <div ref={setNodeRef} className="min-h-96 rounded-lg border bg-[var(--card)] p-3">
      <h3 className="mb-3 text-sm font-semibold">{id.replace("_", " ")}</h3>
      <div className="space-y-3">
        {tasks.map((task) => <TaskCard key={task.id} task={task} />)}
      </div>
    </div>
  );
}

function TaskCard({ task }: { task: any }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id: task.id });
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined;
  return (
    <Card ref={setNodeRef} style={style} {...listeners} {...attributes} className="cursor-grab">
      <CardHeader>
        <CardTitle className="text-sm">{task.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between gap-2">
          <Badge>{task.priority}</Badge>
          <span className="text-xs text-[var(--muted)]">{task.assignee?.name ?? "Unassigned"}</span>
        </div>
      </CardContent>
    </Card>
  );
}
