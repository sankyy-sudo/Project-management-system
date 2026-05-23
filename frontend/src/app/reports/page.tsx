"use client";

import { useEffect, useState } from "react";
import { Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/services/api";

export default function ReportsPage() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { api.get("/reports").then((res) => setData(res.data.data)); }, []);
  const chart = (data?.projectCompletion ?? []).map((item: any) => ({ name: item.status, value: item._count }));

  return (
    <AppShell>
      <div className="space-y-5">
        <div><p className="text-sm text-[var(--muted)]">Analytics</p><h2 className="text-2xl font-semibold">Reports</h2></div>
        <Card>
          <CardHeader><CardTitle>Project completion</CardTitle></CardHeader>
          <CardContent className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart><Pie dataKey="value" data={chart} fill="var(--primary)" label /><Tooltip /></PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
