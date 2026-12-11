import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useActiveCompany } from "@/lib/active-company";
import {
  TREASURY_KINDS, DOC_TYPE_LABELS, TREASURY_STATUS_COLOR, type TreasuryKind,
} from "@/lib/treasury/config";
import {
  listTreasuryTxns, postTreasuryTxn, cancelTreasuryTxn, deleteTreasuryTxn,
} from "@/lib/treasury/treasury.functions";
import { fmtMoney } from "@/lib/treasury/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { PendingSyncList } from "@/components/app-shell/PendingSyncList";
import { OUTBOX_KEYS } from "@/lib/offline/outbox-keys";

export function TreasuryTxnListPage({ kind }: { kind: TreasuryKind }) {
  const cfg = TREASURY_KINDS[kind];
  const { companyId } = useActiveCompany();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");

  const q = useQuery({
    queryKey: ["treasury-txns", kind, companyId, search],
    enabled: !!companyId,
    queryFn: () => listTreasuryTxns({ data: {
      companyId: companyId!, docTypes: cfg.docTypes, search, page: 1, pageSize: 100,
    } }),
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["treasury-txns", kind] });

  const post = useMutation({
    mutationFn: postTreasuryTxn,
    onSuccess: (r) => { invalidate(); toast.success(`Posted ${r.voucher_number}`); },
    onError: (e: Error) => toast.error(e.message),
  });
  const cancel = useMutation({
    mutationFn: cancelTreasuryTxn,
    onSuccess: () => { invalidate(); toast.success("Cancelled"); },
    onError: (e: Error) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: deleteTreasuryTxn,
    onSuccess: () => { invalidate(); toast.success("Deleted"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const rows = useMemo(() => q.data?.rows ?? [], [q.data]);

  if (!companyId) return <div className="p-6 text-muted-foreground">Select a company first.</div>;

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{cfg.plural}</h1>
          <p className="text-sm text-muted-foreground">{`Treasury — ${cfg.label.toLowerCase()} register`}</p>
        </div>
        <Button asChild>
          <Link to={`${cfg.route}/new` as string}><Plus className="mr-2 h-4 w-4" />New {cfg.label}</Link>
        </Button>
      </div>
      <PendingSyncList outboxKey={OUTBOX_KEYS.treasury} match={(i) => {
        const d = i.data as { companyId?: string; doc_type?: string; id?: string };
        return d.companyId === companyId && cfg.docTypes.includes(d.doc_type as never);
      }} />
      <Card>
        <CardHeader className="pb-3">
          <Input placeholder="Search doc no, reference..." value={search}
            onChange={(e) => setSearch(e.target.value)} className="max-w-sm" />
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Doc No</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                {cfg.hasPartner && <TableHead>Partner</TableHead>}
                <TableHead>Account</TableHead>
                {cfg.hasToAccount && <TableHead>To Account</TableHead>}
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {q.isLoading && <TableRow><TableCell colSpan={9}>Loading...</TableCell></TableRow>}
              {!q.isLoading && rows.length === 0 && (
                <TableRow><TableCell colSpan={9} className="text-muted-foreground">No transactions yet.</TableCell></TableRow>
              )}
              {rows.map((r: any) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <Link to={`${cfg.route}/$id` as string} params={{ id: r.id }} className="font-medium hover:underline">
                      {r.doc_no}
                    </Link>
                  </TableCell>
                  <TableCell>{r.doc_date}</TableCell>
                  <TableCell>{DOC_TYPE_LABELS[r.doc_type as keyof typeof DOC_TYPE_LABELS] ?? r.doc_type}</TableCell>
                  {cfg.hasPartner && <TableCell>{r.business_partners?.display_name ?? "—"}</TableCell>}
                  <TableCell>{r.from_account?.name ?? "—"}</TableCell>
                  {cfg.hasToAccount && <TableCell>{r.to_account?.name ?? "—"}</TableCell>}
                  <TableCell className="text-right tabular-nums">
                    {fmtMoney(r.amount)} {r.currency_code}
                  </TableCell>
                  <TableCell>
                    <span className={cn("inline-flex rounded-md px-2 py-0.5 text-xs font-medium", TREASURY_STATUS_COLOR[r.status] ?? "")}>
                      {r.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="Row actions"><MoreHorizontal className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {r.status === "draft" && (
                          <>
                            <DropdownMenuItem onClick={() => post.mutate({ data: { companyId: companyId!, id: r.id } })}>
                              Post
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => del.mutate({ data: { companyId: companyId!, id: r.id } })}>
                              Delete
                            </DropdownMenuItem>
                          </>
                        )}
                        {r.status === "posted" && (
                          <DropdownMenuItem onClick={() => cancel.mutate({ data: { companyId: companyId!, id: r.id } })}>
                            Cancel &amp; reverse
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
