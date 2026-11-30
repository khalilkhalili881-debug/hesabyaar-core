import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { listPriceApprovals, reviewPriceApproval } from "@/lib/pricing/pricing.functions";
import { useActiveCompany, canManageSettings } from "@/lib/active-company";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Check, X } from "lucide-react";

export const Route = createFileRoute("/_authenticated/pricing/approvals")({
  head: () => pageHead("Pricing \u00b7 Approvals | eKhata", "Pricing \u00b7 Approvals in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { companyId, role } = useActiveCompany();
  const canReview = canManageSettings(role);
  const qc = useQueryClient();
  const list = useServerFn(listPriceApprovals);
  const review = useServerFn(reviewPriceApproval);
  const [status, setStatus] = useState<"pending" | "approved" | "rejected" | "cancelled">("pending");
  const [notes, setNotes] = useState<Record<string, string>>({});

  const { data: rows = [] } = useQuery({
    queryKey: ["price-approvals", companyId, status],
    enabled: !!companyId,
    queryFn: () => list({ data: { companyId: companyId!, status } }),
  });

  async function decide(id: string, decision: "approved" | "rejected") {
    try {
      await review({ data: { companyId: companyId!, id, decision, notes: notes[id] } });
      toast.success(`Approval ${decision}`);
      qc.invalidateQueries({ queryKey: ["price-approvals", companyId] });
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Price Approvals</h1>
          <p className="text-sm text-muted-foreground">Review price changes above the company threshold.</p>
        </div>
        <Select value={status} onValueChange={(v) => setStatus(v as never)}>
          <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Entity</TableHead>
            <TableHead>Field</TableHead>
            <TableHead>Old</TableHead>
            <TableHead>New</TableHead>
            <TableHead>Change %</TableHead>
            <TableHead>Reason</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow><TableCell colSpan={8} className="text-center py-8 text-sm text-muted-foreground">
                No approvals in this bucket
              </TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="text-xs">
                  <div>{r.entity}</div>
                  <div className="font-mono text-[10px] text-muted-foreground">{String(r.entity_id).slice(0, 8)}</div>
                </TableCell>
                <TableCell>{r.field}</TableCell>
                <TableCell className="text-right font-mono">{r.old_value ?? "—"}</TableCell>
                <TableCell className="text-right font-mono">{r.new_value}</TableCell>
                <TableCell className="text-right">{r.change_percent != null ? `${Number(r.change_percent).toFixed(2)}%` : "—"}</TableCell>
                <TableCell className="text-xs">{r.reason ?? "—"}</TableCell>
                <TableCell><Badge variant={r.status === "pending" ? "secondary" : r.status === "approved" ? "default" : "destructive"}>{r.status}</Badge></TableCell>
                <TableCell className="text-right">
                  {canReview && r.status === "pending" && (
                    <div className="flex flex-col items-end gap-2">
                      <Textarea
                        placeholder="Review notes..."
                        className="h-14 w-40 text-xs"
                        value={notes[r.id] ?? ""}
                        onChange={(e) => setNotes((s) => ({ ...s, [r.id]: e.target.value }))}
                      />
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" onClick={() => decide(r.id, "rejected")}>
                          <X className="h-3 w-3" /> Reject
                        </Button>
                        <Button size="sm" onClick={() => decide(r.id, "approved")}>
                          <Check className="h-3 w-3" /> Approve
                        </Button>
                      </div>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
