import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useActiveCompany } from "@/lib/active-company";
import {
  PARTNER_TYPES, PARTNER_STATUSES,
  usePartnerCategoryOptions, usePartnerGroupOptions, useCountryOptions,
} from "@/lib/partners/hooks";

export type PartnerValues = Record<string, unknown>;

export function PartnerForm({
  initial, submitting, onSubmit, submitLabel = "Save",
}: {
  initial?: PartnerValues;
  submitting?: boolean;
  onSubmit: (v: PartnerValues) => void;
  submitLabel?: string;
}) {
  const { companyId, company } = useActiveCompany();
  const cats = usePartnerCategoryOptions(companyId);
  const groups = usePartnerGroupOptions(companyId);
  const countries = useCountryOptions();

  const [v, setV] = useState<PartnerValues>({});
  useEffect(() => {
    setV({
      partner_type: "customer", status: "active",
      display_name: "", company_name: "", first_name: "", last_name: "",
      phone: "", mobile: "", whatsapp: "", email: "", website: "",
      national_id: "", tax_number: "", business_license: "",
      country_id: "", state_id: "", city_id: "",
      address_line1: "", address_line2: "", postal_code: "",
      default_currency_code: company?.base_currency_code ?? "USD",
      default_language: "", category_id: "", group_id: "",
      credit_limit: 0, credit_days: 0, discount_percent: 0,
      supplier_rating: "", is_preferred_supplier: false, lead_time_days: "", minimum_order_qty: "",
      loyalty_enabled: false, loyalty_tier: "",
      is_active: true, is_vip: false, is_blocked: false,
      tags: [], notes: "", image_url: "",
      ...(initial ?? {}),
    });
  }, [initial, company?.base_currency_code]);

  function set(k: string, val: unknown) { setV((s) => ({ ...s, [k]: val })); }
  function handleSubmit(e: React.FormEvent) { e.preventDefault(); onSubmit(v); }

  const tagsStr = Array.isArray(v.tags) ? (v.tags as string[]).join(", ") : String(v.tags ?? "");
  const type = String(v.partner_type ?? "customer");
  const isCust = type === "customer" || type === "customer_supplier";
  const isSupp = type === "supplier" || type === "customer_supplier";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section>
        <div className="mb-2 text-sm font-medium">Identity</div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <Field label="Partner Type" required>
            <Select value={type} onValueChange={(x) => set("partner_type", x)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {PARTNER_TYPES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Status">
            <Select value={String(v.status ?? "active")} onValueChange={(x) => set("status", x)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {PARTNER_STATUSES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Display Name" required>
            <Input value={String(v.display_name ?? "")} onChange={(e) => set("display_name", e.target.value)} required />
          </Field>
          <Field label="Company Name"><Input value={String(v.company_name ?? "")} onChange={(e) => set("company_name", e.target.value)} /></Field>
          <Field label="First Name"><Input value={String(v.first_name ?? "")} onChange={(e) => set("first_name", e.target.value)} /></Field>
          <Field label="Last Name"><Input value={String(v.last_name ?? "")} onChange={(e) => set("last_name", e.target.value)} /></Field>
          <Field label="Category">
            <Select value={String(v.category_id ?? "")} onValueChange={(x) => set("category_id", x || null)}>
              <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
              <SelectContent>
                {(cats.data ?? []).map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Group">
            <Select value={String(v.group_id ?? "")} onValueChange={(x) => set("group_id", x || null)}>
              <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
              <SelectContent>
                {(groups.data ?? []).map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Image URL"><Input value={String(v.image_url ?? "")} onChange={(e) => set("image_url", e.target.value)} placeholder="https://..." /></Field>
        </div>
      </section>

      <section>
        <div className="mb-2 text-sm font-medium">Contact</div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <Field label="Phone"><Input value={String(v.phone ?? "")} onChange={(e) => set("phone", e.target.value)} /></Field>
          <Field label="Mobile"><Input value={String(v.mobile ?? "")} onChange={(e) => set("mobile", e.target.value)} /></Field>
          <Field label="WhatsApp"><Input value={String(v.whatsapp ?? "")} onChange={(e) => set("whatsapp", e.target.value)} /></Field>
          <Field label="Email"><Input type="email" value={String(v.email ?? "")} onChange={(e) => set("email", e.target.value)} /></Field>
          <Field label="Website"><Input value={String(v.website ?? "")} onChange={(e) => set("website", e.target.value)} placeholder="https://..." /></Field>
        </div>
      </section>

      <section>
        <div className="mb-2 text-sm font-medium">Legal & Tax</div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <Field label="National ID"><Input value={String(v.national_id ?? "")} onChange={(e) => set("national_id", e.target.value)} /></Field>
          <Field label="Tax Number"><Input value={String(v.tax_number ?? "")} onChange={(e) => set("tax_number", e.target.value)} /></Field>
          <Field label="Business License"><Input value={String(v.business_license ?? "")} onChange={(e) => set("business_license", e.target.value)} /></Field>
        </div>
      </section>

      <section>
        <div className="mb-2 text-sm font-medium">Primary Address</div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <Field label="Country">
            <Select value={String(v.country_id ?? "")} onValueChange={(x) => set("country_id", x || null)}>
              <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
              <SelectContent>
                {(countries.data ?? []).map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Postal Code"><Input value={String(v.postal_code ?? "")} onChange={(e) => set("postal_code", e.target.value)} /></Field>
          <Field label="Default Currency"><Input value={String(v.default_currency_code ?? "")} onChange={(e) => set("default_currency_code", e.target.value)} /></Field>
          <Field label="Address Line 1"><Input value={String(v.address_line1 ?? "")} onChange={(e) => set("address_line1", e.target.value)} /></Field>
          <Field label="Address Line 2"><Input value={String(v.address_line2 ?? "")} onChange={(e) => set("address_line2", e.target.value)} /></Field>
          <Field label="Default Language"><Input value={String(v.default_language ?? "")} onChange={(e) => set("default_language", e.target.value)} placeholder="en, ar, fa..." /></Field>
        </div>
      </section>

      {isCust && (
        <section>
          <div className="mb-2 text-sm font-medium">Customer</div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Field label="Credit Limit"><Input type="number" step="any" value={String(v.credit_limit ?? "")} onChange={(e) => set("credit_limit", e.target.value)} /></Field>
            <Field label="Credit Days"><Input type="number" value={String(v.credit_days ?? "")} onChange={(e) => set("credit_days", e.target.value)} /></Field>
            <Field label="Discount %"><Input type="number" step="any" value={String(v.discount_percent ?? "")} onChange={(e) => set("discount_percent", e.target.value)} /></Field>
            <Field label="Loyalty Tier">
              <Select value={String(v.loyalty_tier ?? "")} onValueChange={(x) => set("loyalty_tier", x || null)}>
                <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                <SelectContent>
                  {["bronze","silver","gold","platinum","vip"].map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
          </div>
        </section>
      )}

      {isSupp && (
        <section>
          <div className="mb-2 text-sm font-medium">Supplier</div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Field label="Rating (1-5)"><Input type="number" min={1} max={5} value={String(v.supplier_rating ?? "")} onChange={(e) => set("supplier_rating", e.target.value)} /></Field>
            <Field label="Lead Time (days)"><Input type="number" value={String(v.lead_time_days ?? "")} onChange={(e) => set("lead_time_days", e.target.value)} /></Field>
            <Field label="Min Order Qty"><Input type="number" step="any" value={String(v.minimum_order_qty ?? "")} onChange={(e) => set("minimum_order_qty", e.target.value)} /></Field>
            <label className="mt-6 flex items-center gap-2 text-sm">
              <Checkbox checked={v.is_preferred_supplier === true} onCheckedChange={(c) => set("is_preferred_supplier", c === true)} />
              Preferred supplier
            </label>
          </div>
        </section>
      )}

      <section>
        <div className="mb-2 text-sm font-medium">Meta</div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Field label="Tags (comma-separated)">
            <Input value={tagsStr} onChange={(e) => set("tags", e.target.value.split(",").map((x) => x.trim()).filter(Boolean))} placeholder="new, wholesale, priority" />
          </Field>
        </div>
        <div className="mt-3">
          <Field label="Notes"><Textarea value={String(v.notes ?? "")} onChange={(e) => set("notes", e.target.value)} rows={3} /></Field>
        </div>
      </section>

      <section className="flex flex-wrap gap-4">
        {(["is_active","is_vip","is_blocked","loyalty_enabled"] as const).map((f) => (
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
