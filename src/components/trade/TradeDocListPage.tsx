import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useActiveCompany } from "@/lib/active-company";
import { TRADE_DOCS, type TradeDocType } from "@/lib/trade/config";
import {
  listTradeDocs, changeTradeDocStatus, deleteTradeDoc,
  postTradeInvoice, postTradeStock,
} from "@/lib/trade/trade.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Plus, CloudOff } from "lucide-react";
import { useOutbox } from "@/lib/offline/outbox";

export function TradeDocListPage({ docType }: { docType: TradeDocType }) {
  const cfg = TRADE_DOCS[docType];
  const { companyId } = useActiveCompany();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");

  const q = useQuery({
    queryKey: ["trade", docType, companyId, search],
    queryFn: () => listTradeDocs({ data: { companyId: companyId!, docType, search, page: 1, pageSize: 100 } }),
    enabled: !!companyId,
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["trade", docType] });

  const change = useMutation({
    mutationFn: changeTradeDocStatus,
    onSuccess: () => { invalidate(); toast.success("Status updated"); },
    onError: (e: Error) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: deleteTradeDoc,
    onSuccess: () => { invalidate(); toast.success("Deleted"); },
    onError: (e: Error) => toast.error(e.message),
  });
  const postInv = useMutation({
    mutationFn: postTradeInvoice,
    onSuccess: (r) => { invalidate(); toast.success(`Posted ${r.voucher_number}`); },
    onError: (e: Error) => toast.error(e.message),
  });
  const postStk = useMutation({
    mutationFn: postTradeStock,
    onSuccess: () => { invalidate(); toast.success("Stock posted"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const rows = useMemo(() => q.data?.rows ?? [], [q.data]);
  const pending = useOutbox().filter((i) => {
    const d = i.data as { docType?: string; companyId?: string };
    return d.docType === docType && d.companyId === companyId;
  });

  if (!companyId) return <div className="p-6 text-muted-foreground">Select a company first.</div>;

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{cfg.plural}</h1>
          <p className="text-sm text-muted-foreground">Trade — {cfg.side === "sales" ? "Sales" : "Purchases"}</p>
        </div>
        <Button asChild>
          <Link to={`${cfg.route}/new` as string}><Plus className="mr-2 h-4 w-4" />New {cfg.label}</Link>
        </Button>
      </div>
      {pending.length > 0 && (
        <Card className="border-primary/30">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm"><CloudOff className="h-4 w-4 text-primary" />Waiting to sync</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            {pending.map((i) => {
              const h = ((i.data as { header?: Record<string, unknown> }).header ?? {}) as Record<string, unknown>;
              return (
                <div key={i.id} className="flex justify-between gap-2 border-b py-1 last:border-0">
                  <span className="min-w-0 truncate">{String(h.doc_date ?? "")} · {String(h.partner_name || h.reference || cfg.label)}</span>
                  <span className="shrink-0 text-muted-foreground">{i.lastError ? i.lastError : new Date(i.createdAt).toLocaleTimeString()}</span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Input placeholder="Search doc no, reference, partner..." value={search}
              onChange={(e) => setSearch(e.target.value)} className="max-w-sm" />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Doc No</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Partner</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {q.isLoading && <TableRow><TableCell colSpan={6}>Loading...</TableCell></TableRow>}
              {!q.isLoading && rows.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-muted-foreground">No documents yet.</TableCell></TableRow>
              )}
              {rows.map((r: any) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <Link to={`${cfg.route}/$id` as string} params={{ id: r.id }} className="font-medium hover:underline">
                      {r.doc_no}
                    </Link>
                  </TableCell>
                  <TableCell>{r.doc_date}</TableCell>
                  <TableCell>{r.business_partners?.display_name || r.partner_name || "-"}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {Number(r.total ?? r.amount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </TableCell>
                  <TableCell><Badge variant="outline">{r.status}</Badge></TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="Row actions"><MoreHorizontal className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {r.status === "draft" && (
                          <>
                            <DropdownMenuItem onClick={() => change.mutate({ data: { companyId: companyId!, docType, id: r.id, toStatus: "approved" } })}>
                              Approve
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => del.mutate({ data: { companyId: companyId!, docType, id: r.id } })}>
                              Delete
                            </DropdownMenuItem>
                          </>
                        )}
                        {cfg.hasStockPosting && !r.stock_txn_id && r.status !== "cancelled" && (
                          <DropdownMenuItem onClick={() => postStk.mutate({ data: { companyId: companyId!, docType, id: r.id } })}>
                            Post to Inventory
                          </DropdownMenuItem>
                        )}
                        {cfg.invoicePostRule && !r.journal_entry_id && r.status !== "cancelled" && (
                          <DropdownMenuItem onClick={() => postInv.mutate({ data: { companyId: companyId!, docType, id: r.id } })}>
                            Post to Accounting
                          </DropdownMenuItem>
                        )}
                        {r.status !== "cancelled" && (
                          <DropdownMenuItem onClick={() => change.mutate({ data: { companyId: companyId!, docType, id: r.id, toStatus: "cancelled" } })}>
                            Cancel
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
