import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CloudOff, RefreshCw } from "lucide-react";
import { useConnectivity } from "@/lib/offline/status";
import { outbox, useOutbox } from "@/lib/offline/outbox";
import { Button } from "@/components/ui/button";

/** Shows offline state and changes waiting to reach the server. */
export function OfflineBar() {
  const { online } = useConnectivity();
  const items = useOutbox();
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  if (online && items.length === 0) return null;
  return (
    <div className="mb-4 flex items-center gap-2 rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm">
      <CloudOff className="h-4 w-4 shrink-0 text-primary" />
      <span className="min-w-0 flex-1">
        <span>{online ? "Waiting to sync" : "You are offline"}</span>
        {items.length > 0 && <span className="text-muted-foreground"> · {items.length}</span>}
      </span>
      {online && items.length > 0 && (
        <Button
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              const n = await outbox.flush();
              if (n) qc.invalidateQueries();
            } finally { setBusy(false); }
          }}
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Sync now</span>
        </Button>
      )}
    </div>
  );
}
