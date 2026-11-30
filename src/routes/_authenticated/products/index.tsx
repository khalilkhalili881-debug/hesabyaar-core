import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Plus, Copy, Trash2, RotateCcw, Upload, Star } from "lucide-react";
import * as XLSX from "xlsx";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DataToolbar, usePagination } from "@/components/data-toolbar";
import { useActiveCompany } from "@/lib/active-company";
import { useCategoryOptions, useBrandOptions, PRODUCT_STATUSES, PRODUCT_TYPES } from "@/lib/products/hooks";
import {
  listProducts, archiveProduct, restoreProduct, duplicateProduct,
  bulkArchiveProducts, importProducts,
} from "@/lib/products/products.functions";

export const Route = createFileRoute("/_authenticated/products/")({
  head: () => pageHead("Products | eKhata", "Products in eKhata: manage your business finances and daily operations."),
 component: Page });

type Row = {
  id: string; name: string; sku: string | null; barcode: string | null;
  product_type: string; status: string;
  retail_price: number; cost_price: number; is_featured: boolean; deleted_at: string | null;
  primary_image_url: string | null;
  product_categories?: { name: string } | null;
  brands?: { name: string } | null;
  units_of_measure?: { name: string; code: string | null } | null;
};

function Page() {
  const { companyId } = useActiveCompany();
  const qc = useQueryClient();
  const listFn = useServerFn(listProducts);
  const archiveFn = useServerFn(archiveProduct);
  const restoreFn = useServerFn(restoreProduct);
  const duplicateFn = useServerFn(duplicateProduct);
  const bulkArchiveFn = useServerFn(bulkArchiveProducts);
  const importFn = useServerFn(importProducts);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("");
  const [type, setType] = useState<string>("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [brandId, setBrandId] = useState<string>("");
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const cats = useCategoryOptions(companyId);
  const brands = useBrandOptions(companyId);

  const key = ["products-list", companyId, status, type, categoryId, brandId, includeDeleted];
  const { data } = useQuery({
    queryKey: key, enabled: !!companyId,
    queryFn: () => listFn({ data: {
      companyId: companyId!, status: status || undefined, productType: type || undefined,
      categoryId: categoryId || undefined, brandId: brandId || undefined, includeDeleted, limit: 500, offset: 0,
    } }) as Promise<{ rows: Row[]; count: number }>,
  });

  const rows = data?.rows ?? [];
  const filtered = useMemo(() => {
    if (!search) return rows;
    const q = search.toLowerCase();
    return rows.filter((r) =>
      (r.name ?? "").toLowerCase().includes(q) ||
      (r.sku ?? "").toLowerCase().includes(q) ||
      (r.barcode ?? "").toLowerCase().includes(q),
    );
  }, [rows, search]);
  const pager = usePagination(filtered, 25);

  const invalidate = () => qc.invalidateQueries({ queryKey: ["products-list"] });
  const archiveM = useMutation({ mutationFn: (id: string) => archiveFn({ data: { companyId: companyId!, id } }),
    onSuccess: () => { toast.success("Archived"); invalidate(); }, onError: (e: Error) => toast.error(e.message) });
  const restoreM = useMutation({ mutationFn: (id: string) => restoreFn({ data: { companyId: companyId!, id } }),
    onSuccess: () => { toast.success("Restored"); invalidate(); }, onError: (e: Error) => toast.error(e.message) });
  const dupM = useMutation({ mutationFn: (id: string) => duplicateFn({ data: { companyId: companyId!, id } }),
    onSuccess: () => { toast.success("Duplicated"); invalidate(); }, onError: (e: Error) => toast.error(e.message) });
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
          <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
          <p className="text-sm text-muted-foreground">Catalog of all products, services, digital items, and bundles.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/products/dashboard"><Button variant="outline" size="sm">Dashboard</Button></Link>
          <Link to="/products/barcodes"><Button variant="outline" size="sm">Barcode Manager</Button></Link>
          <label className="inline-flex">
            <input type="file" accept=".xlsx,.xls,.csv" className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) onImportFile(f); e.target.value = ""; }} />
            <span className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-md border bg-background px-3 text-sm hover:bg-accent">
              <Upload className="h-4 w-4" /> Import
            </span>
          </label>
          <Link to="/products/new"><Button size="sm"><Plus className="h-4 w-4" /> New Product</Button></Link>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Filters</CardTitle></CardHeader>
        <CardContent>
          <DataToolbar
            search={search} onSearch={setSearch}
            exportName="Products"
            columns={[
              { header: "Name", accessor: (r: Row) => r.name },
              { header: "SKU", accessor: (r: Row) => r.sku ?? "" },
              { header: "Barcode", accessor: (r: Row) => r.barcode ?? "" },
              { header: "Category", accessor: (r: Row) => r.product_categories?.name ?? "" },
              { header: "Brand", accessor: (r: Row) => r.brands?.name ?? "" },
              { header: "Type", accessor: (r: Row) => r.product_type },
              { header: "Status", accessor: (r: Row) => r.status },
              { header: "Cost", accessor: (r: Row) => r.cost_price },
              { header: "Retail", accessor: (r: Row) => r.retail_price },
            ]}
            rows={filtered}
            filters={
              <>
                <Select value={status || "_all"} onValueChange={(v) => setStatus(v === "_all" ? "" : v)}>
                  <SelectTrigger className="h-9 w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_all">All Statuses</SelectItem>
                    {PRODUCT_STATUSES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={type || "_all"} onValueChange={(v) => setType(v === "_all" ? "" : v)}>
                  <SelectTrigger className="h-9 w-[140px]"><SelectValue placeholder="Type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_all">All Types</SelectItem>
                    {PRODUCT_TYPES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={categoryId || "_all"} onValueChange={(v) => setCategoryId(v === "_all" ? "" : v)}>
                  <SelectTrigger className="h-9 w-[160px]"><SelectValue placeholder="Category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_all">All Categories</SelectItem>
                    {(cats.data ?? []).map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={brandId || "_all"} onValueChange={(v) => setBrandId(v === "_all" ? "" : v)}>
                  <SelectTrigger className="h-9 w-[140px]"><SelectValue placeholder="Brand" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_all">All Brands</SelectItem>
                    {(brands.data ?? []).map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}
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
                if (confirm(`Archive ${selected.size} products?`)) bulkArchM.mutate(Array.from(selected));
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
                <TableHead>Name</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Cost</TableHead>
                <TableHead className="text-right">Retail</TableHead>
                <TableHead className="w-[160px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pager.current.length === 0 ? (
                <TableRow><TableCell colSpan={9} className="py-8 text-center text-muted-foreground">No products found.</TableCell></TableRow>
              ) : pager.current.map((r) => (
                <TableRow key={r.id} className={r.deleted_at ? "opacity-60" : ""}>
                  <TableCell><Checkbox checked={selected.has(r.id)} onCheckedChange={(v) => toggle(r.id, v === true)} /></TableCell>
                  <TableCell>
                    <Link to="/products/$id" params={{ id: r.id }} className="flex items-center gap-2 font-medium hover:underline">
                      {r.is_featured && <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-500" />}
                      {r.name}
                    </Link>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{r.sku ?? "—"}</TableCell>
                  <TableCell>{r.product_categories?.name ?? "—"}</TableCell>
                  <TableCell><Badge variant="outline">{r.product_type}</Badge></TableCell>
                  <TableCell><StatusBadge s={r.status} /></TableCell>
                  <TableCell className="text-right font-mono">{Number(r.cost_price ?? 0).toFixed(2)}</TableCell>
                  <TableCell className="text-right font-mono">{Number(r.retail_price ?? 0).toFixed(2)}</TableCell>
                  <TableCell className="text-right">
                    {r.deleted_at ? (
                      <Button size="icon" variant="ghost" onClick={() => restoreM.mutate(r.id)} title="Restore">
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                    ) : (
                      <>
                        <Button size="icon" variant="ghost" onClick={() => dupM.mutate(r.id)} title="Duplicate">
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" title="Archive"
                          onClick={() => { if (confirm(`Archive ${r.name}?`)) archiveM.mutate(r.id); }}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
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
    draft: "bg-slate-500/15 text-slate-700 dark:text-slate-400",
    inactive: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    archived: "bg-neutral-500/15 text-neutral-700 dark:text-neutral-400",
    discontinued: "bg-rose-500/15 text-rose-700 dark:text-rose-400",
  };
  return <span className={`inline-flex rounded px-2 py-0.5 text-xs ${map[s] ?? ""}`}>{s}</span>;
}
