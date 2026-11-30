import { pageHead } from "@/lib/branding/page-head";
import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useActiveCompany } from "@/lib/active-company";
import { getInventorySettings, upsertInventorySettings } from "@/lib/inventory/stock.functions";

export const Route = createFileRoute("/_authenticated/inventory/settings")({
  head: () => pageHead("Inventory \u00b7 Settings | eKhata", "Inventory \u00b7 Settings in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { companyId } = useActiveCompany();
  const getFn = useServerFn(getInventorySettings);
  const upFn = useServerFn(upsertInventorySettings);
  const [v, setV] = useState({ valuation_method: "wac" as "wac" | "fifo", allow_negative_stock: false, auto_generate_alerts: true, low_stock_notify_days: 7, expiry_notify_days: 30 });

  const { data } = useQuery({
    queryKey: ["inv-settings", companyId], enabled: !!companyId,
    queryFn: () => getFn({ data: { companyId: companyId! } }),
  });
  useEffect(() => { if (data) setV({
    valuation_method: (data as { valuation_method: "wac" | "fifo" }).valuation_method,
    allow_negative_stock: (data as { allow_negative_stock: boolean }).allow_negative_stock,
    auto_generate_alerts: (data as { auto_generate_alerts: boolean }).auto_generate_alerts,
    low_stock_notify_days: (data as { low_stock_notify_days: number }).low_stock_notify_days,
    expiry_notify_days: (data as { expiry_notify_days: number }).expiry_notify_days,
  }); }, [data]);

  const save = useMutation({
    mutationFn: () => upFn({ data: { companyId: companyId!, ...v } }),
    onSuccess: () => toast.success("Saved"),
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Inventory Settings</h1>
        <p className="text-sm text-muted-foreground">Company-wide costing and stock rules.</p>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Valuation & Behavior</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div><Label>Valuation Method</Label>
            <Select value={v.valuation_method} onValueChange={(x) => setV({ ...v, valuation_method: x as "wac" | "fifo" })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="wac">Weighted Average Cost</SelectItem>
                <SelectItem value="fifo">FIFO (First In, First Out)</SelectItem>
              </SelectContent>
            </Select>
            <p className="mt-1 text-xs text-muted-foreground">Applied on next posted movement. Existing balances unchanged.</p>
          </div>
          <div>
            <Label>Low-Stock Notify Days</Label>
            <Input type="number" value={v.low_stock_notify_days} onChange={(e) => setV({ ...v, low_stock_notify_days: Number(e.target.value) })} />
          </div>
          <div>
            <Label>Expiry Notify Days</Label>
            <Input type="number" value={v.expiry_notify_days} onChange={(e) => setV({ ...v, expiry_notify_days: Number(e.target.value) })} />
          </div>
          <label className="mt-6 flex items-center gap-2 text-sm">
            <Checkbox checked={v.allow_negative_stock} onCheckedChange={(x) => setV({ ...v, allow_negative_stock: x === true })} /> Allow negative stock
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={v.auto_generate_alerts} onCheckedChange={(x) => setV({ ...v, auto_generate_alerts: x === true })} /> Auto-generate alerts on movements
          </label>
        </CardContent>
      </Card>
      <div className="flex justify-end"><Button onClick={() => save.mutate()} disabled={save.isPending}>{save.isPending ? "Saving..." : "Save Settings"}</Button></div>
    </div>
  );
}
