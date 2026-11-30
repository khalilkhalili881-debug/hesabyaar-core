import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Check, Clock, MessageSquare, RotateCcw, Send, ShieldAlert, UserPlus, X } from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { useActiveCompany } from "@/lib/active-company";
import {
  useRequest,
  getDefinition,
  performAction,
  permissionsFor,
  type ApprovalActionKind,
  type WorkflowStatus,
} from "@/lib/workflow";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/approvals/$id")({
  head: () => pageHead("Approvals \u00b7 Details | eKhata", "Approvals \u00b7 Details in eKhata: manage your business finances and daily operations."),

  component: ApprovalDetail,
});

const STATUS_LABEL: Record<WorkflowStatus, string> = {
  draft: "Draft",
  pending: "Pending",
  "under-review": "Under Review",
  approved: "Approved",
  rejected: "Rejected",
  cancelled: "Cancelled",
  completed: "Completed",
};

function ApprovalDetail() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { role } = useActiveCompany();
  const perms = useMemo(() => permissionsFor(role), [role]);
  const req = useRequest(id);
  const def = useMemo(() => (req ? getDefinition(req.definitionId) : undefined), [req]);
  const [comment, setComment] = useState("");
  const [delegateTo, setDelegateTo] = useState("");

  if (!req) {
    return (
      <AppShell>
        <div className="rounded-lg border p-8 text-center">
          <p className="text-sm text-muted-foreground">Request not found.</p>
          <Button asChild variant="link"><Link to="/approvals">Back to inbox</Link></Button>
        </div>
      </AppShell>
    );
  }

  const canAct = perms.approve && (req.status === "pending" || req.status === "under-review");
  const reqId = req.id;

  function act(action: ApprovalActionKind) {
    performAction({
      requestId: reqId,
      actor: role ?? "self",
      action,
      comment: comment.trim() || undefined,
      delegateTo: action === "delegate" ? delegateTo.trim() || undefined : undefined,
    });
    setComment("");
    setDelegateTo("");
  }

  const currentStep = def?.steps.find((s) => s.id === req.currentStepId);

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => navigate({ to: "/approvals" })}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Back
          </Button>
          <Badge className="ml-auto">{STATUS_LABEL[req.status]}</Badge>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Request details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <Row k="Reference" v={req.reference} />
              <Row k="Document type" v={req.documentType} />
              <Row k="Workflow" v={def?.name ?? "Ad-hoc"} />
              <Row k="Mode" v={def?.mode ?? "—"} />
              <Row k="Submitted by" v={req.submittedBy} />
              <Row k="Submitted" v={format(req.submittedAt, "PPpp")} />
              {req.amount != null && (
                <Row k="Amount" v={`${req.amount.toLocaleString()} ${req.currency ?? ""}`} />
              )}
              {req.dueAt && (
                <Row
                  k="Due"
                  v={
                    <span className={cn(req.dueAt < Date.now() && "text-destructive font-medium")}>
                      {formatDistanceToNow(req.dueAt, { addSuffix: true })}
                    </span>
                  }
                />
              )}
              {currentStep && (
                <Row k="Current step" v={`${currentStep.label} (${currentStep.role})`} />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Approval steps</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2">
                {(def?.steps ?? []).map((s, i) => {
                  const done = req.approvals.some((a) => a.stepId === s.id);
                  const current = s.id === req.currentStepId;
                  return (
                    <li key={s.id} className="flex items-center gap-2 text-sm">
                      <span
                        className={cn(
                          "flex h-6 w-6 items-center justify-center rounded-full border text-xs",
                          done && "bg-emerald-500/15 border-emerald-500 text-emerald-700",
                          current && !done && "bg-amber-500/15 border-amber-500 text-amber-700",
                        )}
                      >{done ? <Check className="h-3 w-3" /> : i + 1}</span>
                      <div className="flex-1">
                        <div className="font-medium">{s.label}</div>
                        <div className="text-xs text-muted-foreground">{s.role}{s.slaHours ? ` • SLA ${s.slaHours}h` : ""}</div>
                      </div>
                      {current && !done && <Clock className="h-4 w-4 text-amber-500" />}
                    </li>
                  );
                })}
                {(def?.steps.length ?? 0) === 0 && (
                  <li className="text-sm text-muted-foreground">No workflow steps configured.</li>
                )}
              </ol>
            </CardContent>
          </Card>
        </div>

        {canAct && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2"><MessageSquare className="h-4 w-4" /> Take action</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Comment (optional)…"
                rows={3}
              />
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => act("approve")}>
                  <Check className="h-4 w-4 mr-1" /> Approve
                </Button>
                <Button size="sm" variant="destructive" onClick={() => act("reject")}>
                  <X className="h-4 w-4 mr-1" /> Reject
                </Button>
                <Button size="sm" variant="outline" onClick={() => act("return")}>
                  <RotateCcw className="h-4 w-4 mr-1" /> Return
                </Button>
                <Button size="sm" variant="outline" onClick={() => act("request-info")}>
                  <MessageSquare className="h-4 w-4 mr-1" /> Request info
                </Button>
                <Button size="sm" variant="outline" onClick={() => act("escalate")}>
                  <ShieldAlert className="h-4 w-4 mr-1" /> Escalate
                </Button>
                <Button size="sm" variant="ghost" onClick={() => act("cancel")}>Cancel</Button>
              </div>
              <Separator />
              <div className="flex flex-col gap-2 md:flex-row md:items-center">
                <Input
                  placeholder="Delegate to (user id)"
                  value={delegateTo}
                  onChange={(e) => setDelegateTo(e.target.value)}
                  className="md:w-64"
                />
                <Button size="sm" variant="outline" disabled={!delegateTo.trim()} onClick={() => act("delegate")}>
                  <UserPlus className="h-4 w-4 mr-1" /> Delegate
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Audit trail</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3">
              {req.events.slice().reverse().map((ev) => (
                <li key={ev.id} className="flex gap-3 text-sm">
                  <span className="mt-1 h-2 w-2 rounded-full bg-primary" />
                  <div className="flex-1">
                    <div className="font-medium capitalize">{ev.action.replace("-", " ")}</div>
                    <div className="text-xs text-muted-foreground">
                      {ev.actor} • {format(ev.at, "PPpp")} • {STATUS_LABEL[ev.fromStatus]} → {STATUS_LABEL[ev.toStatus]}
                    </div>
                    {ev.comment && <div className="text-sm mt-1">{ev.comment}</div>}
                    {ev.delegateTo && <div className="text-xs text-muted-foreground mt-1">Delegated to: {ev.delegateTo}</div>}
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      <div className="text-xs text-muted-foreground">{k}</div>
      <div className="col-span-2">{v}</div>
    </div>
  );
}
