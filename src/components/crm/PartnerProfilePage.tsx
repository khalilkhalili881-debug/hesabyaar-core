import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useActiveCompany } from "@/lib/active-company";
import { getPartner } from "@/lib/partners/partners.functions";
import { getPartnerStatement } from "@/lib/crm/crm.functions";

type Kind = "customer" | "supplier";

export function PartnerProfilePage({ kind, id }: { kind: Kind; id: string }) {
  const { companyId } = useActiveCompany();
  const getFn = useServerFn(getPartner);
  const stmtFn = useServerFn(getPartnerStatement);

  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");

  const { data: partner, isLoading } = useQuery({
    queryKey: ["partner-profile", id, companyId],
    enabled: !!companyId,
    queryFn: () => getFn({ data: { companyId: companyId!, id } }),
  });

  const { data: stmt } = useQuery({
    queryKey: ["partner-statement", kind, id, companyId, from, to],
    enabled: !!companyId,
    queryFn: () => stmtFn({ data: {
      companyId: companyId!, partnerId: id, kind,
      from: from || undefined, to: to || undefined,
    } }),
  });

  if (isLoading) return <div className="text-sm text-muted-foreground">Loading…</div>;
  if (!partner) return <div>Not found.</div>;
  const p = partner as Record<string, any>;

  const backTo = kind === "customer" ? "/sales/customers" : "/purchase/suppliers";
  const backLabel = kind === "customer" ? "All customers" : "All suppliers";
  const balanceLabel = kind === "customer" ? "Receivable balance" : "Payable balance";

  const totals = stmt?.totals ?? { invoiced: 0, paid: 0, outstanding: 0, invoiceCount: 0, paymentCount: 0 };
  const aging = stmt?.aging ?? { current: 0, d1_30: 0, d31_60: 0, d61_90: 0, d90p: 0, total: 0 };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <Link to={backTo} className="mb-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> {backLabel}
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">{p.display_name}</h1>
          <div className="mt-1 flex flex-wrap gap-2 text-xs">
            <Badge variant="outline">{String(p.partner_type).replace("_", " & ")}</Badge>
            <Badge variant="outline">{String(p.status)}</Badge>
            {p.partner_code && <Badge variant="outline">{String(p.partner_code)}</Badge>}
            {p.credit_limit ? <Badge variant="outline">Credit {Number(p.credit_limit).toFixed(2)}</Badge> : null}
          </div>
        </div>
        <div className="flex gap-2">
          <Link to="/partners/$id" params={{ id }}>
            <Button variant="outline" size="sm">Full partner record</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <StatCard label="Invoiced" value={totals.invoiced} />
        <StatCard label="Paid" value={totals.paid} />
        <StatCard label={balanceLabel} value={totals.outstanding} accent />
        <StatCard label="Invoices" value={totals.invoiceCount} raw />
        <StatCard label="Payments" value={totals.paymentCount} raw />
      </div>

      <Tabs defaultValue="statement">
        <TabsList>
          <TabsTrigger value="statement">Statement</TabsTrigger>
          <TabsTrigger value="invoices">{kind === "customer" ? "Sales history" : "Purchase history"}</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="aging">Aging</TabsTrigger>
          <TabsTrigger value="contact">Contact</TabsTrigger>
        </TabsList>

        <TabsContent value="statement" className="space-y-3">
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-base">Running statement</CardTitle>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-muted-foreground">From</span>
                <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-8 w-[140px]" />
                <span className="text-muted-foreground">To</span>
                <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-8 w-[140px]" />
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Doc No</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Debit</TableHead>
                    <TableHead className="text-right">Credit</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(stmt?.lines ?? []).length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">No activity in range.</TableCell></TableRow>
                  ) : stmt!.lines.map((l, i) => (
                    <TableRow key={i}>
                      <TableCell className="text-xs">{l.date}</TableCell>
                      <TableCell className="font-mono text-xs">{l.doc_no ?? "—"}</TableCell>
                      <TableCell><Badge variant="outline">{l.kind}</Badge></TableCell>
                      <TableCell className="text-right font-mono">{l.debit.toFixed(2)}</TableCell>
                      <TableCell className="text-right font-mono">{l.credit.toFixed(2)}</TableCell>
                      <TableCell className="text-right font-mono">{l.balance.toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices">
          <Card>
            <CardContent className="pt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Doc No</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Paid</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(stmt?.invoices ?? []).length === 0 ? (
                    <TableRow><TableCell colSpan={7} className="py-8 text-center text-muted-foreground">No invoices.</TableCell></TableRow>
                  ) : stmt!.invoices.map((r: any) => (
                    <TableRow key={r.id}>
                      <TableCell className="text-xs">{r.doc_date}</TableCell>
                      <TableCell className="font-mono text-xs">{r.doc_no ?? "—"}</TableCell>
                      <TableCell className="text-xs">{r.due_date ?? "—"}</TableCell>
                      <TableCell><Badge variant="outline">{r.status}</Badge></TableCell>
                      <TableCell className="text-right font-mono">{Number(r.total ?? 0).toFixed(2)}</TableCell>
                      <TableCell className="text-right font-mono">{Number(r.paid_amount ?? 0).toFixed(2)}</TableCell>
                      <TableCell className="text-right font-mono">{Number(r.balance_due ?? 0).toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardContent className="pt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Doc No</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(stmt?.payments ?? []).length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">No payments.</TableCell></TableRow>
                  ) : stmt!.payments.map((r: any) => (
                    <TableRow key={r.id}>
                      <TableCell className="text-xs">{r.doc_date}</TableCell>
                      <TableCell className="font-mono text-xs">{r.doc_no ?? "—"}</TableCell>
                      <TableCell><Badge variant="outline">{r.doc_type}</Badge></TableCell>
                      <TableCell className="text-xs">{r.reference ?? "—"}</TableCell>
                      <TableCell><Badge variant="outline">{r.status}</Badge></TableCell>
                      <TableCell className="text-right font-mono">{Number(r.amount ?? 0).toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="aging">
          <Card>
            <CardContent className="pt-4">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
                <StatCard label="Current" value={aging.current} />
                <StatCard label="1–30" value={aging.d1_30} />
                <StatCard label="31–60" value={aging.d31_60} />
                <StatCard label="61–90" value={aging.d61_90} />
                <StatCard label="90+" value={aging.d90p} />
                <StatCard label="Total open" value={aging.total} accent />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contact">
          <Card>
            <CardContent className="pt-4 grid gap-2 text-sm md:grid-cols-2">
              <Field label="Phone" value={p.phone} />
              <Field label="Mobile" value={p.mobile} />
              <Field label="Email" value={p.email} />
              <Field label="Website" value={p.website} />
              <Field label="Tax ID" value={p.tax_id} />
              <Field label="Registration No" value={p.registration_number} />
              <Field label="Notes" value={p.notes} full />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatCard({ label, value, accent, raw }: { label: string; value: number; accent?: boolean; raw?: boolean }) {
  return (
    <Card>
      <CardContent className="p-3">
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className={`mt-1 font-mono text-lg ${accent ? "text-rose-600 dark:text-rose-400" : ""}`}>
          {raw ? value : Number(value).toFixed(2)}
        </div>
      </CardContent>
    </Card>
  );
}

function Field({ label, value, full }: { label: string; value: unknown; full?: boolean }) {
  return (
    <div className={full ? "md:col-span-2" : ""}>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-sm">{value ? String(value) : "—"}</div>
    </div>
  );
}
