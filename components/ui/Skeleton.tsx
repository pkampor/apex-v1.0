import { cn } from "@/lib/utils";

/** Loading placeholder with shimmer (ТЗ §7.4: skeletons while rates load). */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-sm", className)} />;
}
