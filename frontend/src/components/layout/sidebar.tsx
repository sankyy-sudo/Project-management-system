"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, BriefcaseBusiness, CalendarCheck, Files, LayoutDashboard, LogOut, MessageSquare, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Projects", icon: BriefcaseBusiness },
  { href: "/tasks", label: "Tasks", icon: CalendarCheck },
  { href: "/clients", label: "Clients", icon: Users },
  { href: "/documents", label: "Documents", icon: Files },
  { href: "/chat", label: "Chat", icon: MessageSquare },
  { href: "/reports", label: "Reports", icon: BarChart3 }
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-64 border-r bg-[var(--card)] p-4 lg:block">
      <div className="mb-8">
        <p className="text-sm text-[var(--muted)]">Computing Mind</p>
        <h1 className="text-xl font-semibold">Technology PMS</h1>
      </div>
      <nav className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium", active ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "text-[var(--muted)] hover:bg-black/5 dark:hover:bg-white/10")}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <button
        className="absolute bottom-4 left-4 flex items-center gap-3 rounded-md px-3 py-2 text-sm text-[var(--muted)]"
        onClick={() => {
          localStorage.clear();
          window.location.href = "/login";
        }}
      >
        <LogOut className="h-4 w-4" />
        Logout
      </button>
    </aside>
  );
}
