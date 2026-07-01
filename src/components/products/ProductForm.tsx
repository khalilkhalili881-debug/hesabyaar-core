import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useActiveCompany } from "@/lib/active-company";
import {
  useCategoryOptions, useBrandOptions, useManufacturerOptions, useUnitOptions, useTaxRateOptions,
  PRODUCT_TYPES, PRODUCT_STATUSES,
} from "@/lib/products/hooks";

export type ProductValues = Record<string, unknown>;

export function ProductForm({
  initial, submitting, onSubmit, submitLabel = "Save",
}: {
  initial?: ProductValues;
  submitting?: boolean;
  onSubmit: (v: ProductValues) => void;
  submitLabel?: string;
}) {
  const { companyId, company } = useActiveCompany();
  const cats = useCategoryOptions(companyId);
  const brands = useBrandOptions(companyId);
  const mans = useManufacturerOptions(companyId);
  const units = useUnitOptions(companyId);
  const taxes = useTaxRateOptions(companyId);

  const [v, setV] = useState<ProductValues>({});
  useEffect(() => {
    setV({
      name: "", short_name: "", description: "", sku: "", barcode: "",
      product_type: "physical", status: "draft",
      is_active: true, is_featured: false, is_sellable: true, is_purchasable: true, track_inventory: true,
      cost_price: 0, retail_price: 0, wholesale_price: "", dealer_price: "", vip_price: "", online_price: "",
      currency_code: company?.base_currency_code ?? "USD",
      category_id: "", subcategory_id: "", brand_id: "", manufacturer_id: "", unit_id: "",
      tax_rate_id: "", tags: [],
      ...(initial ?? {}),
    });
  }, [initial, company?.base_currency_code]);

  function set(k: string, val: unknown) { setV((s) => ({ ...s, [k]: val })); }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(v);
  }

  const tagsStr = Array.isArray(v.tags) ? (v.tags as string[]).join(", ") : String(v.tags ?? "");

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Field label="Product Name" required>
          <Input value={String(v.name ?? "")} onChange={(e) => set("name", e.target.value)} required />
        </Field>
        <Field label="Short Name">
          <Input value={String(v.short_name ?? "")} onChange={(e) => set("short_name", e.target.value)} />
        </Field>
        <Field label="SKU">
          <Input value={String(v.sku ?? "")} onChange={(e) => set("sku", e.target.value)} placeholder="Unique per company" />
        </Field>
        <Field label="Barcode">
          <Input value={String(v.barcode ?? "")} onChange={(e) => set("barcode", e.target.value)} />
        </Field>
        <Field label="Product Type" required>
          <Select value={String(v.product_type ?? "physical")} onValueChange={(x) => set("product_type", x)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {PRODUCT_TYPES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Status">
          <Select value={String(v.status ?? "draft")} onValueChange={(x) => set("status", x)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {PRODUCT_STATUSES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Category" required>
          <Select value={String(v.category_id ?? "")} onValueChange={(x) => set("category_id", x)}>
            <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
            <SelectContent>
              {(cats.data ?? []).map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Brand">
          <Select value={String(v.brand_id ?? "")} onValueChange={(x) => set("brand_id", x || null)}>
            <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
            <SelectContent>
              {(brands.data ?? []).map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Manufacturer">
          <Select value={String(v.manufacturer_id ?? "")} onValueChange={(x) => set("manufacturer_id", x || null)}>
            <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
            <SelectContent>
              {(mans.data ?? []).map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Unit of Measure" required>
          <Select value={String(v.unit_id ?? "")} onValueChange={(x) => set("unit_id", x)}>
            <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
            <SelectContent>
              {(units.data ?? []).map((o) => (
                <SelectItem key={o.id} value={o.id}>{o.name}{o.code ? ` (${o.code})` : ""}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Tax Rate">
          <Select value={String(v.tax_rate_id ?? "")} onValueChange={(x) => set("tax_rate_id", x || null)}>
            <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
            <SelectContent>
              {(taxes.data ?? []).map((o) => <SelectItem key={o.id} value={o.id}>{o.name} ({o.rate}%)</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Currency">
          <Input value={String(v.currency_code ?? "")} onChange={(e) => set("currency_code", e.target.value)} />
        </Field>
      </section>

      <section>
        <div className="mb-2 text-sm font-medium">Pricing</div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {(["cost_price","retail_price","wholesale_price","dealer_price","vip_price","online_price"] as const).map((f) => (
            <Field key={f} label={f.replace("_"," ").replace(/\b\w/g, (c) => c.toUpperCase())}>
              <Input type="number" step="any" value={String(v[f] ?? "")} onChange={(e) => set(f, e.target.value)} />
            </Field>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-2 text-sm font-medium">Inventory & Physical</div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Field label="Min Stock"><Input type="number" step="any" value={String(v.min_stock ?? "")} onChange={(e) => set("min_stock", e.target.value)} /></Field>
          <Field label="Max Stock"><Input type="number" step="any" value={String(v.max_stock ?? "")} onChange={(e) => set("max_stock", e.target.value)} /></Field>
          <Field label="Reorder Level"><Input type="number" step="any" value={String(v.reorder_level ?? "")} onChange={(e) => set("reorder_level", e.target.value)} /></Field>
          <Field label="Weight"><Input type="number" step="any" value={String(v.weight ?? "")} onChange={(e) => set("weight", e.target.value)} /></Field>
          <Field label="Length"><Input type="number" step="any" value={String(v.length ?? "")} onChange={(e) => set("length", e.target.value)} /></Field>
          <Field label="Width"><Input type="number" step="any" value={String(v.width ?? "")} onChange={(e) => set("width", e.target.value)} /></Field>
          <Field label="Height"><Input type="number" step="any" value={String(v.height ?? "")} onChange={(e) => set("height", e.target.value)} /></Field>
          <Field label="HS Code"><Input value={String(v.hs_code ?? "")} onChange={(e) => set("hs_code", e.target.value)} /></Field>
        </div>
      </section>

      <section>
        <div className="mb-2 text-sm font-medium">Media & Meta</div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Field label="Primary Image URL"><Input value={String(v.primary_image_url ?? "")} onChange={(e) => set("primary_image_url", e.target.value)} placeholder="https://..." /></Field>
          <Field label="Tags (comma-separated)">
            <Input value={tagsStr} onChange={(e) => set("tags", e.target.value.split(",").map((x) => x.trim()).filter(Boolean))} placeholder="new, featured, sale" />
          </Field>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3">
          <Field label="Description">
            <Textarea value={String(v.description ?? "")} onChange={(e) => set("description", e.target.value)} rows={3} />
          </Field>
          <Field label="Notes">
            <Textarea value={String(v.notes ?? "")} onChange={(e) => set("notes", e.target.value)} rows={2} />
          </Field>
        </div>
      </section>

      <section className="flex flex-wrap gap-4">
        {(["is_active","is_featured","is_sellable","is_purchasable","track_inventory"] as const).map((f) => (
          <label key={f} className="flex items-center gap-2 text-sm">
            <Checkbox checked={v[f] === true} onCheckedChange={(x) => set(f, x === true)} />
            {f.replace("is_","").replace("_"," ")}
          </label>
        ))}
      </section>

      <div className="flex justify-end gap-2 border-t pt-4">
        <Button type="submit" disabled={submitting}>{submitting ? "Saving..." : submitLabel}</Button>
      </div>
    </form>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label>{label}{required && <span className="text-destructive"> *</span>}</Label>
      {children}
    </div>
  );
}
