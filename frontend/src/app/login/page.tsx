"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { LockKeyhole } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { loginUser } from "@/features/auth/authSlice";
import { useAppDispatch } from "@/hooks/useAppDispatch";

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { email: "admin@computingmindtechnology.com", password: "Password@123" } });

  const onSubmit = async (values: FormValues) => {
    try {
      await dispatch(loginUser(values)).unwrap();
      toast.success("Welcome back");
      router.push("/dashboard");
    } catch {
      toast.error("Invalid email or password");
    }
  };

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <Card>
          <CardHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-md bg-[var(--primary)] text-[var(--primary-foreground)]">
              <LockKeyhole className="h-5 w-5" />
            </div>
            <CardTitle>Sign in to Computing Mind PMS</CardTitle>
            <p className="text-sm text-[var(--muted)]">Manage projects, teams, clients, and delivery from one secure workspace.</p>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
              <Input placeholder="Email" {...form.register("email")} />
              <Input placeholder="Password" type="password" {...form.register("password")} />
              <Button className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Signing in..." : "Login"}
              </Button>
            </form>
            <p className="mt-4 text-center text-sm text-[var(--muted)]">
              New user? <Link className="text-[var(--primary)]" href="/register">Create account</Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </main>
  );
}
