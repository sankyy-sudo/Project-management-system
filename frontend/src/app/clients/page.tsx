"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/services/api";

export default function ClientsPage() {
  const [clients, setClients] = useState<any[]>([]);
  useEffect(() => { api.get("/clients").then((res) => setClients(res.data.data)); }, []);

  return (
    <AppShell>
      <div className="space-y-5">
        <div><p className="text-sm text-[var(--muted)]">Relationships</p><h2 className="text-2xl font-semibold">Clients</h2></div>
        <div className="grid gap-4 xl:grid-cols-3">
          {clients.map((client) => (
            <Card key={client.id}>
              <CardHeader><CardTitle>{client.companyName}</CardTitle><p className="text-sm text-[var(--muted)]">{client.contactName}</p></CardHeader>
              <CardContent><p className="text-sm">{client.email}</p><p className="text-sm text-[var(--muted)]">{client.projects?.length ?? 0} active projects</p></CardContent>
            </Card>
          ))}
          {!clients.length && <p className="text-sm text-[var(--muted)]">No clients found.</p>}
        </div>
      </div>
    </AppShell>
  );
}
