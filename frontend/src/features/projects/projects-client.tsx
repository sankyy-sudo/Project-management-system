"use client";

import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/services/api";

export function ProjectsClient() {
  const [projects, setProjects] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  const load = () => api.get(`/projects?search=${search}`).then((res) => setProjects(res.data.data));
  useEffect(() => { load(); }, []);

  const createProject = async () => {
    const key = `CMT${Math.floor(Math.random() * 999)}`;
    await api.post("/projects", { name: "New Delivery Project", key, priority: "MEDIUM", status: "PENDING" });
    toast.success("Project created");
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-[var(--muted)]">Portfolio</p>
          <h2 className="text-2xl font-semibold">Projects</h2>
        </div>
        <Button onClick={createProject}><Plus className="h-4 w-4" /> New project</Button>
      </div>
      <div className="relative max-w-lg">
        <Search className="absolute left-3 top-3 h-4 w-4 text-[var(--muted)]" />
        <Input className="pl-9" placeholder="Search project name or key" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} />
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        {projects.map((project) => (
          <Card key={project.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <CardTitle>{project.name}</CardTitle>
                <Badge>{project.key}</Badge>
              </div>
              <p className="text-sm text-[var(--muted)]">{project.description ?? "No description added."}</p>
            </CardHeader>
            <CardContent>
              <div className="mb-4 flex gap-2">
                <Badge className="text-[var(--primary)]">{project.status}</Badge>
                <Badge className="text-[var(--warning)]">{project.priority}</Badge>
              </div>
              <p className="text-sm text-[var(--muted)]">{project.tasks?.length ?? 0} tasks · {project.milestones?.length ?? 0} milestones</p>
            </CardContent>
          </Card>
        ))}
        {!projects.length && <p className="text-sm text-[var(--muted)]">No projects found.</p>}
      </div>
    </div>
  );
}
