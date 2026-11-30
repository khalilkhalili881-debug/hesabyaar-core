import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { accountLedger, listPostingAccounts, type LedgerRow } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { PeriodPicker, defaultPeriod, type PeriodPickerValue } from "@/components/reports/PeriodPicker";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { exportToCsv, exportToExcel, exportToPdf } from "@/lib/export";
import { Download, FileDown, FileText, ExternalLink } from "lucide-react";

export const Route = createFileRoute("/_authenticated/reports/ledger")({
  head: () => pageHead("Reports \u00b7 Ledger | eKhata", "Reports \u00b7 Ledger in eKhata: manage your business finances and daily operations."),
 component: LedgerReport });

const REF_LINKS: Record<string, (id: string) => string | null> = {
  sales_invoice: (id) => `/trade/sales-invoices/${id}`,
  purchase_invoice: (id) => `/trade/purchase-invoices/${id}`,
  sales_order: (id) => `/trade/sales-orders/${id}`,
  purchase_order: (id) => `/trade/purchase-orders/${id}`,
  delivery_note: (id) => `/trade/delivery-notes/${id}`,
  goods_receipt: (id) => `/trade/goods-receipts/${id}`,
  credit_note: (id) => `/trade/credit-notes/${id}`,
  debit_note: (id) => `/trade/debit-notes/${id}`,
  sales_return: (id) => `/trade/sales-returns/${id}`,
  purchase_return: (id) => `/trade/purchase-returns/${id}`,
  treasury_txn: () => null,
  recurring_journal: (id) => `/accounting/recurring-journals/${id}`,
};

