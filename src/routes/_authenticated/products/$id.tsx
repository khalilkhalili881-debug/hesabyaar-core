import { pageHead } from "@/lib/branding/page-head";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ArrowLeft, Trash2, Plus, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useActiveCompany } from "@/lib/active-company";
import { ProductForm } from "@/components/products/ProductForm";
import {
  getProduct, updateProduct, listSub, createSub, updateSub, deleteSub,
  listPriceHistory, listProducts,
} from "@/lib/products/products.functions";
import { BARCODE_KINDS, RELATION_KINDS } from "@/lib/products/hooks";

export const Route = createFileRoute("/_authenticated/products/$id")({
  head: () => pageHead("Products \u00b7 Details | eKhata", "Products \u00b7 Details in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { id } = Route.useParams();
  const { companyId } = useActiveCompany();
  const qc = useQueryClient();
  const getFn = useServerFn(getProduct);
  const updateFn = useServerFn(updateProduct);

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", id, companyId], enabled: !!companyId,
    queryFn: () => getFn({ data: { companyId: companyId!, id } }),
  });

  const updateM = useMutation({
    mutationFn: (values: Record<string, unknown>) => updateFn({ data: { companyId: companyId!, id, values } }),
    onSuccess: () => { toast.success("Saved"); qc.invalidateQueries({ queryKey: ["product", id] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isLoading) return <div className="text-sm text-muted-foreground">Loading…</div>;
  if (!product) return <div>Not found.</div>;

  const p = product as Record<string, unknown> & { id: string; name: string; product_type: string };
  const isBundle = p.product_type === "bundle" || p.product_type === "composite";

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <Link to="/products" className="mb-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> All products
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">{p.name}</h1>
          <div className="mt-1 flex gap-2 text-xs">
            <Badge variant="outline">{String(p.product_type)}</Badge>
            <Badge variant="outline">{String(p.status)}</Badge>
            {p.sku != null && <Badge variant="outline">SKU: {String(p.sku)}</Badge>}
          </div>
        </div>
      </div>

      <Tabs defaultValue="details">
        <TabsList className="flex-wrap">
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="variants">Variants</TabsTrigger>
          <TabsTrigger value="barcodes">Barcodes</TabsTrigger>
          <TabsTrigger value="images">Images</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="pricing">Price History</TabsTrigger>
          {isBundle && <TabsTrigger value="bundle">Bundle Items</TabsTrigger>}
          <TabsTrigger value="related">Related</TabsTrigger>
        </TabsList>

        <TabsContent value="details">
          <Card><CardContent className="pt-6">
            <ProductForm initial={p} submitting={updateM.isPending} onSubmit={(v) => updateM.mutate(v)} submitLabel="Save changes" />
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="variants"><SubList productId={id} table="product_variants" title="Variants" fields={VARIANT_FIELDS} /></TabsContent>
        <TabsContent value="barcodes"><SubList productId={id} table="product_barcodes" title="Barcodes" fields={BARCODE_FIELDS} /></TabsContent>
        <TabsContent value="images"><SubList productId={id} table="product_images" title="Images" fields={IMAGE_FIELDS} /></TabsContent>
        <TabsContent value="documents"><SubList productId={id} table="product_documents" title="Documents" fields={DOC_FIELDS} /></TabsContent>
        <TabsContent value="pricing"><PriceHistoryTab productId={id} /></TabsContent>
        {isBundle && <TabsContent value="bundle"><BundleTab bundleId={id} /></TabsContent>}
        <TabsContent value="related"><RelatedTab productId={id} /></TabsContent>
      </Tabs>
    </div>
  );
}

/* ================ Sub-list generic (variants, barcodes, images, documents) ================ */

type FieldDef = { name: string; label: string; type?: "text" | "number" | "textarea" | "url" | "checkbox" | "select"; options?: { value: string; label: string }[]; required?: boolean };

const VARIANT_FIELDS: FieldDef[] = [
  { name: "name", label: "Variant Name", required: true },
  { name: "sku", label: "SKU" },
  { name: "barcode", label: "Barcode" },
  { name: "cost_price", label: "Cost", type: "number" },
  { name: "selling_price", label: "Selling", type: "number" },
  { name: "wholesale_price", label: "Wholesale", type: "number" },
  { name: "weight", label: "Weight", type: "number" },
  { name: "image_url", label: "Image URL", type: "url" },
  { name: "is_default", label: "Default", type: "checkbox" },
];
const BARCODE_FIELDS: FieldDef[] = [
  { name: "code", label: "Code", required: true },
  { name: "kind", label: "Kind", type: "select", options: BARCODE_KINDS },
  { name: "note", label: "Note" },
];
const IMAGE_FIELDS: FieldDef[] = [
  { name: "url", label: "Image URL", type: "url", required: true },
  { name: "thumbnail_url", label: "Thumbnail URL", type: "url" },
  { name: "alt_text", label: "Alt text" },
  { name: "is_primary", label: "Primary", type: "checkbox" },
  { name: "sort_order", label: "Sort order", type: "number" },
];
const DOC_FIELDS: FieldDef[] = [
  { name: "title", label: "Title", required: true },
  { name: "url", label: "URL", type: "url", required: true },
  { name: "category", label: "Category" },
  { name: "note", label: "Note", type: "textarea" },
];

type SubTable = "product_variants" | "product_barcodes" | "product_images" | "product_documents" | "product_bundle_items" | "product_relationships";

function SubList({ productId, table, title, fields }: { productId: string; table: SubTable; title: string; fields: FieldDef[] }) {
  const { companyId } = useActiveCompany();
  const listFn = useServerFn(listSub);
  const createFn = useServerFn(createSub);
  const updateFn = useServerFn(updateSub);
  const delFn = useServerFn(deleteSub);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [showNew, setShowNew] = useState(false);

  const key = ["sub", table, productId, companyId];
  const { data: rows = [] } = useQuery({
    queryKey: key, enabled: !!companyId,
    queryFn: () => listFn({ data: { companyId: companyId!, table, productId } }),
  });
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: key });

  const saveM = useMutation({
    mutationFn: async (v: Record<string, unknown>) => {
      if (editing) return updateFn({ data: { companyId: companyId!, table, id: editing.id as string, values: v } });
      return createFn({ data: { companyId: companyId!, table, values: { ...v, product_id: productId } } });
    },
    onSuccess: () => { toast.success("Saved"); setEditing(null); setShowNew(false); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const delM = useMutation({
    mutationFn: (id: string) => delFn({ data: { companyId: companyId!, table, id } }),
    onSuccess: () => { toast.success("Deleted"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const dataRows = rows as Record<string, unknown>[];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
        <Button size="sm" onClick={() => { setEditing(null); setShowNew(true); }}><Plus className="h-4 w-4" /> Add</Button>
      </CardHeader>
      <CardContent>
        {(showNew || editing) && (
          <SubForm fields={fields} initial={editing ?? {}} submitting={saveM.isPending}
            onCancel={() => { setEditing(null); setShowNew(false); }}
            onSubmit={(v) => saveM.mutate(v)} />
        )}
        <Table>
          <TableHeader>
            <TableRow>
              {fields.map((f) => <TableHead key={f.name}>{f.label}</TableHead>)}
              <TableHead className="w-[120px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dataRows.length === 0 ? (
              <TableRow><TableCell colSpan={fields.length + 1} className="py-6 text-center text-muted-foreground">None yet.</TableCell></TableRow>
            ) : dataRows.map((r) => (
              <TableRow key={r.id as string}>
                {fields.map((f) => (
                  <TableCell key={f.name}>
                    {f.type === "url" && r[f.name] ? (
                      <a href={String(r[f.name])} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                        Link <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : f.type === "checkbox" ? (r[f.name] ? "✓" : "") : String(r[f.name] ?? "")}
                  </TableCell>
                ))}
                <TableCell className="text-right">
                  <Button size="sm" variant="ghost" onClick={() => setEditing(r)}>Edit</Button>
                  <Button size="sm" variant="ghost" onClick={() => { if (confirm("Delete?")) delM.mutate(r.id as string); }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function SubForm({ fields, initial, submitting, onSubmit, onCancel }: {
  fields: FieldDef[];
  initial: Record<string, unknown>;
  submitting: boolean;
  onSubmit: (v: Record<string, unknown>) => void;
  onCancel: () => void;
}) {
  const [v, setV] = useState<Record<string, unknown>>(() => {
    const init: Record<string, unknown> = {};
    for (const f of fields) init[f.name] = initial[f.name] ?? (f.type === "checkbox" ? false : "");
    return init;
  });
  function set(k: string, x: unknown) { setV((s) => ({ ...s, [k]: x })); }
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(v); }} className="mb-4 space-y-3 rounded-md border bg-muted/30 p-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {fields.map((f) => (
          <div key={f.name} className="space-y-1">
            <Label>{f.label}{f.required && <span className="text-destructive"> *</span>}</Label>
            {f.type === "textarea" ? (
              <Textarea value={String(v[f.name] ?? "")} onChange={(e) => set(f.name, e.target.value)} rows={2} />
            ) : f.type === "checkbox" ? (
              <div className="flex h-9 items-center"><Checkbox checked={v[f.name] === true} onCheckedChange={(c) => set(f.name, c === true)} /></div>
            ) : f.type === "select" ? (
              <Select value={String(v[f.name] ?? "")} onValueChange={(x) => set(f.name, x)}>
                <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  {(f.options ?? []).map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            ) : (
              <Input type={f.type === "number" ? "number" : "text"} step={f.type === "number" ? "any" : undefined}
                value={String(v[f.name] ?? "")} onChange={(e) => set(f.name, e.target.value)} required={f.required} />
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={submitting}>{submitting ? "Saving..." : "Save"}</Button>
      </div>
    </form>
  );
}

/* ================ Price History ================ */

function PriceHistoryTab({ productId }: { productId: string }) {
  const { companyId } = useActiveCompany();
  const fn = useServerFn(listPriceHistory);
  const { data = [] } = useQuery({
    queryKey: ["price-history", productId, companyId], enabled: !!companyId,
    queryFn: () => fn({ data: { companyId: companyId!, productId } }),
  });
  const rows = data as { id: string; tier: string; price: number; old_price: number | null; effective_from: string; currency_code: string | null }[];
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Price History</CardTitle></CardHeader>
      <CardContent>
        <Table>
          <TableHeader><TableRow>
            <TableHead>Date</TableHead><TableHead>Tier</TableHead>
            <TableHead className="text-right">Old</TableHead><TableHead className="text-right">New</TableHead>
            <TableHead>Currency</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="py-6 text-center text-muted-foreground">No history.</TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell>{new Date(r.effective_from).toLocaleString()}</TableCell>
                <TableCell><Badge variant="outline">{r.tier}</Badge></TableCell>
                <TableCell className="text-right font-mono">{r.old_price != null ? Number(r.old_price).toFixed(2) : "—"}</TableCell>
                <TableCell className="text-right font-mono">{Number(r.price).toFixed(2)}</TableCell>
                <TableCell>{r.currency_code ?? ""}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

/* ================ Bundle Items ================ */

function BundleTab({ bundleId }: { bundleId: string }) {
  const { companyId } = useActiveCompany();
  const listFn = useServerFn(listSub);
  const createFn = useServerFn(createSub);
  const delFn = useServerFn(deleteSub);
  const listProductsFn = useServerFn(listProducts);
  const [productId, setProductId] = useState("");
  const [qty, setQty] = useState("1");
  const [price, setPrice] = useState("");

  const key = ["bundle-items", bundleId, companyId];
  const { data: items = [] } = useQuery({
    queryKey: key, enabled: !!companyId,
    queryFn: () => listFn({ data: { companyId: companyId!, table: "product_bundle_items", bundleId } }),
  });
  const { data: prodList } = useQuery({
    queryKey: ["all-products-slim", companyId], enabled: !!companyId,
    queryFn: () => listProductsFn({ data: { companyId: companyId!, limit: 500 } }),
  });
  const products = (prodList?.rows ?? []).filter((p: { id: string; product_type: string }) => p.id !== bundleId && p.product_type !== "bundle");

  const qc = useQueryClient();
  const addM = useMutation({
    mutationFn: () => createFn({ data: {
      companyId: companyId!, table: "product_bundle_items",
      values: { bundle_product_id: bundleId, component_product_id: productId, quantity: Number(qty) || 1, unit_price: price === "" ? null : Number(price) },
    } }),
    onSuccess: () => { toast.success("Added"); setProductId(""); setQty("1"); setPrice(""); qc.invalidateQueries({ queryKey: key }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const delM = useMutation({
    mutationFn: (id: string) => delFn({ data: { companyId: companyId!, table: "product_bundle_items", id } }),
    onSuccess: () => { toast.success("Removed"); qc.invalidateQueries({ queryKey: key }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const rows = items as { id: string; component_product_id: string; quantity: number; unit_price: number | null }[];
  const nameFor = (id: string) => products.find((p: { id: string; name: string }) => p.id === id)?.name ?? id;

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Bundle Components</CardTitle></CardHeader>
      <CardContent>
        <div className="mb-3 flex flex-wrap gap-2">
          <Select value={productId} onValueChange={setProductId}>
            <SelectTrigger className="w-[260px]"><SelectValue placeholder="Select component..." /></SelectTrigger>
            <SelectContent>
              {products.map((p: { id: string; name: string }) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Input className="w-24" placeholder="Qty" value={qty} onChange={(e) => setQty(e.target.value)} type="number" step="any" />
          <Input className="w-32" placeholder="Unit price" value={price} onChange={(e) => setPrice(e.target.value)} type="number" step="any" />
          <Button onClick={() => addM.mutate()} disabled={!productId || addM.isPending}>Add</Button>
        </div>
        <Table>
          <TableHeader><TableRow>
            <TableHead>Component</TableHead><TableHead className="text-right">Qty</TableHead>
            <TableHead className="text-right">Unit Price</TableHead><TableHead className="w-[100px] text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="py-6 text-center text-muted-foreground">No components.</TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell>{nameFor(r.component_product_id)}</TableCell>
                <TableCell className="text-right font-mono">{r.quantity}</TableCell>
                <TableCell className="text-right font-mono">{r.unit_price != null ? Number(r.unit_price).toFixed(2) : "—"}</TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="ghost" onClick={() => { if (confirm("Remove?")) delM.mutate(r.id); }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

/* ================ Related Products ================ */

function RelatedTab({ productId }: { productId: string }) {
  const { companyId } = useActiveCompany();
  const listFn = useServerFn(listSub);
  const createFn = useServerFn(createSub);
  const delFn = useServerFn(deleteSub);
  const listProductsFn = useServerFn(listProducts);
  const [relatedId, setRelatedId] = useState("");
  const [kind, setKind] = useState("related");

  const key = ["relations", productId, companyId];
  const { data: rels = [] } = useQuery({
    queryKey: key, enabled: !!companyId,
    queryFn: () => listFn({ data: { companyId: companyId!, table: "product_relationships", productId } }),
  });
  const { data: prodList } = useQuery({
    queryKey: ["all-products-slim", companyId], enabled: !!companyId,
    queryFn: () => listProductsFn({ data: { companyId: companyId!, limit: 500 } }),
  });
  const products = (prodList?.rows ?? []).filter((p: { id: string }) => p.id !== productId);
  const qc = useQueryClient();

  const addM = useMutation({
    mutationFn: () => createFn({ data: {
      companyId: companyId!, table: "product_relationships",
      values: { product_id: productId, related_product_id: relatedId, kind },
    } }),
    onSuccess: () => { toast.success("Added"); setRelatedId(""); qc.invalidateQueries({ queryKey: key }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const delM = useMutation({
    mutationFn: (id: string) => delFn({ data: { companyId: companyId!, table: "product_relationships", id } }),
    onSuccess: () => { toast.success("Removed"); qc.invalidateQueries({ queryKey: key }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const rows = rels as { id: string; related_product_id: string; kind: string }[];
  const nameFor = (id: string) => products.find((p: { id: string; name: string }) => p.id === id)?.name ?? id;

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Related / Cross-sell / Up-sell / Alternatives</CardTitle></CardHeader>
      <CardContent>
        <div className="mb-3 flex flex-wrap gap-2">
          <Select value={relatedId} onValueChange={setRelatedId}>
            <SelectTrigger className="w-[260px]"><SelectValue placeholder="Select product..." /></SelectTrigger>
            <SelectContent>
              {products.map((p: { id: string; name: string }) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={kind} onValueChange={setKind}>
            <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              {RELATION_KINDS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button onClick={() => addM.mutate()} disabled={!relatedId || addM.isPending}>Add</Button>
        </div>
        <Table>
          <TableHeader><TableRow>
            <TableHead>Product</TableHead><TableHead>Kind</TableHead><TableHead className="w-[100px] text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow><TableCell colSpan={3} className="py-6 text-center text-muted-foreground">No relations.</TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <Link to="/products/$id" params={{ id: r.related_product_id }} className="hover:underline">{nameFor(r.related_product_id)}</Link>
                </TableCell>
                <TableCell><Badge variant="outline">{r.kind}</Badge></TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="ghost" onClick={() => { if (confirm("Remove?")) delM.mutate(r.id); }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
