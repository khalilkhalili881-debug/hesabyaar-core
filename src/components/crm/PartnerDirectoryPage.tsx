import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Star, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DataToolbar, usePagination } from "@/components/data-toolbar";
import { useActiveCompany } from "@/lib/active-company";
import { PARTNER_STATUSES, usePartnerCategoryOptions } from "@/lib/partners/hooks";
import { listPartners } from "@/lib/partners/partners.functions";
import { listPartnerAging } from "@/lib/crm/crm.functions";

type Kind = "customer" | "supplier";

type Row = {
  id: string; partner_code: string | null; display_name: string; company_name: string | null;
  partner_type: string; status: string;
  phone: string | null; email: string | null;
  credit_limit: number | null; is_vip: boolean; is_blocked: boolean;
  partner_categories?: { name: string } | null;
};

const COPY = {
  customer: {
    title: "Customers",
    subtitle: "Dedicated view of your customer database, receivables, and sales relationships.",
    newTo: "/partners/new" as const,
    newLabel: "New Customer",
    balanceLabel: "Outstanding AR",
    types: ["customer", "customer_supplier"],
  },
  supplier: {
    title: "Suppliers",
    subtitle: "Dedicated view of your supplier database, payables, and purchase relationships.",
    newTo: "/partners/new" as const,
    newLabel: "New Supplier",
    balanceLabel: "Outstanding AP",
    types: ["supplier", "customer_supplier"],
  },
};

export function PartnerDirectoryPage({ kind }: { kind: Kind }) {
  const copy = COPY[kind];
  const { companyId } = useActiveCompany();
  const listFn = useServerFn(listPartners);
  const agingFn = useServerFn(listPartnerAging);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>(copy.types[0]);

  const cats = usePartnerCategoryOptions(companyId);

  const { data } = useQuery({
    queryKey: ["crm-directory", kind, companyId, typeFilter, status, categoryId],
    enabled: !!companyId,
    queryFn: () => listFn({ data: {
      companyId: companyId!, partnerType: typeFilter,
      status: status || undefined,
      categoryId: categoryId || undefined,
      includeDeleted: false, limit: 500, offset: 0,
    } }) as Promise<{ rows: Row[]; count: number }>,
  });

  const { data: aging } = useQuery({
    queryKey: ["crm-aging", kind, companyId],
    enabled: !!companyId,
    queryFn: () => agingFn({ data: { companyId: companyId!, kind, limit: 500 } }),
  });

  const balanceByPartner = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of aging?.rows ?? []) m.set(r.partner_id, r.total);
    return m;
  }, [aging]);

  const rows = data?.rows ?? [];
  const filtered = useMemo(() => {
    if (!search) return rows;
    const q = search.toLowerCase();
    return rows.filter((r) =>
      (r.display_name ?? "").toLowerCase().includes(q) ||
      (r.company_name ?? "").toLowerCase().includes(q) ||
      (r.partner_code ?? "").toLowerCase().includes(q) ||
      (r.phone ?? "").toLowerCase().includes(q) ||
      (r.email ?? "").toLowerCase().includes(q),
    );
  }, [rows, search]);
  const pager = usePagination(filtered, 25);

  const summary = aging?.summary ?? { current: 0, d1_30: 0, d31_60: 0, d61_90: 0, d90p: 0, total: 0 };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{copy.title}</h1>
          <p className="text-sm text-muted-foreground">{copy.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <Link to="/partners"><Button variant="outline" size="sm">All Partners</Button></Link>
          <Link to={copy.newTo}><Button size="sm"><Plus className="h-4 w-4" /> {copy.newLabel}</Button></Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
        {[
          { label: copy.balanceLabel, value: summary.total },
          { label: "Current", value: summary.current },
          { label: "1–30", value: summary.d1_30 },
          { label: "31–60", value: summary.d31_60 },
          { label: "61–90", value: summary.d61_90 },
          { label: "90+", value: summary.d90p },
        ].map((k) => (
          <Card key={k.label}>
            <CardContent className="p-3">
              <div className="text-xs text-muted-foreground">{k.label}</div>
              <div className="mt-1 font-mono text-lg">{Number(k.value).toFixed(2)}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Directory</CardTitle></CardHeader>
        <CardContent>
          <DataToolbar
            search={search} onSearch={setSearch}
            exportName={copy.title}
            columns={[
              { header: "Code", accessor: (r: Row) => r.partner_code ?? "" },
              { header: "Name", accessor: (r: Row) => r.display_name },
              { header: "Company", accessor: (r: Row) => r.company_name ?? "" },
              { header: "Phone", accessor: (r: Row) => r.phone ?? "" },
              { header: "Email", accessor: (r: Row) => r.email ?? "" },
              { header: "Credit Limit", accessor: (r: Row) => r.credit_limit ?? 0 },
              { header: "Outstanding", accessor: (r: Row) => balanceByPartner.get(r.id) ?? 0 },
            ]}
            rows={filtered}
            filters={
              <>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="h-9 w-[180px]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {copy.types.map((t) => (
                      <SelectItem key={t} value={t}>{t.replace("_", " & ")}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={status || "_all"} onValueChange={(v) => setStatus(v === "_all" ? "" : v)}>
                  <SelectTrigger className="h-9 w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_all">All Statuses</SelectItem>
                    {PARTNER_STATUSES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={categoryId || "_all"} onValueChange={(v) => setCategoryId(v === "_all" ? "" : v)}>
                  <SelectTrigger className="h-9 w-[160px]"><SelectValue placeholder="Category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_all">All Categories</SelectItem>
                    {(cats.data ?? []).map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </>
            }
          />

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Email</TableHead>
                <TableHead className="text-right">Credit</TableHead>
                <TableHead className="text-right">Outstanding</TableHead>
                <TableHead className="w-[140px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pager.current.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="py-8 text-center text-muted-foreground">No {kind}s found.</TableCell></TableRow>
              ) : pager.current.map((r) => {
                const bal = balanceByPartner.get(r.id) ?? 0;
                return (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs">{r.partner_code ?? "—"}</TableCell>
                    <TableCell>
                      <Link
                        to={kind === "customer" ? "/sales/customers/$id" : "/purchase/suppliers/$id"}
                        params={{ id: r.id }}
                        className="flex items-center gap-2 font-medium hover:underline"
                      >
                        {r.is_vip && <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-500" />}
                        {r.is_blocked && <ShieldAlert className="h-3.5 w-3.5 text-rose-500" />}
                        {r.display_name}
                      </Link>
                      {r.company_name && <div className="text-xs text-muted-foreground">{r.company_name}</div>}
                    </TableCell>
                    <TableCell><Badge variant="outline">{r.status}</Badge></TableCell>
                    <TableCell className="text-xs">{r.phone ?? "—"}</TableCell>
                    <TableCell className="text-xs">{r.email ?? "—"}</TableCell>
                    <TableCell className="text-right font-mono">{Number(r.credit_limit ?? 0).toFixed(2)}</TableCell>
                    <TableCell className={`text-right font-mono ${bal > 0 ? "text-rose-600 dark:text-rose-400" : ""}`}>
                      {bal.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        to={kind === "customer" ? "/sales/customers/$id" : "/purchase/suppliers/$id"}
                        params={{ id: r.id }}
                      >
                        <Button variant="ghost" size="sm">Open</Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <pager.Controls />
        </CardContent>
      </Card>
    </div>
  );
}
