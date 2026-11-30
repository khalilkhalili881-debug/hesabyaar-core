import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { resolveProductPrice, type ResolvedPrice } from "@/lib/pricing/pricing.functions";
import { useActiveCompany } from "@/lib/active-company";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/pricing/evaluator")({
  head: () => pageHead("Pricing \u00b7 Evaluator | eKhata", "Pricing \u00b7 Evaluator in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { companyId, branchId } = useActiveCompany();
  const [productId, setProductId] = useState<string>("");
  const [partnerId, setPartnerId] = useState<string>("");
  const [qty, setQty] = useState(1);
  const [coupon, setCoupon] = useState("");
  const [result, setResult] = useState<ResolvedPrice | null>(null);
  const resolve = useServerFn(resolveProductPrice);

  const { data: products = [] } = useQuery({
    queryKey: ["evaluator-products", companyId], enabled: !!companyId,
    queryFn: async () => {
      const { data } = await supabase.from("products").select("id, name, sku")
        .eq("company_id", companyId!).is("deleted_at", null).order("name").limit(500);
      return data ?? [];
    },
  });
  const { data: partners = [] } = useQuery({
    queryKey: ["evaluator-partners", companyId], enabled: !!companyId,
    queryFn: async () => {
      const { data } = await supabase.from("business_partners")
        .select("id, display_name").eq("company_id", companyId!).is("deleted_at", null).order("display_name").limit(500);
      return data ?? [];
    },
  });

  const mut = useMutation({
    mutationFn: async () => {
      return resolve({ data: {
        companyId: companyId!, productId, partnerId: partnerId || null,
        branchId: branchId || null, quantity: qty, couponCode: coupon || undefined,
      } });
    },
    onSuccess: (r) => setResult(r),
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Price Evaluator</h1>
        <p className="text-sm text-muted-foreground">Preview the resolved price, discounts and taxes for any product.</p>
      </div>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Inputs</CardTitle></CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          <div>
            <Label>Product</Label>
            <Select value={productId} onValueChange={setProductId}>
              <SelectTrigger><SelectValue placeholder="Pick a product" /></SelectTrigger>
              <SelectContent>
                {products.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.sku ? `[${p.sku}] ` : ""}{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Customer (optional)</Label>
            <Select value={partnerId} onValueChange={setPartnerId}>
              <SelectTrigger><SelectValue placeholder="Anonymous" /></SelectTrigger>
              <SelectContent>
                {partners.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.display_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Quantity</Label>
            <Input type="number" value={qty} min={1} onChange={(e) => setQty(Number(e.target.value) || 1)} />
          </div>
          <div>
            <Label>Coupon code (optional)</Label>
            <Input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="SUMMER25" />
          </div>
          <div className="md:col-span-2 flex justify-end">
            <Button disabled={!productId || mut.isPending} onClick={() => mut.mutate()}>
              {mut.isPending ? "Calculating..." : "Calculate price"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Result</CardTitle></CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <Stat label="Unit price" value={result.unitPrice.toFixed(2)} />
              <Stat label="Subtotal" value={result.subtotal.toFixed(2)} />
              <Stat label="Discount" value={`- ${result.discountAmount.toFixed(2)}`} />
              <Stat label="Tax" value={result.taxAmount.toFixed(2)} />
              <Stat label="Total" value={result.total.toFixed(2)} highlight />
            </div>
            {result.discountBreakdown.length > 0 && (
              <div>
                <div className="font-medium mb-1">Discount breakdown</div>
                <ul className="text-xs text-muted-foreground list-disc pl-5">
                  {result.discountBreakdown.map((d, i) => (
                    <li key={i}>{d.label} — {d.amount.toFixed(2)} <span className="opacity-60">({d.source})</span></li>
                  ))}
                </ul>
              </div>
            )}
            {result.taxBreakdown.length > 0 && (
              <div>
                <div className="font-medium mb-1">Tax breakdown</div>
                <ul className="text-xs text-muted-foreground list-disc pl-5">
                  {result.taxBreakdown.map((t) => (
                    <li key={t.rateId}>{t.label} @ {t.rate}% — {t.amount.toFixed(2)}</li>
                  ))}
                </ul>
              </div>
            )}
            {result.appliedRules.length > 0 && (
              <div className="text-xs text-muted-foreground">
                Applied: {result.appliedRules.join(", ")}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-md border p-3 ${highlight ? "bg-primary text-primary-foreground" : ""}`}>
      <div className="text-xs opacity-70">{label}</div>
      <div className="text-lg font-semibold font-mono">{value}</div>
    </div>
  );
}
