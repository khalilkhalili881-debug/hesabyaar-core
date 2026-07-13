import { Bell } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useActiveCompany } from "@/lib/active-company";
import { formatDistanceToNow } from "date-fns";
import { Link } from "@tanstack/react-router";

export function NotificationCenter() {
  const { companyId } = useActiveCompany();

  const { data: events = [] } = useQuery({
    enabled: !!companyId,
    queryKey: ["alert-events-nav", companyId],
    queryFn: async () => {
      const { data } = await supabase
        .from("alert_events")
        .select("id, title, message, severity, status, created_at")
        .eq("company_id", companyId!)
        .eq("status", "open")
        .order("created_at", { ascending: false })
        .limit(20);
      return data ?? [];
    },
    refetchInterval: 60_000,
  });

  const unread = events.length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="h-4 w-4" />
          {unread > 0 && (
            <Badge
              className="absolute -right-0.5 -top-0.5 h-4 min-w-4 rounded-full px-1 text-[10px]"
              variant="destructive"
            >
              {unread > 9 ? "9+" : unread}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b px-3 py-2">
          <div className="text-sm font-semibold">Notifications</div>
          <Link to="/reports/alerts" className="text-xs text-primary hover:underline">
            View all
          </Link>
        </div>
        <ScrollArea className="max-h-96">
          {events.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted-foreground">You're all caught up.</div>
          ) : (
            <ul className="divide-y">
              {events.map((e) => (
                <li key={e.id} className="p-3 text-sm hover:bg-muted/50">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-medium">{e.title}</div>
                    <Badge
                      variant={e.severity === "critical" ? "destructive" : "secondary"}
                      className="h-4 text-[10px]"
                    >
                      {e.severity}
                    </Badge>
                  </div>
                  {e.message && <div className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{e.message}</div>}
                  <div className="mt-1 text-[10px] text-muted-foreground">
                    {formatDistanceToNow(new Date(e.created_at), { addSuffix: true })}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
