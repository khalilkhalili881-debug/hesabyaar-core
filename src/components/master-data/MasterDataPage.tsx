import { useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, RotateCcw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useActiveCompany, canWriteAccounting } from "@/lib/active-company";
import { DataToolbar, usePagination } from "@/components/data-toolbar";
import {
  listMaster, createMaster, updateMaster, archiveMaster, restoreMaster,
} from "@/lib/master-data/master.functions";
import type { MasterTable } from "@/lib/master-data/tables";

export type Row = Record<string, unknown> & { id: string; deleted_at?: string | null };

export type FieldOption = { value: string; label: string };

export type Field = {
  name: string;
  label: string;
  type: "text" | "textarea" | "number" | "checkbox" | "date" | "select" | "color";
  required?: boolean;
  placeholder?: string;
  options?: FieldOption[] | (() => FieldOption[]);
  defaultValue?: unknown;
  /** Hide on create form. */
  hideOnCreate?: boolean;
};

export type Column = {
  key: string;
  label: string;
  render?: (row: Row) => ReactNode;
  className?: string;
};

export type MasterDataPageConfig = {
  table: MasterTable;
  title: string;
  description?: string;
  columns: Column[];
  fields: Field[];
  defaultValues?: Record<string, unknown>;
};

export function MasterDataPage({ config }: { config: MasterDataPageConfig }) {
  const { companyId, role } = useActiveCompany();
  const canWrite = canWriteAccounting(role) || (role as string | null) === "warehouse_manager";
  const qc = useQueryClient();
  const queryKey = ["master", config.table, companyId];

  const listFn = useServerFn(listMaster);
  const createFn = useServerFn(createMaster);
  const updateFn = useServerFn(updateMaster);
  const archiveFn = useServerFn(archiveMaster);
  const restoreFn = useServerFn(restoreMaster);

  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);

  const { data: rows = [] } = useQuery({
    queryKey: [...queryKey, includeDeleted],
    enabled: !!companyId,
    queryFn: () =>
      listFn({ data: { table: config.table, companyId: companyId!, includeDeleted } }) as Promise<Row[]>,
  });

  const filtered = useMemo(() => {
    if (!search) return rows;
    const q = search.toLowerCase();
    return rows.filter((r) =>
      Object.values(r).some((v) => String(v ?? "").toLowerCase().includes(q)),
    );
  }, [rows, search]);
  const pager = usePagination(filtered, 25);

  const invalidate = () => qc.invalidateQueries({ queryKey });

  const saveMut = useMutation({
    mutationFn: async (values: Record<string, unknown>) => {
      if (editing) {
        return updateFn({ data: { table: config.table, companyId: companyId!, id: editing.id, values } });
      }
      return createFn({ data: { table: config.table, companyId: companyId!, values } });
    },
    onSuccess: () => {
      toast.success(editing ? "Updated" : "Created");
      setOpen(false);
      setEditing(null);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const archiveMut = useMutation({
    mutationFn: (id: string) =>
      archiveFn({ data: { table: config.table, companyId: companyId!, id } }),
    onSuccess: () => { toast.success("Archived"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const restoreMut = useMutation({
    mutationFn: (id: string) =>
      restoreFn({ data: { table: config.table, companyId: companyId!, id } }),
    onSuccess: () => { toast.success("Restored"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{config.title}</h1>
        {config.description && (
          <p className="text-sm text-muted-foreground">{config.description}</p>
        )}
      </div>
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base">Records</CardTitle>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <Checkbox
                  checked={includeDeleted}
                  onCheckedChange={(v) => setIncludeDeleted(v === true)}
                />
                Show archived
              </label>
              {canWrite && (
                <Button size="sm" onClick={() => { setEditing(null); setOpen(true); }}>
                  <Plus className="h-4 w-4" /> New
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <DataToolbar
            search={search}
            onSearch={setSearch}
            exportName={config.title}
            columns={config.columns.map((c) => ({
              header: c.label,
              accessor: (r: Row) => String((r as Record<string, unknown>)[c.key] ?? ""),
            }))}
            rows={filtered}
          />
          <Table>
            <TableHeader>
              <TableRow>
                {config.columns.map((c) => (
                  <TableHead key={c.key} className={c.className}>{c.label}</TableHead>
                ))}
                <TableHead className="w-[140px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pager.current.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={config.columns.length + 1}
                    className="text-center text-muted-foreground py-8"
                  >
                    No records yet.
                  </TableCell>
                </TableRow>
              ) : (
                pager.current.map((r) => (
                  <TableRow key={r.id} className={r.deleted_at ? "opacity-60" : ""}>
                    {config.columns.map((c) => (
                      <TableCell key={c.key} className={c.className}>
                        {c.render ? c.render(r) : String((r as Record<string, unknown>)[c.key] ?? "")}
                      </TableCell>
                    ))}
                    <TableCell className="text-right">
                      {r.deleted_at ? (
                        <Badge variant="secondary" className="mr-2">Archived</Badge>
                      ) : null}
                      {canWrite && !r.deleted_at && (
                        <>
                          <Button
                            size="icon" variant="ghost"
                            onClick={() => { setEditing(r); setOpen(true); }}
                            title="Edit"
                            aria-label="Edit record"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon" variant="ghost"
                            onClick={() => {
                              if (confirm("Archive this record?")) archiveMut.mutate(r.id);
                            }}
                            title="Archive"
                            aria-label="Archive record"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      {canWrite && r.deleted_at && (
                        <Button
                          size="icon" variant="ghost"
                          onClick={() => restoreMut.mutate(r.id)}
                          title="Restore"
                          aria-label="Restore record"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <pager.Controls />
        </CardContent>
      </Card>

      <RecordDialog
        open={open}
        onOpenChange={(o) => { setOpen(o); if (!o) setEditing(null); }}
        title={editing ? `Edit ${config.title}` : `New ${config.title}`}
        fields={config.fields}
        defaults={editing ?? config.defaultValues ?? {}}
        submitting={saveMut.isPending}
        onSubmit={(v) => saveMut.mutate(v)}
      />
    </div>
  );
}

function RecordDialog({
  open, onOpenChange, title, fields, defaults, submitting, onSubmit,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  fields: Field[];
  defaults: Record<string, unknown>;
  submitting: boolean;
  onSubmit: (v: Record<string, unknown>) => void;
}) {
  const [values, setValues] = useState<Record<string, unknown>>({});
  // Reset values whenever dialog re-opens or defaults change
  useMemo(() => {
    const init: Record<string, unknown> = {};
    for (const f of fields) {
      const v = defaults[f.name];
      init[f.name] = v !== undefined ? v : (f.defaultValue ?? (f.type === "checkbox" ? false : ""));
    }
    setValues(init);
  }, [open, defaults, fields]);

  function set(name: string, v: unknown) {
    setValues((s) => ({ ...s, [name]: v }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    for (const f of fields) {
      if (f.required) {
        const v = values[f.name];
        if (v === undefined || v === null || v === "") {
          toast.error(`${f.label} is required`);
          return;
        }
      }
    }
    const cleaned: Record<string, unknown> = {};
    for (const f of fields) {
      let v = values[f.name];
      if (f.type === "number" && v !== "" && v !== null && v !== undefined) v = Number(v);
      cleaned[f.name] = v;
    }
    onSubmit(cleaned);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-[560px]">
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          {fields.map((f) => {
            const v = values[f.name];
            const id = `f-${f.name}`;
            const opts = typeof f.options === "function" ? f.options() : f.options;
            return (
              <div key={f.name} className="space-y-1">
                <Label htmlFor={id}>
                  {f.label}{f.required && <span className="text-destructive"> *</span>}
                </Label>
                {f.type === "textarea" ? (
                  <Textarea
                    id={id}
                    value={String(v ?? "")}
                    placeholder={f.placeholder}
                    onChange={(e) => set(f.name, e.target.value)}
                  />
                ) : f.type === "checkbox" ? (
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id={id}
                      checked={v === true}
                      onCheckedChange={(c) => set(f.name, c === true)}
                    />
                    <span className="text-sm text-muted-foreground">{f.placeholder}</span>
                  </div>
                ) : f.type === "select" ? (
                  <Select
                    value={v === null || v === undefined ? "" : String(v)}
                    onValueChange={(val) => set(f.name, val || null)}
                  >
                    <SelectTrigger id={id}><SelectValue placeholder={f.placeholder ?? "Select..."} /></SelectTrigger>
                    <SelectContent>
                      {(opts ?? []).map((o) => (
                        <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : f.type === "color" ? (
                  <div className="flex items-center gap-2">
                    <Input
                      id={id} type="color"
                      className="h-9 w-14 p-1"
                      value={String(v ?? "#000000")}
                      onChange={(e) => set(f.name, e.target.value)}
                    />
                    <Input
                      value={String(v ?? "")}
                      onChange={(e) => set(f.name, e.target.value)}
                      placeholder="#000000"
                    />
                  </div>
                ) : (
                  <Input
                    id={id}
                    type={f.type === "date" ? "date" : f.type === "number" ? "number" : "text"}
                    value={String(v ?? "")}
                    placeholder={f.placeholder}
                    onChange={(e) => set(f.name, e.target.value)}
                    step={f.type === "number" ? "any" : undefined}
                  />
                )}
              </div>
            );
          })}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>{submitting ? "Saving..." : "Save"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
