import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  listPriceListItems, upsertPriceListItem, deletePriceListItem,
} from "@/lib/pricing/pricing.functions";
import { useActiveCompany, canWriteAccounting } from "@/lib/active-company";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Plus, Trash2, Pencil } from "lucide-react";

export const Route = createFileRoute("/_authenticated/pricing/price-lists/$id")({
  head: () => pageHead("Pricing \u00b7 Price Lists \u00b7 Details | eKhata", "Pricing \u00b7 Price Lists \u00b7 Details in eKhata: manage your business finances and daily operations."),
 component: Page });

type Item = Awaited<ReturnType<typeof listPriceListItems>>[number];

function Page() {
  const { id } = Route.useParams();
  const { companyId, role } = useActiveCompany();
  const canEdit = canWriteAccounting(role);
  const qc = useQueryClient();
  const listFn = useServerFn(listPriceListItems);
  const delFn = useServerFn(deletePriceListItem);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);

  const { data: priceList } = useQuery({
    queryKey: ["price-list", id],
    enabled: !!companyId,
    queryFn: async () => {
      const { data } = await supabase.from("price_lists").select("*").eq("id", id).single();
      return data;
    },
  });
  const { data: items = [] } = useQuery({
    queryKey: ["price-list-items", companyId, id],
    enabled: !!companyId,
    queryFn: () => listFn({ data: { companyId: companyId!, priceListId: id } }),
  });

  async function remove(itemId: string) {
    if (!confirm("Delete this item?")) return;
    try {
      await delFn({ data: { companyId: companyId!, id: itemId } });
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: ["price-list-items", companyId, id] });
    } catch (e) { toast.error((e as Error).message); }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link to="/master-data/price-lists">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-semibold">{priceList?.name ?? "Price List"}</h1>
          <p className="text-sm text-muted-foreground">
            {priceList?.code} · {priceList?.currency_code} · {items.length} items
          </p>
        </div>
        {canEdit && (
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
            <DialogTrigger asChild><Button onClick={() => setEditing(null)}><Plus className="h-4 w-4" /> Add item</Button></DialogTrigger>
            <ItemDialog
              key={editing?.id ?? "new"} item={editing} companyId={companyId!} priceListId={id}
              onClose={() => setOpen(false)}
            />
          </Dialog>
        )}
      </div>

      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Product</TableHead>
            <TableHead>Min qty</TableHead>
            <TableHead>Max qty</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Discount %</TableHead>
            <TableHead>Effective</TableHead>
            <TableHead>Active</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow><TableCell colSpan={8} className="text-center py-8 text-sm text-muted-foreground">
                No items yet
              </TableCell></TableRow>
            ) : items.map((it) => (
              <TableRow key={it.id}>
                <TableCell>
                  <div className="text-sm">{it.products?.name ?? "—"}</div>
                  <div className="text-xs text-muted-foreground font-mono">{it.products?.sku}</div>
                </TableCell>
                <TableCell className="text-right font-mono">{it.min_qty}</TableCell>
                <TableCell className="text-right font-mono">{it.max_qty ?? "—"}</TableCell>
                <TableCell className="text-right font-mono">{Number(it.price).toFixed(2)}</TableCell>
                <TableCell className="text-right font-mono">{Number(it.discount_percent).toFixed(2)}%</TableCell>
                <TableCell className="text-xs">{it.effective_from ?? "—"} → {it.effective_to ?? "—"}</TableCell>
                <TableCell>{it.is_active ? "Yes" : "No"}</TableCell>
                <TableCell className="text-right">
                  {canEdit && <>
                    <Button variant="ghost" size="icon" onClick={() => { setEditing(it); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => remove(it.id)}><Trash2 className="h-4 w-4" /></Button>
                  </>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function ItemDialog({
  item, companyId, priceListId, onClose,
}: { item: Item | null; companyId: string; priceListId: string; onClose: () => void }) {
  const qc = useQueryClient();
  const upsertFn = useServerFn(upsertPriceListItem);
  const [productId, setProductId] = useState<string>(item?.product_id ?? "");
  const [minQty, setMinQty] = useState<number>(Number(item?.min_qty ?? 1));
  const [maxQty, setMaxQty] = useState<string>(item?.max_qty != null ? String(item.max_qty) : "");
  const [price, setPrice] = useState<number>(Number(item?.price ?? 0));
  const [discount, setDiscount] = useState<number>(Number(item?.discount_percent ?? 0));
  const [effectiveFrom, setEffectiveFrom] = useState<string>(item?.effective_from ?? "");
  const [effectiveTo, setEffectiveTo] = useState<string>(item?.effective_to ?? "");
  const [active, setActive] = useState<boolean>(item?.is_active ?? true);
  const [saving, setSaving] = useState(false);

  const { data: products = [] } = useQuery({
    queryKey: ["pli-products", companyId], enabled: !!companyId,
    queryFn: async () => {
      const { data } = await supabase.from("products")
        .select("id, name, sku, retail_price").eq("company_id", companyId).is("deleted_at", null).order("name").limit(500);
      return data ?? [];
    },
  });

  async function save() {
    if (!productId) { toast.error("Pick a product"); return; }
    setSaving(true);
    try {
      await upsertFn({ data: {
        companyId, priceListId, id: item?.id,
        product_id: productId, min_qty: minQty,
        max_qty: maxQty ? Number(maxQty) : null,
        price, discount_percent: discount,
        effective_from: effectiveFrom || null,
        effective_to: effectiveTo || null,
        is_active: active,
      } });
      toast.success("Saved");
      qc.invalidateQueries({ queryKey: ["price-list-items", companyId, priceListId] });
      onClose();
    } catch (e) { toast.error((e as Error).message); }
    finally { setSaving(false); }
  }

  return (
    <DialogContent className="max-w-lg">
      <DialogHeader><DialogTitle>{item ? "Edit item" : "Add item"}</DialogTitle></DialogHeader>
      <div className="space-y-3">
        <div>
          <Label>Product</Label>
          <Select value={productId} onValueChange={(v) => {
            setProductId(v);
            const p = products.find((x) => x.id === v);
            if (p && !item) setPrice(Number(p.retail_price ?? 0));
          }}>
            <SelectTrigger><SelectValue placeholder="Pick a product" /></SelectTrigger>
            <SelectContent>
              {products.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.sku ? `[${p.sku}] ` : ""}{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Min qty</Label><Input type="number" value={minQty} onChange={(e) => setMinQty(Number(e.target.value) || 0)} /></div>
          <div><Label>Max qty</Label><Input type="number" value={maxQty} onChange={(e) => setMaxQty(e.target.value)} /></div>
          <div><Label>Price</Label><Input type="number" value={price} step="0.01" onChange={(e) => setPrice(Number(e.target.value) || 0)} /></div>
          <div><Label>Discount %</Label><Input type="number" value={discount} step="0.01" onChange={(e) => setDiscount(Number(e.target.value) || 0)} /></div>
          <div><Label>Effective from</Label><Input type="date" value={effectiveFrom} onChange={(e) => setEffectiveFrom(e.target.value)} /></div>
          <div><Label>Effective to</Label><Input type="date" value={effectiveTo} onChange={(e) => setEffectiveTo(e.target.value)} /></div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={active} onCheckedChange={(v) => setActive(v === true)} /> Active
        </label>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={save} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
      </DialogFooter>
    </DialogContent>
  );
}
