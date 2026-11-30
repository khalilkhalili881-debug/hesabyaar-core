import { pageHead } from "@/lib/branding/page-head";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ArrowLeft, Trash2, Plus, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useActiveCompany } from "@/lib/active-company";
import { PartnerForm } from "@/components/partners/PartnerForm";
import {
  getPartner, updatePartner, listSub, createSub, updateSub, deleteSub, adjustLoyalty,
} from "@/lib/partners/partners.functions";
import { ADDRESS_KINDS, CONTACT_ROLES, ACTIVITY_KINDS } from "@/lib/partners/hooks";

export const Route = createFileRoute("/_authenticated/partners/$id")({
  head: () => pageHead("Partners \u00b7 Details | eKhata", "Partners \u00b7 Details in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { id } = Route.useParams();
  const { companyId } = useActiveCompany();
  const qc = useQueryClient();
  const getFn = useServerFn(getPartner);
  const updateFn = useServerFn(updatePartner);

  const { data: partner, isLoading } = useQuery({
    queryKey: ["partner", id, companyId], enabled: !!companyId,
    queryFn: () => getFn({ data: { companyId: companyId!, id } }),
  });

  const updateM = useMutation({
    mutationFn: (values: Record<string, unknown>) => updateFn({ data: { companyId: companyId!, id, values } }),
    onSuccess: () => { toast.success("Saved"); qc.invalidateQueries({ queryKey: ["partner", id] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isLoading) return <div className="text-sm text-muted-foreground">Loading…</div>;
  if (!partner) return <div>Not found.</div>;

  const p = partner as Record<string, unknown> & { id: string; display_name: string; partner_type: string; partner_code: string | null; status: string; loyalty_points: number };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <Link to="/partners" className="mb-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> All partners
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">{p.display_name}</h1>
          <div className="mt-1 flex flex-wrap gap-2 text-xs">
            <Badge variant="outline">{String(p.partner_type).replace("_", " & ")}</Badge>
            <Badge variant="outline">{String(p.status)}</Badge>
            {p.partner_code && <Badge variant="outline">{String(p.partner_code)}</Badge>}
          </div>
        </div>
      </div>

      <Tabs defaultValue="details">
        <TabsList className="flex-wrap">
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="contacts">Contacts</TabsTrigger>
          <TabsTrigger value="addresses">Addresses</TabsTrigger>
          <TabsTrigger value="banks">Bank Accounts</TabsTrigger>
          <TabsTrigger value="docs">Documents</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
          <TabsTrigger value="loyalty">Loyalty</TabsTrigger>
        </TabsList>

        <TabsContent value="details">
          <Card><CardContent className="pt-6">
            <PartnerForm initial={p} submitting={updateM.isPending} onSubmit={(v) => updateM.mutate(v)} submitLabel="Save changes" />
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="contacts">
          <SubList partnerId={id} table="partner_contacts" title="Contacts" fields={CONTACT_FIELDS} />
        </TabsContent>
        <TabsContent value="addresses">
          <SubList partnerId={id} table="partner_addresses" title="Addresses" fields={ADDRESS_FIELDS} />
        </TabsContent>
        <TabsContent value="banks">
          <SubList partnerId={id} table="partner_bank_accounts" title="Bank Accounts" fields={BANK_FIELDS} />
        </TabsContent>
        <TabsContent value="docs">
          <SubList partnerId={id} table="partner_documents" title="Documents" fields={DOC_FIELDS} />
        </TabsContent>
        <TabsContent value="notes">
          <SubList partnerId={id} table="partner_notes" title="Notes" fields={NOTE_FIELDS} />
        </TabsContent>
        <TabsContent value="activities">
          <SubList partnerId={id} table="partner_activities" title="Activities & Communication" fields={ACTIVITY_FIELDS} />
        </TabsContent>
        <TabsContent value="loyalty">
          <LoyaltyTab partnerId={id} currentBalance={Number(p.loyalty_points ?? 0)} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* ================ Sub-list generic ================ */

type FieldDef = {
  name: string; label: string;
  type?: "text" | "number" | "textarea" | "url" | "email" | "checkbox" | "select" | "date";
  options?: { value: string; label: string }[]; required?: boolean;
};

const CONTACT_FIELDS: FieldDef[] = [
  { name: "first_name", label: "First name" },
  { name: "last_name", label: "Last name" },
  { name: "role", label: "Role", type: "select", options: CONTACT_ROLES },
  { name: "job_title", label: "Job title" },
  { name: "phone", label: "Phone" },
  { name: "mobile", label: "Mobile" },
  { name: "email", label: "Email", type: "email" },
  { name: "is_primary", label: "Primary", type: "checkbox" },
];
const ADDRESS_FIELDS: FieldDef[] = [
  { name: "kind", label: "Kind", type: "select", options: ADDRESS_KINDS },
  { name: "label", label: "Label" },
  { name: "address_line1", label: "Address 1" },
  { name: "address_line2", label: "Address 2" },
  { name: "postal_code", label: "Postal code" },
  { name: "phone", label: "Phone" },
  { name: "is_default", label: "Default", type: "checkbox" },
];
const BANK_FIELDS: FieldDef[] = [
  { name: "bank_name", label: "Bank name", required: true },
  { name: "account_name", label: "Account name" },
  { name: "account_number", label: "Account number" },
  { name: "iban", label: "IBAN" },
  { name: "swift", label: "SWIFT" },
  { name: "currency_code", label: "Currency" },
  { name: "is_default", label: "Default", type: "checkbox" },
];
const DOC_FIELDS: FieldDef[] = [
  { name: "title", label: "Title", required: true },
  { name: "category", label: "Category" },
  { name: "url", label: "URL", type: "url", required: true },
  { name: "expires_on", label: "Expires", type: "date" },
  { name: "notes", label: "Notes", type: "textarea" },
];
const NOTE_FIELDS: FieldDef[] = [
  { name: "body", label: "Note", type: "textarea", required: true },
  { name: "pinned", label: "Pinned", type: "checkbox" },
];
const ACTIVITY_FIELDS: FieldDef[] = [
  { name: "kind", label: "Kind", type: "select", options: ACTIVITY_KINDS },
  { name: "subject", label: "Subject" },
  { name: "body", label: "Details", type: "textarea" },
  { name: "direction", label: "Direction (in/out)" },
  { name: "attachment_url", label: "Attachment URL", type: "url" },
];

type SubTable =
  | "partner_contacts" | "partner_addresses" | "partner_bank_accounts"
  | "partner_documents" | "partner_notes" | "partner_activities";

function SubList({ partnerId, table, title, fields }: { partnerId: string; table: SubTable; title: string; fields: FieldDef[] }) {
  const { companyId } = useActiveCompany();
  const listFn = useServerFn(listSub);
  const createFn = useServerFn(createSub);
  const updateFn = useServerFn(updateSub);
  const delFn = useServerFn(deleteSub);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [showNew, setShowNew] = useState(false);

  const key = ["partner-sub", table, partnerId, companyId];
  const { data: rows = [] } = useQuery({
    queryKey: key, enabled: !!companyId,
    queryFn: () => listFn({ data: { companyId: companyId!, table, partnerId } }),
  });
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: key });

  const saveM = useMutation({
    mutationFn: async (v: Record<string, unknown>) => {
      if (editing) return updateFn({ data: { companyId: companyId!, table, id: editing.id as string, values: v } });
      return createFn({ data: { companyId: companyId!, table, partnerId, values: v } });
    },
    onSuccess: () => { toast.success("Saved"); setEditing(null); setShowNew(false); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const delM = useMutation({
    mutationFn: (id: string) => delFn({ data: { companyId: companyId!, table, id } }),
    onSuccess: () => { toast.success("Deleted"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const dataRows = rows as Record<string, unknown>[];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
        <Button size="sm" onClick={() => { setEditing(null); setShowNew(true); }}><Plus className="h-4 w-4" /> Add</Button>
      </CardHeader>
      <CardContent>
        {(showNew || editing) && (
          <SubForm fields={fields} initial={editing ?? {}} submitting={saveM.isPending}
            onCancel={() => { setEditing(null); setShowNew(false); }}
            onSubmit={(v) => saveM.mutate(v)} />
        )}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {fields.map((f) => <TableHead key={f.name}>{f.label}</TableHead>)}
                <TableHead className="w-[120px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dataRows.length === 0 ? (
                <TableRow><TableCell colSpan={fields.length + 1} className="py-6 text-center text-muted-foreground">None yet.</TableCell></TableRow>
              ) : dataRows.map((r) => (
                <TableRow key={r.id as string}>
                  {fields.map((f) => (
                    <TableCell key={f.name} className="max-w-[240px] truncate">
                      {f.type === "url" && r[f.name] ? (
                        <a href={String(r[f.name])} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                          Link <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : f.type === "checkbox" ? (r[f.name] ? "✓" : "") : String(r[f.name] ?? "")}
                    </TableCell>
                  ))}
                  <TableCell className="text-right">
                    <Button size="sm" variant="ghost" onClick={() => setEditing(r)}>Edit</Button>
                    <Button size="sm" variant="ghost" onClick={() => { if (confirm("Delete?")) delM.mutate(r.id as string); }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function SubForm({ fields, initial, submitting, onSubmit, onCancel }: {
  fields: FieldDef[];
  initial: Record<string, unknown>;
  submitting: boolean;
  onSubmit: (v: Record<string, unknown>) => void;
  onCancel: () => void;
}) {
  const [v, setV] = useState<Record<string, unknown>>(() => {
    const init: Record<string, unknown> = {};
    for (const f of fields) init[f.name] = initial[f.name] ?? (f.type === "checkbox" ? false : "");
    return init;
  });
  function set(k: string, x: unknown) { setV((s) => ({ ...s, [k]: x })); }
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(v); }} className="mb-4 space-y-3 rounded-md border bg-muted/30 p-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {fields.map((f) => (
          <div key={f.name} className="space-y-1">
            <Label>{f.label}{f.required && <span className="text-destructive"> *</span>}</Label>
            {f.type === "textarea" ? (
              <Textarea value={String(v[f.name] ?? "")} onChange={(e) => set(f.name, e.target.value)} rows={2} />
            ) : f.type === "checkbox" ? (
              <div className="flex h-9 items-center"><Checkbox checked={v[f.name] === true} onCheckedChange={(c) => set(f.name, c === true)} /></div>
            ) : f.type === "select" ? (
              <Select value={String(v[f.name] ?? "")} onValueChange={(x) => set(f.name, x)}>
                <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  {(f.options ?? []).map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            ) : (
              <Input
                type={f.type === "number" ? "number" : f.type === "email" ? "email" : f.type === "date" ? "date" : "text"}
                step={f.type === "number" ? "any" : undefined}
                value={String(v[f.name] ?? "")}
                onChange={(e) => set(f.name, e.target.value)}
                required={f.required}
              />
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={submitting}>{submitting ? "Saving..." : "Save"}</Button>
      </div>
    </form>
  );
}

/* ================ Loyalty ================ */

function LoyaltyTab({ partnerId, currentBalance }: { partnerId: string; currentBalance: number }) {
  const { companyId } = useActiveCompany();
  const listFn = useServerFn(listSub);
  const adjustFn = useServerFn(adjustLoyalty);
  const [type, setType] = useState<"earn" | "redeem" | "adjust" | "expire">("earn");
  const [points, setPoints] = useState("0");
  const [notes, setNotes] = useState("");

  const key = ["partner-loyalty", partnerId, companyId];
  const { data: rows = [] } = useQuery({
    queryKey: key, enabled: !!companyId,
    queryFn: () => listFn({ data: { companyId: companyId!, table: "partner_loyalty_transactions", partnerId } }),
  });
  const qc = useQueryClient();
  const m = useMutation({
    mutationFn: () => adjustFn({ data: { companyId: companyId!, partnerId, txnType: type, points: Number(points) || 0, notes: notes || undefined } }),
    onSuccess: () => { toast.success("Adjusted"); setPoints("0"); setNotes(""); qc.invalidateQueries({ queryKey: key }); qc.invalidateQueries({ queryKey: ["partner", partnerId] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const list = rows as { id: string; txn_type: string; points: number; balance_after: number | null; notes: string | null; created_at: string }[];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-base">Current Balance: <span className="font-mono">{currentBalance.toFixed(2)}</span></CardTitle></CardHeader>
        <CardContent className="flex flex-wrap items-end gap-2">
          <div className="space-y-1">
            <Label>Type</Label>
            <Select value={type} onValueChange={(x) => setType(x as typeof type)}>
              <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="earn">Earn</SelectItem>
                <SelectItem value="redeem">Redeem</SelectItem>
                <SelectItem value="adjust">Adjust</SelectItem>
                <SelectItem value="expire">Expire</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1"><Label>Points</Label><Input className="w-32" type="number" step="any" value={points} onChange={(e) => setPoints(e.target.value)} /></div>
          <div className="min-w-[220px] flex-1 space-y-1"><Label>Notes</Label><Input value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
          <Button onClick={() => m.mutate()} disabled={m.isPending}>Apply</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">History</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow>
              <TableHead>Date</TableHead><TableHead>Type</TableHead>
              <TableHead className="text-right">Points</TableHead><TableHead className="text-right">Balance</TableHead>
              <TableHead>Notes</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {list.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="py-6 text-center text-muted-foreground">No transactions.</TableCell></TableRow>
              ) : list.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>{new Date(r.created_at).toLocaleString()}</TableCell>
                  <TableCell><Badge variant="outline">{r.txn_type}</Badge></TableCell>
                  <TableCell className="text-right font-mono">{Number(r.points).toFixed(2)}</TableCell>
                  <TableCell className="text-right font-mono">{r.balance_after != null ? Number(r.balance_after).toFixed(2) : "—"}</TableCell>
                  <TableCell className="text-xs">{r.notes ?? ""}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
