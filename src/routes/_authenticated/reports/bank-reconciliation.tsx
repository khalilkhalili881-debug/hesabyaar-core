import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { bankReconciliation, listTreasuryAccounts } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/reports/bank-reconciliation")({
  head: () => pageHead("Reports \u00b7 Bank Reconciliation | eKhata", "Reports \u00b7 Bank Reconciliation in eKhata: manage your business finances and daily operations."),
 component: BankReconciliationPage });

function BankReconciliationPage() {
  const { companyId, company } = useActiveCompany();
  const currency = company?.base_currency_code ?? "USD";
  const today = new Date().toISOString().slice(0, 10);
  const first = today.slice(0, 8) + "01";
  const [from, setFrom] = useState(first);
  const [to, setTo] = useState(today);
  const [accountId, setAccountId] = useState<string>("");

  const listFn = useServerFn(listTreasuryAccounts);
  const accounts = useQuery({
    queryKey: ["tacc", companyId],
    enabled: !!companyId,
    queryFn: () => listFn({ data: { companyId: companyId! } }),
  });

  useMemo(() => {
    if (!accountId && accounts.data && accounts.data.length > 0) setAccountId(accounts.data[0].id);
  }, [accountId, accounts.data]);

  const recFn = useServerFn(bankReconciliation);
  const q = useQuery({
    queryKey: ["brec", companyId, accountId, from, to],
    enabled: !!companyId && !!accountId,
    queryFn: () => recFn({ data: { companyId: companyId!, treasuryAccountId: accountId, from, to } }),
  });

  const fmt = (n: number) => Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(n);
  const r = q.data;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Bank Reconciliation</h1>
        <p className="text-sm text-muted-foreground">Compares treasury cash movement vs the linked GL account for a period.</p>
      </div>

      <div className="rounded-lg border bg-background p-3 flex flex-wrap items-end gap-2">
        <div className="w-[240px]">
          <label className="text-xs text-muted-foreground">Bank / Cash Account</label>
          <Select value={accountId} onValueChange={setAccountId}>
            <SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger>
            <SelectContent>
              {(accounts.data ?? []).map((a) => (
                <SelectItem key={a.id} value={a.id}>{a.code} — {a.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs text-muted-foreground">From</label>
          <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-[150px]" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground">To</label>
          <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-[150px]" />
        </div>
      </div>

      {!accountId ? (
        <div className="rounded-lg border bg-background p-6 text-center text-sm text-muted-foreground">Select a bank/cash account.</div>
      ) : q.isLoading ? (
        <div className="rounded-lg border bg-background p-6 text-center text-sm text-muted-foreground">Loading…</div>
      ) : !r ? (
        <div className="rounded-lg border bg-background p-6 text-center text-sm text-muted-foreground">No data.</div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border bg-background p-4">
            <div className="text-sm font-medium mb-2">General Ledger</div>
            <Row label="Debit" value={fmt(Number(r.gl_debit))} />
            <Row label="Credit" value={fmt(Number(r.gl_credit))} />
            <Row label="Net movement" value={fmt(Number(r.gl_net))} bold />
          </div>
          <div className="rounded-lg border bg-background p-4">
            <div className="text-sm font-medium mb-2">Treasury Register</div>
            <Row label="Inflow" value={fmt(Number(r.treasury_in))} />
            <Row label="Outflow" value={fmt(Number(r.treasury_out))} />
            <Row label="Net movement" value={fmt(Number(r.treasury_net))} bold />
          </div>
          <div className="md:col-span-2 rounded-lg border bg-background p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium">Reconciliation difference (GL − Treasury)</div>
              <Badge variant="outline" className={cn(Math.abs(Number(r.difference)) < 0.01 ? "text-emerald-600 border-emerald-300" : "text-red-600 border-red-300")}>
                {Math.abs(Number(r.difference)) < 0.01 ? "Reconciled" : "Discrepancy"}
              </Badge>
            </div>
            <div className={cn("mt-2 text-2xl font-semibold tabular-nums", Math.abs(Number(r.difference)) < 0.01 ? "text-emerald-600" : "text-red-600")}>
              {fmt(Number(r.difference))}
            </div>
            {!r.gl_account_id && (
              <div className="mt-2 text-xs text-amber-600">This treasury account is not linked to a GL account — GL side reads zero.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={cn("flex justify-between py-1 text-sm", bold && "font-semibold border-t mt-1 pt-2")}>
      <span className="text-muted-foreground">{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