function LedgerReport() {
  const { companyId, branchId, company } = useActiveCompany();
  const [period, setPeriod] = useState<PeriodPickerValue>(() => defaultPeriod("month"));
  const [accountId, setAccountId] = useState<string>("");
  const [filter, setFilter] = useState("");
  const currency = company?.base_currency_code ?? "USD";
  const branchArg = branchId ?? undefined;

  const listFn = useServerFn(listPostingAccounts);
  const ledgerFn = useServerFn(accountLedger);

  const accountsQ = useQuery({
    queryKey: ["accts", companyId],
    enabled: !!companyId,
    queryFn: () => listFn({ data: { companyId: companyId! } }),
  });
  const accounts = accountsQ.data ?? [];
  const filtered = useMemo(
    () => accounts.filter((a) => (filter ? `${a.code} ${a.name}`.toLowerCase().includes(filter.toLowerCase()) : true)),
    [accounts, filter],
  );

  const ledgerQ = useQuery({
    queryKey: ["ledger", companyId, accountId, period.current, branchArg],
    enabled: !!companyId && !!accountId,
    queryFn: () => ledgerFn({ data: { companyId: companyId!, accountId, from: period.current.from, to: period.current.to, branchId: branchArg } }),
  });

  const rows = ledgerQ.data ?? [];
  const fmt = (n: number) => Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(n));

  const totals = rows.reduce((a, r) => ({ debit: a.debit + Number(r.debit), credit: a.credit + Number(r.credit) }), { debit: 0, credit: 0 });
  const selectedAcct = accounts.find((a) => a.id === accountId);

  const columns = [
    { header: "Date", accessor: (r: LedgerRow) => r.posting_date },
    { header: "Voucher", accessor: (r: LedgerRow) => r.voucher_number },
    { header: "Type", accessor: (r: LedgerRow) => r.voucher_type },
    { header: "Reference", accessor: (r: LedgerRow) => r.reference_number ?? "" },
    { header: "Description", accessor: (r: LedgerRow) => r.description ?? r.narration ?? "" },
    { header: "Debit", accessor: (r: LedgerRow) => Number(r.debit) },
    { header: "Credit", accessor: (r: LedgerRow) => Number(r.credit) },
    { header: "Balance", accessor: (r: LedgerRow) => Number(r.running_balance) },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Account Ledger</h1>
        <p className="text-sm text-muted-foreground">Drill from any report → account → journal → source document</p>
      </div>

      <div className="rounded-lg border bg-background p-3 space-y-3">
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-[280px] flex-1">
            <label className="text-xs text-muted-foreground">Account</label>
            <Select value={accountId} onValueChange={setAccountId}>
              <SelectTrigger><SelectValue placeholder="Select account…" /></SelectTrigger>
              <SelectContent className="max-h-[400px]">
                <div className="p-2">
                  <Input placeholder="Filter by code or name" value={filter} onChange={(e) => setFilter(e.target.value)} className="h-8 text-xs" />
                </div>
                {filtered.slice(0, 200).map((a) => (
                  <SelectItem key={a.id} value={a.id}><span className="font-mono text-xs mr-2">{a.code}</span>{a.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <PeriodPicker value={period} onChange={setPeriod} showCompare={false} />
        </div>
      </div>

      {selectedAcct && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm">
            <span className="font-mono text-xs text-muted-foreground mr-2">{selectedAcct.code}</span>
            <span className="font-semibold">{selectedAcct.name}</span>
            <span className="ml-3 text-xs text-muted-foreground">{selectedAcct.account_class} · {selectedAcct.normal_balance}</span>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => exportToCsv(`ledger-${selectedAcct.code}`, columns, rows)}><FileText className="h-4 w-4" /> CSV</Button>
            <Button variant="outline" size="sm" onClick={() => exportToExcel(`ledger-${selectedAcct.code}`, columns, rows)}><Download className="h-4 w-4" /> Excel</Button>
            <Button variant="outline" size="sm" onClick={() => exportToPdf(`Ledger ${selectedAcct.code} ${selectedAcct.name}`, columns, rows)}><FileDown className="h-4 w-4" /> PDF</Button>
          </div>
        </div>
      )}

      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Voucher</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Debit</TableHead>
              <TableHead className="text-right">Credit</TableHead>
              <TableHead className="text-right">Balance</TableHead>
              <TableHead>Source</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => {
              const sourceHref = r.reference_module && r.reference_id ? REF_LINKS[r.reference_module]?.(r.reference_id) ?? null : null;
              return (
                <TableRow key={r.line_id}>
                  <TableCell className="text-sm">{r.posting_date}</TableCell>
                  <TableCell>
                    <Link to="/accounting/journal-entries/$id" params={{ id: r.journal_id }} className="text-xs font-mono text-primary hover:underline">
                      {r.voucher_number}
                    </Link>
                    <div className="text-[10px] uppercase text-muted-foreground">{r.voucher_type}</div>
                  </TableCell>
                  <TableCell className="text-sm">
                    <div>{r.description ?? r.narration ?? ""}</div>
                    {r.reference_number && <div className="text-xs text-muted-foreground">Ref: {r.reference_number}</div>}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{Number(r.debit) > 0 ? fmt(Number(r.debit)) : ""}</TableCell>
                  <TableCell className="text-right tabular-nums">{Number(r.credit) > 0 ? fmt(Number(r.credit)) : ""}</TableCell>
                  <TableCell className="text-right tabular-nums font-medium">{fmt(Number(r.running_balance))}</TableCell>
                  <TableCell>
                    {sourceHref ? (
                      <a href={sourceHref} className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
                        <ExternalLink className="h-3 w-3" />{r.reference_module}
                      </a>
                    ) : (
                      <span className="text-xs text-muted-foreground">{r.reference_module ?? ""}</span>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {rows.length > 0 && (
              <TableRow className="bg-muted/50 border-t-2">
                <TableCell colSpan={3} className="font-semibold">Period totals</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{fmt(totals.debit)}</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{fmt(totals.credit)}</TableCell>
                <TableCell />
                <TableCell />
              </TableRow>
            )}
            {!accountId && (
              <TableRow><TableCell colSpan={7} className="text-center text-sm text-muted-foreground">Select an account to see its ledger.</TableCell></TableRow>
            )}
            {accountId && rows.length === 0 && !ledgerQ.isLoading && (
              <TableRow><TableCell colSpan={7} className="text-center text-sm text-muted-foreground">No posted lines in this period.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
