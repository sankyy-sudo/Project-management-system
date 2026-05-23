"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/services/api";

const schema = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(8) });
type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const form = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    await api.post("/auth/register", values);
    toast.success("Account created. Check email for OTP verification.");
    router.push("/login");
  };

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create your account</CardTitle>
          <p className="text-sm text-[var(--muted)]">OTP verification is sent by email when SMTP is configured.</p>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <Input placeholder="Full name" {...form.register("name")} />
            <Input placeholder="Email" {...form.register("email")} />
            <Input placeholder="Password" type="password" {...form.register("password")} />
            <Button className="w-full">Register</Button>
          </form>
          <p className="mt-4 text-center text-sm text-[var(--muted)]">
            Already registered? <Link className="text-[var(--primary)]" href="/login">Login</Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
