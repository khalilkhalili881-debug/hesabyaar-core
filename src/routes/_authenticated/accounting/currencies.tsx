import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useActiveCompany, canWriteAccounting } from "@/lib/active-company";
import { DataToolbar, usePagination } from "@/components/data-toolbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/accounting/currencies")({
  head: () => pageHead("Accounting \u00b7 Currencies | eKhata", "Accounting \u00b7 Currencies in eKhata: manage your business finances and daily operations."),

  component: CurrenciesPage,
});

type Currency = { id: string; code: string; name: string; symbol: string; precision: number; is_base: boolean; is_active: boolean; exchange_rate: number };

function CurrenciesPage() {
  const { companyId, role } = useActiveCompany();
  const canEdit = canWriteAccounting(role);
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Currency | null>(null);

  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["currencies", companyId],
    enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("currencies").select("*").eq("company_id", companyId!).is("deleted_at", null)
        .order("is_base", { ascending: false }).order("code");
      if (error) throw error;
      return data as Currency[];
    },
  });

  const filtered = useMemo(() => {
    if (!search) return rows;
    const s = search.toLowerCase();
    return rows.filter((r) => r.code.toLowerCase().includes(s) || r.name.toLowerCase().includes(s));
  }, [rows, search]);

  const { current, Controls } = usePagination(filtered, 25);

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("currencies").update({ deleted_at: new Date().toISOString() }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Archived"); qc.invalidateQueries({ queryKey: ["currencies", companyId] }); },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Currencies</h1>
          <p className="text-sm text-muted-foreground">Multi-currency support with exchange rates</p>
        </div>
        {canEdit && (
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditing(null)}><Plus className="h-4 w-4" /> New Currency</Button>
            </DialogTrigger>
            <CurrencyDialog key={editing?.id ?? "new"} currency={editing} companyId={companyId!} onClose={() => setOpen(false)} />
          </Dialog>
        )}
      </div>
      <div className="rounded-lg border bg-background p-3 sm:p-4">
        <DataToolbar
          search={search} onSearch={setSearch} exportName="currencies"
          columns={[
            { header: "Code", accessor: (r: Currency) => r.code },
            { header: "Name", accessor: (r) => r.name },
            { header: "Symbol", accessor: (r) => r.symbol },
            { header: "Precision", accessor: (r) => r.precision },
            { header: "Rate", accessor: (r) => r.exchange_rate },
            { header: "Base", accessor: (r) => (r.is_base ? "Yes" : "No") },
          ]}
          rows={filtered}
        />
        <Table>
          <TableHeader><TableRow>
            <TableHead>Code</TableHead><TableHead>Name</TableHead><TableHead>Symbol</TableHead>
            <TableHead>Rate</TableHead><TableHead>Base</TableHead><TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {isLoading ? <TableRow><TableCell colSpan={6} className="text-center py-8 text-sm text-muted-foreground">Loading...</TableCell></TableRow>
              : current.length === 0 ? <TableRow><TableCell colSpan={6} className="text-center py-8 text-sm text-muted-foreground">No currencies</TableCell></TableRow>
              : current.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-mono">{r.code}</TableCell>
                  <TableCell>{r.name}</TableCell>
                  <TableCell>{r.symbol}</TableCell>
                  <TableCell className="font-mono text-sm">{r.exchange_rate}</TableCell>
                  <TableCell>{r.is_base && <Badge>Base</Badge>}</TableCell>
                  <TableCell className="text-right">
                    {canEdit && <>
                      <Button variant="ghost" size="icon" onClick={() => { setEditing(r); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                      {!r.is_base && <Button variant="ghost" size="icon" onClick={() => del.mutate(r.id)}><Trash2 className="h-4 w-4" /></Button>}
                    </>}
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
        <Controls />
      </div>
    </div>
  );
}

function CurrencyDialog({ currency, companyId, onClose }: { currency: Currency | null; companyId: string; onClose: () => void }) {
  const qc = useQueryClient();
  const [code, setCode] = useState(currency?.code ?? "");
  const [name, setName] = useState(currency?.name ?? "");
  const [symbol, setSymbol] = useState(currency?.symbol ?? "$");
  const [precision, setPrecision] = useState(currency?.precision ?? 2);
  const [rate, setRate] = useState(currency?.exchange_rate ?? 1);
  const [isActive, setIsActive] = useState(currency?.is_active ?? true);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const payload = {
      company_id: companyId, code: code.toUpperCase().trim(), name, symbol,
      precision, exchange_rate: rate, is_active: isActive,
    };
    const { error } = currency
      ? await supabase.from("currencies").update(payload).eq("id", currency.id)
      : await supabase.from("currencies").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    if (currency && currency.exchange_rate !== rate) {
      await supabase.from("exchange_rates").insert({ company_id: companyId, currency_id: currency.id, rate });
    }
    toast.success("Saved");
    qc.invalidateQueries({ queryKey: ["currencies", companyId] });
    onClose();
  }

  return (
    <DialogContent>
      <DialogHeader><DialogTitle>{currency ? "Edit Currency" : "New Currency"}</DialogTitle></DialogHeader>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Code</Label><Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="USD" /></div>
          <div><Label>Symbol</Label><Input value={symbol} onChange={(e) => setSymbol(e.target.value)} /></div>
        </div>
        <div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Precision</Label><Input type="number" min={0} max={6} value={precision} onChange={(e) => setPrecision(Number(e.target.value))} /></div>
          <div><Label>Exchange rate</Label><Input type="number" step="0.0001" value={rate} onChange={(e) => setRate(Number(e.target.value))} /></div>
        </div>
        <label className="flex items-center gap-2 text-sm"><Switch checked={isActive} onCheckedChange={setIsActive} /> Active</label>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={save} disabled={saving || !code || !name}>{saving ? "Saving..." : "Save"}</Button>
      </DialogFooter>
    </DialogContent>
  );
}
