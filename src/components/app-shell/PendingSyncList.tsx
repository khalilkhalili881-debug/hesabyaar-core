import { lazy, Suspense, useState } from "react";
import { CloudOff, Eye, Pencil, RefreshCw, Check } from "lucide-react";
import { outbox, useOutbox, type OutboxItem } from "@/lib/offline/outbox";
import { OfflineDraftContext } from "@/lib/offline/draft-context";
import { OUTBOX_KEYS } from "@/lib/offline/outbox-keys";
import { TREASURY_KINDS } from "@/lib/treasury/config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";

const JournalEditor = lazy(() => import("@/routes/_authenticated/accounting/journal-entries.new").then((m) => ({ default: m.NewJournalPage })));
const StockEditor = lazy(() => import("@/routes/_authenticated/inventory/transactions.new").then((m) => ({ default: m.Page })));
const TradeEditor = lazy(() => import("@/components/trade/TradeDocEditor").then((m) => ({ default: m.TradeDocEditor })));
const TreasuryEditor = lazy(() => import("@/components/treasury/TreasuryTxnEditor").then((m) => ({ default: m.TreasuryTxnEditor })));
const RecurringEditor = lazy(() => import("@/components/accounting/RecurringJournalEditor").then((m) => ({ default: function Editor() {
  return <m.RecurringJournalEditor initialHeader={m.makeInitialHeader("USD")} initialLines={[]} mode="create" />;
} })));

function DraftEditor({ item }: { item: OutboxItem }) {
  if (item.key === OUTBOX_KEYS.journal) return <JournalEditor />;
  if (item.key === OUTBOX_KEYS.stock) return <StockEditor />;
  if (item.key === OUTBOX_KEYS.recurringJournal) return <RecurringEditor />;
  if (item.key === OUTBOX_KEYS.trade) return <TradeEditor docType={(item.data as Parameters<typeof TradeEditor>[0]).docType} />;
  if (item.key === OUTBOX_KEYS.treasury) {
    const type = (item.data as { doc_type: string }).doc_type;
    const kind = (Object.keys(TREASURY_KINDS) as Array<keyof typeof TREASURY_KINDS>).find((k) => TREASURY_KINDS[k].docTypes.some((t) => t === type));
    if (kind) return <TreasuryEditor kind={kind} />;
  }
  return null;
}
function EntryDetails({ value }: { value: unknown }) {
  if (Array.isArray(value)) return <div className="space-y-2">{value.map((v, i) => <div key={i} className="border-b pb-2"><EntryDetails value={v} /></div>)}</div>;
  if (value !== null && typeof value === "object") return <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-2">{Object.entries(value).filter(([k]) => k !== "companyId").map(([k, v]) => <div key={k} className="min-w-0"><dt className="text-xs capitalize text-muted-foreground">{k.replaceAll("_", " ")}</dt><dd className="break-words text-sm"><EntryDetails value={v} /></dd></div>)}</dl>;
  return <>{value == null || value === "" ? "—" : String(value)}</>;
}

/** Device entries stay visible and editable in their original forms until synced. */
export function PendingSyncList({ outboxKey, match, onEdit }: { outboxKey: string; match?: (item: OutboxItem) => boolean; onEdit?: (item: OutboxItem) => void }) {
  const items = useOutbox().filter((i) => i.key === outboxKey && (!match || match(i)));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [review, setReview] = useState<{ id: string; action: "retry" | "resolved" } | null>(null);
  const selected = items.find((i) => i.id === selectedId);
  if (items.length === 0) return null;
  return (
    <>
      <Card className="border-primary/30">
        <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm"><CloudOff className="h-4 w-4 text-primary" />Waiting to sync</CardTitle></CardHeader>
        <CardContent className="space-y-1 text-sm">
          {items.map((i) => (
            <div key={i.id} className="flex items-center justify-between gap-2 border-b py-1 last:border-0">
              <div className="min-w-0"><div className="truncate">{i.label}</div><div className="break-words text-xs text-muted-foreground">{i.lastError ?? new Date(i.createdAt).toLocaleString()}</div></div>
              <div className="flex shrink-0 gap-1">
                <Button size="icon" variant="ghost" aria-label={`View ${i.label}`} title="View entry" onClick={() => { setEditing(false); setSelectedId(i.id); }}><Eye className="h-4 w-4" /></Button>
                {(i.key !== OUTBOX_KEYS.cheque || onEdit) && i.key !== OUTBOX_KEYS.allocations && i.key !== OUTBOX_KEYS.recurringUpdate && i.state !== "review" && i.state !== "sending" && <Button size="icon" variant="ghost" aria-label={`Edit ${i.label}`} title="Edit entry" onClick={() => { if (onEdit) { onEdit(i); return; } setEditing(true); setSelectedId(i.id); }}><Pencil className="h-4 w-4" /></Button>}
                {(i.state === "review" || i.state === "failed") && <>
                  <Button size="icon" variant="ghost" aria-label={`Retry ${i.label}`} title="Retry after checking server" onClick={() => setReview({ id: i.id, action: "retry" })}><RefreshCw className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" aria-label={`Resolve ${i.label}`} title="Already saved on server" onClick={() => setReview({ id: i.id, action: "resolved" })}><Check className="h-4 w-4" /></Button>
                </>}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
      <Dialog open={!!selected} onOpenChange={(open) => { if (!open) setSelectedId(null); }}>
        <DialogContent className="max-h-[90dvh] max-w-5xl overflow-y-auto">
          <DialogHeader><DialogTitle>{selected?.label ?? "Device entry"}</DialogTitle></DialogHeader>
          {selected && (editing ? <OfflineDraftContext.Provider value={{ item: selected, onSaved: () => setSelectedId(null) }}><Suspense fallback={<div className="py-4 text-muted-foreground">Loading...</div>}><DraftEditor key={selected.id} item={selected} /></Suspense></OfflineDraftContext.Provider> : <EntryDetails value={selected.data} />)}
        </DialogContent>
      </Dialog>
      <AlertDialog open={!!review} onOpenChange={(open) => { if (!open) setReview(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{review?.action === "retry" ? "Confirm the entry is not on the server" : "Confirm the entry is already on the server"}</AlertDialogTitle>
            <AlertDialogDescription>{review?.action === "retry" ? "Check the online register first. Retrying an entry already saved on the server can create a duplicate." : "This removes only the waiting device copy. Confirm the online register contains the complete entry before continuing."}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => {
            if (!review) return;
            if (review.action === "retry") outbox.retryAfterReview(review.id);
            else outbox.remove(review.id);
            setReview(null);
          }}>{review?.action === "retry" ? "Not on server — retry" : "Saved on server — resolve"}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
