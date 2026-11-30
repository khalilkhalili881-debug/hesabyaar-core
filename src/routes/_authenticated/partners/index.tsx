import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Plus, Trash2, RotateCcw, Upload, Star, ShieldAlert } from "lucide-react";
import * as XLSX from "xlsx";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DataToolbar, usePagination } from "@/components/data-toolbar";
import { useActiveCompany } from "@/lib/active-company";
import {
  PARTNER_TYPES, PARTNER_STATUSES,
  usePartnerCategoryOptions, usePartnerGroupOptions,
} from "@/lib/partners/hooks";
import {
  listPartners, archivePartner, restorePartner, bulkArchivePartners, importPartners,
} from "@/lib/partners/partners.functions";

export const Route = createFileRoute("/_authenticated/partners/")({
  head: () => pageHead("Partners | eKhata", "Partners in eKhata: manage your business finances and daily operations."),
 component: Page });

type Row = {
  id: string; partner_code: string | null; display_name: string; company_name: string | null;
  partner_type: string; status: string;
  phone: string | null; email: string | null;
  credit_limit: number | null; loyalty_points: number | null;
  is_vip: boolean; is_blocked: boolean; deleted_at: string | null;
  partner_categories?: { name: string } | null;
  partner_groups?: { name: string } | null;
  countries?: { name: string } | null;
  cities?: { name: string } | null;
};

