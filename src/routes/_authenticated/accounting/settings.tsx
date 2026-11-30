import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useActiveCompany, canManageSettings } from "@/lib/active-company";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/accounting/settings")({
  head: () => pageHead("Accounting \u00b7 Settings | eKhata", "Accounting \u00b7 Settings in eKhata: manage your business finances and daily operations."),

  component: SettingsPage,
});

type Settings = {
  default_currency_code: string;
  fiscal_year_start_month: number;
  inventory_method: "fifo" | "weighted_average";
  default_tax_rate: number;
  default_discount: number;
  decimal_precision: number;
};

function SettingsPage() {
  const { companyId, role } = useActiveCompany();
  const canEdit = canManageSettings(role);
  const qc = useQueryClient();
  const [form, setForm] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);

  const { data } = useQuery({
    queryKey: ["accounting-settings", companyId],
    enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("accounting_settings").select("*").eq("company_id", companyId!).maybeSingle();
      if (error) throw error;
      return data as Settings | null;
    },
  });

  useEffect(() => { if (data) setForm(data); }, [data]);

  async function save() {
    if (!form || !companyId) return;
    setSaving(true);
    const { error } = await supabase.from("accounting_settings").update(form).eq("company_id", companyId);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Settings saved");
    qc.invalidateQueries({ queryKey: ["accounting-settings", companyId] });
  }

  if (!form) return <div className="text-sm text-muted-foreground">Loading settings...</div>;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Accounting Settings</h1>
        <p className="text-sm text-muted-foreground">Defaults applied to all accounting transactions</p>
      </div>
      <Card>
        <CardHeader><CardTitle>General</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Default currency</Label>
              <Input value={form.default_currency_code} onChange={(e) => setForm({ ...form, default_currency_code: e.target.value.toUpperCase() })} disabled={!canEdit} />
            </div>
            <div>
              <Label>Fiscal year start month</Label>
              <Select value={String(form.fiscal_year_start_month)} onValueChange={(v) => setForm({ ...form, fiscal_year_start_month: Number(v) })} disabled={!canEdit}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <SelectItem key={m} value={String(m)}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Inventory method</Label>
              <Select value={form.inventory_method} onValueChange={(v) => setForm({ ...form, inventory_method: v as Settings["inventory_method"] })} disabled={!canEdit}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="fifo">FIFO</SelectItem>
                  <SelectItem value="weighted_average">Weighted Average</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Decimal precision</Label>
              <Input type="number" min={0} max={6} value={form.decimal_precision} onChange={(e) => setForm({ ...form, decimal_precision: Number(e.target.value) })} disabled={!canEdit} />
            </div>
            <div>
              <Label>Default tax rate (%)</Label>
              <Input type="number" step="0.01" value={form.default_tax_rate} onChange={(e) => setForm({ ...form, default_tax_rate: Number(e.target.value) })} disabled={!canEdit} />
            </div>
            <div>
              <Label>Default discount (%)</Label>
              <Input type="number" step="0.01" value={form.default_discount} onChange={(e) => setForm({ ...form, default_discount: Number(e.target.value) })} disabled={!canEdit} />
            </div>
          </div>
          {canEdit && (
            <div className="flex justify-end pt-2">
              <Button onClick={save} disabled={saving}>{saving ? "Saving..." : "Save settings"}</Button>
            </div>
          )}
          {!canEdit && (
            <p className="text-xs text-muted-foreground">Only owners and admins can change accounting settings.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
