import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useActiveCompany } from "@/lib/active-company";
import { getAccountBalances, listTreasuryTxns } from "@/lib/treasury/treasury.functions";
import { listCheques } from "@/lib/treasury/cheques.functions";
import { fmtMoney } from "@/lib/treasury/hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/_authenticated/treasury/")({
  head: () => pageHead("Treasury | eKhata", "Treasury in eKhata: manage your business finances and daily operations."),

  component: TreasuryDashboard,
});

function TreasuryDashboard() {
  const { companyId } = useActiveCompany();
  const balances = useQuery({
    queryKey: ["treasury-balances", companyId], enabled: !!companyId,
    queryFn: () => getAccountBalances({ data: { companyId: companyId! } }),
  });
  const recent = useQuery({
    queryKey: ["treasury-recent", companyId], enabled: !!companyId,
    queryFn: () => listTreasuryTxns({ data: { companyId: companyId!, page: 1, pageSize: 10 } }),
  });
  const pendingCheques = useQuery({
    queryKey: ["cheques-pending", companyId], enabled: !!companyId,
    queryFn: () => listCheques({ data: { companyId: companyId!, status: "pending", page: 1, pageSize: 10 } }),
  });

  if (!companyId) return <div className="p-6 text-muted-foreground">Select a company first.</div>;

  return (
    <div className="space-y-4 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Treasury</h1>
        <p className="text-sm text-muted-foreground">Cash, bank, cheques, and currency exchange.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <QuickLink to="/treasury/receipts" title="Receipts" desc="Money coming in" />
        <QuickLink to="/treasury/payments" title="Payments" desc="Money going out" />
        <QuickLink to="/treasury/transfers" title="Transfers" desc="Move between accounts" />
        <QuickLink to="/treasury/fx" title="Currency Exchange" desc="FX with gain/loss" />
        <QuickLink to="/treasury/cheques" title="Cheques" desc="Issued & received" />
        <QuickLink to="/treasury/sessions" title="Cash Sessions" desc="Cashier open/close" />
      </div>

      <Card>
        <CardHeader><CardTitle>Account balances</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow>
              <TableHead>Account</TableHead><TableHead>Type</TableHead>
              <TableHead>Currency</TableHead><TableHead className="text-right">Balance</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {(balances.data ?? []).map((a: any) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium">{a.name}</TableCell>
                  <TableCell>{a.account_type}</TableCell>
                  <TableCell>{a.currency_code}</TableCell>
                  <TableCell className="text-right tabular-nums">{fmtMoney(a.balance)}</TableCell>
                </TableRow>
              ))}
              {balances.data?.length === 0 && <TableRow><TableCell colSpan={4} className="text-muted-foreground">No accounts yet.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Recent activity</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {(recent.data?.rows ?? []).map((r: any) => (
                <li key={r.id} className="flex justify-between border-b pb-1">
                  <span>{r.doc_no} · {r.doc_type}</span>
                  <span className="tabular-nums">{fmtMoney(r.amount)} {r.currency_code}</span>
                </li>
              ))}
              {recent.data?.rows.length === 0 && <li className="text-muted-foreground">No activity yet.</li>}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Pending cheques</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {(pendingCheques.data?.rows ?? []).map((c: any) => (
                <li key={c.id} className="flex justify-between border-b pb-1">
                  <span>{c.cheque_no} · {c.direction}</span>
                  <span className="tabular-nums">{fmtMoney(c.amount)} {c.currency_code}</span>
                </li>
              ))}
              {pendingCheques.data?.rows.length === 0 && <li className="text-muted-foreground">No pending cheques.</li>}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function QuickLink({ to, title, desc }: { to: string; title: string; desc: string }) {
  return (
    <Link to={to} className="block rounded-lg border bg-background p-4 transition hover:bg-accent">
      <div className="font-medium">{title}</div>
      <div className="text-sm text-muted-foreground">{desc}</div>
    </Link>
  );
}
