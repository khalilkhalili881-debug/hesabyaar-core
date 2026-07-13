import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Enterprise KPI Card (v1.6.1)
 * Consistent presentation of a metric with optional delta and icon.
 */
export function StatCard({
  label,
  value,
  hint,
  icon,
  delta,
  tone = "default",
  loading,
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  delta?: { value: string | number; direction?: "up" | "down" | "flat" };
  tone?: "default" | "success" | "warning" | "danger" | "info";
  loading?: boolean;
  className?: string;
}) {
  const toneRing = {
    default: "text-primary bg-primary/10",
    success: "text-success bg-success/10",
    warning: "text-warning bg-warning/10",
    danger: "text-destructive bg-destructive/10",
    info: "text-info bg-info/10",
  }[tone];

  return (
    <div
      className={cn(
        "rounded-xl border bg-card p-4 shadow-sm transition hover:shadow-md",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {label}
          </div>
          {loading ? (
            <Skeleton className="mt-2 h-7 w-24" />
          ) : (
            <div className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
              {value}
            </div>
          )}
          {hint || delta ? (
            <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
              {delta ? (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 rounded px-1 py-0.5 font-medium tabular-nums",
                    delta.direction === "up" && "bg-success/10 text-success",
                    delta.direction === "down" && "bg-destructive/10 text-destructive",
                    (!delta.direction || delta.direction === "flat") && "bg-muted text-foreground",
                  )}
                >
                  {delta.direction === "up" && <ArrowUpRight className="h-3 w-3" />}
                  {delta.direction === "down" && <ArrowDownRight className="h-3 w-3" />}
                  {delta.value}
                </span>
              ) : null}
              {hint}
            </div>
          ) : null}
        </div>
        {icon ? (
          <div className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-lg", toneRing)}>
            {icon}
          </div>
        ) : null}
      </div>
    </div>
  );
}
