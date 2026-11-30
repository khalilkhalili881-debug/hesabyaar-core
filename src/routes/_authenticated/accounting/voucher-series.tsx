import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  listVoucherSeries, upsertVoucherSeries, VOUCHER_TYPES,
} from "@/lib/accounting/voucher-series.functions";
import { useActiveCompany, canManageSettings } from "@/lib/active-company";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Plus, Pencil } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/accounting/voucher-series")({
  head: () => pageHead("Accounting \u00b7 Voucher Series | eKhata", "Accounting \u00b7 Voucher Series in eKhata: manage your business finances and daily operations."),

  component: VoucherSeriesPage,
});

type Series = Awaited<ReturnType<typeof listVoucherSeries>>[number];

function VoucherSeriesPage() {
  const { companyId, role } = useActiveCompany();
  const canEdit = canManageSettings(role);
  const list = useServerFn(listVoucherSeries);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Series | null>(null);

  const { data: rows = [] } = useQuery({
    queryKey: ["voucher-series", companyId],
    enabled: !!companyId,
    queryFn: () => list({ data: { companyId: companyId! } }),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Voucher Series</h1>
          <p className="text-sm text-muted-foreground">Numbering for each voucher type</p>
        </div>
        {canEdit && (
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
            <DialogTrigger asChild><Button onClick={() => setEditing(null)}><Plus className="h-4 w-4" /> New / Update</Button></DialogTrigger>
            <SeriesDialog key={editing?.id ?? "new"} series={editing} companyId={companyId!} onClose={() => setOpen(false)} />
          </Dialog>
        )}
      </div>

      <div className="rounded-lg border bg-background p-3 sm:p-4">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Voucher type</TableHead><TableHead>Prefix</TableHead>
            <TableHead>Padding</TableHead><TableHead>Next #</TableHead>
            <TableHead>Active</TableHead><TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-8">No series yet — they auto-create the first time you post each voucher type.</TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="text-xs">{r.voucher_type}</TableCell>
                <TableCell className="font-mono">{r.prefix}</TableCell>
                <TableCell>{r.padding}</TableCell>
                <TableCell>{r.next_number}</TableCell>
                <TableCell>{r.is_active ? "Yes" : "No"}</TableCell>
                <TableCell className="text-right">
                  {canEdit && <Button variant="ghost" size="icon" onClick={() => { setEditing(r); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function SeriesDialog({
  series, companyId, onClose,
}: { series: Series | null; companyId: string; onClose: () => void }) {
  const qc = useQueryClient();
  const upsert = useServerFn(upsertVoucherSeries);
  const [vtype, setVtype] = useState<(typeof VOUCHER_TYPES)[number]>((series?.voucher_type as never) ?? "general_journal");
  const [prefix, setPrefix] = useState(series?.prefix ?? "JV");
  const [padding, setPadding] = useState(series?.padding ?? 6);
  const [next, setNext] = useState(Number(series?.next_number ?? 1));
  const [active, setActive] = useState(series?.is_active ?? true);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      await upsert({ data: { companyId, voucher_type: vtype, prefix, padding, next_number: next, is_active: active } });
      toast.success("Saved");
      qc.invalidateQueries({ queryKey: ["voucher-series", companyId] });
      onClose();
    } catch (e) { toast.error((e as Error).message); }
    finally { setSaving(false); }
  }

  return (
    <DialogContent>
      <DialogHeader><DialogTitle>Voucher Series</DialogTitle></DialogHeader>
      <div className="space-y-3">
        <div><Label>Voucher type</Label>
          <Select value={vtype} onValueChange={(v) => setVtype(v as never)} disabled={!!series}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{VOUCHER_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div><Label>Prefix</Label><Input value={prefix} onChange={(e) => setPrefix(e.target.value.toUpperCase())} /></div>
          <div><Label>Padding</Label><Input type="number" min={1} max={12} value={padding} onChange={(e) => setPadding(Number(e.target.value))} /></div>
          <div><Label>Next number</Label><Input type="number" min={1} value={next} onChange={(e) => setNext(Number(e.target.value))} /></div>
        </div>
        <label className="flex items-center gap-2 text-sm"><Switch checked={active} onCheckedChange={setActive} /> Active</label>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={save} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
      </DialogFooter>
    </DialogContent>
  );
}
