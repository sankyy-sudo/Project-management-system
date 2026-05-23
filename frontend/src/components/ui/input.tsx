import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn("h-10 w-full rounded-md border bg-[var(--card)] px-3 text-sm outline-none ring-[var(--primary)] transition focus:ring-2", className)}
    {...props}
  />
));
Input.displayName = "Input";
