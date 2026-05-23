"use client";

import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/services/api";
import { useSocket } from "@/hooks/useSocket";

export default function ChatPage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [body, setBody] = useState("");
  const socket = useSocket();
  const load = () => api.get("/messages").then((res) => setMessages(res.data.data));

  useEffect(() => { load(); }, []);
  useEffect(() => {
    socket?.on("message:new", (message) => setMessages((current) => [...current, message]));
    return () => { socket?.off("message:new"); };
  }, [socket]);

  const send = async () => {
    if (!body.trim()) return;
    await api.post("/messages", { body });
    setBody("");
    load();
  };

  return (
    <AppShell>
      <Card className="mx-auto max-w-4xl">
        <CardHeader><CardTitle>Team discussion</CardTitle></CardHeader>
        <CardContent>
          <div className="mb-4 h-[520px] space-y-3 overflow-y-auto rounded-md border p-4">
            {messages.map((message) => <div key={message.id} className="rounded-md bg-black/5 p-3 dark:bg-white/10"><p className="text-sm font-medium">{message.author?.name}</p><p>{message.body}</p></div>)}
            {!messages.length && <p className="text-sm text-[var(--muted)]">No messages yet.</p>}
          </div>
          <div className="flex gap-2"><Input value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a message" /><Button onClick={send} size="icon"><Send className="h-4 w-4" /></Button></div>
        </CardContent>
      </Card>
    </AppShell>
  );
}
