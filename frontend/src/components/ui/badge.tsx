import { cn } from "@/lib/utils";

export const Badge = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => (
  <span className={cn("inline-flex items-center rounded px-2 py-1 text-xs font-medium ring-1 ring-inset ring-current/20", className)} {...props} />
);
