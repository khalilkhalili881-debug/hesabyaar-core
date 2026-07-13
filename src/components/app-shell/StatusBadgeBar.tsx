/**
 * Enterprise Status Badge Bar (v1.9.2)
 * Presentation-only. Renders a compact row of live status indicators
 * derived from useEnterpriseStatus().
 */
import { Link } from "@tanstack/react-router";
import { Tooltip, TooltipContent, TooltipTrigger, n as TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useEnterpriseStatus, badgesFor, toneClasses } from "@/lib/status/enterprise-status";
import { Wifi, WifiOff } from "lucide-react";

interface Props {
  className?: string;
  /** Show only critical/warning badges (used on small screens). */
  compact?: boolean;
}

export function StatusBadgeBar({ className, compact = false }: Props) {
  const status = useEnterpriseStatus();
  const signals = badgesFor(status);
  const shown = compact ? signals.filter((s) => s.tone === "critical" || s.tone === "warning" || s.key === "online") : signals;

  return (
    <TooltipProvider delayDuration={100}>
      <div className={cn("flex items-center gap-1", className)} role="status" aria-label="System status">
        {shown.map((s) => {
          const cls = toneClasses(s.tone);
          const content = (
            <span
              className={cn(
                "inline-flex h-6 items-center gap-1 rounded-full border px-2 text-[10px] font-medium leading-none transition-colors",
                cls.badge,
              )}
            >
              {s.key === "online" ? (
                status.online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />
              ) : (
                <span className={cn("h-1.5 w-1.5 rounded-full", cls.dot)} aria-hidden />
              )}
              <span className="hidden md:inline">{s.label}</span>
              {s.key !== "online" && <span className="tabular-nums">{s.value}</span>}
            </span>
          );
          return (
            <Tooltip key={s.key}>
              <TooltipTrigger asChild>
                {s.href ? (
                  <Link to={s.href} aria-label={`${s.label}: ${s.detail}`} className="focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full">
                    {content}
                  </Link>
                ) : (
                  <span aria-label={`${s.label}: ${s.detail}`}>{content}</span>
                )}
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <div className="font-semibold">{s.label}</div>
                <div className="text-muted-foreground">{s.detail}</div>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
}
