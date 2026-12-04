import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listJournals } from "@/lib/accounting/journal-entries.functions";
import { useActiveCompany, canWriteAccounting } from "@/lib/active-company";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { DataToolbar } from "@/components/data-toolbar";
import { Plus } from "lucide-react";
import { PendingSyncList } from "@/components/app-shell/PendingSyncList";
import { OUTBOX_KEYS } from "@/lib/offline/outbox-keys";
import { VOUCHER_TYPES } from "@/lib/accounting/voucher-series.functions";

export const Route = createFileRoute("/_authenticated/accounting/journal-entries/")({
  head: () => pageHead("Accounting \u00b7 Journal Entries | eKhata", "Accounting \u00b7 Journal Entries in eKhata: manage your business finances and daily operations."),

  component: JournalsPage,
});

const STATUSES = ["draft","pending","approved","posted","cancelled","rejected","reversed"] as const;

const STATUS_VARIANT: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  draft: "outline", pending: "secondary", approved: "secondary",
  posted: "default", cancelled: "destructive", rejected: "destructive", reversed: "secondary",
};

function JournalsPage() {
  const { companyId, role } = useActiveCompany();
  const canEdit = canWriteAccounting(role);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [vtype, setVtype] = useState<string>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [offset, setOffset] = useState(0);
  const limit = 50;

  const fetcher = useServerFn(listJournals);
  const { data, isLoading } = useQuery({
    queryKey: ["journals", companyId, status, vtype, from, to, search, offset],
    enabled: !!companyId,
    queryFn: () => fetcher({ data: {
      companyId: companyId!,
      status: status === "all" ? undefined : status,
      voucher_type: vtype === "all" ? undefined : (vtype as never),
      from: from || undefined,
      to: to || undefined,
      search: search || undefined,
      limit, offset,
    } }),
  });

  const rows = data?.rows ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Journal Entries</h1>
          <p className="text-sm text-muted-foreground">Double-entry transactions and their lifecycle</p>
        </div>
        {canEdit && (
          <Link to="/accounting/journal-entries/new">
            <Button><Plus className="h-4 w-4" /> New Entry</Button>
          </Link>
        )}
      </div>

      <PendingSyncList outboxKey={OUTBOX_KEYS.journal} match={(i) => (i.data as { companyId?: string }).companyId === companyId} />

      <div className="rounded-lg border bg-background p-3 sm:p-4">
        <DataToolbar
          search={search}
          onSearch={(v) => { setSearch(v); setOffset(0); }}
          exportName="journal-entries"
          columns={[
            { header: "Voucher", accessor: (r: typeof rows[number]) => r.voucher_number },
            { header: "Date", accessor: (r) => r.posting_date },
            { header: "Type", accessor: (r) => r.voucher_type },
            { header: "Reference", accessor: (r) => r.reference_number ?? "" },
            { header: "Debit", accessor: (r) => r.total_debit },
            { header: "Credit", accessor: (r) => r.total_credit },
            { header: "Status", accessor: (r) => r.status },
          ]}
          rows={rows}
          filters={
            <>
              <Select value={status} onValueChange={(v) => { setStatus(v); setOffset(0); }}>
                <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={vtype} onValueChange={(v) => { setVtype(v); setOffset(0); }}>
                <SelectTrigger className="w-[170px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All types</SelectItem>
                  {VOUCHER_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
              <Input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setOffset(0); }} className="w-[150px]" />
              <Input type="date" value={to} onChange={(e) => { setTo(e.target.value); setOffset(0); }} className="w-[150px]" />
            </>
          }
        />
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow>
              <TableHead>Voucher</TableHead><TableHead>Date</TableHead>
              <TableHead>Type</TableHead><TableHead>Reference</TableHead>
              <TableHead className="text-right">Debit</TableHead>
              <TableHead className="text-right">Credit</TableHead>
              <TableHead>Status</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-sm text-muted-foreground">Loading...</TableCell></TableRow>
              ) : rows.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-sm text-muted-foreground">No entries</TableCell></TableRow>
              ) : rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-mono">
                    <Link to="/accounting/journal-entries/$id" params={{ id: r.id }} className="hover:underline">
                      {r.voucher_number}
                    </Link>
                  </TableCell>
                  <TableCell>{r.posting_date}</TableCell>
                  <TableCell className="text-xs">{r.voucher_type}</TableCell>
                  <TableCell className="text-xs">{r.reference_number ?? "—"}</TableCell>
                  <TableCell className="text-right tabular-nums">{Number(r.total_debit).toFixed(2)}</TableCell>
                  <TableCell className="text-right tabular-nums">{Number(r.total_credit).toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANT[r.status] ?? "outline"}>{r.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-between border-t pt-3 text-sm">
          <div className="text-muted-foreground">
            {total === 0 ? "0" : `${offset + 1}-${Math.min(offset + limit, total)}`} of {total}
          </div>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - limit))}>Prev</Button>
            <Button variant="outline" size="sm" disabled={offset + limit >= total} onClick={() => setOffset(offset + limit)}>Next</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
