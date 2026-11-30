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

export const Route = createFileRoute("/_authenticated/accounting/fiscal-years")({
  head: () => pageHead("Accounting \u00b7 Fiscal Years | eKhata", "Accounting \u00b7 Fiscal Years in eKhata: manage your business finances and daily operations."),

  component: FYPage,
});

type FY = { id: string; name: string; start_date: string; end_date: string; status: "open"|"closed"|"locked"|"future"; deleted_at: string | null };

function FYPage() {
  const { companyId, role } = useActiveCompany();
  const canEdit = canWriteAccounting(role);
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<FY | null>(null);

  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["fiscal-years", companyId],
    enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fiscal_years").select("*").eq("company_id", companyId!).is("deleted_at", null)
        .order("start_date", { ascending: false });
      if (error) throw error;
      return data as FY[];
    },
  });

  const filtered = useMemo(() => {
    if (!search) return rows;
    const s = search.toLowerCase();
    return rows.filter((r) => r.name.toLowerCase().includes(s) || r.status.includes(s));
  }, [rows, search]);

  const { current, Controls } = usePagination(filtered, 25);

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("fiscal_years").update({ deleted_at: new Date().toISOString() }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Archived"); qc.invalidateQueries({ queryKey: ["fiscal-years", companyId] }); },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Fiscal Years</h1>
          <p className="text-sm text-muted-foreground">Manage accounting years and their lifecycle</p>
        </div>
        {canEdit && (
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditing(null)}><Plus className="h-4 w-4" /> New Fiscal Year</Button>
            </DialogTrigger>
            <FYDialog key={editing?.id ?? "new"} fy={editing} companyId={companyId!} onClose={() => setOpen(false)} />
          </Dialog>
        )}
      </div>
      <div className="rounded-lg border bg-background p-3 sm:p-4">
        <DataToolbar
          search={search} onSearch={setSearch} exportName="fiscal-years"
          columns={[
            { header: "Name", accessor: (r: FY) => r.name },
            { header: "Start", accessor: (r) => r.start_date },
            { header: "End", accessor: (r) => r.end_date },
            { header: "Status", accessor: (r) => r.status },
          ]}
          rows={filtered}
        />
        <Table>
          <TableHeader><TableRow>
            <TableHead>Name</TableHead><TableHead>Start</TableHead><TableHead>End</TableHead>
            <TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {isLoading ? <TableRow><TableCell colSpan={5} className="text-center py-8 text-sm text-muted-foreground">Loading...</TableCell></TableRow>
              : current.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center py-8 text-sm text-muted-foreground">No fiscal years</TableCell></TableRow>
              : current.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.name}</TableCell>
                  <TableCell>{r.start_date}</TableCell>
                  <TableCell>{r.end_date}</TableCell>
                  <TableCell>
                    <Badge variant={r.status === "open" ? "default" : r.status === "locked" ? "destructive" : "secondary"}>
                      {r.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {canEdit && <>
                      <Button variant="ghost" size="icon" onClick={() => { setEditing(r); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => del.mutate(r.id)}><Trash2 className="h-4 w-4" /></Button>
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

function FYDialog({ fy, companyId, onClose }: { fy: FY | null; companyId: string; onClose: () => void }) {
  const qc = useQueryClient();
  const [name, setName] = useState(fy?.name ?? "");
  const [start, setStart] = useState(fy?.start_date ?? "");
  const [end, setEnd] = useState(fy?.end_date ?? "");
  const [status, setStatus] = useState<FY["status"]>(fy?.status ?? "open");
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const payload = { company_id: companyId, name, start_date: start, end_date: end, status };
    const { error } = fy
      ? await supabase.from("fiscal_years").update(payload).eq("id", fy.id)
      : await supabase.from("fiscal_years").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    qc.invalidateQueries({ queryKey: ["fiscal-years", companyId] });
    onClose();
  }

  return (
    <DialogContent>
      <DialogHeader><DialogTitle>{fy ? "Edit Fiscal Year" : "New Fiscal Year"}</DialogTitle></DialogHeader>
      <div className="space-y-3">
        <div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Start date</Label><Input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></div>
          <div><Label>End date</Label><Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} /></div>
        </div>
        <div>
          <Label>Status</Label>
          <Select value={status} onValueChange={(v) => setStatus(v as FY["status"])}>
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
        <Button onClick={save} disabled={saving || !name || !start || !end}>{saving ? "Saving..." : "Save"}</Button>
      </DialogFooter>
    </DialogContent>
  );
}
