/**
 * Unpaid amount of an invoice = invoice total minus posted payments matched
 * to it, the same rule the aging report uses. The stored balance field on
 * invoices is not maintained, so nothing should read it.
 */
const NOT_OWED = new Set(["draft", "cancelled", "rejected", "returned"]);

export interface InvoiceLike {
  id: string;
  total?: number | string | null;
  status?: string | null;
  journal_entry_id?: string | null;
}

/** An invoice is owed only once it is posted to accounting and not cancelled/returned. */
export function isOwed(inv: InvoiceLike): boolean {
  return !!inv.journal_entry_id && !NOT_OWED.has(String(inv.status ?? ""));
}

export function openBalance(inv: InvoiceLike, paid: number): { paid: number; open: number } {
  if (!isOwed(inv)) return { paid: 0, open: 0 };
  const total = Number(inv.total ?? 0) || 0;
  const p = Math.max(Number(paid) || 0, 0);
  return { paid: Math.min(p, total), open: Math.max(total - p, 0) };
}

/** Sums posted payment allocations per invoice id. */
export function sumPaidByInvoice(
  allocations: Array<{ target_id: string; amount: number | string | null }>,
): Map<string, number> {
  const map = new Map<string, number>();
  for (const a of allocations) {
    map.set(a.target_id, (map.get(a.target_id) ?? 0) + (Number(a.amount) || 0));
  }
  return map;
}
