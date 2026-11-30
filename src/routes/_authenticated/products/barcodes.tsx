import { pageHead } from "@/lib/branding/page-head";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useActiveCompany } from "@/lib/active-company";
import { lookupByBarcode, listSub, createSub, deleteSub } from "@/lib/products/products.functions";
import { BARCODE_KINDS } from "@/lib/products/hooks";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/products/barcodes")({
  head: () => pageHead("Products \u00b7 Barcodes | eKhata", "Products \u00b7 Barcodes in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { companyId } = useActiveCompany();
  const lookupFn = useServerFn(lookupByBarcode);
  const [code, setCode] = useState("");
  const [result, setResult] = useState<null | { product?: unknown; barcode?: unknown; variant?: unknown }>(null);

  const lookupM = useMutation({
    mutationFn: () => lookupFn({ data: { companyId: companyId!, code: code.trim() } }),
    onSuccess: (r) => setResult(r),
    onError: (e: Error) => toast.error(e.message),
  });

  const found = result && (result.product || result.barcode || result.variant);
  const productFound = (result?.product ?? (result?.barcode as { products?: unknown } | undefined)?.products ?? (result?.variant as { products?: unknown } | undefined)?.products) as
    { id: string; name: string; sku: string | null; barcode: string | null } | undefined;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Barcode Manager</h1>
        <p className="text-sm text-muted-foreground">Look up any barcode, QR, internal or supplier code.</p>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Lookup</CardTitle></CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={code} onChange={(e) => setCode(e.target.value)} className="pl-8"
                placeholder="Scan or type a code and press Enter"
                onKeyDown={(e) => { if (e.key === "Enter" && code.trim()) lookupM.mutate(); }} />
            </div>
            <Button onClick={() => lookupM.mutate()} disabled={!code.trim() || lookupM.isPending}>Lookup</Button>
          </div>
          {result && !found && <p className="mt-3 text-sm text-muted-foreground">No match found.</p>}
          {productFound && (
            <div className="mt-3 rounded-md border p-3">
              <div className="text-xs text-muted-foreground">Matched product</div>
              <Link to="/products/$id" params={{ id: productFound.id }} className="font-medium hover:underline">
                {productFound.name}
              </Link>
              <div className="mt-1 flex gap-2 text-xs text-muted-foreground">
                {productFound.sku && <Badge variant="outline">SKU: {productFound.sku}</Badge>}
                {productFound.barcode && <Badge variant="outline">Barcode: {productFound.barcode}</Badge>}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {productFound && <BarcodesTable productId={productFound.id} />}
    </div>
  );
}

function BarcodesTable({ productId }: { productId: string }) {
  const { companyId } = useActiveCompany();
  const listFn = useServerFn(listSub);
  const createFn = useServerFn(createSub);
  const delFn = useServerFn(deleteSub);
  const [newCode, setNewCode] = useState("");
  const [kind, setKind] = useState("barcode");

  const { data: rows = [], refetch } = useQuery({
    queryKey: ["barcodes", productId], enabled: !!companyId,
    queryFn: () => listFn({ data: { companyId: companyId!, table: "product_barcodes", productId } }),
  });

  const addM = useMutation({
    mutationFn: () => createFn({ data: {
      companyId: companyId!, table: "product_barcodes",
      values: { product_id: productId, code: newCode.trim(), kind },
    } }),
    onSuccess: () => { toast.success("Added"); setNewCode(""); refetch(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const delM = useMutation({
    mutationFn: (id: string) => delFn({ data: { companyId: companyId!, table: "product_barcodes", id } }),
    onSuccess: () => { toast.success("Removed"); refetch(); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">All Codes for this Product</CardTitle></CardHeader>
      <CardContent>
        <div className="mb-3 flex gap-2">
          <Input value={newCode} onChange={(e) => setNewCode(e.target.value)} placeholder="New code" className="max-w-xs" />
          <Select value={kind} onValueChange={setKind}>
            <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              {BARCODE_KINDS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button onClick={() => addM.mutate()} disabled={!newCode.trim() || addM.isPending}>Add</Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow><TableHead>Code</TableHead><TableHead>Kind</TableHead><TableHead className="text-right">Actions</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {(rows as { id: string; code: string; kind: string }[]).length === 0 ? (
              <TableRow><TableCell colSpan={3} className="py-6 text-center text-muted-foreground">No extra codes.</TableCell></TableRow>
            ) : (rows as { id: string; code: string; kind: string }[]).map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono">{r.code}</TableCell>
                <TableCell><Badge variant="outline">{r.kind}</Badge></TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="ghost" onClick={() => { if (confirm("Delete this code?")) delM.mutate(r.id); }}>Delete</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
