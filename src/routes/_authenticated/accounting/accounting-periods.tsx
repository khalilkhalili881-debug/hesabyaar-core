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
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/accounting/accounting-periods")({
  head: () => pageHead("Accounting \u00b7 Accounting Periods | eKhata", "Accounting \u00b7 Accounting Periods in eKhata: manage your business finances and daily operations."),

  component: PeriodsPage,
});

type Period = { id: string; fiscal_year_id: string; name: string; start_date: string; end_date: string; status: "open"|"closed"|"locked"|"future" };

function PeriodsPage() {
  const { companyId, role } = useActiveCompany();
  const canEdit = canWriteAccounting(role);
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [fyFilter, setFyFilter] = useState<string>("all");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Period | null>(null);

  const { data: fys = [] } = useQuery({
    queryKey: ["fiscal-years-min", companyId],
    enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fiscal_years").select("id, name")
        .eq("company_id", companyId!).is("deleted_at", null);
      if (error) throw error;
      return data as { id: string; name: string }[];
    },
  });

  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["periods", companyId],
    enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("accounting_periods").select("*")
        .eq("company_id", companyId!).is("deleted_at", null)
        .order("start_date");
      if (error) throw error;
      return data as Period[];
    },
  });

  const filtered = useMemo(() => {
    let r = rows;
    if (fyFilter !== "all") r = r.filter((p) => p.fiscal_year_id === fyFilter);
    if (search) {
      const s = search.toLowerCase();
      r = r.filter((p) => p.name.toLowerCase().includes(s));
    }
    return r;
  }, [rows, search, fyFilter]);

  const { current, Controls } = usePagination(filtered, 25);

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("accounting_periods").update({ deleted_at: new Date().toISOString() }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Archived"); qc.invalidateQueries({ queryKey: ["periods", companyId] }); },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Accounting Periods</h1>
          <p className="text-sm text-muted-foreground">Reporting periods within fiscal years</p>
        </div>
        {canEdit && (
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditing(null)}><Plus className="h-4 w-4" /> New Period</Button>
            </DialogTrigger>
            <PeriodDialog key={editing?.id ?? "new"} period={editing} companyId={companyId!} fys={fys} onClose={() => setOpen(false)} />
          </Dialog>
        )}
      </div>
      <div className="rounded-lg border bg-background p-3 sm:p-4">
        <DataToolbar
          search={search} onSearch={setSearch} exportName="accounting-periods"
          columns={[
            { header: "Name", accessor: (p: Period) => p.name },
            { header: "Start", accessor: (p) => p.start_date },
            { header: "End", accessor: (p) => p.end_date },
            { header: "Status", accessor: (p) => p.status },
          ]}
          rows={filtered}
          filters={
            <Select value={fyFilter} onValueChange={setFyFilter}>
              <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All fiscal years</SelectItem>
                {fys.map((f) => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}
              </SelectContent>
            </Select>
          }
        />
        <Table>
          <TableHeader><TableRow>
            <TableHead>Name</TableHead><TableHead>Start</TableHead><TableHead>End</TableHead>
            <TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {isLoading ? <TableRow><TableCell colSpan={5} className="text-center py-8 text-sm text-muted-foreground">Loading...</TableCell></TableRow>
              : current.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center py-8 text-sm text-muted-foreground">No periods</TableCell></TableRow>
              : current.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>{p.start_date}</TableCell>
                  <TableCell>{p.end_date}</TableCell>
                  <TableCell>
                    <Badge variant={p.status === "open" ? "default" : p.status === "locked" ? "destructive" : "secondary"}>{p.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {canEdit && <>
                      <Button variant="ghost" size="icon" onClick={() => { setEditing(p); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => del.mutate(p.id)}><Trash2 className="h-4 w-4" /></Button>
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

function PeriodDialog({ period, companyId, fys, onClose }: { period: Period | null; companyId: string; fys: { id: string; name: string }[]; onClose: () => void }) {
  const qc = useQueryClient();
  const [name, setName] = useState(period?.name ?? "");
  const [fyId, setFyId] = useState(period?.fiscal_year_id ?? fys[0]?.id ?? "");
  const [start, setStart] = useState(period?.start_date ?? "");
  const [end, setEnd] = useState(period?.end_date ?? "");
  const [status, setStatus] = useState<Period["status"]>(period?.status ?? "open");
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const payload = { company_id: companyId, fiscal_year_id: fyId, name, start_date: start, end_date: end, status };
    const { error } = period
      ? await supabase.from("accounting_periods").update(payload).eq("id", period.id)
      : await supabase.from("accounting_periods").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    qc.invalidateQueries({ queryKey: ["periods", companyId] });
    onClose();
  }
  return (
    <DialogContent>
      <DialogHeader><DialogTitle>{period ? "Edit Period" : "New Period"}</DialogTitle></DialogHeader>
      <div className="space-y-3">
        <div>
          <Label>Fiscal year</Label>
          <Select value={fyId} onValueChange={setFyId}>
            <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
            <SelectContent>{fys.map((f) => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Start</Label><Input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></div>
          <div><Label>End</Label><Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} /></div>
        </div>
        <div>
          <Label>Status</Label>
          <Select value={status} onValueChange={(v) => setStatus(v as Period["status"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
              <SelectItem value="locked">Locked</SelectItem>
              <SelectItem value="future">Future</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={save} disabled={saving || !name || !fyId || !start || !end}>{saving ? "Saving..." : "Save"}</Button>
      </DialogFooter>
    </DialogContent>
  );
}
