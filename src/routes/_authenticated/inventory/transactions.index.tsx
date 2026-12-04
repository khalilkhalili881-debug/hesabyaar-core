import { pageHead } from "@/lib/branding/page-head";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useActiveCompany } from "@/lib/active-company";
import { listStockTxns } from "@/lib/inventory/stock.functions";
import { STOCK_TXN_TYPES, TXN_STATUS_COLOR, useWarehouses } from "@/lib/inventory/hooks";
import { PendingSyncList } from "@/components/app-shell/PendingSyncList";
import { OUTBOX_KEYS } from "@/lib/offline/outbox-keys";

export const Route = createFileRoute("/_authenticated/inventory/transactions/")({
  head: () => pageHead("Inventory \u00b7 Transactions | eKhata", "Inventory \u00b7 Transactions in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { companyId } = useActiveCompany();
  const warehouses = useWarehouses(companyId);
  const listFn = useServerFn(listStockTxns);
  const [warehouseId, setWarehouseId] = useState<string>("all");
  const [txnType, setTxnType] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 50;

  const { data, isLoading } = useQuery({
    queryKey: ["stock-txns", companyId, warehouseId, txnType, status, search, dateFrom, dateTo, page],
    enabled: !!companyId,
    queryFn: () => listFn({ data: {
      companyId: companyId!,
      warehouseId: warehouseId === "all" ? null : warehouseId,
      txnType: txnType === "all" ? null : txnType,
      status: status === "all" ? null : status,
      search, dateFrom: dateFrom || null, dateTo: dateTo || null, page, pageSize,
    } }),
  });

  const rows = (data?.rows ?? []) as Array<{
    id: string; doc_no: string; txn_type: string; status: string; txn_date: string;
    warehouses: { name: string } | null; dest: { name: string } | null; notes: string | null;
  }>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Stock Movements</h1>
          <p className="text-sm text-muted-foreground">All inventory transactions.</p>
        </div>
        <Link to="/inventory/transactions/new"><Button>New Movement</Button></Link>
      </div>

      <PendingSyncList outboxKey={OUTBOX_KEYS.stock} match={(i) => (i.data as { companyId?: string }).companyId === companyId} />
      <Card><CardContent className="space-y-3 pt-4">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-6">
          <Input placeholder="Doc no..." value={search} onChange={(e) => { setPage(1); setSearch(e.target.value); }} />
          <Select value={warehouseId} onValueChange={(v) => { setPage(1); setWarehouseId(v); }}>
            <SelectTrigger><SelectValue placeholder="Warehouse" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All warehouses</SelectItem>
              {(warehouses.data ?? []).map((w) => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={txnType} onValueChange={(v) => { setPage(1); setTxnType(v); }}>
            <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {STOCK_TXN_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={(v) => { setPage(1); setStatus(v); }}>
            <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All status</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="posted">Posted</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <Input type="date" value={dateFrom} onChange={(e) => { setPage(1); setDateFrom(e.target.value); }} />
          <Input type="date" value={dateTo} onChange={(e) => { setPage(1); setDateTo(e.target.value); }} />
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Doc No</TableHead><TableHead>Date</TableHead><TableHead>Type</TableHead>
              <TableHead>Warehouse</TableHead><TableHead>Status</TableHead><TableHead>Notes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} className="py-6 text-center text-muted-foreground">Loading...</TableCell></TableRow>
            ) : rows.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="py-6 text-center text-muted-foreground">No transactions.</TableCell></TableRow>
            ) : rows.map((r) => {
              const typeLbl = STOCK_TXN_TYPES.find((t) => t.value === r.txn_type)?.label ?? r.txn_type;
              return (
                <TableRow key={r.id}>
                  <TableCell><Link to="/inventory/transactions/$id" params={{ id: r.id }} className="font-medium hover:underline">{r.doc_no}</Link></TableCell>
                  <TableCell>{r.txn_date}</TableCell>
                  <TableCell><Badge variant="outline">{typeLbl}</Badge></TableCell>
                  <TableCell>{r.warehouses?.name}{r.dest?.name ? ` → ${r.dest.name}` : ""}</TableCell>
                  <TableCell><span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${TXN_STATUS_COLOR[r.status]}`}>{r.status}</span></TableCell>
                  <TableCell className="max-w-xs truncate text-muted-foreground">{r.notes ?? "—"}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div>{data?.total ?? 0} total</div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>Prev</Button>
            <span className="self-center">Page {page}</span>
            <Button size="sm" variant="outline" onClick={() => setPage((p) => p + 1)} disabled={rows.length < pageSize}>Next</Button>
          </div>
        </div>
      </CardContent></Card>
    </div>
  );
}
