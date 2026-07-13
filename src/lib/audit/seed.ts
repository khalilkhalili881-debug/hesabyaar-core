import { appendEvent, hashEvent, listEvents } from "./store";
import type { AuditEvent, AuditModule, AuditAction, AuditSeverity } from "./types";

const SEED_KEY = "hy.audit.seeded.v1";

export function seedAuditIfNeeded() {
  if (typeof localStorage === "undefined") return;
  if (localStorage.getItem(SEED_KEY)) return;
  if (listEvents().length > 0) {
    localStorage.setItem(SEED_KEY, "1");
    return;
  }
  const now = Date.now();
  const rows: Array<{ mod: AuditModule; act: AuditAction; desc: string; sev?: AuditSeverity; user?: string; role?: string }> = [
    { mod: "authentication", act: "login", desc: "Owner signed in", user: "owner@hesabyaar", role: "owner" },
    { mod: "authentication", act: "login-failed", desc: "Failed sign-in attempt", user: "unknown@example.com", sev: "warning" },
    { mod: "workflow", act: "wf-submitted", desc: "PO-2026-1001 submitted for approval", user: "purchase@hesabyaar", role: "manager" },
    { mod: "workflow", act: "wf-approved", desc: "PO-2026-1001 approved", user: "finance@hesabyaar", role: "finance_manager" },
    { mod: "accounting", act: "journal-created", desc: "Journal JE-2026-0044 created", user: "accountant@hesabyaar", role: "accountant" },
    { mod: "accounting", act: "journal-posted", desc: "Journal JE-2026-0044 posted", user: "finance@hesabyaar", role: "finance_manager" },
    { mod: "inventory", act: "stock-movement", desc: "Warehouse receipt WR-2026-0122", user: "inventory@hesabyaar", role: "manager" },
    { mod: "sales", act: "invoice-created", desc: "Invoice SI-2026-0330 issued", user: "sales@hesabyaar", role: "manager" },
    { mod: "system", act: "backup-created", desc: "Nightly backup completed", user: "system", sev: "notice" },
    { mod: "security", act: "role-changed", desc: "Elevated user to Finance Manager", user: "admin@hesabyaar", role: "admin", sev: "notice" },
  ];
  let prevId: string | undefined;
  // append oldest-first so the chain is valid
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    const draft: Omit<AuditEvent, "hash"> = {
      id: `au_seed_${i}`,
      timestamp: now - i * 900_000,
      user: r.user ?? "system",
      role: r.role,
      companyId: null,
      branchId: null,
      module: r.mod,
      action: r.act,
      status: r.act === "login-failed" ? "failure" : "success",
      severity: r.sev ?? "info",
      description: r.desc,
      prevId,
    };
    const ev: AuditEvent = { ...draft, hash: hashEvent(draft) };
    appendEvent(ev);
    prevId = ev.id;
  }
  localStorage.setItem(SEED_KEY, "1");
}
