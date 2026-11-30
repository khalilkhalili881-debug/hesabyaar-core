import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listPriceHistory } from "@/lib/pricing/pricing.functions";
import { useActiveCompany } from "@/lib/active-company";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

export const Route = createFileRoute("/_authenticated/pricing/history")({
  head: () => pageHead("Pricing \u00b7 History | eKhata", "Pricing \u00b7 History in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { companyId } = useActiveCompany();
  const list = useServerFn(listPriceHistory);
  const { data: rows = [] } = useQuery({
    queryKey: ["price-history", companyId],
    enabled: !!companyId,
    queryFn: () => list({ data: { companyId: companyId!, limit: 200 } }),
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Price History</h1>
        <p className="text-sm text-muted-foreground">Immutable audit trail of price changes.</p>
      </div>
      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader><TableRow>
            <TableHead>When</TableHead>
            <TableHead>Entity</TableHead>
            <TableHead>Field</TableHead>
            <TableHead>Old</TableHead>
            <TableHead>New</TableHead>
            <TableHead>Currency</TableHead>
            <TableHead>Reason</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-sm text-muted-foreground">
                No price changes yet
              </TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="text-xs">{new Date(r.created_at).toLocaleString()}</TableCell>
                <TableCell className="text-xs">{r.entity}</TableCell>
                <TableCell>{r.field}</TableCell>
                <TableCell className="text-right font-mono text-xs">{r.old_value ?? "—"}</TableCell>
                <TableCell className="text-right font-mono text-xs">{r.new_value ?? "—"}</TableCell>
                <TableCell className="text-xs">{r.currency_code ?? "—"}</TableCell>
                <TableCell className="text-xs">{r.reason ?? "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
