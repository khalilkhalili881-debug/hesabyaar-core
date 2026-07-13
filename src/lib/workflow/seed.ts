/**
 * Demo/seed data for the workflow inbox. Runs once per browser.
 */
import { listRequests, saveRequest } from "./store";
import type { WorkflowRequest } from "./types";

const SEED_KEY = "hy.workflow.seeded.v1";

export function seedWorkflowIfNeeded() {
  if (typeof localStorage === "undefined") return;
  if (localStorage.getItem(SEED_KEY)) return;
  if (listRequests().length > 0) {
    localStorage.setItem(SEED_KEY, "1");
    return;
  }
  const now = Date.now();
  const base = (i: number, o: Partial<WorkflowRequest>): WorkflowRequest => ({
    id: `wr_seed_${i}`,
    reference: `PO-2026-${(1000 + i).toString()}`,
    title: `Sample request #${i}`,
    documentType: "purchase-order",
    definitionId: "wf-po-standard",
    status: "pending",
    currentStepId: "s1",
    approvals: [],
    submittedBy: "seed@hesabyaar",
    submittedAt: now - i * 3_600_000,
    companyId: null,
    branchId: null,
    amount: 25_000 + i * 5_000,
    currency: "AFN",
    events: [
      {
        id: `ev_seed_${i}`,
        at: now - i * 3_600_000,
        actor: "seed@hesabyaar",
        action: "submit",
        fromStatus: "draft",
        toStatus: "pending",
        comment: "Auto-generated demo request",
      },
    ],
    updatedAt: now - i * 3_600_000,
    dueAt: now + 24 * 3_600_000,
    ...o,
  });
  const items: WorkflowRequest[] = [
    base(1, { title: "Office Supplies — Kabul HQ", amount: 45_000 }),
    base(2, {
      title: "Server Hardware Refresh",
      amount: 320_000,
      definitionId: "wf-po-high",
      status: "under-review",
    }),
    base(3, {
      documentType: "payment",
      definitionId: "wf-payment",
      reference: "PAY-2026-0221",
      title: "Vendor Payment — Aria Traders",
      amount: 85_000,
      status: "approved",
    }),
    base(4, {
      documentType: "expense-claim",
      definitionId: "wf-expense",
      reference: "EXP-2026-0044",
      title: "Travel — Herat branch visit",
      amount: 12_500,
      status: "pending",
    }),
    base(5, {
      documentType: "sales-discount",
      definitionId: "wf-sales-discount",
      reference: "DSC-2026-0018",
      title: "Bulk Discount — Zafar Wholesale",
      amount: 60_000,
      status: "rejected",
    }),
  ];
  for (const r of items) saveRequest(r);
  localStorage.setItem(SEED_KEY, "1");
}
