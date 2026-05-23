"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/services/api";

export function DashboardClient() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.get("/dashboard/admin").then((res) => setData(res.data.data)).catch(() => api.get("/dashboard/employee").then((res) => setData(res.data.data)));
  }, []);

  if (!data) return <Skeleton className="h-[420px] w-full" />;

  const chartData = (data.taskStatus ?? []).map((item: any) => ({ name: item.status.replace("_", " "), tasks: item._count }));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-[var(--muted)]">Today overview</p>
        <h2 className="text-2xl font-semibold">Enterprise Dashboard</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["Employees", data.employees ?? data.assignedTasks?.length ?? 0],
          ["Projects", data.projects ?? 0],
          ["Revenue", `₹${data.revenue ?? 0}`],
          ["Pending leaves", data.pendingLeaves ?? 0]
        ].map(([label, value]) => (
          <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardHeader><CardTitle>{label}</CardTitle></CardHeader>
              <CardContent><p className="text-3xl font-semibold">{value}</p></CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader><CardTitle>Task performance</CardTitle></CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="tasks" fill="var(--primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Notifications</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {(data.notifications ?? []).slice(0, 6).map((item: any) => (
              <div key={item.id} className="rounded-md border p-3">
                <p className="font-medium">{item.title}</p>
                <p className="text-sm text-[var(--muted)]">{item.body}</p>
              </div>
            ))}
            {!(data.notifications ?? []).length && <p className="text-sm text-[var(--muted)]">No notifications yet.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
