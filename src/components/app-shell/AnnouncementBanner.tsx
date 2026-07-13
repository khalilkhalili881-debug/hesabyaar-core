import { useState } from "react";
import { Megaphone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useActiveCompany } from "@/lib/active-company";
import { useAnnouncements } from "@/lib/notifications";
import { cn } from "@/lib/utils";

const DISMISS_KEY = "hy.notif.announcements.dismissed";

function loadDismissed(): string[] {
  if (typeof localStorage === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(DISMISS_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function AnnouncementBanner() {
  const items = useAnnouncements();
  const { companyId, branchId, role } = useActiveCompany();
  const [dismissed, setDismissed] = useState<string[]>(() => loadDismissed());

  const visible = items.filter((a) => {
    if (dismissed.includes(a.id)) return false;
    if (a.companyId && companyId && a.companyId !== companyId) return false;
    if (a.branchId && branchId && a.branchId !== branchId) return false;
    if (a.audienceRoles.length > 0 && role && role !== "owner" && role !== "admin") {
      const r = role;
      if (!a.audienceRoles.some((x) => x === r || x === "manager")) return false;
    }
    return true;
  });

  if (visible.length === 0) return null;

  const top = visible[0];

  function dismiss(id: string) {
    const next = [...dismissed, id];
    setDismissed(next);
    if (typeof localStorage !== "undefined") localStorage.setItem(DISMISS_KEY, JSON.stringify(next));
  }

  const tone =
    top.priority === "critical"
      ? "border-destructive/40 bg-destructive/5 text-destructive"
      : top.priority === "high"
        ? "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300"
        : top.priority === "medium"
          ? "border-primary/30 bg-primary/5 text-primary"
          : "border-muted-foreground/20 bg-muted/40 text-foreground";

  return (
    <div className={cn("mx-3 mt-3 flex items-start gap-2 rounded-lg border px-3 py-2 sm:mx-6 sm:mt-4 lg:mx-8", tone)}>
      <Megaphone className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold">{top.title}</span>
          <Badge variant="outline" className="h-4 text-[10px] capitalize">
            {top.priority}
          </Badge>
          {visible.length > 1 && (
            <span className="text-[10px] text-muted-foreground">
              +{visible.length - 1} more announcement{visible.length - 1 === 1 ? "" : "s"}
            </span>
          )}
        </div>
        <p className="text-xs opacity-90">{top.message}</p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 shrink-0"
        onClick={() => dismiss(top.id)}
        aria-label="Dismiss announcement"
      >
        <X className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
