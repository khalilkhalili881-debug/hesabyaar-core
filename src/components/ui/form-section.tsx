import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";

/**
 * Enterprise Form primitives (v1.9.3 — UI Polish)
 * Additive presentation helpers for consistent forms. Do not carry business logic.
 */

export function FormSection({
  title,
  description,
  children,
  className,
  columns = 2,
}: {
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
  columns?: 1 | 2 | 3;
}) {
  const grid =
    columns === 1
      ? "grid-cols-1"
      : columns === 3
      ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
      : "grid-cols-1 md:grid-cols-2";
  return (
    <section className={cn("rounded-xl border bg-card p-5 shadow-sm", className)}>
      {(title || description) && (
        <header className="mb-4 border-b pb-3">
          {title ? <h3 className="text-sm font-semibold text-foreground">{title}</h3> : null}
          {description ? (
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          ) : null}
        </header>
      )}
      <div className={cn("grid gap-4", grid)}>{children}</div>
    </section>
  );
}

export function FormField({
  label,
  htmlFor,
  required,
  hint,
  error,
  success,
  children,
  className,
  span,
}: {
  label?: ReactNode;
  htmlFor?: string;
  required?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  success?: ReactNode;
  children: ReactNode;
  className?: string;
  span?: 1 | 2 | 3;
}) {
  const spanClass = span === 3 ? "md:col-span-3" : span === 2 ? "md:col-span-2" : "";
  return (
    <div className={cn("flex flex-col gap-1.5", spanClass, className)}>
      {label ? (
        <Label htmlFor={htmlFor} className="text-xs font-medium text-foreground">
          {label}
          {required ? (
            <span className="ml-1 text-destructive" aria-label="required">
              *
            </span>
          ) : null}
        </Label>
      ) : null}
      {children}
      {error ? (
        <p className="flex items-center gap-1 text-xs text-destructive" role="alert">
          <AlertCircle className="h-3 w-3" /> {error}
        </p>
      ) : success ? (
        <p className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-3 w-3" /> {success}
        </p>
      ) : hint ? (
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <Info className="h-3 w-3" /> {hint}
        </p>
      ) : null}
    </div>
  );
}

export function FormActions({
  children,
  className,
  align = "right",
}: {
  children: ReactNode;
  className?: string;
  align?: "left" | "right" | "between";
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2 border-t pt-4 mt-4",
        align === "right" && "justify-end",
        align === "between" && "justify-between",
        className,
      )}
    >
      {children}
    </div>
  );
}
