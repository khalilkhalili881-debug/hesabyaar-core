/**
 * Workflow Definitions & Rule Engine (v1.9.5)
 * Client-side, localStorage-backed configurable definitions.
 */
import { useSyncExternalStore } from "react";
import type {
  DocumentType,
  RuleCondition,
  WorkflowDefinition,
} from "./types";

const KEY = "hy.workflow.defs.v1";
const EVENT = "hy:workflow:defs:changed";

let cache: WorkflowDefinition[] | null = null;

function seedDefaults(): WorkflowDefinition[] {
  const now = Date.now();
  const mk = (
    id: string,
    name: string,
    documentType: DocumentType,
    steps: WorkflowDefinition["steps"],
    mode: WorkflowDefinition["mode"] = "sequential",
    rules: RuleCondition[] = [],
  ): WorkflowDefinition => ({
    id,
    name,
    documentType,
    mode,
    steps,
    rules,
    enabled: true,
    createdAt: now,
    updatedAt: now,
  });
  return [
    mk("wf-po-standard", "Purchase Order — Standard", "purchase-order", [
      { id: "s1", label: "Purchase Manager", role: "purchase-manager", slaHours: 24 },
      { id: "s2", label: "Finance Manager", role: "finance-manager", slaHours: 48 },
    ]),
    mk(
      "wf-po-high",
      "Purchase Order — High Value",
      "purchase-order",
      [
        { id: "s1", label: "Purchase Manager", role: "purchase-manager", slaHours: 12 },
        { id: "s2", label: "Finance Manager", role: "finance-manager", slaHours: 24 },
        { id: "s3", label: "Owner", role: "owner", slaHours: 48 },
      ],
      "sequential",
      [{ id: "r-amount", field: "amount", operator: ">=", value: 100000 }],
    ),
    mk("wf-payment", "Payment Approval", "payment", [
      { id: "s1", label: "Finance Manager", role: "finance-manager", slaHours: 24 },
    ]),
    mk("wf-sales-discount", "Sales Discount Approval", "sales-discount", [
      { id: "s1", label: "Sales Manager", role: "sales-manager", slaHours: 12 },
      { id: "s2", label: "Finance Manager", role: "finance-manager", slaHours: 24 },
    ]),
    mk("wf-inv-adj", "Inventory Adjustment", "inventory-adjustment", [
      { id: "s1", label: "Inventory Manager", role: "inventory-manager", slaHours: 24 },
      { id: "s2", label: "Branch Manager", role: "branch-manager", slaHours: 24 },
    ]),
    mk(
      "wf-inv-transfer",
      "Inventory Transfer",
      "inventory-transfer",
      [
        { id: "s1", label: "Source Branch", role: "branch-manager", slaHours: 24 },
        { id: "s2", label: "Destination Branch", role: "branch-manager", slaHours: 24 },
      ],
      "parallel",
    ),
    mk("wf-expense", "Expense Claim", "expense-claim", [
      { id: "s1", label: "Branch Manager", role: "branch-manager", slaHours: 24 },
      { id: "s2", label: "Finance Manager", role: "finance-manager", slaHours: 48 },
    ]),
    mk("wf-price", "Price Change", "price-change", [
      { id: "s1", label: "Sales Manager", role: "sales-manager", slaHours: 24 },
      { id: "s2", label: "Finance Manager", role: "finance-manager", slaHours: 48 },
    ]),
  ];
}

function readRaw(): WorkflowDefinition[] {
  if (typeof localStorage === "undefined") return seedDefaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const seeded = seedDefaults();
      localStorage.setItem(KEY, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw) as WorkflowDefinition[];
  } catch {
    return seedDefaults();
  }
}

function writeRaw(items: WorkflowDefinition[]) {
  cache = items;
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(KEY, JSON.stringify(items));
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT));
  }
}

function ensure(): WorkflowDefinition[] {
  if (cache) return cache;
  cache = readRaw();
  return cache;
}

export function listDefinitions(): WorkflowDefinition[] {
  return ensure().slice();
}

export function getDefinition(id: string): WorkflowDefinition | undefined {
  return ensure().find((d) => d.id === id);
}

export function upsertDefinition(def: WorkflowDefinition) {
  const items = ensure().slice();
  const idx = items.findIndex((d) => d.id === def.id);
  const merged = { ...def, updatedAt: Date.now() };
  if (idx >= 0) items[idx] = merged;
  else items.unshift({ ...merged, createdAt: Date.now() });
  writeRaw(items);
  return merged;
}

export function toggleDefinition(id: string, enabled: boolean) {
  const items = ensure().map((d) =>
    d.id === id ? { ...d, enabled, updatedAt: Date.now() } : d,
  );
  writeRaw(items);
}

export function removeDefinition(id: string) {
  writeRaw(ensure().filter((d) => d.id !== id));
}

export function useDefinitions(): WorkflowDefinition[] {
  return useSyncExternalStore(
    (cb) => {
      if (typeof window === "undefined") return () => {};
      window.addEventListener(EVENT, cb);
      return () => window.removeEventListener(EVENT, cb);
    },
    () => ensure(),
    () => ensure(),
  );
}

// ---------- Rule Engine ----------

type Ctx = Record<string, string | number | undefined | null>;

function evalCondition(c: RuleCondition, ctx: Ctx): boolean {
  const v = ctx[c.field] as string | number | undefined;
  if (v === undefined || v === null) return false;
  switch (c.operator) {
    case ">":
      return Number(v) > Number(c.value);
    case ">=":
      return Number(v) >= Number(c.value);
    case "<":
      return Number(v) < Number(c.value);
    case "<=":
      return Number(v) <= Number(c.value);
    case "==":
      return String(v) === String(c.value);
    case "!=":
      return String(v) !== String(c.value);
    case "in":
      return Array.isArray(c.value) && c.value.map(String).includes(String(v));
    case "not-in":
      return Array.isArray(c.value) && !c.value.map(String).includes(String(v));
  }
}

export function evaluateRules(rules: RuleCondition[] | undefined, ctx: Ctx): boolean {
  if (!rules || rules.length === 0) return true;
  return rules.every((r) => evalCondition(r, ctx));
}

/**
 * Pick the most-specific enabled workflow for a document. Prefers the
 * definition whose rules match AND has the most conditions (most specific).
 */
export function resolveWorkflow(documentType: DocumentType, ctx: Ctx): WorkflowDefinition | undefined {
  const candidates = ensure()
    .filter((d) => d.enabled && d.documentType === documentType)
    .filter((d) => evaluateRules(d.rules, ctx))
    .sort((a, b) => (b.rules?.length ?? 0) - (a.rules?.length ?? 0));
  return candidates[0];
}
