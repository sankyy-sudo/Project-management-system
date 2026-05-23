"use client";

import { useEffect, useState } from "react";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/services/api";

export default function DocumentsPage() {
  const [files, setFiles] = useState<any[]>([]);
  const load = () => api.get("/files").then((res) => setFiles(res.data.data));
  useEffect(() => { load(); }, []);

  const upload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    await api.post("/files", form, { headers: { "Content-Type": "multipart/form-data" } });
    toast.success("Document uploaded");
    load();
  };

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div><p className="text-sm text-[var(--muted)]">Secure sharing</p><h2 className="text-2xl font-semibold">Documents</h2></div>
          <Button asChild><label><Upload className="h-4 w-4" /> Upload<input className="hidden" type="file" onChange={upload} /></label></Button>
        </div>
        <Card>
          <CardHeader><CardTitle>Download center</CardTitle></CardHeader>
          <CardContent className="divide-y">
            {files.map((file) => <a key={file.id} className="flex justify-between py-3 text-sm" href={file.url}>{file.name}<span className="text-[var(--muted)]">v{file.version}</span></a>)}
            {!files.length && <p className="text-sm text-[var(--muted)]">No documents uploaded.</p>}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