function Page() {
  const { companyId } = useActiveCompany();
  const qc = useQueryClient();
  const listFn = useServerFn(listPartners);
  const archiveFn = useServerFn(archivePartner);
  const restoreFn = useServerFn(restorePartner);
  const bulkArchiveFn = useServerFn(bulkArchivePartners);
  const importFn = useServerFn(importPartners);

  const [search, setSearch] = useState("");
  const [type, setType] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [groupId, setGroupId] = useState<string>("");
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const cats = usePartnerCategoryOptions(companyId);
  const groups = usePartnerGroupOptions(companyId);

  const key = ["partners-list", companyId, type, status, categoryId, groupId, includeDeleted];
  const { data } = useQuery({
    queryKey: key, enabled: !!companyId,
    queryFn: () => listFn({ data: {
      companyId: companyId!, partnerType: type || undefined, status: status || undefined,
      categoryId: categoryId || undefined, groupId: groupId || undefined, includeDeleted,
      limit: 500, offset: 0,
    } }) as Promise<{ rows: Row[]; count: number }>,
  });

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

  const invalidate = () => qc.invalidateQueries({ queryKey: ["partners-list"] });
  const archiveM = useMutation({ mutationFn: (id: string) => archiveFn({ data: { companyId: companyId!, id } }),
    onSuccess: () => { toast.success("Archived"); invalidate(); }, onError: (e: Error) => toast.error(e.message) });
  const restoreM = useMutation({ mutationFn: (id: string) => restoreFn({ data: { companyId: companyId!, id } }),
    onSuccess: () => { toast.success("Restored"); invalidate(); }, onError: (e: Error) => toast.error(e.message) });
  const bulkArchM = useMutation({
    mutationFn: (ids: string[]) => bulkArchiveFn({ data: { companyId: companyId!, ids } }),
    onSuccess: () => { toast.success("Archived selection"); setSelected(new Set()); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const importM = useMutation({
    mutationFn: (rowsIn: Record<string, unknown>[]) => importFn({ data: { companyId: companyId!, rows: rowsIn } }),
    onSuccess: (r) => { toast.success(`Imported ${r.imported}, failed ${r.failed}`); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  function toggle(id: string, checked: boolean) {
    setSelected((s) => { const n = new Set(s); if (checked) n.add(id); else n.delete(id); return n; });
  }
  function toggleAll(checked: boolean) {
    if (checked) setSelected(new Set(pager.current.map((r) => r.id)));
    else setSelected(new Set());
  }

  async function onImportFile(file: File) {
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: "array" });
    const ws = wb.Sheets[wb.SheetNames[0]];
    const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);
    if (json.length === 0) { toast.error("Empty file"); return; }
    importM.mutate(json);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Business Partners</h1>
          <p className="text-sm text-muted-foreground">Central database for customers, suppliers, employees, and all business contacts.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/partners/dashboard"><Button variant="outline" size="sm">Dashboard</Button></Link>
          <label className="inline-flex">
            <input type="file" accept=".xlsx,.xls,.csv" className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) onImportFile(f); e.target.value = ""; }} />
            <span className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-md border bg-background px-3 text-sm hover:bg-accent">
              <Upload className="h-4 w-4" /> Import
            </span>
          </label>
          <Link to="/partners/new"><Button size="sm"><Plus className="h-4 w-4" /> New Partner</Button></Link>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Filters</CardTitle></CardHeader>
        <CardContent>
          <DataToolbar
            search={search} onSearch={setSearch}
            exportName="BusinessPartners"
            columns={[
              { header: "Code", accessor: (r: Row) => r.partner_code ?? "" },
              { header: "Name", accessor: (r: Row) => r.display_name },
              { header: "Company", accessor: (r: Row) => r.company_name ?? "" },
              { header: "Type", accessor: (r: Row) => r.partner_type },
              { header: "Status", accessor: (r: Row) => r.status },
              { header: "Phone", accessor: (r: Row) => r.phone ?? "" },
              { header: "Email", accessor: (r: Row) => r.email ?? "" },
              { header: "Credit Limit", accessor: (r: Row) => r.credit_limit ?? 0 },
              { header: "Loyalty Pts", accessor: (r: Row) => r.loyalty_points ?? 0 },
            ]}
            rows={filtered}
            filters={
              <>
                <Select value={type || "_all"} onValueChange={(v) => setType(v === "_all" ? "" : v)}>
                  <SelectTrigger className="h-9 w-[160px]"><SelectValue placeholder="Type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_all">All Types</SelectItem>
                    {PARTNER_TYPES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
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
                <Select value={groupId || "_all"} onValueChange={(v) => setGroupId(v === "_all" ? "" : v)}>
                  <SelectTrigger className="h-9 w-[140px]"><SelectValue placeholder="Group" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_all">All Groups</SelectItem>
                    {(groups.data ?? []).map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Checkbox checked={includeDeleted} onCheckedChange={(v) => setIncludeDeleted(v === true)} />
                  Show archived
                </label>
              </>
            }
          />

          {selected.size > 0 && (
            <div className="mb-3 flex items-center gap-2 rounded-md border bg-muted/40 px-3 py-2 text-sm">
              <span>{selected.size} selected</span>
              <Button size="sm" variant="destructive" onClick={() => {
                if (confirm(`Archive ${selected.size} partners?`)) bulkArchM.mutate(Array.from(selected));
              }}>Archive selected</Button>
            </div>
          )}

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-8">
                  <Checkbox
                    checked={pager.current.length > 0 && pager.current.every((r) => selected.has(r.id))}
                    onCheckedChange={(v) => toggleAll(v === true)}
                  />
                </TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Email</TableHead>
                <TableHead className="text-right">Credit</TableHead>
                <TableHead className="w-[120px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pager.current.length === 0 ? (
                <TableRow><TableCell colSpan={9} className="py-8 text-center text-muted-foreground">No partners found.</TableCell></TableRow>
              ) : pager.current.map((r) => (
                <TableRow key={r.id} className={r.deleted_at ? "opacity-60" : ""}>
                  <TableCell><Checkbox checked={selected.has(r.id)} onCheckedChange={(v) => toggle(r.id, v === true)} /></TableCell>
                  <TableCell className="font-mono text-xs">{r.partner_code ?? "—"}</TableCell>
                  <TableCell>
                    <Link to="/partners/$id" params={{ id: r.id }} className="flex items-center gap-2 font-medium hover:underline">
                      {r.is_vip && <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-500" />}
                      {r.is_blocked && <ShieldAlert className="h-3.5 w-3.5 text-rose-500" />}
                      {r.display_name}
                    </Link>
                    {r.company_name && <div className="text-xs text-muted-foreground">{r.company_name}</div>}
                  </TableCell>
                  <TableCell><Badge variant="outline">{r.partner_type.replace("_", " & ")}</Badge></TableCell>
                  <TableCell><StatusBadge s={r.status} /></TableCell>
                  <TableCell className="text-xs">{r.phone ?? "—"}</TableCell>
                  <TableCell className="text-xs">{r.email ?? "—"}</TableCell>
                  <TableCell className="text-right font-mono">{Number(r.credit_limit ?? 0).toFixed(2)}</TableCell>
                  <TableCell className="text-right">
                    {r.deleted_at ? (
                      <Button size="icon" variant="ghost" onClick={() => restoreM.mutate(r.id)} title="Restore">
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button size="icon" variant="ghost" title="Archive"
                        onClick={() => { if (confirm(`Archive ${r.display_name}?`)) archiveM.mutate(r.id); }}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <pager.Controls />
        </CardContent>
      </Card>
    </div>
  );
}

function StatusBadge({ s }: { s: string }) {
  const map: Record<string, string> = {
    active: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    inactive: "bg-slate-500/15 text-slate-700 dark:text-slate-400",
    blocked: "bg-rose-500/15 text-rose-700 dark:text-rose-400",
    vip: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  };
  return <span className={`inline-flex rounded px-2 py-0.5 text-xs ${map[s] ?? ""}`}>{s}</span>;
}
